import type { TopicId } from './topics'
import type { Question } from '../quiz/types'
import type { Lesson } from './lessons/types'
import { bauteileLesson } from './lessons/bauteile'
import { leiterLesson } from './lessons/leiter'
import { schalterLesson } from './lessons/schalter'
import { stromkreisLesson } from './lessons/stromkreis'
import { bauteileQuestions } from './questions/bauteile'
import { leiterQuestions } from './questions/leiter'
import { schalterQuestions } from './questions/schalter'
import { stromkreisQuestions } from './questions/stromkreis'

export type { Lesson, Block } from './lessons/types'

export const QUESTIONS: Question[] = [...stromkreisQuestions, ...bauteileQuestions, ...leiterQuestions, ...schalterQuestions]
export const LESSONS: Lesson[] = [stromkreisLesson, bauteileLesson, leiterLesson, schalterLesson]

export function lessonFor(t: TopicId): Lesson | undefined {
  return LESSONS.find(l => l.topic === t)
}
