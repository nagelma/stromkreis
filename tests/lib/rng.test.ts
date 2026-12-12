import { mulberry32, shuffle } from '../../src/lib/rng'

test('mulberry32 ist deterministisch', () => {
  const a = mulberry32(42), b = mulberry32(42)
  expect([a(), a()]).toEqual([b(), b()])
})

test('shuffle verändert das Original nicht und behält alle Elemente', () => {
  const src = [1, 2, 3, 4, 5]
  const out = shuffle(src, mulberry32(1))
  expect(src).toEqual([1, 2, 3, 4, 5])
  expect([...out].sort()).toEqual(src)
})
