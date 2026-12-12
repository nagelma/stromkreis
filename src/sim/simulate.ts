import {
  BATTERY_INTERNAL_R, BATTERY_VOLTAGE, CONDUCTOR_R, GMIN, LAMP_R, MATERIALS, SHORT_CURRENT,
} from './constants';
import type { Circuit, SimResult } from './types';

export { MATERIALS } from './constants';

/** Leistung eines Lämpchens allein an einer Batterie (ideale Kabel). */
const P_REF = (() => {
  const i = BATTERY_VOLTAGE / (BATTERY_INTERNAL_R + LAMP_R);
  return i * i * LAMP_R;
})();

/** Werte unterhalb davon gelten als exakt dunkel (GMIN-Rauschen). */
const BRIGHTNESS_EPS = 1e-6;

const node = (partId: string, terminal: number) => `${partId}:${terminal}`;

/** Gauß-Elimination mit Spaltenpivotsuche; A und b werden verändert. */
function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  for (let col = 0; col < n; col++) {
    let piv = col;
    for (let r = col + 1; r < n; r++) if (Math.abs(A[r][col]) > Math.abs(A[piv][col])) piv = r;
    if (Math.abs(A[piv][col]) < 1e-300) continue;
    [A[col], A[piv]] = [A[piv], A[col]];
    [b[col], b[piv]] = [b[piv], b[col]];
    for (let r = col + 1; r < n; r++) {
      const f = A[r][col] / A[col][col];
      if (f === 0) continue;
      for (let k = col; k < n; k++) A[r][k] -= f * A[col][k];
      b[r] -= f * b[col];
    }
  }
  const x = new Array<number>(n).fill(0);
  for (let r = n - 1; r >= 0; r--) {
    let s = b[r];
    for (let k = r + 1; k < n; k++) s -= A[r][k] * x[k];
    x[r] = Math.abs(A[r][r]) < 1e-300 ? 0 : s / A[r][r];
  }
  return x;
}

export function simulate(c: Circuit): SimResult {
  const index = new Map<string, number>();
  for (const p of c.parts) {
    index.set(node(p.id, 0), index.size);
    index.set(node(p.id, 1), index.size);
  }
  const n = index.size;
  const A: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const rhs = new Array<number>(n).fill(0);

  const stampG = (i: number, j: number, g: number) => {
    A[i][i] += g; A[j][j] += g; A[i][j] -= g; A[j][i] -= g;
  };

  for (let i = 0; i < n; i++) A[i][i] += GMIN;

  for (const p of c.parts) {
    const i0 = index.get(node(p.id, 0))!;
    const i1 = index.get(node(p.id, 1))!;
    if (p.kind === 'battery') {
      stampG(i0, i1, 1 / BATTERY_INTERNAL_R);
      rhs[i0] += BATTERY_VOLTAGE / BATTERY_INTERNAL_R;
      rhs[i1] -= BATTERY_VOLTAGE / BATTERY_INTERNAL_R;
    } else if (p.kind === 'lamp') {
      if (!p.removed) stampG(i0, i1, 1 / LAMP_R);
    } else if (p.kind === 'switch') {
      if (p.closed) stampG(i0, i1, 1 / CONDUCTOR_R);
    } else if (p.kind === 'object') {
      if (p.material && MATERIALS[p.material]?.conducts) stampG(i0, i1, 1 / CONDUCTOR_R);
    }
  }

  const validWires = c.wires.flatMap(w => {
    const ia = index.get(node(w.a.partId, w.a.terminal));
    const ib = index.get(node(w.b.partId, w.b.terminal));
    return ia === undefined || ib === undefined || ia === ib ? [] : [{ w, ia, ib }];
  });
  for (const { ia, ib } of validWires) stampG(ia, ib, 1 / CONDUCTOR_R);

  const v = solve(A, rhs);
  const volt = (partId: string, t: number) => v[index.get(node(partId, t))!];

  const result: SimResult = {
    short: false, shortBatteries: [], lampBrightness: {}, wireCurrent: {}, partCurrent: {},
  };

  for (const w of c.wires) result.wireCurrent[w.id] = 0;
  for (const { w, ia, ib } of validWires) result.wireCurrent[w.id] = (v[ia] - v[ib]) / CONDUCTOR_R;

  for (const p of c.parts) {
    const dv = volt(p.id, 0) - volt(p.id, 1);
    if (p.kind === 'battery') {
      const discharge = (BATTERY_VOLTAGE - dv) / BATTERY_INTERNAL_R; // intern 1 -> 0
      result.partCurrent[p.id] = -discharge;
      if (discharge > SHORT_CURRENT) {
        result.short = true;
        result.shortBatteries.push(p.id);
      }
    } else if (p.kind === 'lamp') {
      const i = p.removed ? 0 : dv / LAMP_R;
      result.partCurrent[p.id] = i;
      const b = p.removed ? 0 : Math.min(1, (i * i * LAMP_R) / P_REF);
      result.lampBrightness[p.id] = b < BRIGHTNESS_EPS ? 0 : b;
    } else {
      const conducts = p.kind === 'switch' ? !!p.closed
        : !!(p.material && MATERIALS[p.material]?.conducts);
      result.partCurrent[p.id] = conducts ? dv / CONDUCTOR_R : 0;
    }
  }
  return result;
}
