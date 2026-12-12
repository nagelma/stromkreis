import type { TopicId } from './topics'
import type { Question } from '../quiz/types'

/** Platzhalter: Task 10 ersetzt das durch die echten Lernseiten. */
export interface Lesson { topic: TopicId; title: string }

export const QUESTIONS: Question[] = []
export const LESSONS: Lesson[] = []

export function lessonFor(t: TopicId): Lesson | undefined {
  return LESSONS.find(l => l.topic === t)
}
