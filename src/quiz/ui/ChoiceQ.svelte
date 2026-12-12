<script lang="ts">
  import type { Answer, Prepared } from '../types'
  import SpeakButton from '../../speech/SpeakButton.svelte'
  import IllustrationView from './IllustrationView.svelte'
  import QHead from './QHead.svelte'

  let { item, onanswer }: { item: Prepared; onanswer: (a: Answer) => void } = $props()

  const q = $derived(item.q.type === 'choice' ? item.q : null)
  const order = $derived(item.optionOrder ?? q?.options.map((_, i) => i) ?? [])
  const multi = $derived((q?.correct.length ?? 0) > 1)
  const hasImages = $derived(q?.options.some(o => o.image) ?? false)
  let chosen = $state<number[]>([])

  function tap(i: number) {
    if (multi) chosen = chosen.includes(i) ? chosen.filter(x => x !== i) : [...chosen, i]
    else chosen = [i]
  }
</script>

{#if q}
  <section class="q">
    <QHead {q} />
    {#if multi}<p class="q-hint">Kreuze alle richtigen an.</p>{/if}
    <ul class="q-list" class:imgs={hasImages}>
      {#each order as i (i)}
        {@const o = q.options[i]}
        <li class="q-row">
          <button type="button" class="q-opt" aria-pressed={chosen.includes(i)} onclick={() => tap(i)}>
            {#if o.image}<IllustrationView image={o.image} width={300} live={false} />{/if}
            {#if o.text}<span>{o.text}</span>{/if}
          </button>
          {#if o.text}<SpeakButton text={o.text} />{/if}
        </li>
      {/each}
    </ul>
    <div class="q-actions">
      <button type="button" class="q-next" disabled={chosen.length === 0} onclick={() => onanswer([...chosen].sort((a, b) => a - b))}>Weiter</button>
    </div>
  </section>
{/if}

<style>
  /* Bildoptionen: groß, zwei pro Reihe wenn Platz ist */
  .q-list.imgs { grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); }
  .q-list.imgs .q-opt { display: flex; flex-direction: column; align-items: center; gap: 0.5rem; min-height: 44px; }
</style>
