import {
  count, isParallel, isSeries, lit, screwedIn, switchControls, taskById, switches, withAllSwitches, withLamp, withSwitch,
} from '../../src/tasks/checks';
import { simulate } from '../../src/sim/simulate';
import type { Circuit } from '../../src/sim/types';
import {
  battery, directShort, lamp, openCircuit, parallelWithOwnSwitch, simpleCircuit, sw, switchInSeries,
  twoLampsParallel, twoLampsSeries, wire,
} from '../sim/fixtures';

// L1 in Reihe mit (L2 parallel L3): weder Reihen- noch Parallelschaltung
const mixed: Circuit = {
  parts: [battery('B1'), lamp('L1'), lamp('L2'), lamp('L3')],
  wires: [
    wire('W1', ['B1', 0], ['L1', 0]),
    wire('W2', ['L1', 1], ['L2', 0]), wire('W3', ['L1', 1], ['L3', 0]),
    wire('W4', ['L2', 1], ['B1', 1]), wire('W5', ['L3', 1], ['B1', 1]),
  ],
};

test('lit, count, switches', () => {
  expect(lit(simpleCircuit)).toEqual(['L1']);
  expect(lit(openCircuit)).toEqual([]);
  expect(lit(withLamp(simpleCircuit, 'L1', true))).toEqual([]);
  expect(count(twoLampsSeries, 'lamp')).toBe(2);
  expect(count(twoLampsSeries, 'battery')).toBe(1);
  expect(switches(parallelWithOwnSwitch(true, false))).toEqual(['S1', 'S2']);
});

test('withSwitch, withAllSwitches, withLamp ändern nur Kopien', () => {
  const c = parallelWithOwnSwitch(false, false);
  const before = JSON.stringify(c);
  const a = withAllSwitches(c, true);
  const b = withSwitch(c, 'S2', true);
  const d = withLamp(c, 'L1', true);
  expect(JSON.stringify(c)).toBe(before);
  expect(a.parts.filter(p => p.kind === 'switch').every(p => p.closed)).toBe(true);
  expect(b.parts.find(p => p.id === 'S1')!.closed).toBe(false);
  expect(b.parts.find(p => p.id === 'S2')!.closed).toBe(true);
  expect(d.parts.find(p => p.id === 'L1')!.removed).toBe(true);
});

test('isSeries: Reihenschaltung ja, Parallelschaltung nein', () => {
  expect(isSeries(twoLampsSeries, ['L1', 'L2'])).toBe(true);
  expect(isSeries(twoLampsParallel, ['L1', 'L2'])).toBe(false);
});

test('isParallel: Parallelschaltung ja, Reihenschaltung nein', () => {
  expect(isParallel(twoLampsParallel, ['L1', 'L2'])).toBe(true);
  expect(isParallel(twoLampsSeries, ['L1', 'L2'])).toBe(false);
});

test('gemischte Schaltung ist weder Reihen- noch Parallelschaltung', () => {
  expect(isSeries(mixed, ['L1', 'L2', 'L3'])).toBe(false);
  expect(isParallel(mixed, ['L1', 'L2', 'L3'])).toBe(false);
  expect(isParallel(mixed, ['L2', 'L3'])).toBe(true);
});

test('isSeries/isParallel brauchen eine funktionierende Schaltung mit mindestens zwei Lämpchen', () => {
  const dark = withSwitch({ ...twoLampsSeries, parts: [...twoLampsSeries.parts, sw('S1', false)] }, 'S1', false);
  expect(isSeries(dark, ['L1', 'L2'])).toBe(true); // Schalter hängt nur herum
  expect(isSeries(twoLampsSeries, ['L1'])).toBe(false);
  expect(isParallel(twoLampsParallel, ['L1'])).toBe(false);
  expect(isParallel(twoLampsParallel, ['L1', 'gibtsnicht'])).toBe(false);
  expect(isSeries({ ...twoLampsSeries, wires: twoLampsSeries.wires.slice(0, 2) }, ['L1', 'L2'])).toBe(false);
  expect(isParallel(directShort, ['L1', 'L2'])).toBe(false);
});

test('switchControls: Schalter in Reihe steuert das Lämpchen, unabhängig vom aktuellen Zustand', () => {
  expect(switchControls(switchInSeries(true), 'S1', ['L1'])).toBe(true);
  expect(switchControls(switchInSeries(false), 'S1', ['L1'])).toBe(true);
});

test('switchControls: Schalter ohne Wirkung oder unbekannt', () => {
  const hanging: Circuit = { parts: [...simpleCircuit.parts, sw('S1', true)], wires: simpleCircuit.wires };
  expect(switchControls(hanging, 'S1', ['L1'])).toBe(false);
  expect(switchControls(simpleCircuit, 'S1', ['L1'])).toBe(false);
  expect(switchControls(switchInSeries(true), 'S1', [])).toBe(false);
});

test('switchControls: eigene Schalter je Lämpchen', () => {
  const c = parallelWithOwnSwitch(false, false);
  expect(switchControls(c, 'S1', ['L1'])).toBe(true);
  expect(switchControls(c, 'S2', ['L2'])).toBe(true);
  expect(switchControls(c, 'S1', ['L2'])).toBe(false);
  expect(switchControls(c, 'S1', ['L1', 'L2'])).toBe(false);
});

test('Prüfungen verändern die Schaltung des Kindes nicht', () => {
  const c = parallelWithOwnSwitch(false, true);
  const before = JSON.stringify(c);
  switchControls(c, 'S1', ['L1']); isSeries(c, ['L1', 'L2']); isParallel(c, ['L1', 'L2']);
  expect(JSON.stringify(c)).toBe(before);
  expect(simulate(c).short).toBe(false);
});

describe('herausgedrehte Lämpchen', () => {
  const unscrew = (c: Circuit, id: string): Circuit => withLamp(c, id, true);

  test('screwedIn dreht alle Lämpchen wieder ein und lässt das Original unverändert', () => {
    const c = unscrew(twoLampsSeries, 'L2');
    const s = screwedIn(c);
    expect(s.parts.filter(p => p.kind === 'lamp').every(p => !p.removed)).toBe(true);
    expect(c.parts.find(p => p.id === 'L2')?.removed).toBe(true);
  });

  test('schaltungen-1 und -2 bestehen auch mit einem herausgedrehten Lämpchen', () => {
    expect(taskById('schaltungen-1')!.check(unscrew(twoLampsSeries, 'L1')).ok).toBe(true);
    expect(taskById('schaltungen-2')!.check(unscrew(twoLampsParallel, 'L2')).ok).toBe(true);
  });
});
