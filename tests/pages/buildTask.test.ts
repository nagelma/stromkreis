import { fireEvent, render, screen } from '@testing-library/svelte'
import BuildTask from '../../src/pages/BuildTask.svelte'

test('„Fertig, prüfen!“ scrollt die Rückmeldung ins Bild, ebenso der Tipp', async () => {
  const spy = vi.fn()
  const orig = Element.prototype.scrollIntoView
  Element.prototype.scrollIntoView = spy
  try {
    render(BuildTask, { taskId: 'stromkreis-1' })
    await fireEvent.click(screen.getByRole('button', { name: /Fertig, prüfen!/ }))
    await vi.waitFor(() => expect(spy).toHaveBeenCalled())
    const target = spy.mock.contexts[0] as HTMLElement
    expect(target.classList.contains('result')).toBe(true)
    expect(target.textContent).not.toBe('')
    await fireEvent.click(screen.getByRole('button', { name: /Tipp/ }))
    await vi.waitFor(() => expect(spy).toHaveBeenCalledTimes(2))
    expect((spy.mock.contexts[1] as HTMLElement).classList.contains('hint')).toBe(true)
  } finally {
    Element.prototype.scrollIntoView = orig
    localStorage.clear()
  }
})
