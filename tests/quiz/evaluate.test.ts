import { evaluate } from '../../src/quiz/evaluate'
import type { Answer, Question } from '../../src/quiz/types'
import { directShort, simpleCircuit, twoLampsParallel, twoLampsSeries } from '../sim/fixtures'
import { withLamp } from '../../src/tasks/checks'

const b = { id: 'x', topic: 'leiter' as const, prompt: 'p', explain: 'e' }
const multi: Question = { ...b, type: 'choice', options: [{ text: 'a' }, { text: 'b' }, { text: 'c' }], correct: [0, 2] }
const single: Question = { ...b, type: 'choice', options: [{ text: 'a' }, { text: 'b' }], correct: [1] }

test('evaluate choice: alle und nur die richtigen', () => {
  expect(evaluate(multi, [0, 2])).toBe(true)
  expect(evaluate(multi, [2, 0])).toBe(true)
  expect(evaluate(multi, [0])).toBe(false)
  expect(evaluate(multi, [0, 1, 2])).toBe(false)
  expect(evaluate(multi, [])).toBe(false)
  expect(evaluate(single, [1])).toBe(true)
})

test('evaluate truefalse', () => {
  const q: Question = { ...b, type: 'truefalse', correct: false }
  expect(evaluate(q, false)).toBe(true)
  expect(evaluate(q, true)).toBe(false)
})

test('evaluate findError', () => {
  const q: Question = { ...b, type: 'findError', image: { kind: 'svg', name: 'warnschild' }, hotspots: [{ id: 'h1', x: 0, y: 0, r: 5 }], correct: 'h1' }
  expect(evaluate(q, 'h1')).toBe(true)
  expect(evaluate(q, 'h2')).toBe(false)
  expect(evaluate(q, '')).toBe(false)
})

test('evaluate sort', () => {
  const q: Question = { ...b, type: 'sort', buckets: ['a', 'b'], items: [{ label: 'x', bucket: 0 }, { label: 'y', bucket: 1 }, { label: 'z', bucket: 1 }] }
  expect(evaluate(q, [0, 1, 1])).toBe(true)
  expect(evaluate(q, [0, 1, 0])).toBe(false)
  expect(evaluate(q, [0, 1])).toBe(false)
})

test('evaluate match', () => {
  const q: Question = { ...b, type: 'match', pairs: [{ left: 'a', right: 'A' }, { left: 'b', right: 'B' }, { left: 'c', right: 'C' }] }
  expect(evaluate(q, [0, 1, 2])).toBe(true)
  expect(evaluate(q, [1, 0, 2])).toBe(false)
  expect(evaluate(q, [0, 1])).toBe(false)
})

test('evaluate cloze', () => {
  const q: Question = { ...b, type: 'cloze', text: '{0} und {1}', choices: ['x', 'y', 'z'], answers: ['x', 'y'] }
  expect(evaluate(q, ['x', 'y'])).toBe(true)
  expect(evaluate(q, ['y', 'x'])).toBe(false)
  expect(evaluate(q, ['x'])).toBe(false)
})

test('evaluate build nutzt die Prüfung der Bauaufgabe', () => {
  const q: Question = { ...b, type: 'build', taskId: 'stromkreis-1' }
  expect(evaluate(q, simpleCircuit)).toBe(true)
  expect(evaluate(q, directShort)).toBe(false)
  expect(evaluate(q, { parts: [], wires: [] })).toBe(false)
  expect(evaluate({ ...q, taskId: 'gibt-es-nicht' }, simpleCircuit)).toBe(false)
})

test('falsch geformte Antworten sind falsch und werfen nie', () => {
  const qs: Question[] = [multi, { ...b, type: 'truefalse', correct: true }, { ...b, type: 'build', taskId: 'stromkreis-1' },
    { ...b, type: 'cloze', text: '{0}', choices: ['a'], answers: ['a'] }, { ...b, type: 'match', pairs: [{ left: 'a', right: 'A' }] }]
  for (const q of qs) for (const a of [null, undefined, 5, 'x', {}, [null], [[]]] as unknown as Answer[]) {
    expect(() => evaluate(q, a)).not.toThrow()
    expect(evaluate(q, a)).toBe(false)
  }
})

test('evaluate build bewertet die Schaltung auch mit herausgedrehtem Lämpchen', () => {
  const reihe: Question = { ...b, type: 'build', taskId: 'schaltungen-1' }
  const para: Question = { ...b, type: 'build', taskId: 'schaltungen-2' }
  const single: Question = { ...b, type: 'build', taskId: 'stromkreis-1' }
  expect(evaluate(reihe, withLamp(twoLampsSeries, 'L2', true))).toBe(true)
  expect(evaluate(para, withLamp(twoLampsParallel, 'L1', true))).toBe(true)
  expect(evaluate(single, withLamp(simpleCircuit, 'L1', true))).toBe(true)
})
