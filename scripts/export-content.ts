// Schreibt alle Lernseiten und Fragen als Markdown für die Durchsicht der Eltern.
// Aufruf: npm run content:export
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { QUESTIONS, LESSONS } from '../src/content/index'
import { TOPICS } from '../src/content/topics'
import { correctAnswerLines } from '../src/quiz/answerText'
import { taskById } from '../src/content/tasks'
import type { Illustration, Question } from '../src/quiz/types'
import type { Block } from '../src/content/lessons/types'

const OUT = 'docs/inhalte-zur-durchsicht.md'

function img(i: Illustration): string {
  return i.kind === 'svg' ? `[Bild: ${i.name}]` : i.view === 'schaltplan' ? '[Schaltplan]' : '[Bild: Schaltung]'
}

function block(b: Block): string {
  switch (b.type) {
    case 'h': return `##### ${b.text}`
    case 'p': return b.text
    case 'merke': return `> **Merke:** ${b.text}`
    case 'figure': return `${img(b.image)} ${b.caption}`
    case 'animation': return `[Animation: ${b.name}]`
    case 'list': return b.items.map(t => `- ${t}`).join('\n')
  }
}

function firstSentence(t: string): string {
  return t.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? t
}

/** Wie correctAnswerLines, aber ohne die allgemeinen Platzhalter bei „findError“ und „build“. */
function exportAnswerLines(q: Question): string[] {
  if (q.type === 'findError') {
    // Die Stellen im Bild haben keine Beschriftung; deshalb der erste Satz der Erklärung als Antwort.
    return [`Richtige Stelle im Bild (laut Erklärung): ${firstSentence(q.explain)}`]
  }
  if (q.type === 'build') {
    const t = taskById(q.taskId)
    if (!t) return [`Bauaufgabe ${q.taskId} (nicht gefunden)`]
    return [`Bauaufgabe „${t.title}“ (${t.id})`, `Aufgabentext für das Kind: ${t.prompt}`, `Tipp für das Kind: ${t.hint}`]
  }
  return correctAnswerLines(q)
}

function questionBody(q: Question): string[] {
  const out: string[] = [`**Frage (${q.type}):** ${q.prompt}`]
  if (q.image) out.push(img(q.image))
  switch (q.type) {
    case 'choice':
      q.options.forEach((o, i) => out.push(`- ${q.correct.includes(i) ? '[richtig] ' : ''}${o.text ?? (o.image ? img(o.image) : '')}`))
      break
    case 'cloze':
      out.push(`Text: ${q.text}`, `Auswahl: ${q.choices.join(', ')}`)
      break
    case 'sort':
      out.push(`Fächer: ${q.buckets.join(' / ')}`)
      break
    case 'match':
      q.pairs.forEach(p => out.push(`- ${typeof p.left === 'string' ? p.left : img(p.left)} – ${p.right}`))
      break
    default:
  }
  out.push('**Richtig:**', ...exportAnswerLines(q).map(l => `- ${l}`), `**Erklärung:** ${q.explain}`)
  return out
}

export function buildMarkdown(): string {
  const lines: string[] = [
    '# Stromkreis-Werkstatt: Inhalte zur Durchsicht',
    '',
    'Diese Datei wird automatisch erzeugt (`npm run content:export`). Bitte hier nichts ändern, sondern in `src/content/…`.',
    `Themen: ${TOPICS.length}, Fragen: ${QUESTIONS.length}.`,
    '',
  ]
  for (const t of TOPICS) {
    lines.push(`## Thema: ${t.title}${t.optional ? ' (zusätzlich)' : ''}`, '')
    const lesson = LESSONS.find(l => l.topic === t.id)
    lines.push('### Lernseite', '')
    if (lesson) lines.push(`**${lesson.title}**`, '', ...lesson.blocks.flatMap(b => [block(b), '']))
    else lines.push('(keine)', '')
    const qs = QUESTIONS.filter(q => q.topic === t.id)
    lines.push(`### Fragen (${qs.length})`, '')
    qs.forEach((q, i) => lines.push(`#### Frage ${i + 1} (${q.id})`, '', ...questionBody(q).flatMap(l => [l, '']).slice(0, -1), ''))
  }
  const md = lines.join('\n')
  const count = (md.match(/^#### Frage \d+ \(/gm) ?? []).length
  const topics = (md.match(/^## Thema: /gm) ?? []).length
  if (topics !== TOPICS.length || count !== QUESTIONS.length) {
    throw new Error(`Export unvollständig: ${topics}/${TOPICS.length} Themen, ${count}/${QUESTIONS.length} Fragen`)
  }
  return md
}

if (!process.env.VITEST) {
  mkdirSync(dirname(OUT), { recursive: true })
  writeFileSync(OUT, buildMarkdown(), 'utf8')
  console.log(`${OUT} geschrieben (${QUESTIONS.length} Fragen, ${TOPICS.length} Themen).`)
}
