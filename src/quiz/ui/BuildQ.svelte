<script lang="ts">
  import { taskById } from '../../content/tasks'
  import type { Circuit } from '../../sim/types'
  import SpeakButton from '../../speech/SpeakButton.svelte'
  import Workbench from '../../workbench/Workbench.svelte'
  import type { Answer, Prepared } from '../types'
  import QHead from './QHead.svelte'

  let { item, onanswer }: { item: Prepared; onanswer: (a: Answer) => void } = $props()

  const q = $derived(item.q.type === 'build' ? item.q : null)
  const task = $derived(q ? taskById(q.taskId) : undefined)
  // Die Komponente gehört zu genau einer Frage (Quiz setzt sie pro Frage neu auf), item ändert sich nie.
  // svelte-ignore state_referenced_locally
  let circuit = $state<Circuit>(structuredClone($state.snapshot(taskById(item.q.type === 'build' ? item.q.taskId : '')?.start) ?? { parts: [], wires: [] }))
</script>

{#if q}
  <section class="q build">
    <QHead {q} />
    {#if task}
      <div class="task"><p>{task.prompt}</p><SpeakButton text={task.prompt} /></div>
      <Workbench {circuit} onchange={c => (circuit = c)} palette={task.palette ?? 'all'} />
    {:else}
      <p class="q-hint">Diese Bauaufgabe gibt es nicht.</p>
    {/if}
    <div class="q-actions">
      <button type="button" class="q-next" onclick={() => onanswer($state.snapshot(circuit) as Circuit)}>Fertig</button>
    </div>
  </section>
{/if}

<style>
  .build { max-width: 76rem; }
  .task { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem; padding: 0.5rem 1rem; background: #fff; border: 3px solid #8a5a2e; border-radius: 1.25rem; }
  .task p { margin: 0; flex: 1; font-weight: 700; }
</style>
