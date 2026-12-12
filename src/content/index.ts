import type { TopicId } from './topics'
import type { Question } from '../quiz/types'
import type { Lesson } from './lessons/types'

export type { Lesson, Block } from './lessons/types'

// Die Inhalte der Themen kommen in den Inhalts-Tasks hierher.
export const QUESTIONS: Question[] = []
export const LESSONS: Lesson[] = []

export function lessonFor(t: TopicId): Lesson | undefined {
  return LESSONS.find(l => l.topic === t)
}
