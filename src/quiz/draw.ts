import { shuffle } from '../lib/rng'
import type { TopicId } from '../content/topics'
import { PROBE_TOPICS, TOPIC_QUIZ_SIZE } from './types'
import type { Prepared, Question, QuizSpec } from './types'

/** Nimmt bis zu n Fragen: erst nicht-kürzliche, dann kürzliche; höchstens `buildLeft` build-Fragen. */
function pick(cands: Question[], n: number, recent: Set<string>, rng: () => number, buildLeft: { n: number }): Question[] {
  const seen = new Set<string>()
  const unique = cands.filter(q => (seen.has(q.id) ? false : (seen.add(q.id), true)))
  const ordered = [...shuffle(unique.filter(q => !recent.has(q.id)), rng), ...shuffle(unique.filter(q => recent.has(q.id)), rng)]
  const out: Question[] = []
  for (const q of ordered) {
    if (out.length >= n) break
    if (q.type === 'build') {
      if (buildLeft.n <= 0) continue
      buildLeft.n--
    }
    out.push(q)
  }
  return out
}

function perm(n: number, rng: () => number): number[] {
  return shuffle(Array.from({ length: n }, (_, i) => i), rng)
}

function prepare(q: Question, rng: () => number): Prepared {
  switch (q.type) {
    case 'choice': return { q, optionOrder: perm(q.options.length, rng) }
    case 'sort': return { q, itemOrder: perm(q.items.length, rng) }
    case 'match': return { q, rightOrder: perm(q.pairs.length, rng) }
    default: return { q }
  }
}

export function drawQuiz(pool: Question[], spec: QuizSpec, rng: () => number, recentIds: string[]): Prepared[] {
  const recent = new Set(recentIds)
  const buildLeft = { n: 1 }
  let chosen: Question[]
  if (spec.kind === 'topic') {
    chosen = pick(pool.filter(q => q.topic === spec.topic), TOPIC_QUIZ_SIZE, recent, rng, buildLeft)
  } else {
    chosen = []
    const topics: TopicId[] = shuffle(PROBE_TOPICS, rng)
    for (const t of topics) chosen.push(...pick(pool.filter(q => q.topic === t), 2, recent, rng, buildLeft))
    chosen = shuffle(chosen, rng)
  }
  return chosen.map(q => prepare(q, rng))
}
