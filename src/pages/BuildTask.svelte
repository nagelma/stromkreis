<script lang="ts">
  import { tick } from 'svelte'
  import { BUILD_TASKS, taskById } from '../content/tasks'
  import { TOPICS } from '../content/topics'
  import { hrefFor } from '../lib/router.svelte'
  import { progress } from '../progress/progress.svelte'
  import type { Circuit } from '../sim/types'
  import SpeakButton from '../speech/SpeakButton.svelte'
  import { hasRemovedLamp, REMOVED_LAMP_HINT } from '../tasks/checks'
  import type { CheckResult } from '../tasks/types'
  import CircuitImage from '../ui/CircuitImage.svelte'
  import { prefersReducedMotion } from '../lib/motion'
  import Workbench from '../workbench/Workbench.svelte'

  let { taskId }: { taskId: string } = $props()

  const task = $derived(taskById(taskId))
  const topic = $derived(TOPICS.find(t => t.id === task?.topic))
  const next = $derived(BUILD_TASKS[BUILD_TASKS.findIndex(t => t.id === taskId) + 1])

  // Die Werkbank der Aufgabe gehört nur dieser Seite und wird nicht in progress.workbench gespeichert.
  const fresh = (): Circuit => structuredClone($state.snapshot(task?.start) ?? { parts: [], wires: [] })
  let circuit = $state<Circuit>(fresh())
  let result = $state<CheckResult | null>(null)
  let showHint = $state(false)
  let celebrate = $state(0)
  let resultEl = $state<HTMLElement>()
  let hintEl = $state<HTMLElement>()

  // Rückmeldung und Tipp stehen unter der Werkbank; auf dem Tablet quer wären sie sonst unsichtbar.
  async function reveal(el: () => HTMLElement | undefined) {
    await tick()
    el()?.scrollIntoView?.({ block: 'nearest', behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  const STARS = Array.from({ length: 22 }, (_, i) => ({
    left: (i * 37 + 11) % 100, delay: (i % 7) * 0.12, dur: 1.8 + (i % 5) * 0.25,
    drift: ((i * 53) % 21) - 10, size: 1.4 + (i % 4) * 0.5, glyph: i % 3 === 0 ? '🌟' : '⭐',
  }))

  function check() {
    if (!task) return
    const checked = task.check(circuit)
    // Liegt es nur an einem herausgedrehten Lämpchen? Dann sagen wir, wie man es wieder eindreht.
    const r = !checked.ok && hasRemovedLamp(circuit) ? { ...checked, message: `${checked.message} ${REMOVED_LAMP_HINT}` } : checked
    result = r
    if (r.ok) {
      celebrate++
      if (!progress.value.tasksSolved.includes(task.id)) {
        progress.update(p => ({ ...p, tasksSolved: [...p.tasksSolved, task.id] }))
      }
    }
    reveal(() => resultEl)
  }

  function toggleHint() {
    showHint = !showHint
    if (showHint) reveal(() => hintEl)
  }

  function restart() {
    circuit = fresh()
    result = null
  }
</script>

<main class="task">
  <header>
    <a class="back" href={hrefFor({ name: 'build' })}>← Aufgaben</a>
    {#if topic}<p class="topic">{topic.title}</p>{/if}
  </header>

  {#if !task}
    <h1>Diese Aufgabe gibt es nicht</h1>
    <p><a class="btn" href={hrefFor({ name: 'build' })}>Zu den Aufgaben</a></p>
  {:else}
    <h1>{task.title}</h1>

    <section class="top">
      <div class="prompt">
        <p>{task.prompt}</p>
        <SpeakButton text={task.prompt} />
      </div>
      {#if task.picture}
        <figure class="picture">
          <CircuitImage circuit={task.picture.circuit} view={task.picture.view} width={460} />
          <figcaption>So soll es aussehen.</figcaption>
        </figure>
      {/if}
    </section>

    <Workbench {circuit} onchange={c => { circuit = c; result = null }} palette={task.palette ?? 'all'} />

    <section class="actions">
      <button type="button" class="btn" onclick={toggleHint} aria-expanded={showHint}>💡 Tipp</button>
      <button type="button" class="btn" onclick={restart}>↺ Neu anfangen</button>
      <button type="button" class="btn primary" onclick={check}>✅ Fertig, prüfen!</button>
    </section>

    {#if showHint}
      <p class="hint" role="note" bind:this={hintEl}><span aria-hidden="true">💡</span> {task.hint}</p>
    {/if}

    <div class="result" role="status" aria-live="polite" bind:this={resultEl}>
      {#if result}
        <div class="msg" class:ok={result.ok}>
          <span class="icon" aria-hidden="true">{result.ok ? '🎉' : '🤔'}</span>
          <p>{result.message}</p>
          <SpeakButton text={result.message} />
        </div>
        {#if result.ok}
          <p class="after">
            {#if next}
              <a class="btn primary" href={hrefFor({ name: 'buildTask', taskId: next.id })}>Nächste Aufgabe →</a>
            {:else}
              <a class="btn primary" href={hrefFor({ name: 'build' })}>Zurück zu den Aufgaben</a>
            {/if}
          </p>
        {/if}
      {/if}
    </div>

    {#key celebrate}
      {#if celebrate > 0}
        <div class="confetti" aria-hidden="true">
          {#each STARS as s, i (i)}
            <span class="star" style:left="{s.left}%" style:animation-delay="{s.delay}s" style:animation-duration="{s.dur}s"
              style:--drift="{s.drift}vw" style:font-size="{s.size}rem">{s.glyph}</span>
          {/each}
          <span class="calm">⭐ ⭐ ⭐</span>
        </div>
      {/if}
    {/key}
  {/if}
</main>

<style>
  .task { max-width: 76rem; margin: 0 auto; padding: 0.5rem 1rem 2rem; }
  header { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; min-height: 56px; }
  .back { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; color: var(--c-minus); font-weight: 700; }
  .topic { margin: 0 0 0 auto; font-weight: 700; color: #6b4a22; font-size: 0.85rem; }
  h1 { margin: 0 0 0.5rem; font-size: 1.6rem; }
  .top { display: flex; gap: 1rem; align-items: flex-start; flex-wrap: wrap; margin-bottom: 0.75rem; }
  .prompt {
    flex: 1 1 18rem; display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem;
    background: #fff; border: 3px solid #8a5a2e; border-radius: 1.25rem;
  }
  .prompt p { margin: 0; flex: 1; font-weight: 700; }
  .picture { margin: 0; flex: 0 1 460px; }
  .picture figcaption { text-align: center; font-size: 0.75rem; font-weight: 700; color: #6b4a22; margin-top: 0.25rem; }

  .actions { display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: center; margin-top: 0.75rem; }
  .btn {
    display: inline-flex; align-items: center; justify-content: center; min-height: 52px; min-width: 52px; padding: 0 1.25rem;
    border-radius: 1.75rem; border: 3px solid #8a5a2e; background: #fff; font: inherit; font-weight: 700; color: var(--c-text);
    cursor: pointer; text-decoration: none;
  }
  .btn.primary { background: #2f9e44; border-color: #1f6f2f; color: #fff; }

  .hint { max-width: 40rem; margin: 0.75rem auto 0; padding: 0.6rem 1rem; border-radius: 1rem; background: #fff3bf; border: 3px solid #f59f00; font-weight: 700; }
  .result { max-width: 40rem; margin: 0.75rem auto 0; }
  .msg { display: flex; align-items: center; gap: 0.75rem; padding: 0.75rem 1rem; border-radius: 1rem; background: #e7f0fb; border: 3px solid var(--c-minus); }
  .msg.ok { background: #e6f7e9; border-color: #2f9e44; }
  .msg .icon { font-size: 2rem; line-height: 1; }
  .msg p { margin: 0; flex: 1; font-weight: 700; }
  .after { text-align: center; margin: 0.75rem 0 0; }

  .confetti { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 50; }
  .star { position: absolute; top: -3rem; animation-name: fall; animation-timing-function: ease-in; animation-fill-mode: forwards; }
  @keyframes fall {
    from { transform: translate(0, 0) rotate(0deg); opacity: 1; }
    to { transform: translate(var(--drift), 110vh) rotate(360deg); opacity: 0.9; }
  }
  .calm { display: none; }
  @media (prefers-reduced-motion: reduce) {
    .star { display: none; }
    .calm {
      display: block; position: absolute; top: 4.5rem; left: 50%; transform: translateX(-50%);
      font-size: 3rem; animation: calm 2.5s ease-out forwards;
    }
    @keyframes calm { 0%, 70% { opacity: 1; } 100% { opacity: 0; } }
  }
</style>
