import type { TopicId } from './topics'
import type { Question } from '../quiz/types'
import type { Lesson } from './lessons/types'
import { bauteileLesson } from './lessons/bauteile'
import { leiterLesson } from './lessons/leiter'
import { schaltplanLesson } from './lessons/schaltplan'
import { schaltungenLesson } from './lessons/schaltungen'
import { schalterLesson } from './lessons/schalter'
import { stromkreisLesson } from './lessons/stromkreis'
import { bauteileQuestions } from './questions/bauteile'
import { leiterQuestions } from './questions/leiter'
import { schaltplanQuestions } from './questions/schaltplan'
import { schaltungenQuestions } from './questions/schaltungen'
import { schalterQuestions } from './questions/schalter'
import { stromkreisQuestions } from './questions/stromkreis'

export type { Lesson, Block } from './lessons/types'

export const QUESTIONS: Question[] = [...stromkreisQuestions, ...bauteileQuestions, ...leiterQuestions, ...schalterQuestions, ...schaltplanQuestions, ...schaltungenQuestions]
export const LESSONS: Lesson[] = [stromkreisLesson, bauteileLesson, leiterLesson, schalterLesson, schaltplanLesson, schaltungenLesson]

export function lessonFor(t: TopicId): Lesson | undefined {
  return LESSONS.find(l => l.topic === t)
}
