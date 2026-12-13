import { drawQuiz } from '../../src/quiz/draw'
import { PROBE_TOPICS, PROBE_SIZE, TOPIC_QUIZ_SIZE } from '../../src/quiz/types'
import type { Question } from '../../src/quiz/types'
import { mulberry32 } from '../../src/lib/rng'
import { build, poolFor, tf } from './helpers'

test('Probe-Größe: je 2 Fragen für jedes Thema', () => {
  expect(PROBE_SIZE).toBe(2 * PROBE_TOPICS.length)
})

const ids = (p: { q: Question }[]) => p.map(x => x.q.id)

test('Probe: 18 Fragen, je 2 pro Thema, keine doppelt, max. 1 build', () => {
  const pool = [...poolFor(PROBE_TOPICS, 5), ...PROBE_TOPICS.map(t => build(`b-${t}`, t))]
  for (let seed = 1; seed <= 30; seed++) {
    const r = drawQuiz(pool, { kind: 'probe' }, mulberry32(seed), [])
    expect(r).toHaveLength(PROBE_SIZE)
    expect(new Set(ids(r)).size).toBe(PROBE_SIZE)
    for (const t of PROBE_TOPICS) expect(r.filter(x => x.q.topic === t)).toHaveLength(2)
    expect(r.filter(x => x.q.type === 'build').length).toBeLessThanOrEqual(1)
  }
})

test('Probe: Thema mit nur einer Frage liefert eine, nie Duplikate', () => {
  const pool = [...poolFor(PROBE_TOPICS.slice(1), 3), tf('only', PROBE_TOPICS[0])]
  const r = drawQuiz(pool, { kind: 'probe' }, mulberry32(3), [])
  expect(r).toHaveLength(PROBE_SIZE - 1)
  expect(new Set(ids(r)).size).toBe(PROBE_SIZE - 1)
})

test('Probe ist nicht nach Themen gruppiert', () => {
  const pool = poolFor(PROBE_TOPICS, 4)
  const grouped = (seed: number) => {
    const t = drawQuiz(pool, { kind: 'probe' }, mulberry32(seed), []).map(x => x.q.topic)
    return t.every((x, i) => i % 2 === 1 || x === t[i + 1])
  }
  expect([1, 2, 3, 4, 5, 6].some(s => !grouped(s))).toBe(true)
})

test('Kurztest: 6 Fragen aus dem Thema, max. 1 build', () => {
  const pool = [...poolFor(['leiter', 'schalter'], 8), build('b1', 'leiter'), build('b2', 'leiter')]
  for (let seed = 1; seed <= 20; seed++) {
    const r = drawQuiz(pool, { kind: 'topic', topic: 'leiter' }, mulberry32(seed), [])
    expect(r).toHaveLength(TOPIC_QUIZ_SIZE)
    expect(r.every(x => x.q.topic === 'leiter')).toBe(true)
    expect(new Set(ids(r)).size).toBe(TOPIC_QUIZ_SIZE)
    expect(r.filter(x => x.q.type === 'build').length).toBeLessThanOrEqual(1)
  }
})

test('verschiedene Seeds ergeben verschiedene Reihenfolgen', () => {
  const pool = poolFor(['leiter'], 12)
  const seen = new Set<string>()
  for (let s = 1; s <= 10; s++) seen.add(ids(drawQuiz(pool, { kind: 'topic', topic: 'leiter' }, mulberry32(s), [])).join())
  expect(seen.size).toBeGreaterThan(1)
})

test('kürzlich gestellte Fragen werden gemieden, solange genug andere da sind', () => {
  const pool = poolFor(['leiter'], 9)
  const recent = pool.slice(0, 6).map(q => q.id)
  const r = ids(drawQuiz(pool, { kind: 'topic', topic: 'leiter' }, mulberry32(5), recent))
  expect(r).toHaveLength(6)
  for (const id of pool.slice(6).map(q => q.id)) expect(r).toContain(id)
  expect(r.filter(id => recent.includes(id))).toHaveLength(3)
  expect(new Set(r).size).toBe(6)
  // genug nicht-kürzliche: keine kürzliche dabei
  const r2 = ids(drawQuiz(pool, { kind: 'topic', topic: 'leiter' }, mulberry32(5), pool.slice(0, 3).map(q => q.id)))
  expect(r2.some(id => pool.slice(0, 3).some(q => q.id === id))).toBe(false)
})

test('zu kleiner Pool: so viele wie möglich, keine doppelt', () => {
  const pool = poolFor(['leiter'], 4)
  const r = drawQuiz([...pool, pool[0]], { kind: 'topic', topic: 'leiter' }, mulberry32(1), [pool[1].id])
  expect(r).toHaveLength(4)
  expect(new Set(ids(r)).size).toBe(4)
})

test('optionOrder, itemOrder, rightOrder sind Permutationen', () => {
  const choice: Question = { id: 'c', topic: 'leiter', type: 'choice', prompt: 'p', explain: 'e', options: [{ text: 'a' }, { text: 'b' }, { text: 'c' }, { text: 'd' }], correct: [1] }
  const sort: Question = { id: 's', topic: 'leiter', type: 'sort', prompt: 'p', explain: 'e', buckets: ['x', 'y'], items: [{ label: 'a', bucket: 0 }, { label: 'b', bucket: 1 }, { label: 'c', bucket: 0 }] }
  const match: Question = { id: 'm', topic: 'leiter', type: 'match', prompt: 'p', explain: 'e', pairs: [{ left: 'a', right: 'A' }, { left: 'b', right: 'B' }] }
  const r = drawQuiz([choice, sort, match, tf('t', 'leiter')], { kind: 'topic', topic: 'leiter' }, mulberry32(9), [])
  const get = (id: string) => r.find(x => x.q.id === id)!
  const isPerm = (a: number[] | undefined, n: number) => !!a && [...a].sort().join() === Array.from({ length: n }, (_, i) => i).join()
  expect(isPerm(get('c').optionOrder, 4)).toBe(true)
  expect(isPerm(get('s').itemOrder, 3)).toBe(true)
  expect(isPerm(get('m').rightOrder, 2)).toBe(true)
  expect(get('t').optionOrder).toBeUndefined()
})
