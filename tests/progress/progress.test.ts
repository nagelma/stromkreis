import { addQuiz, defaultProgress, lastQuiz, loadProgress, saveProgress, STORAGE_KEY, type Progress, type QuizRecord } from '../../src/progress/progress';
import { simpleCircuit } from '../sim/fixtures';

function fakeStorage(raw: string | null): Storage {
  const m = new Map<string, string>();
  if (raw !== null) m.set(STORAGE_KEY, raw);
  return {
    get length() { return m.size; },
    clear: () => m.clear(),
    getItem: (k: string) => m.get(k) ?? null,
    key: (i: number) => [...m.keys()][i] ?? null,
    removeItem: (k: string) => { m.delete(k); },
    setItem: (k: string, v: string) => { m.set(k, v); },
  };
}
const throwingStorage: Storage = {
  ...fakeStorage(null),
  setItem: () => { throw new DOMException('full', 'QuotaExceededError'); },
};
const rec = (i: number, over: Partial<QuizRecord> = {}): QuizRecord => ({
  kind: 'topic', topic: 'leiter', date: `2026-01-${String(i).padStart(2, '0')}`, score: i, total: 10, questionIds: ['q1'], weakTopics: [], ...over,
});

test('Müll, falsche Version oder fehlender Eintrag → Standardwerte', () => {
  for (const raw of [null, '{kaputt', 'null', '[]', '"x"', JSON.stringify({ version: 99 }), JSON.stringify({ version: 1, lessonsDone: 'x' })])
    expect(loadProgress(fakeStorage(raw))).toEqual(defaultProgress());
});

test('jedes ungültige Feld → Standardwerte', () => {
  const ok = { ...defaultProgress() };
  const bad: Record<string, unknown> = {
    tasksSolved: [1], quizzes: {}, workbench: 5, installHintDismissed: 'ja', lessonsDone: ['gibtesnicht'],
  };
  for (const [k, v] of Object.entries(bad)) {
    const loaded = loadProgress(fakeStorage(JSON.stringify({ ...ok, [k]: v })));
    if (k === 'lessonsDone') expect(loaded.lessonsDone).toEqual([]); // unbekannte Themen werden herausgefiltert
    else expect(loaded).toEqual(defaultProgress());
  }
});

test('unbekannte Themen werden gefiltert, ungültige Quiz-Einträge verworfen', () => {
  const p = {
    ...defaultProgress(), lessonsDone: ['leiter', 'quatsch', 'leiter'],
    quizzes: [rec(1, { weakTopics: ['schalter', 'x' as never] }), { kind: 'x' }, rec(2, { score: Number.NaN })],
  };
  const l = loadProgress(fakeStorage(JSON.stringify(p)));
  expect(l.lessonsDone).toEqual(['leiter']);
  expect(l.quizzes).toHaveLength(1);
  expect(l.quizzes[0].weakTopics).toEqual(['schalter']);
});

test('gespeicherter Werkbank-Aufbau wird bereinigt', () => {
  const wb = { parts: simpleCircuit.parts, wires: [...simpleCircuit.wires, { id: 'W9', a: { partId: 'B1', terminal: 0 }, b: { partId: 'GONE', terminal: 0 } }] };
  const l = loadProgress(fakeStorage(JSON.stringify({ ...defaultProgress(), workbench: wb })));
  expect(l.workbench?.wires.map(w => w.id)).toEqual(['W1', 'W2']);
  const l2 = loadProgress(fakeStorage(JSON.stringify({ ...defaultProgress(), workbench: { parts: [], wires: [wb.wires[2]] } })));
  expect(l2.workbench).toEqual({ parts: [], wires: [] });
});

test('speichern und laden ergibt dasselbe', () => {
  const st = fakeStorage(null);
  const p: Progress = { ...defaultProgress(), lessonsDone: ['leiter', 'schalter'], tasksSolved: ['t1'], quizzes: [rec(1), { ...rec(2), kind: 'probe', topic: undefined }], workbench: simpleCircuit, installHintDismissed: true };
  saveProgress(st, p);
  expect(loadProgress(st)).toEqual(p);
});

test('addQuiz behält nur die letzten 30', () => {
  let p = defaultProgress();
  for (let i = 1; i <= 35; i++) p = addQuiz(p, rec(i));
  expect(p.quizzes).toHaveLength(30);
  expect(p.quizzes[0].score).toBe(6);
  expect(p.quizzes[29].score).toBe(35);
});

test('lastQuiz findet den neuesten passenden Durchgang', () => {
  let p = defaultProgress();
  p = addQuiz(p, rec(1, { topic: 'leiter' }));
  p = addQuiz(p, rec(2, { topic: 'schalter' }));
  p = addQuiz(p, rec(3, { topic: 'leiter' }));
  p = addQuiz(p, rec(4, { kind: 'probe', topic: undefined }));
  expect(lastQuiz(p, 'topic', 'leiter')?.score).toBe(3);
  expect(lastQuiz(p, 'probe')?.score).toBe(4);
  expect(lastQuiz(p, 'topic', 'alltag')).toBeUndefined();
});

test('setItem wirft (Speicher voll / privat) → kein Absturz', () => {
  expect(() => saveProgress(throwingStorage, defaultProgress())).not.toThrow();
});

test('getItem wirft → Standardwerte', () => {
  const st = { ...fakeStorage(null), getItem: () => { throw new Error('gesperrt'); } } as Storage;
  expect(loadProgress(st)).toEqual(defaultProgress());
});

test('addQuiz: nach vielen Kurztests bleiben der letzte pro Thema und die letzten 10 Probe-Trainings erhalten', () => {
  let p = defaultProgress();
  p = addQuiz(p, rec(1, { topic: 'leiter' }));
  for (let i = 0; i < 12; i++) p = addQuiz(p, rec(100 + i, { kind: 'probe', topic: undefined }));
  p = addQuiz(p, rec(2, { topic: 'schalter' }));
  for (let i = 0; i < 40; i++) p = addQuiz(p, rec(200 + i, { topic: 'stromkreis' }));
  expect(p.quizzes).toHaveLength(30);
  expect(lastQuiz(p, 'topic', 'leiter')?.score).toBe(1);
  expect(lastQuiz(p, 'topic', 'schalter')?.score).toBe(2);
  const probes = p.quizzes.filter(q => q.kind === 'probe').map(q => q.score);
  expect(probes).toEqual([102, 103, 104, 105, 106, 107, 108, 109, 110, 111]);
  expect(p.quizzes.at(-1)?.score).toBe(239);
  // Reihenfolge bleibt zeitlich
  const idx = (s: number) => p.quizzes.findIndex(q => q.score === s);
  expect(idx(1)).toBeLessThan(idx(102));
  expect(idx(111)).toBeLessThan(idx(2));
  expect(idx(2)).toBeLessThan(idx(239));
});

test('loadProgress kürzt zu lange Listen genauso', () => {
  const quizzes = [rec(1, { topic: 'leiter' }), ...Array.from({ length: 40 }, (_, i) => rec(200 + i, { topic: 'stromkreis' }))];
  const l = loadProgress(fakeStorage(JSON.stringify({ ...defaultProgress(), quizzes })));
  expect(l.quizzes).toHaveLength(30);
  expect(lastQuiz(l, 'topic', 'leiter')?.score).toBe(1);
});
