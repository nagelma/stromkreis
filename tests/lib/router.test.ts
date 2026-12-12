import { parseHash, hrefFor, type Route } from '../../src/lib/router.svelte'

test('parst alle Routen', () => {
  expect(parseHash('#/')).toEqual({ name: 'home' })
  expect(parseHash('#/lernen/leiter')).toEqual({ name: 'lesson', topic: 'leiter' })
  expect(parseHash('#/bauen/schalter-1')).toEqual({ name: 'buildTask', taskId: 'schalter-1' })
  expect(parseHash('#/testen/probe')).toEqual({ name: 'quizProbe' })
  expect(parseHash('#/testen/gefahren')).toEqual({ name: 'quizTopic', topic: 'gefahren' })
  expect(parseHash('#/lernen/quatsch')).toEqual({ name: 'home' })
  expect(parseHash('')).toEqual({ name: 'home' })
  expect(parseHash('#/bauen/%E0%A4%A')).toEqual({ name: 'home' })
})

test('hrefFor ist die Umkehrung von parseHash', () => {
  for (const r of [
    { name: 'home' }, { name: 'learn' }, { name: 'lesson', topic: 'schalter' }, { name: 'build' },
    { name: 'buildTask', taskId: 'a b/c' }, { name: 'tests' }, { name: 'quizProbe' }, { name: 'result' },
  ] as Route[])
    expect(parseHash(hrefFor(r))).toEqual(r)
})
