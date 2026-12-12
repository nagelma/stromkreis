<script lang="ts">
  // Wandernde Punkte entlang eines Kabels. current > 0: Fluss vom Pfadanfang (a) zum Pfadende (b).
  // Bei reduzierter Bewegung zeigen feste Pfeile die Richtung.
  let { d, current, reduced = false }: { d: string; current: number; reduced?: boolean } = $props()

  const SPACING = 44   // Abstand der Punkte in Werkbank-Einheiten
  const SPEED = 260    // Einheiten pro Sekunde bei |I| >= 1

  let pathEl = $state<SVGPathElement>()
  let dots = $state<{ x: number; y: number }[]>([])
  let arrows = $state<{ x: number; y: number; angle: number }[]>([])

  $effect(() => {
    if (reduced || !pathEl) return
    const el = pathEl
    let raf = 0
    let last = performance.now()
    let phase = 0
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const len = el.getTotalLength()
      const speed = Math.sign(current) * Math.min(Math.abs(current), 1) * SPEED
      phase = (((phase + speed * dt) % SPACING) + SPACING) % SPACING
      const next: { x: number; y: number }[] = []
      for (let s = phase; s < len; s += SPACING) {
        const p = el.getPointAtLength(s)
        next.push({ x: p.x, y: p.y })
      }
      dots = next
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  })

  $effect(() => {
    if (!reduced || !pathEl) { arrows = []; return }
    void d // bei neuem Pfad neu berechnen
    const el = pathEl
    const len = el.getTotalLength()
    const dir = current > 0 ? 1 : -1
    const at = len < 160 ? [0.5] : [0.3, 0.7]
    arrows = at.map(f => {
      const s = f * len
      const p = el.getPointAtLength(s)
      const q = el.getPointAtLength(Math.min(len, Math.max(0, s + dir * 2)))
      return { x: p.x, y: p.y, angle: (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI }
    })
  })
</script>

<g class="current">
  <path {d} bind:this={pathEl} class="measure" />
  {#each dots as p, i (i)}
    <circle cx={p.x} cy={p.y} r="6" class="dot" />
  {/each}
  {#each arrows as a, i (i)}
    <path d="M -10 -11 L 10 0 L -10 11 Z" transform="translate({a.x} {a.y}) rotate({a.angle})" class="arrow" />
  {/each}
</g>

<style>
  .current { pointer-events: none; }
  .measure { fill: none; stroke: none; }
  .dot { fill: #ffe066; stroke: #c27c00; stroke-width: 2; }
  .arrow { fill: #ffe066; stroke: #c27c00; stroke-width: 2.5; stroke-linejoin: round; }
</style>
