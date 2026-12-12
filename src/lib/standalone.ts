export function isStandalone(win: Pick<Window, 'matchMedia'> & { navigator: { standalone?: boolean } }): boolean {
  if (win.navigator.standalone === true) return true
  try {
    return win.matchMedia('(display-mode: standalone)').matches
  } catch {
    return false
  }
}

export function platformHint(ua: string, maxTouchPoints: number): 'ios' | 'android' | 'other' {
  if (/iPad|iPhone|iPod/.test(ua)) return 'ios'
  // iPadOS meldet sich als Mac, hat aber einen Touchscreen
  if (/Macintosh/.test(ua) && maxTouchPoints > 1) return 'ios'
  if (/Android/.test(ua)) return 'android'
  return 'other'
}
