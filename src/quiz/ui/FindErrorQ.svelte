<script lang="ts">
  import { nearestHotspot } from '../hotspot'
  import type { Answer, Prepared } from '../types'
  import IllustrationView from './IllustrationView.svelte'
  import QHead from './QHead.svelte'

  let { item, onanswer }: { item: Prepared; onanswer: (a: Answer) => void } = $props()

  const q = $derived(item.q.type === 'findError' ? item.q : null)
  const BOARD = { width: 1200, height: 800 }
  const NONE = '__nirgends__'
  let chosen = $state<string | null>(null)
  let missed = $state(false)

  // Tippen: Koordinaten in Werkbank-Einheiten (1200 × 800) umrechnen, nächsten Hotspot im Radius r wählen.
  function tap(e: MouseEvent) {
    if (!q) return
    const box = (e.currentTarget as Element).getBoundingClientRect()
    if (box.width === 0 || box.height === 0) return
    const x = ((e.clientX - box.left) / box.width) * BOARD.width
    const y = ((e.clientY - box.top) / box.height) * BOARD.height
    const hit = nearestHotspot(q.hotspots, x, y)
    chosen = hit ? hit.id : null
    missed = !hit
  }
  const marked = $derived(q?.hotspots.find(h => h.id === chosen))
</script>

{#if q}
  <section class="q">
    <QHead {q} showImage={false} />
    <p class="q-hint">Tippe auf die Stelle im Bild.</p>
    <div class="stage">
      <IllustrationView image={q.image} width={560} live={false} />
      <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
      <svg class="layer" viewBox="0 0 {BOARD.width} {BOARD.height}" preserveAspectRatio="none" onclick={tap} data-testid="hotspot-layer">
        {#if marked}
          <circle cx={marked.x} cy={marked.y} r={Math.max(marked.r, 40)} class="marker" />
        {/if}
      </svg>
    </div>
    {#if missed}<p class="q-hint">Hier ist nichts markiert. Tippe genauer auf die Stelle.</p>{/if}
    <div class="q-actions">
      <button type="button" class="q-opt none" aria-pressed={chosen === NONE} onclick={() => { chosen = NONE; missed = false }}>Nirgends – hier ist kein Fehler</button>
    </div>
    <div class="q-actions">
      <button type="button" class="q-next" disabled={chosen === null} onclick={() => chosen !== null && onanswer(chosen)}>Weiter</button>
    </div>
  </section>
{/if}

<style>
  .stage { position: relative; width: min(100%, 560px); margin: 0 auto 1rem; }
  .layer { position: absolute; inset: 0; width: 100%; height: 100%; cursor: pointer; touch-action: manipulation; }
  .marker { fill: rgb(240 140 0 / 0.25); stroke: #f08c00; stroke-width: 12; }
  .none { width: auto; }
</style>
