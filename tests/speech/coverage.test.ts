import { fireEvent, render, screen, within } from '@testing-library/svelte'
import LessonBlock from '../../src/ui/LessonBlock.svelte'
import Result from '../../src/pages/Result.svelte'
import { lastResult } from '../../src/pages/Quiz.svelte'
import ClozeQ from '../../src/quiz/ui/ClozeQ.svelte'
import SortQ from '../../src/quiz/ui/SortQ.svelte'
import MatchQ from '../../src/quiz/ui/MatchQ.svelte'
import type { Question } from '../../src/quiz/types'

const spoken = vi.hoisted(() => [] as string[])
vi.mock('../../src/speech/speech', () => ({
  speech: { available: () => true, onChange: () => {}, speak: (t: string) => { spoken.push(t) }, stop: () => {} },
}))

beforeEach(() => { spoken.length = 0 })
afterEach(() => { lastResult.value = null; localStorage.removeItem('stromkreis.lastResult') })

const base = { id: 'x', topic: 'stromkreis' as const, prompt: 'Frage?', explain: 'Darum.' }
const readAll = async () => {
  const btns = screen.getAllByRole('button', { name: 'Vorlesen' })
  for (const b of btns) await fireEvent.click(b)
  return spoken.join(' | ')
}

test('Liste in der Lernseite hat einen Vorlese-Knopf für alle Punkte; doppelte Punkte stürzen nicht ab', async () => {
  render(LessonBlock, { block: { type: 'list', items: ['Nie an die Steckdose.', 'Nie an die Steckdose.', 'Nasse Hände weg'] } })
  expect(screen.getAllByRole('listitem')).toHaveLength(3)
  const text = await readAll()
  expect(text).toContain('Nie an die Steckdose.')
  expect(text).toContain('Nasse Hände weg')
})

test('Beispiel-Kasten hat einen Vorlese-Knopf', async () => {
  render(LessonBlock, { block: { type: 'beispiel', text: 'Die Taschenlampe.' } })
  expect(screen.getByText('Beispiel:')).toBeTruthy()
  expect(await readAll()).toContain('Beispiel: Die Taschenlampe.')
})

test('Bildunterschrift hat einen Vorlese-Knopf', async () => {
  render(LessonBlock, { block: { type: 'figure', image: { kind: 'svg', name: 'warnschild' }, caption: 'Vorsicht, Strom!' } })
  expect(await readAll()).toContain('Vorsicht, Strom!')
})

test('Ergebniskarte liest Frage, richtige Antwort und Erklärung vor', async () => {
  const q: Question = { ...base, type: 'truefalse', correct: false, prompt: 'Holz leitet.', explain: 'Holz ist ein Nichtleiter.' }
  lastResult.value = { spec: { kind: 'probe' }, score: 0, total: 1, strong: [], weak: [], items: [{ item: { q }, answer: true, correct: false }] }
  render(Result)
  await fireEvent.click(within(screen.getByRole('article')).getByRole('button', { name: 'Vorlesen' }))
  expect(spoken.at(-1)).toContain('Holz leitet.')
  expect(spoken.at(-1)).toContain('Stimmt nicht.')
  expect(spoken.at(-1)).toContain('Holz ist ein Nichtleiter.')
})

test('Lückentext liest die Wörter vor', async () => {
  const q: Question = { ...base, type: 'cloze', text: 'Der {0} fließt.', choices: ['Strom', 'Hund'], answers: ['Strom'] }
  render(ClozeQ, { item: { q }, onanswer: () => {} })
  const text = await readAll()
  expect(text).toContain('Strom')
  expect(text).toContain('Hund')
})

test('Sortieren liest Körbe und Gegenstände vor', async () => {
  const q: Question = { ...base, type: 'sort', buckets: ['Leiter', 'Nichtleiter'], items: [{ label: 'Nagel', bucket: 0 }, { label: 'Holz', bucket: 1 }] }
  render(SortQ, { item: { q }, onanswer: () => {} })
  const text = await readAll()
  for (const w of ['Leiter', 'Nichtleiter', 'Nagel', 'Holz']) expect(text).toContain(w)
})

test('Zuordnen liest linke Texte und rechte Namen vor', async () => {
  const q: Question = { ...base, type: 'match', pairs: [{ left: 'Kreis mit Kreuz', right: 'Lampe' }, { left: 'Zwei Striche', right: 'Batterie' }, { left: 'Schräge Linie', right: 'Schalter offen' }] }
  render(MatchQ, { item: { q }, onanswer: () => {} })
  const text = await readAll()
  for (const w of ['Kreis mit Kreuz', 'Lampe', 'Batterie', 'Schalter offen']) expect(text).toContain(w)
})
