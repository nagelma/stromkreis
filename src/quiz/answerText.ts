import { taskById } from '../content/tasks'
import type { Illustration, Question } from './types'

/** Die richtige Antwort als kurzer Text für die Ergebnisseite (je Zeile ein Eintrag). */
export function correctAnswerLines(q: Question): string[] {
  switch (q.type) {
    case 'choice': return q.correct.map(i => q.options[i]?.text ?? 'das Bild')
    case 'truefalse': return [q.correct ? 'Stimmt.' : 'Stimmt nicht.']
    case 'findError': {
      const label = q.hotspots.find(h => h.id === q.correct)?.label
      return [label ? `Richtige Stelle im Bild: ${label}` : 'Die Stelle mit dem Fehler.']
    }
    case 'sort': return q.items.map(it => `${it.label}: ${q.buckets[it.bucket]}`)
    case 'match': return q.pairs.map(p => `${typeof p.left === 'string' ? p.left : 'Bild'} – ${p.right}`)
    case 'cloze': return [q.text.replace(/\{(\d+)\}/g, (_, n: string) => q.answers[Number(n)] ?? '…')]
    case 'build': return [`Bauaufgabe: ${taskById(q.taskId)?.title ?? 'Schaltung bauen'}`]
  }
}

/** Eine Zeile der richtigen Antwort für die Ergebnisseite: Text, bei Bild-Antworten mit dem Bild dazu. */
export interface AnswerItem { text: string; image?: Illustration }

/** Wie correctAnswerLines, aber Bild-Antworten zeigen ihr Bild (statt „das Bild“), Bauaufgaben ihren Tipp. */
export function correctAnswerItems(q: Question): AnswerItem[] {
  switch (q.type) {
    case 'choice':
      return q.correct.map(i => {
        const o = q.options[i]
        return o?.image ? { text: o.text ?? '', image: o.image } : { text: o?.text ?? '' }
      })
    case 'match':
      return q.pairs.map(p => (typeof p.left === 'string' ? { text: `${p.left} – ${p.right}` } : { text: p.right, image: p.left }))
    case 'build': {
      const task = taskById(q.taskId)
      return [{ text: `Bauaufgabe: ${task?.title ?? 'Schaltung bauen'}` }, ...(task ? [{ text: task.hint }] : [])]
    }
    default:
      return correctAnswerLines(q).map(text => ({ text }))
  }
}
