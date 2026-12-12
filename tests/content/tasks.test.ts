import { BUILD_TASKS, taskById } from '../../src/content/tasks';
import { TOPICS } from '../../src/content/topics';
import { simulate } from '../../src/sim/simulate';
import { BOARD, hitPart } from '../../src/workbench/geometry';
import type { Circuit } from '../../src/sim/types';
import {
  battery, bypassedLamp, conductorTest, directShort, lamp, obj, openCircuit, parallelWithOwnSwitch, simpleCircuit,
  sw, switchInSeries, twoBatteriesSeries, twoLampsParallel, twoLampsSeries, wire,
} from '../sim/fixtures';

const threeParallel: Circuit = {
  parts: [battery('B1'), lamp('L1'), lamp('L2'), lamp('L3')],
  wires: [
    wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['B1', 0], ['L2', 0]), wire('W3', ['B1', 0], ['L3', 0]),
    wire('W4', ['L1', 1], ['B1', 1]), wire('W5', ['L2', 1], ['B1', 1]), wire('W6', ['L3', 1], ['B1', 1]),
  ],
};
const threeSeries: Circuit = {
  parts: [battery('B1'), lamp('L1'), lamp('L2'), lamp('L3')],
  wires: [
    wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['L2', 0]),
    wire('W3', ['L2', 1], ['L3', 0]), wire('W4', ['L3', 1], ['B1', 1]),
  ],
};
// ein Schalter vor zwei parallelen Lämpchen
const switchBeforeParallel = (closed: boolean): Circuit => ({
  parts: [battery('B1'), lamp('L1'), lamp('L2'), sw('S1', closed)],
  wires: [
    wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]), wire('W3', ['S1', 1], ['L2', 0]),
    wire('W4', ['L1', 1], ['B1', 1]), wire('W5', ['L2', 1], ['B1', 1]),
  ],
});
// ein Schalter in Reihe mit zwei Lämpchen in Reihe
const switchWithSeriesLamps: Circuit = {
  parts: [battery('B1'), lamp('L1'), lamp('L2'), sw('S1', true)],
  wires: [
    wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]),
    wire('W3', ['L1', 1], ['L2', 0]), wire('W4', ['L2', 1], ['B1', 1]),
  ],
};
// zwei Schalter hintereinander, beide Lämpchen parallel dahinter: jeder Schalter steuert beide
const twoSwitchesInSeries: Circuit = {
  parts: [battery('B1'), lamp('L1'), lamp('L2'), sw('S1', true), sw('S2', true)],
  wires: [
    wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['S2', 0]),
    wire('W3', ['S2', 1], ['L1', 0]), wire('W4', ['S2', 1], ['L2', 0]),
    wire('W5', ['L1', 1], ['B1', 1]), wire('W6', ['L2', 1], ['B1', 1]),
  ],
};
// Schalter, Lämpchen und ein Kabel direkt von Plus nach Minus
const switchAndShort: Circuit = {
  parts: [battery('B1'), lamp('L1'), lamp('L2'), sw('S1', true)],
  wires: [...switchBeforeParallel(true).wires, wire('W6', ['B1', 0], ['B1', 1])],
};
const clipBesideCircuit: Circuit = { parts: [...simpleCircuit.parts, obj('O1', 'bueroklammer')], wires: simpleCircuit.wires };
const woodBypassed: Circuit = { parts: conductorTest('holzstaebchen').parts, wires: [...conductorTest('holzstaebchen').wires, wire('W4', ['O1', 0], ['O1', 1])] };
const parallelWithBypass: Circuit = { parts: twoLampsParallel.parts, wires: [...twoLampsParallel.wires, wire('W5', ['L1', 0], ['L1', 1])] };
// zwei Schalter, aber die Rückleitung der Lämpchen fehlt: nichts leuchtet
const ownSwitchesHalfWired: Circuit = { parts: parallelWithOwnSwitch(true, true).parts, wires: parallelWithOwnSwitch(true, true).wires.slice(0, 4) };
// getrennte Kreise, je mit eigener Batterie (und Schalter)
const separateLoops = (n: number, withSwitches = false): Circuit => {
  const parts = [] as Circuit['parts'];
  const wires = [] as Circuit['wires'];
  for (let i = 1; i <= n; i++) {
    parts.push(battery(`B${i}`), lamp(`L${i}`));
    if (withSwitches) {
      parts.push(sw(`S${i}`, true));
      wires.push(wire(`Wa${i}`, [`B${i}`, 0], [`S${i}`, 0]), wire(`Wb${i}`, [`S${i}`, 1], [`L${i}`, 0]));
    } else wires.push(wire(`Wa${i}`, [`B${i}`, 0], [`L${i}`, 0]));
    wires.push(wire(`Wc${i}`, [`L${i}`, 1], [`B${i}`, 1]));
  }
  return { parts, wires };
};
// Kurzschluss nur bei geschlossenem Schalter: Plus – Schalter – Minus, dazu ein funktionierender Lämpchen-Kreis
const shortOnlyWhenClosed = (closed: boolean): Circuit => ({
  parts: [...simpleCircuit.parts, sw('S1', closed)],
  wires: [...simpleCircuit.wires, wire('W3', ['B1', 0], ['S1', 0]), wire('W4', ['S1', 1], ['B1', 1])],
});
const switchHanging: Circuit = { parts: [...simpleCircuit.parts, sw('S1', true)], wires: simpleCircuit.wires };

const SOLUTIONS: Record<string, Circuit> = {
  'stromkreis-1': simpleCircuit,
  'stromkreis-2': simpleCircuit,
  'stromkreis-3': twoLampsParallel,
  'leiter-1': conductorTest('bueroklammer'),
  'leiter-2': conductorTest('holzstaebchen'),
  'leiter-3': conductorTest('bleistiftmine'),
  'schalter-1': switchInSeries(true),
  'schalter-2': switchBeforeParallel(true),
  'schalter-3': parallelWithOwnSwitch(true, true),
  'schaltplan-1': switchInSeries(true),
  'schaltplan-2': twoLampsSeries,
  'schaltplan-3': switchBeforeParallel(true),
  'schaltungen-1': twoLampsSeries,
  'schaltungen-2': twoLampsParallel,
  'schaltungen-3': threeParallel,
  'gefahren-1': directShort,
  'gefahren-2': simpleCircuit,
  'gefahren-3': twoLampsParallel,
};

const WRONG: Record<string, Circuit[]> = {
  'stromkreis-1': [{ parts: [], wires: [] }, openCircuit, directShort],
  'stromkreis-2': [openCircuit, bypassedLamp],
  'stromkreis-3': [simpleCircuit, { parts: [...twoBatteriesSeries.parts, lamp('L2')], wires: twoBatteriesSeries.wires }],
  'leiter-1': [conductorTest('holzstaebchen'), clipBesideCircuit, simpleCircuit],
  'leiter-2': [conductorTest('nagel'), woodBypassed, { parts: [...simpleCircuit.parts, obj('O1', 'glasstab')], wires: simpleCircuit.wires }],
  'leiter-3': [conductorTest('radiergummi'), conductorTest('bueroklammer')],
  'schalter-1': [simpleCircuit, switchHanging, directShort],
  'schalter-2': [switchInSeries(true), parallelWithOwnSwitch(true, true), switchAndShort],
  'schalter-3': [separateLoops(2, true), switchBeforeParallel(true), twoSwitchesInSeries, ownSwitchesHalfWired],
  'schaltplan-1': [simpleCircuit, switchHanging],
  'schaltplan-2': [twoLampsParallel, simpleCircuit, threeSeries],
  'schaltplan-3': [parallelWithOwnSwitch(true, true), switchWithSeriesLamps, twoLampsParallel],
  'schaltungen-1': [twoLampsParallel, simpleCircuit, threeSeries],
  'schaltungen-2': [separateLoops(2), twoLampsSeries, simpleCircuit, threeParallel],
  'schaltungen-3': [separateLoops(3), threeSeries, twoLampsParallel, { parts: threeParallel.parts, wires: threeParallel.wires.slice(0, 5) }],
  'gefahren-1': [simpleCircuit, openCircuit, { parts: [], wires: [] }],
  'gefahren-2': [bypassedLamp, directShort, openCircuit],
  'gefahren-3': [parallelWithBypass, simpleCircuit, bypassedLamp],
};

const TOPIC_IDS_WITH_TASKS = ['stromkreis', 'leiter', 'schalter', 'schaltplan', 'schaltungen', 'gefahren'];

test.each(Object.entries(SOLUTIONS))('%s: Musterlösung besteht', (id, c) => {
  const r = taskById(id)!.check(c);
  expect(r.ok, r.message).toBe(true);
});

test.each(Object.entries(WRONG).flatMap(([id, list]) => list.map((c, i) => [id, i, c] as const)))(
  '%s: falsche Lösung %i scheitert', (id, _i, c) => {
    expect(taskById(id)!.check(c).ok).toBe(false);
  },
);

test('jede Aufgabe hat Musterlösung und falsche Lösung, keine Aufgabe fehlt', () => {
  const ids = BUILD_TASKS.map(t => t.id).sort();
  expect(Object.keys(SOLUTIONS).sort()).toEqual(ids);
  expect(Object.keys(WRONG).sort()).toEqual(ids);
});

test('Aufgaben-IDs sind eindeutig, Themen gültig, Texte vorhanden', () => {
  expect(new Set(BUILD_TASKS.map(t => t.id)).size).toBe(BUILD_TASKS.length);
  const topics = new Set<string>(TOPICS.map(t => t.id));
  for (const t of BUILD_TASKS) {
    expect(topics.has(t.topic), t.id).toBe(true);
    expect(t.id.startsWith(`${t.topic}-`), t.id).toBe(true);
    expect(t.title.length, t.id).toBeGreaterThan(0);
    expect(t.prompt.length, t.id).toBeGreaterThan(0);
    expect(t.hint.length, t.id).toBeGreaterThan(0);
  }
  expect(taskById('gibt-es-nicht')).toBeUndefined();
});

test('mindestens 3 Aufgaben je Thema stromkreis, leiter, schalter, schaltplan, schaltungen, gefahren', () => {
  for (const topic of TOPIC_IDS_WITH_TASKS) {
    expect(BUILD_TASKS.filter(t => t.topic === topic).length, topic).toBeGreaterThanOrEqual(3);
  }
});

test('BUILD_TASKS ist nach Themenreihenfolge sortiert', () => {
  const order = TOPICS.map(t => t.id as string);
  const idx = BUILD_TASKS.map(t => order.indexOf(t.topic));
  expect(idx).toEqual([...idx].sort((a, b) => a - b));
});

test('Aufgaben mit start bestehen ihre eigene Prüfung NICHT schon am Anfang', () => {
  const withStart = BUILD_TASKS.filter(t => t.start);
  expect(withStart.map(t => t.id)).toEqual(expect.arrayContaining(['stromkreis-2', 'gefahren-2', 'gefahren-3']));
  for (const t of withStart) expect(t.check(t.start!).ok, t.id).toBe(false);
});

test('Aufgaben ohne start beginnen auf leerer Werkbank und bestehen nicht', () => {
  for (const t of BUILD_TASKS.filter(t => !t.start)) expect(t.check({ parts: [], wires: [] }).ok, t.id).toBe(false);
});

test('Kurzschluss lässt schalter-2 scheitern, mit Meldung, die „Kurzschluss“ enthält', () => {
  const r = taskById('schalter-2')!.check(switchAndShort);
  expect(r.ok).toBe(false);
  expect(r.message).toContain('Kurzschluss');
});

test('Kurzschluss lässt jede Prüfung außer gefahren-1 scheitern (Kabel von Plus nach Minus)', () => {
  for (const t of BUILD_TASKS) {
    const r = t.check(directShort); // nur Batterie und Kabel von Plus nach Minus
    if (t.id === 'gefahren-1') expect(r.ok).toBe(true);
    else {
      expect(r.ok, t.id).toBe(false);
      expect(r.message, t.id).toContain('Kurzschluss');
    }
  }
});

test('Kurzschluss, der erst bei geschlossenem Schalter entsteht, lässt die Prüfung auch bei offenem Schalter scheitern', () => {
  const c = shortOnlyWhenClosed(false);
  expect(simulate(c).short).toBe(false);
  expect(simulate(shortOnlyWhenClosed(true)).short).toBe(true);
  for (const id of ['stromkreis-1', 'schalter-1', 'schaltplan-1']) {
    const r = taskById(id)!.check(c);
    expect(r.ok, id).toBe(false);
    expect(r.message, id).toContain('Kurzschluss');
  }
});

test('Meldungen: freundlich, nicht leer, ohne Zahlen', () => {
  const messages: string[] = [];
  for (const t of BUILD_TASKS) {
    for (const c of [SOLUTIONS[t.id], ...WRONG[t.id], switchAndShort]) messages.push(t.check(c).message);
    if (t.start) messages.push(t.check(t.start).message);
  }
  for (const m of messages) {
    expect(m.length).toBeGreaterThan(5);
    expect(m).not.toMatch(/\d/);
  }
});

test('Prüfung verändert die übergebene Schaltung nicht', () => {
  for (const t of BUILD_TASKS) {
    const c = SOLUTIONS[t.id];
    const before = JSON.stringify(c);
    t.check(c);
    expect(JSON.stringify(c), t.id).toBe(before);
  }
});

test('schalter-3: Schalter steuern jeweils genau ein, anderes Lämpchen bleibt unbeeinflusst', () => {
  const t = taskById('schalter-3')!;
  for (const [a, b] of [[true, true], [false, false], [true, false], [false, true]] as const) {
    expect(t.check(parallelWithOwnSwitch(a, b)).ok).toBe(true);
  }
});

test('Start- und Bildschaltungen: Teile liegen auf der Werkbank, überlappen nicht', () => {
  const circuits = BUILD_TASKS.flatMap(t => [t.start, t.picture?.circuit].filter((c): c is Circuit => !!c));
  expect(circuits.length).toBeGreaterThanOrEqual(5);
  for (const c of circuits) {
    for (const p of c.parts) {
      expect(p.x).toBeGreaterThanOrEqual(70); expect(p.x).toBeLessThanOrEqual(BOARD.width - 70);
      expect(p.y).toBeGreaterThanOrEqual(70); expect(p.y).toBeLessThanOrEqual(BOARD.height - 70);
    }
    for (const a of c.parts) for (const b of c.parts) {
      if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThanOrEqual(180);
    }
    for (const p of c.parts) expect(hitPart(c, { x: p.x, y: p.y })).toBeTruthy();
    // alle Kabel führen zu vorhandenen Teilen
    for (const w of c.wires) for (const r of [w.a, w.b]) expect(c.parts.some(p => p.id === r.partId)).toBe(true);
  }
});

test('Bilder zeigen den Schaltplan oder das Bild, Schaltplan-Aufgaben haben ein Schaltplan-Bild mit leuchtender Schaltung', () => {
  for (const id of ['schaltplan-1', 'schaltplan-2', 'schaltplan-3']) {
    const t = taskById(id)!;
    expect(t.picture?.view).toBe('schaltplan');
    expect(simulate(t.picture!.circuit).short).toBe(false);
    expect(t.check(t.picture!.circuit).ok, id).toBe(true); // das Bild ist selbst eine richtige Lösung
  }
});
