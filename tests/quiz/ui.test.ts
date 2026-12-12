import { fireEvent, render, screen, within } from '@testing-library/svelte'
import { nearestHotspot } from '../../src/quiz/hotspot'
import { correctAnswerLines } from '../../src/quiz/answerText'
import ChoiceQ from '../../src/quiz/ui/ChoiceQ.svelte'
import ClozeQ from '../../src/quiz/ui/ClozeQ.svelte'
import MatchQ from '../../src/quiz/ui/MatchQ.svelte'
import SortQ from '../../src/quiz/ui/SortQ.svelte'
import type { Prepared, Question } from '../../src/quiz/types'

const base = { id: 'x', topic: 'stromkreis' as const, prompt: 'Frage?', explain: 'Darum.' }
const choice = (correct: number[]): Question => ({
  ...base, type: 'choice', correct, options: [{ text: 'Null' }, { text: 'Eins' }, { text: 'Zwei' }],
})

test('ChoiceQ meldet Original-Indizes trotz gemischter Reihenfolge', async () => {
  const onanswer = vi.fn()
  const item: Prepared = { q: choice([2]), optionOrder: [2, 0, 1] }
  render(ChoiceQ, { item, onanswer })
  const opts = screen.getAllByRole('button', { pressed: false })
  expect(opts[0]).toHaveTextContent('Zwei')
  const next = screen.getByRole('button', { name: 'Weiter' })
  expect(next).toBeDisabled()
  await fireEvent.click(opts[0])
  await fireEvent.click(next)
  expect(onanswer).toHaveBeenCalledWith([2])
})

test('ChoiceQ mit mehreren richtigen zeigt „Kreuze alle richtigen an“', async () => {
  const onanswer = vi.fn()
  render(ChoiceQ, { item: { q: choice([0, 2]), optionOrder: [1, 2, 0] }, onanswer })
  expect(screen.getByText('Kreuze alle richtigen an.')).toBeInTheDocument()
  await fireEvent.click(screen.getByRole('button', { name: 'Zwei' }))
  await fireEvent.click(screen.getByRole('button', { name: 'Null' }))
  await fireEvent.click(screen.getByRole('button', { name: 'Weiter' }))
  expect(onanswer).toHaveBeenCalledWith([0, 2])
})

test('ChoiceQ mit einer richtigen zeigt den Hinweis nicht', () => {
  render(ChoiceQ, { item: { q: choice([1]) }, onanswer: () => {} })
  expect(screen.queryByText('Kreuze alle richtigen an.')).not.toBeInTheDocument()
})

test('ClozeQ: Lücke antippen, dann Wort antippen füllt die Lücke; Weiter erst, wenn alle Lücken gefüllt', async () => {
  const onanswer = vi.fn()
  const q: Question = { ...base, type: 'cloze', text: 'Der {0} fließt durch den {1}.', choices: ['Strom', 'Kreis', 'Hund'], answers: ['Strom', 'Kreis'] }
  render(ClozeQ, { item: { q }, onanswer })
  const next = screen.getByRole('button', { name: 'Weiter' })
  expect(next).toBeDisabled()
  const gaps = screen.getAllByRole('button', { name: 'Lücke' })
  expect(gaps).toHaveLength(2)
  await fireEvent.click(gaps[1])
  await fireEvent.click(screen.getByRole('button', { name: 'Kreis' }))
  expect(gaps[1]).toHaveTextContent('Kreis')
  expect(next).toBeDisabled()
  await fireEvent.click(gaps[0])
  await fireEvent.click(screen.getByRole('button', { name: 'Strom' }))
  expect(next).toBeEnabled()
  await fireEvent.click(next)
  expect(onanswer).toHaveBeenCalledWith(['Strom', 'Kreis'])
})

test('SortQ: Weiter erst, wenn alle Gegenstände einsortiert sind', async () => {
  const onanswer = vi.fn()
  const q: Question = {
    ...base, type: 'sort', buckets: ['Leiter', 'Nichtleiter'],
    items: [{ label: 'Nagel', bucket: 0 }, { label: 'Holz', bucket: 1 }],
  }
  render(SortQ, { item: { q, itemOrder: [1, 0] }, onanswer })
  const next = screen.getByRole('button', { name: 'Weiter' })
  expect(next).toBeDisabled()
  await fireEvent.click(screen.getByRole('button', { name: 'Holz' }))
  await fireEvent.click(screen.getByRole('button', { name: 'Nichtleiter' }))
  expect(next).toBeDisabled()
  await fireEvent.click(screen.getByRole('button', { name: 'Nagel' }))
  await fireEvent.click(screen.getByRole('button', { name: 'Leiter' }))
  expect(next).toBeEnabled()
  await fireEvent.click(next)
  expect(onanswer).toHaveBeenCalledWith([0, 1])
})

test('MatchQ meldet das rechte Ziel je linkem Eintrag in Original-Indizes', async () => {
  const onanswer = vi.fn()
  const q: Question = { ...base, type: 'match', pairs: [{ left: 'A', right: 'Anna' }, { left: 'B', right: 'Ben' }] }
  render(MatchQ, { item: { q, rightOrder: [1, 0] }, onanswer })
  const next = screen.getByRole('button', { name: 'Weiter' })
  await fireEvent.click(screen.getByRole('button', { name: /Ben/ }))
  await fireEvent.click(screen.getByRole('button', { name: /^.*A$/ }))
  expect(next).toBeDisabled()
  await fireEvent.click(screen.getByRole('button', { name: /^.*B$/ }))
  await fireEvent.click(screen.getByRole('button', { name: /Anna/ }))
  expect(next).toBeEnabled()
  await fireEvent.click(next)
  expect(onanswer).toHaveBeenCalledWith([1, 0])
})

test('nearestHotspot wählt den nächsten Hotspot im Radius, sonst nichts', () => {
  const hs = [{ id: 'a', x: 100, y: 100, r: 60 }, { id: 'b', x: 160, y: 100, r: 60 }]
  expect(nearestHotspot(hs, 90, 100)?.id).toBe('a')
  expect(nearestHotspot(hs, 150, 100)?.id).toBe('b')
  expect(nearestHotspot(hs, 600, 600)).toBeNull()
})

test('correctAnswerLines beschreibt die richtige Antwort', () => {
  expect(correctAnswerLines(choice([2, 0]))).toEqual(['Zwei', 'Null'])
  expect(correctAnswerLines({ ...base, type: 'truefalse', correct: false })).toEqual(['Stimmt nicht.'])
  expect(correctAnswerLines({ ...base, type: 'cloze', text: '{1} und {0}', choices: ['a', 'b'], answers: ['a', 'b'] })).toEqual(['b und a'])
  const img = { kind: 'svg', name: 'gluehlampe' } as const
  const fe = (label?: string): Question => ({ ...base, type: 'findError', image: img, hotspots: [{ id: 'a', label, x: 1, y: 1, r: 60 }], correct: 'a' })
  expect(correctAnswerLines(fe('Gummiband'))).toEqual(['Richtige Stelle im Bild: Gummiband'])
  expect(correctAnswerLines(fe())).toEqual(['Die Stelle mit dem Fehler.'])
})

test('SortQ: nach einem Ziehen wird der nächste echte Tipp nicht verschluckt', async () => {
  const q: Question = {
    ...base, type: 'sort', buckets: ['Leiter', 'Nichtleiter'],
    items: [{ label: 'Nagel', bucket: 0 }, { label: 'Holz', bucket: 1 }],
  }
  render(SortQ, { item: { q }, onanswer: () => {} })
  const basket = screen.getByRole('group', { name: 'Leiter' })
  document.elementFromPoint = () => basket
  const nagel = screen.getByRole('button', { name: 'Nagel' })
  await fireEvent.pointerDown(nagel, { clientX: 0, clientY: 0, isPrimary: true, pointerId: 1 })
  await fireEvent.pointerMove(nagel, { clientX: 60, clientY: 60, isPrimary: true, pointerId: 1 })
  await fireEvent.pointerUp(nagel, { clientX: 60, clientY: 60, isPrimary: true, pointerId: 1 })
  await new Promise(r => setTimeout(r, 0))
  // Nagel liegt jetzt im Korb; der Knopf wurde ersetzt, es kam kein click. Ein Tipp auf Holz muss zählen.
  const holz = screen.getByRole('button', { name: 'Holz' })
  await fireEvent.click(holz)
  expect(holz).toHaveAttribute('aria-pressed', 'true')
})

test('SortQ: der ganze Korb nimmt den angetippten Gegenstand an; ein Gegenstand im Korb lässt sich wieder antippen', async () => {
  const q: Question = {
    ...base, type: 'sort', buckets: ['Leiter', 'Nichtleiter'],
    items: [{ label: 'Nagel', bucket: 0 }, { label: 'Holz', bucket: 1 }],
  }
  render(SortQ, { item: { q }, onanswer: () => {} })
  const basket = screen.getByRole('group', { name: 'Leiter' })
  await fireEvent.click(screen.getByRole('button', { name: 'Nagel' }))
  await fireEvent.click(basket.querySelector('ul')!)
  const placed = within(basket).getByRole('button', { name: 'Nagel' })
  await fireEvent.click(placed)
  expect(within(basket).getByRole('button', { name: 'Nagel' })).toHaveAttribute('aria-pressed', 'true')
  await fireEvent.click(screen.getByRole('group', { name: 'Nichtleiter' }))
  expect(within(screen.getByRole('group', { name: 'Nichtleiter' })).getByRole('button', { name: 'Nagel' })).toBeInTheDocument()
})
