import { isStandalone, platformHint } from '../../src/lib/standalone'

const mm = (matches: boolean) => (() => ({ matches })) as unknown as Window['matchMedia']

describe('isStandalone', () => {
  test('display-mode standalone', () => {
    expect(isStandalone({ matchMedia: mm(true), navigator: {} })).toBe(true)
  })
  test('navigator.standalone (iOS)', () => {
    expect(isStandalone({ matchMedia: mm(false), navigator: { standalone: true } })).toBe(true)
  })
  test('im Browser-Tab', () => {
    expect(isStandalone({ matchMedia: mm(false), navigator: {} })).toBe(false)
    expect(isStandalone({ matchMedia: mm(false), navigator: { standalone: false } })).toBe(false)
  })
})

describe('platformHint', () => {
  test('iPad und iPadOS (meldet sich als Mac)', () => {
    expect(platformHint('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)', 5)).toBe('ios')
    expect(platformHint('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5)).toBe('ios')
  })
  test('Mac ohne Touch ist other', () => {
    expect(platformHint('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0)).toBe('other')
  })
  test('Android', () => {
    expect(platformHint('Mozilla/5.0 (Linux; Android 14; Tablet)', 5)).toBe('android')
  })
})
