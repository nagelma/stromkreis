import { fireEvent, render, screen } from '@testing-library/svelte'
import { QUESTIONS } from '../../src/content/index'
import { progress } from '../../src/progress/progress.svelte'
import Quiz, { lastResult } from '../../src/pages/Quiz.svelte'
import Result from '../../src/pages/Result.svelte'
import { tf } from './helpers'

// Die Tests brauchen einen leeren Fragenbestand; der echte Bestand wird danach wiederhergestellt.
const REAL = [...QUESTIONS]
beforeEach(() => { QUESTIONS.length = 0 })
afterEach(() => { QUESTIONS.length = 0; QUESTIONS.push(...REAL); lastResult.value = null })

test('Quiz ohne Fragen zeigt freundlichen Hinweis und Zurück-Knopf', () => {
  render(Quiz, { spec: { kind: 'topic', topic: 'stromkreis' } })
  expect(screen.getByText('Hier gibt es noch keine Fragen')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Zurück' })).toBeInTheDocument()
})

test('Quiz: keine Rückmeldung unterwegs, am Ende Ergebnis und gespeicherter Eintrag', async () => {
  QUESTIONS.push(tf('a', 'stromkreis'), tf('b', 'stromkreis'))
  const before = progress.value.quizzes.length
  render(Quiz, { spec: { kind: 'topic', topic: 'stromkreis' } })
  expect(screen.getByText('Frage 1 von 2')).toBeInTheDocument()
  await fireEvent.click(screen.getByRole('button', { name: 'Stimmt' }))
  await fireEvent.click(screen.getByRole('button', { name: 'Weiter' }))
  expect(screen.getByText('Frage 2 von 2')).toBeInTheDocument()
  expect(screen.queryByText(/richtig|falsch/i)).not.toBeInTheDocument()
  await fireEvent.click(screen.getByRole('button', { name: 'Stimmt nicht' }))
  await fireEvent.click(screen.getByRole('button', { name: 'Weiter' }))
  expect(lastResult.value).toMatchObject({ score: 1, total: 2 })
  const rec = progress.value.quizzes.at(-1)
  expect(progress.value.quizzes.length).toBe(before + 1)
  expect(rec).toMatchObject({ kind: 'topic', topic: 'stromkreis', score: 1, total: 2 })
  expect(rec?.questionIds.sort()).toEqual(['a', 'b'])
})

test('Result zeigt Punkte, freundlichen Satz, falsche Frage mit Erklärung – keine Note', () => {
  lastResult.value = {
    spec: { kind: 'probe' }, score: 1, total: 2, strong: [], weak: ['stromkreis'],
    items: [
      { item: { q: tf('a', 'stromkreis') }, answer: true, correct: true },
      { item: { q: { ...tf('b', 'stromkreis'), prompt: 'Zweite?', explain: 'Weil.' } }, answer: false, correct: false },
    ],
  }
  render(Result)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('1 von 2 Punkten')
  expect(screen.getByText('Du bist auf dem Weg – übe die Themen unten nochmal.')).toBeInTheDocument()
  expect(screen.getByText('Zweite?')).toBeInTheDocument()
  expect(screen.getByText('Weil.')).toBeInTheDocument()
  expect(screen.getByText('Stimmt.')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Der einfache Stromkreis/ })).toHaveAttribute('href', '#/lernen/stromkreis')
})

describe('Neuladen mitten im Test', () => {
  afterEach(() => localStorage.removeItem('stromkreis.quizRun'))
  afterEach(() => localStorage.removeItem('stromkreis.lastResult'))

  test('nach Neuladen geht es bei derselben Frage weiter, und am Ende zählen alle Antworten', async () => {
    QUESTIONS.push(tf('a', 'stromkreis'), tf('b', 'stromkreis'), tf('c', 'stromkreis'))
    const first = render(Quiz, { spec: { kind: 'topic', topic: 'stromkreis' } })
    await fireEvent.click(screen.getByRole('button', { name: 'Stimmt' }))
    await fireEvent.click(screen.getByRole('button', { name: 'Weiter' }))
    await fireEvent.click(screen.getByRole('button', { name: 'Stimmt' }))
    await fireEvent.click(screen.getByRole('button', { name: 'Weiter' }))
    const shown = screen.getByRole('heading', { level: 2 }).textContent
    first.unmount()

    render(Quiz, { spec: { kind: 'topic', topic: 'stromkreis' } })
    expect(screen.getByText('Frage 3 von 3')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 }).textContent).toBe(shown)
    const before = progress.value.quizzes.length
    await fireEvent.click(screen.getByRole('button', { name: 'Stimmt' }))
    await fireEvent.click(screen.getByRole('button', { name: 'Weiter' }))
    expect(lastResult.value).toMatchObject({ score: 3, total: 3 })
    expect(progress.value.quizzes.length).toBe(before + 1)
    expect(localStorage.getItem('stromkreis.quizRun')).toBeNull()
  })

  test('ein anderer Test beginnt neu', async () => {
    QUESTIONS.push(tf('a', 'stromkreis'), tf('b', 'stromkreis'), tf('x', 'leiter'), tf('y', 'leiter'))
    const first = render(Quiz, { spec: { kind: 'topic', topic: 'stromkreis' } })
    await fireEvent.click(screen.getByRole('button', { name: 'Stimmt' }))
    await fireEvent.click(screen.getByRole('button', { name: 'Weiter' }))
    first.unmount()
    render(Quiz, { spec: { kind: 'topic', topic: 'leiter' } })
    expect(screen.getByText('Frage 1 von 2')).toBeInTheDocument()
  })

  test('kaputter gespeicherter Durchgang: neuer Test statt Absturz', () => {
    QUESTIONS.push(tf('a', 'stromkreis'), tf('b', 'stromkreis'))
    localStorage.setItem('stromkreis.quizRun', '{"v":1,"key":"topic:stromkreis","items":[{"id":"weg"}],"idx":0,"answers":[]}')
    render(Quiz, { spec: { kind: 'topic', topic: 'stromkreis' } })
    expect(screen.getByText('Frage 1 von 2')).toBeInTheDocument()
  })

  test('Ergebnisseite nach Neuladen zeigt das letzte Ergebnis', async () => {
    QUESTIONS.push(tf('a', 'stromkreis'), { ...tf('b', 'stromkreis'), prompt: 'Zweite?', explain: 'Weil.' })
    render(Quiz, { spec: { kind: 'topic', topic: 'stromkreis' } })
    for (let i = 0; i < 2; i++) {
      await fireEvent.click(screen.getByRole('button', { name: 'Stimmt nicht' }))
      await fireEvent.click(screen.getByRole('button', { name: 'Weiter' }))
    }
    document.body.innerHTML = ''
    lastResult.value = null // Modulspeicher ist nach dem Neuladen leer
    render(Result)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('0 von 2 Punkten')
    expect(screen.getByText('Weil.')).toBeInTheDocument()
  })

  test('Doppeltipp auf das letzte „Weiter“ speichert den Test nur einmal', async () => {
    QUESTIONS.push(tf('a', 'stromkreis'))
    const before = progress.value.quizzes.length
    render(Quiz, { spec: { kind: 'topic', topic: 'stromkreis' } })
    await fireEvent.click(screen.getByRole('button', { name: 'Stimmt' }))
    const next = screen.getByRole('button', { name: 'Weiter' })
    await fireEvent.click(next)
    await fireEvent.click(next)
    expect(progress.value.quizzes.length).toBe(before + 1)
  })
})
