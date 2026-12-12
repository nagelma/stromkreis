<script lang="ts">
  import type { Answer, Prepared } from '../types'
  import QHead from './QHead.svelte'
  import SpeakButton from '../../speech/SpeakButton.svelte'

  let { item, onanswer }: { item: Prepared; onanswer: (a: Answer) => void } = $props()

  const q = $derived(item.q.type === 'cloze' ? item.q : null)
  /** Text in Stücke zerlegen: Wörter und Lücken ({0}, {1}, …) */
  type Piece = { gap: number } | { text: string }
  const parts = $derived<Piece[]>((q?.text ?? '').split(/(\{\d+\})/).filter(s => s !== '').map((s): Piece => {
    const m = /^\{(\d+)\}$/.exec(s)
    return m ? { gap: Number(m[1]) } : { text: s }
  }))
  const gapCount = $derived(q?.answers.length ?? 0)
  // Vorlesen: Satz mit „Lücke“ und die Wörter zur Auswahl
  const readAloud = $derived(q ? `${q.text.replace(/\{\d+\}/g, 'Lücke')} Die Wörter: ${q.choices.join(', ')}.` : '')

  /** Wortwahl (Index in choices) je Lücke, -1 = leer */
  let filled = $state<number[]>([])
  let active = $state<number | null>(null)
  const cur = $derived(filled.length === gapCount ? filled : Array.from({ length: gapCount }, () => -1))
  const done = $derived(gapCount > 0 && cur.every(v => v >= 0))

  function tapGap(g: number) {
    if (cur[g] >= 0) {
      filled = cur.map((v, i) => (i === g ? -1 : v))
      active = g
    } else active = active === g ? null : g
  }
  function tapWord(c: number) {
    if (cur.includes(c)) return
    const target = active ?? cur.indexOf(-1)
    if (target < 0) return
    const next = cur.map((v, i) => (i === target ? c : v))
    filled = next
    const nextEmpty = next.indexOf(-1)
    active = nextEmpty >= 0 ? nextEmpty : null
  }
</script>

{#if q}
  <section class="q">
    <QHead {q} />
    <div class="q-hint-row"><p class="q-hint">Tippe eine Lücke an, dann das passende Wort.</p><SpeakButton text={readAloud} /></div>
    <p class="text">
      {#each parts as p, k (k)}
        {#if 'gap' in p}
          <button type="button" class="q-opt gap" class:on={active === p.gap} class:filled={cur[p.gap] >= 0} aria-label="Lücke" onclick={() => tapGap(p.gap)}>
            {cur[p.gap] >= 0 ? q.choices[cur[p.gap]] : '＿＿＿'}
          </button>
        {:else}{p.text}{/if}
      {/each}
    </p>
    <ul class="words">
      {#each q.choices as c, ci (ci)}
        <li><button type="button" class="q-opt" disabled={cur.includes(ci)} onclick={() => tapWord(ci)}>{c}</button></li>
      {/each}
    </ul>
    <div class="q-actions">
      <button type="button" class="q-next" disabled={!done} onclick={() => onanswer(cur.map(c => q.choices[c]))}>Weiter</button>
    </div>
  </section>
{/if}

<style>
  .text { font-size: 1.4rem; line-height: 2.6; margin: 0 0 1.25rem; }
  .gap { display: inline-flex; width: auto; min-width: 7rem; vertical-align: middle; margin: 0 0.25rem; }
  .words { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: center; }
  .words .q-opt { width: auto; }
</style>
