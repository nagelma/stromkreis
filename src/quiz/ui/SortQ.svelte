<script lang="ts">
  import type { Answer, Prepared } from '../types'
  import IllustrationView from './IllustrationView.svelte'
  import QHead from './QHead.svelte'
  import SpeakButton from '../../speech/SpeakButton.svelte'

  let { item, onanswer }: { item: Prepared; onanswer: (a: Answer) => void } = $props()

  const q = $derived(item.q.type === 'sort' ? item.q : null)
  const order = $derived(item.itemOrder ?? q?.items.map((_, i) => i) ?? [])
  /** Korb je Gegenstand (Original-Index), null = noch nicht einsortiert */
  let placed = $state<(0 | 1 | null)[]>([])
  /** angetippter Gegenstand, wartet auf einen Korb */
  let picked = $state<number | null>(null)
  /** Gegenstand, der gerade gezogen wird */
  let drag = $state<{ i: number; x: number; y: number; sx: number; sy: number; moved: boolean } | null>(null)
  let skipClick = false

  const slots = $derived(placed.length === (q?.items.length ?? 0) ? placed : (q?.items ?? []).map(() => null))
  const done = $derived(slots.length > 0 && slots.every(s => s !== null))
  // Vorlesen: die zwei Körbe und alle Gegenstände
  const readAloud = $derived(q ? `Die Körbe: ${q.buckets[0]} und ${q.buckets[1]}. Die Gegenstände: ${order.map(i => q.items[i].label).join(', ')}.` : '')

  function put(i: number, b: 0 | 1) {
    const next = [...slots]
    next[i] = b
    placed = next
    picked = null
  }
  function tapItem(i: number) {
    if (skipClick) { skipClick = false; return }
    picked = picked === i ? null : i
  }
  function tapBucket(b: 0 | 1) {
    if (picked !== null) put(picked, b)
  }
  // Der ganze Korb ist Tippfläche; Tippen auf einen Gegenstand darin wählt nur diesen Gegenstand.
  function tapBasket(e: MouseEvent, b: 0 | 1) {
    if (e.target instanceof Element && e.target.closest('.thing')) return
    tapBucket(b)
  }

  // Ziehen: ab 10 px Bewegung folgt der Gegenstand dem Finger; beim Loslassen zählt der Korb darunter.
  function down(e: PointerEvent, i: number) {
    if (!e.isPrimary) return
    ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
    drag = { i, x: 0, y: 0, sx: e.clientX, sy: e.clientY, moved: false }
  }
  function move(e: PointerEvent) {
    if (!drag) return
    const dx = e.clientX - drag.sx
    const dy = e.clientY - drag.sy
    if (!drag.moved && Math.hypot(dx, dy) < 10) return
    drag = { ...drag, x: dx, y: dy, moved: true }
  }
  function up(e: PointerEvent) {
    const d = drag
    drag = null
    if (!d?.moved) return
    // Das click-Ereignis nach dem Ziehen unterdrücken; wurde der Knopf versetzt, kommt keins, daher das Flag wieder löschen.
    skipClick = true
    setTimeout(() => (skipClick = false), 0)
    const el = document.elementFromPoint?.(e.clientX, e.clientY)?.closest('[data-bucket]')
    const b = el?.getAttribute('data-bucket')
    if (b === '0' || b === '1') put(d.i, Number(b) as 0 | 1)
  }
</script>

{#if q}
  <section class="q">
    <QHead {q} />
    <div class="q-hint-row"><p class="q-hint">Tippe einen Gegenstand an, dann den Korb. Du kannst ihn auch ziehen.</p><SpeakButton text={readAloud} /></div>
    <ul class="pool q-list" aria-label="Gegenstände">
      {#each order.filter(i => slots[i] === null) as i (i)}
        {@const it = q.items[i]}
        <li>
          <button type="button" class="q-opt thing" class:on={picked === i} class:dragging={drag?.moved && drag.i === i}
            style:transform={drag?.moved && drag.i === i ? `translate(${drag.x}px, ${drag.y}px)` : undefined}
            aria-pressed={picked === i} onclick={() => tapItem(i)}
            onpointerdown={e => down(e, i)} onpointermove={move} onpointerup={up} onpointercancel={() => (drag = null)}>
            {#if it.image}<IllustrationView image={it.image} width={120} live={false} />{/if}<span>{it.label}</span>
          </button>
        </li>
      {/each}
    </ul>
    <div class="baskets">
      {#each [0, 1] as const as b (b)}
        <!-- Tastatur: der Knopf mit dem Korbnamen; sein Klick landet hier beim Korb. -->
        <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
        <div class="basket" data-bucket={b} role="group" aria-label={q.buckets[b]} onclick={e => tapBasket(e, b)}>
          <button type="button" class="q-opt bucket">{q.buckets[b]}</button>
          <ul class="q-list">
            {#each order.filter(i => slots[i] === b) as i (i)}
              <li>
                <button type="button" class="q-opt thing filled" class:on={picked === i} aria-pressed={picked === i} onclick={() => tapItem(i)}
                  onpointerdown={e => down(e, i)} onpointermove={move} onpointerup={up} onpointercancel={() => (drag = null)}
                  style:transform={drag?.moved && drag.i === i ? `translate(${drag.x}px, ${drag.y}px)` : undefined}>
                  <span>{q.items[i].label}</span>
                </button>
              </li>
            {/each}
          </ul>
        </div>
      {/each}
    </div>
    <div class="q-actions">
      <button type="button" class="q-next" disabled={!done} onclick={() => onanswer(slots.map(s => s ?? 0))}>Weiter</button>
    </div>
  </section>
{/if}

<style>
  .pool { grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr)); min-height: 3.5rem; }
  .baskets { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
  .basket { cursor: pointer; padding: 0.75rem; border-radius: 1.25rem; background: #f1e8d8; border: 3px dashed #8a5a2e; min-height: 8rem; }
  .bucket { margin-bottom: 0.75rem; background: #fff8ec; }
  .thing { touch-action: none; user-select: none; -webkit-user-select: none; }
  .dragging { position: relative; z-index: 10; pointer-events: none; opacity: 0.85; }
</style>
