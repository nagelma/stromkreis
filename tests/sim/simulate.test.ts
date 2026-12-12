import { describe, expect, test } from 'vitest';
import { simulate } from '../../src/sim/simulate';
import { CURRENT_VISIBLE, LIT_THRESHOLD, MATERIALS } from '../../src/sim/constants';
import {
  bypassedLamp, conductorTest, directShort, lamp, openCircuit, opposingBatteries, parallelWithOwnSwitch,
  simpleCircuit, switchInSeries, twoBatteriesSeries, twoLampsParallel, twoLampsSeries, twoSeparateCircuits,
  withLampRemoved, wire,
} from './fixtures';

test('einfacher Kreis: Lämpchen leuchtet voll', () => {
  const r = simulate(simpleCircuit); expect(r.lampBrightness.L1).toBeCloseTo(1, 1); expect(r.short).toBe(false);
});
test('offener Kreis: dunkel, kein Strom', () => {
  const r = simulate(openCircuit); expect(r.lampBrightness.L1).toBeLessThan(LIT_THRESHOLD);
  for (const i of Object.values(r.wireCurrent)) expect(Math.abs(i)).toBeLessThan(CURRENT_VISIBLE);
});
test('Schalter in Reihe', () => {
  expect(simulate(switchInSeries(true)).lampBrightness.L1).toBeGreaterThan(0.9);
  expect(simulate(switchInSeries(false)).lampBrightness.L1).toBeLessThan(LIT_THRESHOLD);
});
test('Reihe: beide sichtbar schwächer, gemeinsam aus', () => {
  const r = simulate(twoLampsSeries);
  for (const id of ['L1', 'L2']) { expect(r.lampBrightness[id]).toBeGreaterThan(LIT_THRESHOLD); expect(r.lampBrightness[id]).toBeLessThan(0.4); }
  const broken = withLampRemoved(twoLampsSeries, 'L1');
  expect(simulate(broken).lampBrightness.L2).toBeLessThan(LIT_THRESHOLD);
});
test('Parallel: beide hell, unabhängig', () => {
  const r = simulate(twoLampsParallel);
  expect(r.lampBrightness.L1).toBeGreaterThan(0.8); expect(r.lampBrightness.L2).toBeGreaterThan(0.8);
  expect(simulate(withLampRemoved(twoLampsParallel, 'L1')).lampBrightness.L2).toBeGreaterThan(0.8);
});
test('Parallel mit eigenem Schalter je Zweig', () => {
  const r = simulate(parallelWithOwnSwitch(true, false));
  expect(r.lampBrightness.L1).toBeGreaterThan(0.8); expect(r.lampBrightness.L2).toBeLessThan(LIT_THRESHOLD);
});
test.each(['bueroklammer', 'nagel', 'bleistiftmine', 'alufolie', 'muenze'] as const)('%s leitet', m =>
  expect(simulate(conductorTest(m)).lampBrightness.L1).toBeGreaterThan(0.9));
test.each(['holzstaebchen', 'radiergummi', 'glasstab', 'lineal', 'gummiband'] as const)('%s leitet nicht', m =>
  expect(simulate(conductorTest(m)).lampBrightness.L1).toBeLessThan(LIT_THRESHOLD));
test('Kurzschluss direkt', () => { const r = simulate(directShort); expect(r.short).toBe(true); expect(r.shortBatteries).toEqual(['B1']); });
test('überbrücktes Lämpchen leuchtet nicht, Kurzschluss', () => {
  const r = simulate(bypassedLamp); expect(r.short).toBe(true); expect(r.lampBrightness.L1).toBeLessThan(LIT_THRESHOLD);
});
test('zwei Batterien in Reihe: heller als eine', () =>
  expect(simulate(twoBatteriesSeries).lampBrightness.L1).toBeGreaterThan(simulate(simpleCircuit).lampBrightness.L1));
test('Stromrichtung: Kabel am Pluspol führt Strom vom Pol weg', () => {
  const r = simulate(simpleCircuit); // W1.a = B1/0 (Plus)
  expect(r.wireCurrent.W1).toBeGreaterThan(CURRENT_VISIBLE);
});
// Review Focus 1
test('gegeneinander geschaltete Batterien: dunkel, kein NaN', () => {
  const r = simulate(opposingBatteries); expect(r.lampBrightness.L1).toBeLessThan(LIT_THRESHOLD);
  for (const v of Object.values(r.wireCurrent)) expect(Number.isFinite(v)).toBe(true);
  expect(r.short).toBe(false);
});
test('zwei getrennte Kreise sind unabhängig', () => {
  const r = simulate(twoSeparateCircuits); expect(r.lampBrightness.L1).toBeGreaterThan(0.9); expect(r.lampBrightness.L2).toBeLessThan(LIT_THRESHOLD);
});
test('loses Lämpchen und leere Werkbank: kein Fehler', () => {
  expect(simulate({ parts: [], wires: [] }).short).toBe(false);
  expect(simulate({ parts: [lamp('L1')], wires: [] }).lampBrightness.L1).toBe(0);
});

describe('Robustheit und Vorzeichen', () => {
  test('Kabel zu fehlendem Teil und Selbst-Kabel werden ignoriert', () => {
    const c = {
      parts: simpleCircuit.parts,
      wires: [...simpleCircuit.wires,
        wire('W9', ['L1', 0], ['X9', 1]), wire('W8', ['L1', 0], ['L1', 0])],
    };
    const r = simulate(c);
    expect(r.lampBrightness.L1).toBeCloseTo(1, 1);
    expect(r.wireCurrent.W9).toBe(0);
    expect(r.wireCurrent.W8).toBe(0);
    for (const v of Object.values(r.partCurrent)) expect(Number.isFinite(v)).toBe(true);
  });
  test('Strom am Lämpchen positiv von Anschluss 0 nach 1, Batterie entlädt negativ', () => {
    const r = simulate(simpleCircuit);
    expect(r.partCurrent.L1).toBeGreaterThan(CURRENT_VISIBLE);
    expect(r.partCurrent.B1).toBeLessThan(-CURRENT_VISIBLE);
  });
  test('MATERIALS: Leiter und Nichtleiter', () => {
    expect(Object.values(MATERIALS).filter(m => m.conducts)).toHaveLength(5);
    expect(Object.values(MATERIALS).filter(m => !m.conducts)).toHaveLength(5);
  });
});
