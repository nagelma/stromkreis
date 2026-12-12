import { taskById } from '../content/tasks'
import type { Question } from './types'

/** Die richtige Antwort als kurzer Text für die Ergebnisseite (je Zeile ein Eintrag). */
export function correctAnswerLines(q: Question): string[] {
  switch (q.type) {
    case 'choice': return q.correct.map(i => q.options[i]?.text ?? 'das Bild')
    case 'truefalse': return [q.correct ? 'Stimmt.' : 'Stimmt nicht.']
    case 'findError': return ['Die Stelle mit dem Fehler.']
    case 'sort': return q.items.map(it => `${it.label}: ${q.buckets[it.bucket]}`)
    case 'match': return q.pairs.map(p => `${typeof p.left === 'string' ? p.left : 'Bild'} – ${p.right}`)
    case 'cloze': return [q.text.replace(/\{(\d+)\}/g, (_, n: string) => q.answers[Number(n)] ?? '…')]
    case 'build': return [`Bauaufgabe: ${taskById(q.taskId)?.title ?? 'Schaltung bauen'}`]
  }
}
