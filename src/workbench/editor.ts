import { MATERIALS } from '../sim/constants';
import type { Circuit, MaterialId, Part, PartKind, TerminalRef, Wire } from '../sim/types';

const PREFIX: Record<PartKind, string> = { battery: 'B', lamp: 'L', switch: 'S', object: 'O' };
const KINDS = Object.keys(PREFIX) as PartKind[];
const ROTATIONS = [0, 90, 180, 270];

function nextId(prefix: string, ids: string[]): string {
  let max = 0;
  for (const id of ids) {
    const m = new RegExp(`^${prefix}(\\d+)$`).exec(id);
    if (m) max = Math.max(max, Number(m[1]));
  }
  return `${prefix}${max + 1}`;
}

export function addPart(
  c: Circuit, kind: PartKind, x: number, y: number, opts?: { material?: MaterialId },
): { circuit: Circuit; id: string } {
  const id = nextId(PREFIX[kind], c.parts.map(p => p.id));
  const part: Part = { id, kind, x, y, rotation: 0 };
  if (kind === 'switch') part.closed = false;
  if (kind === 'lamp') part.removed = false;
  if (kind === 'object') part.material = opts?.material ?? 'bueroklammer';
  return { circuit: { ...c, parts: [...c.parts, part] }, id };
}

const mapPart = (c: Circuit, id: string, f: (p: Part) => Part): Circuit => ({
  ...c, parts: c.parts.map(p => (p.id === id ? f(p) : p)),
});

export function movePart(c: Circuit, id: string, x: number, y: number): Circuit {
  return mapPart(c, id, p => ({ ...p, x, y }));
}

export function rotatePart(c: Circuit, id: string): Circuit {
  return mapPart(c, id, p => ({ ...p, rotation: ((p.rotation + 90) % 360) as Part['rotation'] }));
}

export function removePart(c: Circuit, id: string): Circuit {
  return {
    parts: c.parts.filter(p => p.id !== id),
    wires: c.wires.filter(w => w.a.partId !== id && w.b.partId !== id),
  };
}

const sameRef = (a: TerminalRef, b: TerminalRef) => a.partId === b.partId && a.terminal === b.terminal;

export function addWire(c: Circuit, a: TerminalRef, b: TerminalRef): { circuit: Circuit; id: string | null } {
  const reject = { circuit: c, id: null };
  if (sameRef(a, b)) return reject;
  const exists = (r: TerminalRef) => c.parts.some(p => p.id === r.partId);
  if (!exists(a) || !exists(b)) return reject;
  if (c.wires.some(w => (sameRef(w.a, a) && sameRef(w.b, b)) || (sameRef(w.a, b) && sameRef(w.b, a)))) return reject;
  const id = nextId('W', c.wires.map(w => w.id));
  return { circuit: { ...c, wires: [...c.wires, { id, a: { ...a }, b: { ...b } }] }, id };
}

export function removeWire(c: Circuit, id: string): Circuit {
  return { ...c, wires: c.wires.filter(w => w.id !== id) };
}

/** So viele Knickpunkte darf ein Kabel höchstens haben */
export const MAX_BENDS = 12;
type Pt = { x: number; y: number };

function mapBends(c: Circuit, wireId: string, f: (pts: Pt[]) => Pt[] | null): Circuit {
  const w = c.wires.find(x => x.id === wireId);
  if (!w) return c;
  const next = f(w.points ?? []);
  if (!next) return c;
  return {
    ...c,
    wires: c.wires.map(x => {
      if (x.id !== wireId) return x;
      const { points: _old, ...rest } = x;
      return next.length > 0 ? { ...rest, points: next } : rest;
    }),
  };
}

export function addBend(c: Circuit, wireId: string, index: number, pt: Pt): Circuit {
  return mapBends(c, wireId, pts => {
    if (pts.length >= MAX_BENDS || index < 0 || index > pts.length) return null;
    return [...pts.slice(0, index), { x: pt.x, y: pt.y }, ...pts.slice(index)];
  });
}

export function moveBend(c: Circuit, wireId: string, index: number, pt: Pt): Circuit {
  return mapBends(c, wireId, pts => (index in pts ? pts.map((p, i) => (i === index ? { x: pt.x, y: pt.y } : p)) : null));
}

export function removeBend(c: Circuit, wireId: string, index: number): Circuit {
  return mapBends(c, wireId, pts => (index in pts ? pts.filter((_, i) => i !== index) : null));
}

export function toggleSwitch(c: Circuit, id: string): Circuit {
  return mapPart(c, id, p => (p.kind === 'switch' ? { ...p, closed: !p.closed } : p));
}

export function toggleLamp(c: Circuit, id: string): Circuit {
  return mapPart(c, id, p => (p.kind === 'lamp' ? { ...p, removed: !p.removed } : p));
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function cleanPart(v: unknown): Part | null {
  if (!isObj(v)) return null;
  const { id, kind, x, y, rotation } = v;
  if (typeof id !== 'string' || id === '') return null;
  if (typeof kind !== 'string' || !KINDS.includes(kind as PartKind)) return null;
  if (!isNum(x) || !isNum(y)) return null;
  if (!isNum(rotation) || !ROTATIONS.includes(rotation)) return null;
  const part: Part = { id, kind: kind as PartKind, x, y, rotation: rotation as Part['rotation'] };
  if (kind === 'switch') part.closed = v.closed === true;
  if (kind === 'lamp' && v.removed === true) part.removed = true;
  if (kind === 'object') {
    if (typeof v.material !== 'string' || !Object.prototype.hasOwnProperty.call(MATERIALS, v.material)) return null;
    part.material = v.material as MaterialId;
  }
  return part;
}

function cleanRef(v: unknown): TerminalRef | null {
  if (!isObj(v) || typeof v.partId !== 'string') return null;
  if (v.terminal !== 0 && v.terminal !== 1) return null;
  return { partId: v.partId, terminal: v.terminal };
}

// Für geladene Daten: liefert immer einen gültigen Circuit, wirft nie.
export function sanitize(input: unknown): Circuit {
  if (!isObj(input)) return { parts: [], wires: [] };
  const parts: Part[] = [];
  const seen = new Set<string>();
  for (const raw of Array.isArray(input.parts) ? input.parts : []) {
    const p = cleanPart(raw);
    if (p && !seen.has(p.id)) { seen.add(p.id); parts.push(p); }
  }
  const wires: Wire[] = [];
  const wireIds = new Set<string>();
  for (const raw of Array.isArray(input.wires) ? input.wires : []) {
    if (!isObj(raw) || typeof raw.id !== 'string' || raw.id === '' || wireIds.has(raw.id)) continue;
    const a = cleanRef(raw.a);
    const b = cleanRef(raw.b);
    if (!a || !b || sameRef(a, b) || !seen.has(a.partId) || !seen.has(b.partId)) continue;
    if (wires.some(w => (sameRef(w.a, a) && sameRef(w.b, b)) || (sameRef(w.a, b) && sameRef(w.b, a)))) continue;
    wireIds.add(raw.id);
    const points = (Array.isArray(raw.points) ? raw.points : [])
      .filter((p): p is { x: number; y: number } => isObj(p) && isNum(p.x) && isNum(p.y))
      .slice(0, MAX_BENDS)
      .map(p => ({ x: p.x, y: p.y }));
    wires.push(points.length > 0 ? { id: raw.id, a, b, points } : { id: raw.id, a, b });
  }
  return { parts, wires };
}
