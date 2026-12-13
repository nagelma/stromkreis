import type { Circuit } from '../sim/types'
import type { TopicId } from '../content/topics'
import type { IllustrationName } from '../content/illustrations/names'

export type Illustration =
  | { kind: 'circuit'; circuit: Circuit; view: 'bild' | 'schaltplan' }
  | { kind: 'svg'; name: IllustrationName }

interface Base {
  id: string; topic: TopicId; prompt: string; explain: string; image?: Illustration
  /** Nur für „Leuchtet das Lämpchen?“: Die Inhaltsprüfung vergleicht mit der Simulation des Bildes. */
  simCheck?: { lamp: string; lit: boolean }
}

export type Question =
  | (Base & { type: 'choice'; options: { text?: string; image?: Illustration }[]; correct: number[] })
  | (Base & { type: 'truefalse'; correct: boolean })
  | (Base & { type: 'findError'; image: Illustration; hotspots: { id: string; label?: string; x: number; y: number; r: number }[]; correct: string })
  | (Base & { type: 'sort'; buckets: [string, string]; items: { label: string; image?: Illustration; bucket: 0 | 1 }[] })
  | (Base & { type: 'match'; pairs: { left: Illustration | string; right: string }[] })
  | (Base & { type: 'cloze'; text: string; choices: string[]; answers: string[] })
  | (Base & { type: 'build'; taskId: string })

export type Answer = number[] | boolean | string | string[] | Circuit

export interface Prepared { q: Question; optionOrder?: number[]; itemOrder?: number[]; rightOrder?: number[] }

export type QuizSpec = { kind: 'topic'; topic: TopicId } | { kind: 'probe' }

/** Ergebnis eines fertigen Durchgangs, wie es die Ergebnisseite zeigt */
export interface LastResult {
  spec: QuizSpec
  items: { item: Prepared; answer: Answer; correct: boolean }[]
  score: number
  total: number
  strong: TopicId[]
  weak: TopicId[]
}

export const TOPIC_QUIZ_SIZE = 6
export const PROBE_SIZE = 18
export const PROBE_TOPICS: TopicId[] = ['stromkreis', 'bauteile', 'leiter', 'schalter', 'schaltplan', 'schaltungen', 'gefahren', 'alltag', 'energie']
