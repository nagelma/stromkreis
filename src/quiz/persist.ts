import { TOPICS, type TopicId } from '../content/topics'
import type { Answer, LastResult, Prepared, Question, QuizSpec } from './types'

// Ein laufender Test und das letzte Ergebnis überleben ein Neuladen (iPad wirft Web-Apps oft aus dem Speicher).
// Getrennt von `stromkreis.progress`. Alles hier wirft nie: Bei kaputten Daten oder unbekannten Fragen beginnt man neu.

export const QUIZ_RUN_KEY = 'stromkreis.quizRun'
export const LAST_RESULT_KEY = 'stromkreis.lastResult'

interface StoredItem { id: string; optionOrder?: number[]; itemOrder?: number[]; rightOrder?: number[] }
interface StoredRun { v: 1; key: string; items: StoredItem[]; idx: number; answers: Answer[] }
interface StoredResult { v: 1; spec: QuizSpec; items: (StoredItem & { answer: Answer; correct: boolean })[]; score: number; total: number; strong: TopicId[]; weak: TopicId[] }

export function storage(): Storage | undefined {
  try {
    return (globalThis as { localStorage?: Storage }).localStorage
  } catch {
    return undefined
  }
}

/** Kennung eines Tests: Kurztest pro Thema oder Probe-Training */
export const specKey = (s: QuizSpec): string => (s.kind === 'topic' ? `topic:${s.topic}` : 'probe')

const TOPIC_IDS = new Set<string>(TOPICS.map(t => t.id))
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const isPerm = (v: unknown, n: number): v is number[] =>
  Array.isArray(v) && v.length === n && [...v].sort((a, b) => a - b).every((x, i) => x === i)

function read(st: Storage | undefined, key: string): unknown {
  try {
    const raw = st?.getItem(key)
    return raw == null ? null : JSON.parse(raw)
  } catch {
    return null
  }
}

function write(st: Storage | undefined, key: string, value: unknown): void {
  try {
    if (value === null) st?.removeItem(key)
    else st?.setItem(key, JSON.stringify(value))
  } catch {
    // Speicher voll oder gesperrt: dann eben ohne Fortsetzen
  }
}

function toStored(p: Prepared): StoredItem {
  const s: StoredItem = { id: p.q.id }
  if (p.optionOrder) s.optionOrder = p.optionOrder
  if (p.itemOrder) s.itemOrder = p.itemOrder
  if (p.rightOrder) s.rightOrder = p.rightOrder
  return s
}

/** Baut eine gespeicherte Frage wieder auf; null, wenn es die Frage nicht mehr gibt oder die Reihenfolgen nicht passen. */
function fromStored(v: unknown, byId: Map<string, Question>): Prepared | null {
  if (!isObj(v) || typeof v.id !== 'string') return null
  const q = byId.get(v.id)
  if (!q) return null
  const p: Prepared = { q }
  if (q.type === 'choice') { if (!isPerm(v.optionOrder, q.options.length)) return null; p.optionOrder = v.optionOrder }
  if (q.type === 'sort') { if (!isPerm(v.itemOrder, q.items.length)) return null; p.itemOrder = v.itemOrder }
  if (q.type === 'match') { if (!isPerm(v.rightOrder, q.pairs.length)) return null; p.rightOrder = v.rightOrder }
  return p
}

function fromStoredList(v: unknown, pool: Question[]): Prepared[] | null {
  if (!Array.isArray(v) || v.length === 0) return null
  const byId = new Map(pool.map(q => [q.id, q]))
  const out = v.map(x => fromStored(x, byId))
  return out.every((p): p is Prepared => p !== null) ? out : null
}

export function saveQuizRun(st: Storage | undefined, key: string, items: Prepared[], idx: number, answers: Answer[]): void {
  const run: StoredRun = { v: 1, key, items: items.map(toStored), idx, answers: answers.slice(0, idx) }
  write(st, QUIZ_RUN_KEY, run)
}

export function clearQuizRun(st: Storage | undefined): void {
  write(st, QUIZ_RUN_KEY, null)
}

/** Der gespeicherte Durchgang für diesen Test, oder null (dann beginnt ein neuer). */
export function loadQuizRun(st: Storage | undefined, key: string, pool: Question[]): { items: Prepared[]; idx: number; answers: Answer[] } | null {
  const d = read(st, QUIZ_RUN_KEY)
  if (!isObj(d) || d.v !== 1 || d.key !== key) return null
  const items = fromStoredList(d.items, pool)
  if (!items) return null
  const idx = d.idx
  if (typeof idx !== 'number' || !Number.isInteger(idx) || idx < 0 || idx >= items.length) return null
  if (!Array.isArray(d.answers) || d.answers.length !== idx || d.answers.some(a => a === null || a === undefined)) return null
  return { items, idx, answers: d.answers as Answer[] }
}

export function saveLastResult(st: Storage | undefined, r: LastResult): void {
  const stored: StoredResult = {
    v: 1, spec: r.spec, score: r.score, total: r.total, strong: r.strong, weak: r.weak,
    items: r.items.map(i => ({ ...toStored(i.item), answer: i.answer, correct: i.correct })),
  }
  write(st, LAST_RESULT_KEY, stored)
}

export function loadLastResult(st: Storage | undefined, pool: Question[]): LastResult | null {
  const d = read(st, LAST_RESULT_KEY)
  if (!isObj(d) || d.v !== 1 || !isObj(d.spec)) return null
  const spec = d.spec
  let s: QuizSpec
  if (spec.kind === 'probe') s = { kind: 'probe' }
  else if (spec.kind === 'topic' && typeof spec.topic === 'string' && TOPIC_IDS.has(spec.topic)) s = { kind: 'topic', topic: spec.topic as TopicId }
  else return null
  if (!Number.isFinite(d.score) || !Number.isFinite(d.total) || !Array.isArray(d.strong) || !Array.isArray(d.weak)) return null
  const prepared = fromStoredList(d.items, pool)
  if (!prepared || !Array.isArray(d.items)) return null
  const raw = d.items as unknown[]
  if (!raw.every(x => isObj(x) && typeof x.correct === 'boolean' && x.answer !== undefined)) return null
  const topics = (v: unknown[]) => v.filter((t): t is TopicId => typeof t === 'string' && TOPIC_IDS.has(t))
  return {
    spec: s, score: d.score as number, total: d.total as number, strong: topics(d.strong), weak: topics(d.weak),
    items: prepared.map((item, i) => {
      const x = raw[i] as { answer: Answer; correct: boolean }
      return { item, answer: x.answer, correct: x.correct }
    }),
  }
}
