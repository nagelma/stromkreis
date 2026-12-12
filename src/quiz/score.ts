import { TOPICS } from '../content/topics'
import type { TopicId } from '../content/topics'
import type { Question } from './types'

export function scoreQuiz(items: { q: Question; correct: boolean }[]): { score: number; total: number; strong: TopicId[]; weak: TopicId[] } {
  const per = new Map<TopicId, { ok: number; n: number }>()
  for (const { q, correct } of items) {
    const e = per.get(q.topic) ?? { ok: 0, n: 0 }
    e.n++
    if (correct) e.ok++
    per.set(q.topic, e)
  }
  const strong: TopicId[] = []
  const weak: TopicId[] = []
  for (const t of TOPICS) {
    const e = per.get(t.id)
    if (!e) continue
    ;(e.ok / e.n >= 0.75 ? strong : weak).push(t.id)
  }
  return { score: items.filter(i => i.correct).length, total: items.length, strong, weak }
}
