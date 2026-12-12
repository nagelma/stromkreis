import { render, screen, within } from '@testing-library/svelte'
import { QUESTIONS } from '../../src/content/index'
import { taskById } from '../../src/content/tasks'
import Result from '../../src/pages/Result.svelte'
import { lastResult } from '../../src/pages/Quiz.svelte'
import { correctAnswerItems } from '../../src/quiz/answerText'
import type { Question } from '../../src/quiz/types'

const byId = (id: string): Question => QUESTIONS.find(q => q.id === id)!
afterEach(() => { lastResult.value = null; localStorage.removeItem('stromkreis.lastResult') })

function showWrong(...ids: string[]) {
  lastResult.value = {
    spec: { kind: 'probe' }, score: 0, total: ids.length, strong: [], weak: [],
    items: ids.map(id => ({ item: { q: byId(id) }, answer: [], correct: false })),
  }
  render(Result)
}

test('correctAnswerItems: Bild-Antworten bringen ihr Bild mit, Bauaufgaben ihren Tipp', () => {
  const s2 = byId('schaltplan-02')
  expect(correctAnswerItems(s2)).toEqual([{ text: '', image: s2.type === 'choice' ? s2.options[1].image : undefined }])
  const s1 = correctAnswerItems(byId('schaltplan-01'))
  expect(s1.some(a => a.image?.kind === 'svg' && a.text === 'Batterie')).toBe(true)
  const b = byId('schaltungen-11')
  const task = taskById(b.type === 'build' ? b.taskId : '')!
  expect(correctAnswerItems(b).map(a => a.text)).toContain(task.hint)
})

test('Ergebnisseite zeigt bei schaltplan-02 den richtigen Schaltplan statt „das Bild“', () => {
  showWrong('schaltplan-02')
  const card = screen.getByRole('article')
  expect(within(card).queryByText(/das Bild/)).toBeNull()
  expect(within(card).getByRole('img', { name: 'Schaltplan zum Nachbauen' })).toBeInTheDocument()
})

test('Ergebnisseite zeigt bei schaltplan-01 die Schaltzeichen neben den Namen', () => {
  showWrong('schaltplan-01')
  const card = screen.getByRole('article')
  expect(within(card).queryByText(/Bild –/)).toBeNull()
  expect(within(card).getByText('Batterie')).toBeInTheDocument()
  expect(card.querySelectorAll('.answers .svg').length).toBeGreaterThanOrEqual(3)
})
