import {
  LAST_RESULT_KEY, QUIZ_RUN_KEY, clearQuizRun, loadLastResult, loadQuizRun, saveLastResult, saveQuizRun, specKey,
} from '../../src/quiz/persist'
import type { LastResult, Prepared, Question } from '../../src/quiz/types'
import { tf } from './helpers'

const choice: Question = { id: 'c', topic: 'leiter', type: 'choice', prompt: 'p', explain: 'e', options: [{ text: 'a' }, { text: 'b' }, { text: 'c' }], correct: [1] }
const pool: Question[] = [tf('a', 'stromkreis'), choice, tf('b', 'leiter')]
const items: Prepared[] = [{ q: pool[0] }, { q: choice, optionOrder: [2, 0, 1] }, { q: pool[2] }]

let st: Storage
beforeEach(() => { localStorage.clear(); st = localStorage })
afterEach(() => localStorage.clear())

test('specKey trennt Kurztests nach Thema und Probe', () => {
  expect(specKey({ kind: 'topic', topic: 'leiter' })).toBe('topic:leiter')
  expect(specKey({ kind: 'probe' })).toBe('probe')
})

test('Durchgang speichern und wiederherstellen (gleiche Fragen, Reihenfolge, Antworten)', () => {
  saveQuizRun(st, 'probe', items, 2, [true, [1]])
  const r = loadQuizRun(st, 'probe', pool)
  expect(r).not.toBeNull()
  expect(r!.idx).toBe(2)
  expect(r!.answers).toEqual([true, [1]])
  expect(r!.items.map(i => i.q.id)).toEqual(['a', 'c', 'b'])
  expect(r!.items[1].optionOrder).toEqual([2, 0, 1])
  expect(r!.items[1].q).toBe(choice)
})

test('anderer Test (Schlüssel passt nicht): neu beginnen', () => {
  saveQuizRun(st, 'topic:leiter', items, 1, [true])
  expect(loadQuizRun(st, 'probe', pool)).toBeNull()
})

test('kaputte oder unpassende Daten: immer null, nie ein Fehler', () => {
  const bad: unknown[] = [
    '{kaputt', 'null', '42', '[]', '{"v":2}',
    JSON.stringify({ v: 1, key: 'probe', items: [{ id: 'gibtsnicht' }], idx: 0, answers: [] }),
    JSON.stringify({ v: 1, key: 'probe', items: [{ id: 'c', optionOrder: [0, 0, 1] }], idx: 0, answers: [] }),
    JSON.stringify({ v: 1, key: 'probe', items: [{ id: 'c' }], idx: 0, answers: [] }),
    JSON.stringify({ v: 1, key: 'probe', items: [{ id: 'a' }], idx: 1, answers: [true] }),
    JSON.stringify({ v: 1, key: 'probe', items: [{ id: 'a' }, { id: 'b' }], idx: 1, answers: [] }),
    JSON.stringify({ v: 1, key: 'probe', items: [{ id: 'a' }, { id: 'b' }], idx: -1, answers: [] }),
    JSON.stringify({ v: 1, key: 'probe', items: [], idx: 0, answers: [] }),
    JSON.stringify({ v: 1, key: 'probe', items: 'a', idx: 0, answers: [] }),
  ]
  for (const raw of bad) {
    localStorage.setItem(QUIZ_RUN_KEY, raw as string)
    expect(loadQuizRun(st, 'probe', pool)).toBeNull()
    localStorage.setItem(LAST_RESULT_KEY, raw as string)
    expect(loadLastResult(st, pool)).toBeNull()
  }
})

test('Speicher wirft beim Lesen und Schreiben: kein Absturz', () => {
  const broken = {
    getItem: () => { throw new Error('gesperrt') }, setItem: () => { throw new Error('voll') },
    removeItem: () => { throw new Error('gesperrt') },
  } as unknown as Storage
  expect(() => saveQuizRun(broken, 'probe', items, 0, [])).not.toThrow()
  expect(() => clearQuizRun(broken)).not.toThrow()
  expect(loadQuizRun(broken, 'probe', pool)).toBeNull()
  expect(loadLastResult(broken, pool)).toBeNull()
  expect(loadQuizRun(undefined, 'probe', pool)).toBeNull()
})

test('clearQuizRun löscht den Durchgang', () => {
  saveQuizRun(st, 'probe', items, 0, [])
  clearQuizRun(st)
  expect(localStorage.getItem(QUIZ_RUN_KEY)).toBeNull()
})

test('letztes Ergebnis speichern und wiederherstellen; unbekannte Themen fallen weg', () => {
  const r: LastResult = {
    spec: { kind: 'topic', topic: 'leiter' }, score: 1, total: 2, strong: ['stromkreis'], weak: ['leiter'],
    items: [{ item: items[1], answer: [0], correct: false }, { item: items[0], answer: true, correct: true }],
  }
  saveLastResult(st, r)
  expect(loadLastResult(st, pool)).toEqual(r)
  const raw = JSON.parse(localStorage.getItem(LAST_RESULT_KEY)!)
  raw.weak.push('gibtsnicht')
  localStorage.setItem(LAST_RESULT_KEY, JSON.stringify(raw))
  expect(loadLastResult(st, pool)?.weak).toEqual(['leiter'])
  // Frage gibt es nicht mehr: kein Ergebnis
  expect(loadLastResult(st, [pool[0]])).toBeNull()
})
