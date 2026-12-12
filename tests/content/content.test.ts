import { describe, expect, test } from 'vitest'
import { LESSONS, QUESTIONS, lessonFor } from '../../src/content/index'
import { ILLUSTRATIONS } from '../../src/content/illustrations'
import { taskById } from '../../src/content/tasks'
import { TOPICS, type TopicId } from '../../src/content/topics'
import { PROBE_TOPICS } from '../../src/quiz/types'
import { LIT_THRESHOLD } from '../../src/sim/constants'
import { simulate } from '../../src/sim/simulate'
import type { Illustration, Question } from '../../src/quiz/types'

// Jeder Inhalts-Task trägt seine Themen hier ein; Task 14 entfernt den Filter.
const CONTENT_DONE: TopicId[] = []
const ALL_DONE = CONTENT_DONE.length === TOPICS.length

const NON_BUILD_TYPES = 3
const inTopic = (t: TopicId) => QUESTIONS.filter(q => q.topic === t)

test('fertige Themen: Lernseite und genug Fragen in mehreren Aufgabentypen', () => {
  for (const t of CONTENT_DONE) {
    expect(lessonFor(t), t).toBeDefined()
    const qs = inTopic(t)
    if (PROBE_TOPICS.includes(t)) {
      expect(qs.length, t).toBeGreaterThanOrEqual(9)
      expect(new Set(qs.map(q => q.type)).size, t).toBeGreaterThanOrEqual(NON_BUILD_TYPES)
      expect(qs.filter(q => q.type === 'build').length, t).toBeLessThanOrEqual(2)
    } else {
      expect(qs.length, t).toBeGreaterThanOrEqual(5)   // Extra-Thema: kleinere Mindestzahl
    }
  }
})

test('alle Illustrationen sind vorhanden', () => {
  for (const n of ['gluehlampe', 'batterie-pole', 'fassung', 'steckdose', 'schalter-selbstbau', 'kabel-aufbau', 'warnschild'] as const)
    expect(ILLUSTRATIONS[n], n).toBeDefined()
})

describe('Gesamtbestand', () => {
  test.runIf(ALL_DONE)('insgesamt ≥ 63 Fragen; alle 7 Aufgabentypen kommen vor', () => {
    expect(QUESTIONS.length).toBeGreaterThanOrEqual(63)
    expect(new Set(QUESTIONS.map(q => q.type))).toEqual(
      new Set(['choice', 'truefalse', 'findError', 'sort', 'match', 'cloze', 'build']))
  })
  test.runIf(ALL_DONE)('jedes Thema hat eine Lernseite', () => {
    for (const t of TOPICS) expect(lessonFor(t.id)).toBeDefined()
  })
})

test('Fragen-IDs eindeutig, Format <topic>-<nn>', () => {
  const ids = QUESTIONS.map(q => q.id)
  expect(new Set(ids).size).toBe(ids.length)
  for (const q of QUESTIONS) expect(q.id).toMatch(new RegExp(`^${q.topic}-\\d{2}$`))
})

function images(q: Question): Illustration[] {
  const out: Illustration[] = []
  if (q.image) out.push(q.image)
  if (q.type === 'choice') for (const o of q.options) if (o.image) out.push(o.image)
  if (q.type === 'sort') for (const i of q.items) if (i.image) out.push(i.image)
  if (q.type === 'match') for (const p of q.pairs) if (typeof p.left !== 'string') out.push(p.left)
  return out
}

test('jede Frage ist in sich gültig', () => {
  for (const q of QUESTIONS) {
    expect(q.prompt.trim()).not.toBe('')
    expect(q.explain.trim()).not.toBe('')
    for (const img of images(q)) if (img.kind === 'svg') expect(ILLUSTRATIONS[img.name]).toBeDefined()
    switch (q.type) {
      case 'choice':
        expect(q.correct.length).toBeGreaterThan(0)
        for (const i of q.correct) expect(i >= 0 && i < q.options.length && Number.isInteger(i)).toBe(true)
        break
      case 'cloze': {
        const gaps = (q.text.match(/\{n\}/g) ?? []).length
        expect(gaps).toBeGreaterThanOrEqual(1)
        expect(gaps).toBe(q.answers.length)
        for (const a of q.answers) expect(q.choices).toContain(a)
        break
      }
      case 'findError':
        expect(q.hotspots.map(h => h.id)).toContain(q.correct)
        if (q.image.kind === 'circuit') {
          expect(q.image.view).toBe('bild')
          for (const h of q.hotspots) {
            expect(h.x >= 0 && h.x <= 1200 && h.y >= 0 && h.y <= 800).toBe(true)
          }
        }
        break
      case 'build':
        expect(taskById(q.taskId)).toBeDefined()
        break
      case 'sort':
        expect(q.items.some(i => i.bucket === 0)).toBe(true)
        expect(q.items.some(i => i.bucket === 1)).toBe(true)
        break
      case 'match':
        expect(q.pairs.length).toBeGreaterThanOrEqual(3)
        break
    }
  }
})

test('Fragen mit Schaltungsbild und „leuchtet“: Antwort passt zur Simulation', () => {
  for (const q of QUESTIONS) {
    if (!q.simCheck) continue
    expect(q.image?.kind, q.id).toBe('circuit')
    if (q.image?.kind !== 'circuit') continue
    const b = simulate(q.image.circuit).lampBrightness[q.simCheck.lamp] ?? 0
    expect(b > LIT_THRESHOLD, q.id).toBe(q.simCheck.lit)
  }
})

function strings(v: unknown, out: string[] = []): string[] {
  if (typeof v === 'string') out.push(v)
  else if (Array.isArray(v)) for (const x of v) strings(x, out)
  else if (v && typeof v === 'object') for (const x of Object.values(v)) strings(x, out)
  return out
}
const FORBIDDEN = /\bOhm\b|Ampere|\bmA\b|\b\d+\s?A\b/
const VOLT = /\d+(?:,\d+)?\s?V\b/g

test('keine verbotenen Zahlen/Einheiten in Texten', () => {
  for (const s of strings([LESSONS, QUESTIONS])) {
    expect(s, s).not.toMatch(FORBIDDEN)
    for (const m of s.match(VOLT) ?? []) expect(['4,5 V', '230 V'], s).toContain(m.replace(/\s/g, ' '))
  }
})

test('Lernseiten verweisen nur auf existierende Bauaufgaben', () => {
  for (const l of LESSONS) for (const id of l.taskIds) {
    expect(taskById(id), id).toBeDefined()
    expect(taskById(id)?.topic).toBe(l.topic)
  }
})

test('Prüfungen erkennen Fehler (Selbsttest der Prüfregeln)', () => {
  expect('Das sind 3 A.').toMatch(FORBIDDEN)
  expect('Nenn 4,5 V und 230 V'.match(VOLT)).toEqual(['4,5 V', '230 V'])
  expect('9 V'.match(VOLT)).toEqual(['9 V'])
})
