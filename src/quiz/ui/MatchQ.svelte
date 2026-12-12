<script lang="ts">
  import type { Answer, Prepared } from '../types'
  import IllustrationView from './IllustrationView.svelte'
  import QHead from './QHead.svelte'
  import SpeakButton from '../../speech/SpeakButton.svelte'

  let { item, onanswer }: { item: Prepared; onanswer: (a: Answer) => void } = $props()

  const q = $derived(item.q.type === 'match' ? item.q : null)
  const n = $derived(q?.pairs.length ?? 0)
  const rightOrder = $derived(item.rightOrder ?? q?.pairs.map((_, i) => i) ?? [])
  // Farbige Zeichen statt Zahlen: so sieht man, was zusammengehört.
  const MARKS = ['🔴', '🟦', '🟢', '🟡', '🟣', '🟠', '🟤', '⚫']

  /** rechtes Ziel (Original-Index) je linkem Eintrag, -1 = noch nicht verbunden */
  let links = $state<number[]>([])
  let pickedLeft = $state<number | null>(null)
  let pickedRight = $state<number | null>(null)

  const cur = $derived(links.length === n ? links : Array.from({ length: n }, () => -1))
  const done = $derived(n > 0 && cur.every(v => v >= 0))
  // Vorlesen: linke Texte (Bilder kann man nicht vorlesen) und die Namen rechts
  const readAloud = $derived.by(() => {
    if (!q) return ''
    const left = q.pairs.flatMap(p => (typeof p.left === 'string' ? [p.left] : []))
    const right = rightOrder.map(r => q.pairs[r].right).join(', ')
    return `${left.length > 0 ? `Links: ${left.join('. ')}. ` : ''}Die Namen: ${right}.`
  })

  function connect(l: number, r: number) {
    const next = cur.map(v => (v === r ? -1 : v))
    next[l] = r
    links = next
    pickedLeft = null
    pickedRight = null
  }
  function tapLeft(l: number) {
    if (pickedRight !== null) connect(l, pickedRight)
    else pickedLeft = pickedLeft === l ? null : l
  }
  function tapRight(r: number) {
    if (pickedLeft !== null) connect(pickedLeft, r)
    else pickedRight = pickedRight === r ? null : r
  }
  const markOfRight = (r: number) => { const l = cur.indexOf(r); return l >= 0 ? MARKS[l % MARKS.length] : '' }
</script>

{#if q}
  <section class="q">
    <QHead {q} />
    <div class="q-hint-row"><p class="q-hint">Tippe links etwas an, dann rechts den passenden Namen.</p><SpeakButton text={readAloud} /></div>
    <div class="cols">
      <ul class="q-list">
        {#each q.pairs as p, l (l)}
          <li>
            <button type="button" class="q-opt" class:on={pickedLeft === l} class:filled={cur[l] >= 0} aria-pressed={pickedLeft === l} onclick={() => tapLeft(l)}>
              <span class="mark" aria-hidden="true">{cur[l] >= 0 ? MARKS[l % MARKS.length] : '○'}</span>
              {#if typeof p.left === 'string'}<span>{p.left}</span>{:else}<IllustrationView image={p.left} width={150} live={false} />{/if}
            </button>
          </li>
        {/each}
      </ul>
      <ul class="q-list">
        {#each rightOrder as r (r)}
          <li>
            <button type="button" class="q-opt" class:on={pickedRight === r} class:filled={cur.includes(r)} aria-pressed={pickedRight === r} onclick={() => tapRight(r)}>
              <span class="mark" aria-hidden="true">{markOfRight(r) || '○'}</span>
              <span>{q.pairs[r].right}</span>
            </button>
          </li>
        {/each}
      </ul>
    </div>
    <div class="q-actions">
      <button type="button" class="q-next" disabled={!done} onclick={() => onanswer([...cur])}>Weiter</button>
    </div>
  </section>
{/if}

<style>
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 1.25rem; }
  .mark { font-size: 1.4rem; }
</style>
