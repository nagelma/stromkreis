import { describe, expect, test } from 'vitest';
import {
  addPart, addWire, movePart, removePart, removeWire, rotatePart, sanitize, toggleLamp, toggleSwitch,
} from '../../src/workbench/editor';
import { simulate } from '../../src/sim/simulate';
import type { Circuit } from '../../src/sim/types';
import { battery, lamp, simpleCircuit, sw, obj, wire } from '../sim/fixtures';

const empty: Circuit = { parts: [], wires: [] };
const T = (partId: string, terminal: 0 | 1) => ({ partId, terminal });

describe('addPart', () => {
  test('vergibt IDs je Art fortlaufend und ändert das Original nicht', () => {
    const r1 = addPart(empty, 'battery', 100, 100);
    const r2 = addPart(r1.circuit, 'lamp', 200, 100);
    const r3 = addPart(r2.circuit, 'lamp', 300, 100);
    const r4 = addPart(r3.circuit, 'switch', 400, 100);
    const r5 = addPart(r4.circuit, 'object', 500, 100, { material: 'nagel' });
    expect([r1.id, r2.id, r3.id, r4.id, r5.id]).toEqual(['B1', 'L1', 'L2', 'S1', 'O1']);
    expect(empty.parts).toHaveLength(0);
    expect(r5.circuit.parts.at(-1)).toMatchObject({ kind: 'object', material: 'nagel', rotation: 0, x: 500, y: 100 });
  });
  test('Schalter startet offen, Lämpchen eingeschraubt, Gegenstand hat Standardmaterial', () => {
    const s = addPart(empty, 'switch', 0, 0).circuit.parts[0];
    const l = addPart(empty, 'lamp', 0, 0).circuit.parts[0];
    const o = addPart(empty, 'object', 0, 0).circuit.parts[0];
    expect(s.closed).toBe(false);
    expect(l.removed).toBe(false);
    expect(o.material).toBe('bueroklammer');
  });
  test('nach dem Löschen wird die höchste Nummer + 1 vergeben', () => {
    let c = addPart(addPart(empty, 'lamp', 0, 0).circuit, 'lamp', 0, 0).circuit;
    c = removePart(c, 'L1');
    expect(addPart(c, 'lamp', 0, 0).id).toBe('L3');
  });
});

test('movePart und rotatePart', () => {
  let c = addPart(empty, 'battery', 100, 100).circuit;
  c = movePart(c, 'B1', 250, 330);
  expect(c.parts[0]).toMatchObject({ x: 250, y: 330 });
  const rots = [];
  for (let i = 0; i < 4; i++) { c = rotatePart(c, 'B1'); rots.push(c.parts[0].rotation); }
  expect(rots).toEqual([90, 180, 270, 0]);
});

test('toggleSwitch und toggleLamp, andere Arten bleiben unberührt', () => {
  let c = { parts: [sw('S1', false), lamp('L1')], wires: [] } as Circuit;
  c = toggleSwitch(c, 'S1');
  expect(c.parts[0].closed).toBe(true);
  c = toggleSwitch(c, 'S1');
  expect(c.parts[0].closed).toBe(false);
  c = toggleLamp(c, 'L1');
  expect(c.parts[1].removed).toBe(true);
  c = toggleLamp(c, 'L1');
  expect(c.parts[1].removed).toBe(false);
  expect(toggleSwitch(c, 'L1').parts[1]).toEqual(c.parts[1]);
});

describe('Kabel', () => {
  test('addWire lehnt Selbstverbindung und Duplikate ab', () => {
    const { circuit: c } = addPart(empty, 'battery', 100, 100);
    const self = addWire(c, T('B1', 0), T('B1', 0));
    expect(self.id).toBeNull();
    expect(self.circuit.wires).toHaveLength(0);
    const { circuit: c2 } = addPart(c, 'lamp', 400, 100);
    const w1 = addWire(c2, T('B1', 0), T('L1', 0));
    expect(w1.id).toBe('W1');
    const dup = addWire(w1.circuit, T('L1', 0), T('B1', 0));
    expect(dup.id).toBeNull();
    expect(dup.circuit.wires).toHaveLength(1);
  });

  test('Kabel vom Plus- zum Minuspol derselben Batterie ist erlaubt', () => {
    const { circuit } = addPart(empty, 'battery', 100, 100);
    const r = addWire(circuit, T('B1', 0), T('B1', 1));
    expect(r.id).toBe('W1');
    const res = simulate(r.circuit);
    expect(res.short).toBe(true);
  });

  test('Kabel zu nicht vorhandenem Teil wird abgelehnt', () => {
    const { circuit } = addPart(empty, 'battery', 100, 100);
    expect(addWire(circuit, T('B1', 0), T('X9', 1)).id).toBeNull();
  });

  test('Kabel-IDs: höchste Nummer + 1', () => {
    let c = addPart(addPart(empty, 'battery', 0, 0).circuit, 'lamp', 0, 0).circuit;
    c = addWire(c, T('B1', 0), T('L1', 0)).circuit;
    c = addWire(c, T('L1', 1), T('B1', 1)).circuit;
    c = removeWire(c, 'W1');
    expect(c.wires.map(w => w.id)).toEqual(['W2']);
    expect(addWire(c, T('B1', 0), T('L1', 0)).id).toBe('W3');
  });

  test('removeWire entfernt nur das genannte Kabel', () => {
    const c = removeWire(simpleCircuit, 'W1');
    expect(c.wires.map(w => w.id)).toEqual(['W2']);
    expect(simpleCircuit.wires).toHaveLength(2);
  });
});

test('removePart entfernt anhängende Kabel', () => {
  const c = removePart(simpleCircuit, 'L1');
  expect(c.parts.map(p => p.id)).toEqual(['B1']);
  expect(c.wires).toHaveLength(0);
  expect(simpleCircuit.wires).toHaveLength(2);
});

describe('sanitize', () => {
  test('Müll ergibt leere Werkbank', () => {
    for (const junk of ['quatsch', null, undefined, 42, [], { parts: 'x', wires: 7 }]) {
      expect(sanitize(junk)).toEqual({ parts: [], wires: [] });
    }
  });

  test('Kabel zu fehlenden Teilen werden entfernt', () => {
    const c = sanitize({
      parts: [lamp('L1')],
      wires: [{ id: 'W1', a: T('L1', 0), b: T('X9', 1) }],
    });
    expect(c.parts).toHaveLength(1);
    expect(c.wires).toEqual([]);
  });

  test('gültiger Aufbau bleibt unverändert', () => {
    expect(sanitize(simpleCircuit)).toEqual(simpleCircuit);
    const withObj = { parts: [battery('B1'), obj('O1', 'nagel'), sw('S1', true)], wires: [wire('W1', ['B1', 0], ['O1', 0])] };
    expect(sanitize(withObj)).toEqual(withObj);
  });

  test('doppelte Teile-IDs: das erste bleibt', () => {
    const c = sanitize({ parts: [{ ...lamp('L1'), x: 1 }, { ...lamp('L1'), x: 2 }, battery('B1')], wires: [] });
    expect(c.parts.map(p => [p.id, p.x])).toEqual([['L1', 1], ['B1', 0]]);
    expect(() => simulate(c)).not.toThrow();
  });

  test('ungültige Teile werden verworfen', () => {
    const c = sanitize({
      parts: [
        { id: 'Z1', kind: 'toaster', x: 0, y: 0, rotation: 0 },
        { ...lamp('L1'), x: 'links' },
        { ...lamp('L2'), x: NaN },
        { ...lamp('L3'), rotation: 45 },
        { id: 7, kind: 'lamp', x: 0, y: 0, rotation: 0 },
        { id: 'O1', kind: 'object', x: 0, y: 0, rotation: 0, material: 'plutonium' },
        { id: 'O2', kind: 'object', x: 0, y: 0, rotation: 0 },
        null, 'text',
        battery('B1'),
      ],
      wires: [],
    });
    expect(c.parts.map(p => p.id)).toEqual(['B1']);
  });

  test('ungültige, doppelte und Selbst-Kabel werden verworfen', () => {
    const c = sanitize({
      parts: [battery('B1'), lamp('L1')],
      wires: [
        { id: 'W1', a: T('B1', 0), b: T('L1', 0) },
        { id: 'W1', a: T('B1', 1), b: T('L1', 1) },          // doppelte Kabel-ID
        { id: 'W2', a: T('L1', 0), b: T('B1', 0) },          // gleiche Verbindung umgekehrt
        { id: 'W3', a: T('B1', 0), b: T('B1', 0) },          // Selbst-Kabel
        { id: 'W4', a: { partId: 'B1', terminal: 2 }, b: T('L1', 1) },
        { id: 'W5', a: 'B1', b: T('L1', 1) },
        { a: T('B1', 1), b: T('L1', 1) },
        { id: 'W6', a: T('B1', 1), b: T('L1', 1) },
      ],
    });
    expect(c.wires.map(w => w.id)).toEqual(['W1', 'W6']);
  });

  test('IDs setzen nach dem Laden fort', () => {
    const c = sanitize({ parts: [{ ...lamp('L3') }], wires: [] });
    expect(addPart(c, 'lamp', 0, 0).id).toBe('L4');
    expect(addPart(c, 'battery', 0, 0).id).toBe('B1');
  });
});
