import type { TopicId } from './topics'
import type { Question } from '../quiz/types'
import type { Lesson } from './lessons/types'
import { bauteileLesson } from './lessons/bauteile'
import { leiterLesson } from './lessons/leiter'
import { schaltplanLesson } from './lessons/schaltplan'
import { schaltungenLesson } from './lessons/schaltungen'
import { schalterLesson } from './lessons/schalter'
import { gefahrenLesson } from './lessons/gefahren'
import { alltagLesson } from './lessons/alltag'
import { energieLesson } from './lessons/energie'
import { stromkreisLesson } from './lessons/stromkreis'
import { bauteileQuestions } from './questions/bauteile'
import { leiterQuestions } from './questions/leiter'
import { schaltplanQuestions } from './questions/schaltplan'
import { schaltungenQuestions } from './questions/schaltungen'
import { schalterQuestions } from './questions/schalter'
import { gefahrenQuestions } from './questions/gefahren'
import { alltagQuestions } from './questions/alltag'
import { energieQuestions } from './questions/energie'
import { stromkreisQuestions } from './questions/stromkreis'

export type { Lesson, Block } from './lessons/types'

export const QUESTIONS: Question[] = [...stromkreisQuestions, ...bauteileQuestions, ...leiterQuestions, ...schalterQuestions, ...schaltplanQuestions, ...schaltungenQuestions, ...gefahrenQuestions, ...alltagQuestions, ...energieQuestions]
export const LESSONS: Lesson[] = [stromkreisLesson, bauteileLesson, leiterLesson, schalterLesson, schaltplanLesson, schaltungenLesson, gefahrenLesson, alltagLesson, energieLesson]

export function lessonFor(t: TopicId): Lesson | undefined {
  return LESSONS.find(l => l.topic === t)
}
