import { screwedIn, taskById } from '../tasks/checks'
import type { Circuit } from '../sim/types'
import type { Answer, Question } from './types'

const isNumArr = (a: unknown): a is number[] => Array.isArray(a) && a.every(x => typeof x === 'number')
const isStrArr = (a: unknown): a is string[] => Array.isArray(a) && a.every(x => typeof x === 'string')

export function evaluate(q: Question, a: Answer): boolean {
  try {
    switch (q.type) {
      case 'choice': {
        if (!isNumArr(a)) return false
        const got = new Set(a)
        const want = new Set(q.correct)
        return got.size === want.size && [...want].every(i => got.has(i))
      }
      case 'truefalse': return typeof a === 'boolean' && a === q.correct
      case 'findError': return typeof a === 'string' && a !== '' && a === q.correct
      case 'sort':
        return isNumArr(a) && a.length === q.items.length && q.items.every((it, i) => a[i] === it.bucket)
      case 'match':
        return isNumArr(a) && a.length === q.pairs.length && a.every((v, i) => v === i)
      case 'cloze':
        return isStrArr(a) && a.length === q.answers.length && q.answers.every((s, i) => a[i] === s)
      case 'build': {
        if (!a || typeof a !== 'object' || Array.isArray(a)) return false
        const task = taskById(q.taskId)
        // Im Quiz gibt es keine Rückmeldung: bewertet wird der Aufbau, ein versehentlich herausgedrehtes Lämpchen zählt nicht.
        return task ? task.check(screwedIn(a as Circuit)).ok === true : false
      }
    }
  } catch {
    return false
  }
  return false
}
