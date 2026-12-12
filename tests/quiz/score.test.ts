import { scoreQuiz } from '../../src/quiz/score'
import { tf } from './helpers'

const qa1 = tf('a1', 'stromkreis'), qa2 = tf('a2', 'stromkreis'), qb1 = tf('b1', 'leiter'), qb2 = tf('b2', 'leiter')

test('scoreQuiz teilt in strong und weak', () => {
  expect(scoreQuiz([{ q: qa1, correct: true }, { q: qa2, correct: true }, { q: qb1, correct: false }, { q: qb2, correct: true }]))
    .toEqual({ score: 3, total: 4, strong: ['stromkreis'], weak: ['leiter'] })
})

test('Schwelle 0,75 ist stark; Reihenfolge nach TOPICS; nur vorgekommene Themen', () => {
  const l = ['l1', 'l2', 'l3', 'l4'].map(id => tf(id, 'leiter'))
  const r = scoreQuiz([{ q: qb1, correct: false }, ...l.map((q, i) => ({ q, correct: i < 3 })), { q: qa1, correct: false }])
  expect(r.strong).toEqual([])
  expect(r.weak).toEqual(['stromkreis', 'leiter'])
  const r2 = scoreQuiz(l.map((q, i) => ({ q, correct: i < 3 })))
  expect(r2).toEqual({ score: 3, total: 4, strong: ['leiter'], weak: [] })
  expect(scoreQuiz([])).toEqual({ score: 0, total: 0, strong: [], weak: [] })
})
