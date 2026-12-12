<script lang="ts">
  import type { Answer, Prepared } from '../types'
  import SpeakButton from '../../speech/SpeakButton.svelte'
  import QHead from './QHead.svelte'

  let { item, onanswer }: { item: Prepared; onanswer: (a: Answer) => void } = $props()

  const q = $derived(item.q.type === 'truefalse' ? item.q : null)
  let chosen = $state<boolean | null>(null)
  const OPTIONS = [{ value: true, text: 'Stimmt' }, { value: false, text: 'Stimmt nicht' }]
</script>

{#if q}
  <section class="q">
    <QHead {q} />
    <ul class="q-list">
      {#each OPTIONS as o (o.text)}
        <li class="q-row">
          <button type="button" class="q-opt" aria-pressed={chosen === o.value} onclick={() => (chosen = o.value)}>{o.text}</button>
          <SpeakButton text={o.text} />
        </li>
      {/each}
    </ul>
    <div class="q-actions">
      <button type="button" class="q-next" disabled={chosen === null} onclick={() => chosen !== null && onanswer(chosen)}>Weiter</button>
    </div>
  </section>
{/if}
