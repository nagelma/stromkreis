<script lang="ts">
  import { BUILD_TASKS } from '../content/tasks'
  import { TOPICS } from '../content/topics'
  import { hrefFor } from '../lib/router.svelte'
  import { progress } from '../progress/progress.svelte'
  import type { Circuit } from '../sim/types'
  import Workbench from '../workbench/Workbench.svelte'

  const EMPTY: Circuit = { parts: [], wires: [] }
  const circuit = $derived(progress.value.workbench ?? EMPTY)
  const groups = TOPICS.map(t => ({ topic: t, tasks: BUILD_TASKS.filter(b => b.topic === t.id) })).filter(g => g.tasks.length > 0)
  const solved = $derived(new Set(progress.value.tasksSolved))
  let confirming = $state(false)

  const save = (c: Circuit) => progress.update(p => ({ ...p, workbench: c }))

  function clearAll() {
    save({ parts: [], wires: [] })
    confirming = false
  }
</script>

<main class="build">
  <header>
    <a class="back" href={hrefFor({ name: 'home' })}>← Start</a>
    <h1>Bauen</h1>
    <div class="clear">
      {#if confirming}
        <span class="ask">Wirklich alles abräumen?</span>
        <button type="button" class="btn danger" onclick={clearAll}>Ja, abräumen</button>
        <button type="button" class="btn" onclick={() => (confirming = false)}>Nein</button>
      {:else}
        <button type="button" class="btn" onclick={() => (confirming = true)} disabled={circuit.parts.length === 0}>🧹 Alles abräumen</button>
      {/if}
    </div>
  </header>

  <Workbench {circuit} onchange={save} />

  <section class="tasks">
    <h2>Bauaufgaben</h2>
    {#each groups as g (g.topic.id)}
      <h3>{g.topic.title}</h3>
      <ul>
        {#each g.tasks as t (t.id)}
          <li>
            <a class="task" class:done={solved.has(t.id)} href={hrefFor({ name: 'buildTask', taskId: t.id })}>
              <span class="mark" aria-hidden="true">{solved.has(t.id) ? '✓' : ''}</span>
              <span class="name">{t.title}</span>
              {#if solved.has(t.id)}<span class="sr">gelöst</span>{/if}
            </a>
          </li>
        {/each}
      </ul>
    {/each}
  </section>
</main>

<style>
  .build { max-width: 76rem; margin: 0 auto; padding: 0.5rem 1rem 1.5rem; }
  header { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; min-height: 56px; margin-bottom: 0.25rem; }
  h1 { margin: 0; font-size: 1.6rem; }
  .back { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; color: var(--c-minus); font-weight: 700; }
  .clear { margin-left: auto; display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap; }
  .ask { font-weight: 700; }
  .btn {
    min-height: 48px; padding: 0 1rem; border-radius: 1.5rem; border: 3px solid #8a5a2e;
    background: #fff; font: inherit; font-size: 0.85rem; font-weight: 700; color: var(--c-text); cursor: pointer;
  }
  .btn:disabled { opacity: 0.45; cursor: default; }
  .btn.danger { background: #ffe3e3; border-color: #c92a2a; color: #8a1414; }
  .tasks { margin-top: 1.5rem; }
  h2 { font-size: 1.4rem; margin: 0 0 0.5rem; }
  h3 { font-size: 1.1rem; margin: 1rem 0 0.4rem; color: #6b4a22; }
  ul { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr)); gap: 0.6rem; }
  .task {
    display: flex; align-items: center; gap: 0.6rem; min-height: 56px; padding: 0.4rem 0.9rem; border-radius: 1rem;
    background: #fff; border: 3px solid #8a5a2e; color: var(--c-text); font-weight: 700; text-decoration: none;
  }
  .task.done { background: #e6f7e9; border-color: #2f9e44; }
  .mark { flex: 0 0 1.6rem; height: 1.6rem; border-radius: 50%; border: 2px solid #b8a58a; text-align: center; line-height: 1.4rem; color: #fff; font-size: 1rem; }
  .task.done .mark { background: #2f9e44; border-color: #2f9e44; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
