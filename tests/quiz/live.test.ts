import { render } from '@testing-library/svelte'
import ChoiceQ from '../../src/quiz/ui/ChoiceQ.svelte'
import CircuitImage from '../../src/ui/CircuitImage.svelte'
import { QUESTIONS } from '../../src/content'
import type { Question } from '../../src/quiz/types'

const byId = (id: string): Question => {
  const q = QUESTIONS.find(x => x.id === id)
  if (!q) throw new Error(id)
  return q
}

test('Quizbild verrät nichts: stromkreis-01 (geschlossener Kreis) zeigt kein leuchtendes Lämpchen', () => {
  const { container } = render(ChoiceQ, { item: { q: byId('stromkreis-01') }, onanswer: () => {} })
  expect(container.querySelector('.lamp')).not.toBeNull()
  expect(container.querySelector('.lamp.lit')).toBeNull()
  expect(container.querySelector('.glow')).toBeNull()
})

test('CircuitImage live (Standard) zeigt das leuchtende Lämpchen', () => {
  const q = byId('stromkreis-01')
  if (q.image?.kind !== 'circuit') throw new Error('kein Schaltungsbild')
  const { container } = render(CircuitImage, { circuit: q.image.circuit, view: 'bild' })
  expect(container.querySelector('.lamp.lit')).not.toBeNull()
})

test('CircuitImage live={false} im Schaltplan füllt das Lampensymbol nicht', () => {
  const q = byId('stromkreis-01')
  if (q.image?.kind !== 'circuit') throw new Error('kein Schaltungsbild')
  const { container } = render(CircuitImage, { circuit: q.image.circuit, view: 'schaltplan', live: false })
  const fill = container.querySelector('.lamp .fill') as SVGElement | null
  expect(fill).not.toBeNull()
  expect(fill!.style.opacity).toBe('0')
})

test('Kein Schaltungsbild aus dem Quiz zeigt mit live={false} Licht oder Kurzschluss', () => {
  const withShort = QUESTIONS.filter(x => x.image?.kind === 'circuit')
  expect(withShort.length).toBeGreaterThan(0)
  for (const x of withShort) {
    if (x.image?.kind !== 'circuit') continue
    const { container, unmount } = render(CircuitImage, { circuit: x.image.circuit, view: 'bild', live: false })
    expect(container.querySelector('.battery.short')).toBeNull()
    expect(container.querySelector('.lamp.lit')).toBeNull()
    unmount()
  }
})
