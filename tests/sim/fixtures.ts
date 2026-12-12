import type { Circuit, MaterialId, Part, TerminalRef, Wire } from '../../src/sim/types';

const base = { x: 0, y: 0, rotation: 0 as const };
export const battery = (id: string): Part => ({ id, kind: 'battery', ...base });
export const lamp = (id: string): Part => ({ id, kind: 'lamp', ...base });
export const sw = (id: string, closed: boolean): Part => ({ id, kind: 'switch', closed, ...base });
export const obj = (id: string, material: MaterialId): Part => ({ id, kind: 'object', material, ...base });
type T = [string, 0 | 1];
const ref = ([partId, terminal]: T): TerminalRef => ({ partId, terminal });
export const wire = (id: string, a: T, b: T): Wire => ({ id, a: ref(a), b: ref(b) });

export const withLampRemoved = (c: Circuit, id: string): Circuit => ({
  ...c, parts: c.parts.map(p => (p.id === id ? { ...p, removed: true } : p)),
});

export const simpleCircuit: Circuit = {
  parts: [battery('B1'), lamp('L1')],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['B1', 1])],
};
export const openCircuit: Circuit = { parts: simpleCircuit.parts, wires: [simpleCircuit.wires[0]] };

export const switchInSeries = (closed: boolean): Circuit => ({
  parts: [battery('B1'), lamp('L1'), sw('S1', closed)],
  wires: [wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]), wire('W3', ['L1', 1], ['B1', 1])],
});

export const twoLampsSeries: Circuit = {
  parts: [battery('B1'), lamp('L1'), lamp('L2')],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['L2', 0]), wire('W3', ['L2', 1], ['B1', 1])],
};
export const twoLampsParallel: Circuit = {
  parts: [battery('B1'), lamp('L1'), lamp('L2')],
  wires: [
    wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['B1', 0], ['L2', 0]),
    wire('W3', ['L1', 1], ['B1', 1]), wire('W4', ['L2', 1], ['B1', 1]),
  ],
};
export const parallelWithOwnSwitch = (closedA: boolean, closedB: boolean): Circuit => ({
  parts: [battery('B1'), lamp('L1'), lamp('L2'), sw('S1', closedA), sw('S2', closedB)],
  wires: [
    wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]),
    wire('W3', ['B1', 0], ['S2', 0]), wire('W4', ['S2', 1], ['L2', 0]),
    wire('W5', ['L1', 1], ['B1', 1]), wire('W6', ['L2', 1], ['B1', 1]),
  ],
});
export const conductorTest = (material: MaterialId): Circuit => ({
  parts: [battery('B1'), lamp('L1'), obj('O1', material)],
  wires: [wire('W1', ['B1', 0], ['O1', 0]), wire('W2', ['O1', 1], ['L1', 0]), wire('W3', ['L1', 1], ['B1', 1])],
});
export const directShort: Circuit = {
  parts: [battery('B1')], wires: [wire('W1', ['B1', 0], ['B1', 1])],
};
export const bypassedLamp: Circuit = {
  parts: simpleCircuit.parts,
  wires: [...simpleCircuit.wires, wire('W3', ['L1', 0], ['L1', 1])],
};
// zwei Batterien, Pole gegeneinander: Plus an Plus, Minus – Lämpchen – Minus
export const opposingBatteries: Circuit = {
  parts: [battery('B1'), battery('B2'), lamp('L1')],
  wires: [
    wire('W1', ['B1', 0], ['B2', 0]),
    wire('W2', ['B1', 1], ['L1', 0]), wire('W3', ['L1', 1], ['B2', 1]),
  ],
};
export const twoSeparateCircuits: Circuit = {
  parts: [battery('B1'), lamp('L1'), battery('B2'), lamp('L2')],
  wires: [
    wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['B1', 1]),
    wire('W3', ['B2', 0], ['L2', 0]),
  ],
};
export const twoBatteriesSeries: Circuit = {
  parts: [battery('B1'), battery('B2'), lamp('L1')],
  wires: [
    wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['B2', 1]), wire('W3', ['B2', 0], ['B1', 1]),
  ],
};
