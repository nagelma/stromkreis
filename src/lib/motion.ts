/** true, wenn der Nutzer weniger Bewegung wünscht (prefers-reduced-motion). */
export function prefersReducedMotion(): boolean {
  return !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
}
