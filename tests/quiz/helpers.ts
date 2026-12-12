import type { Question } from '../../src/quiz/types'
import type { TopicId } from '../../src/content/topics'

export const tf = (id: string, topic: TopicId): Question => ({ id, topic, type: 'truefalse', prompt: 'p', explain: 'e', correct: true })
export const build = (id: string, topic: TopicId): Question => ({ id, topic, type: 'build', prompt: 'p', explain: 'e', taskId: 'stromkreis-1' })
export const poolFor = (topics: TopicId[], n: number): Question[] =>
  topics.flatMap(t => Array.from({ length: n }, (_, i) => tf(`${t}-${i}`, t)))
