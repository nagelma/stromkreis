import type { TopicId } from './topics'
import type { Question } from '../quiz/types'
import type { Lesson } from './lessons/types'
import { bauteileLesson } from './lessons/bauteile'
import { stromkreisLesson } from './lessons/stromkreis'
import { bauteileQuestions } from './questions/bauteile'
import { stromkreisQuestions } from './questions/stromkreis'

export type { Lesson, Block } from './lessons/types'

export const QUESTIONS: Question[] = [...stromkreisQuestions, ...bauteileQuestions]
export const LESSONS: Lesson[] = [stromkreisLesson, bauteileLesson]

export function lessonFor(t: TopicId): Lesson | undefined {
  return LESSONS.find(l => l.topic === t)
}
