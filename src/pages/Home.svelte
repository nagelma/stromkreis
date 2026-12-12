<script lang="ts">
  import { BUILD_TASKS } from '../content/tasks'
  import { TOPICS } from '../content/topics'
  import InstallHint from '../ui/InstallHint.svelte'
  import { hrefFor } from '../lib/router.svelte'
  import { lastQuiz } from '../progress/progress'
  import { progress } from '../progress/progress.svelte'

  const required = TOPICS.filter(t => !t.optional)
  const learned = $derived(required.filter(t => progress.value.lessonsDone.includes(t.id)).length)
  const solved = $derived(BUILD_TASKS.filter(t => progress.value.tasksSolved.includes(t.id)).length)
  const probe = $derived(lastQuiz(progress.value, 'probe'))
</script>

<main class="home">
  <h1>Stromkreis-Werkstatt</h1>
  <nav class="tiles">
    <a class="tile lernen" href={hrefFor({ name: 'learn' })}>
      <span class="icon" aria-hidden="true">📖</span>
      <span class="word">Lernen</span>
    </a>
    <a class="tile bauen" href={hrefFor({ name: 'build' })}>
      <span class="icon" aria-hidden="true">🔧</span>
      <span class="word">Bauen</span>
    </a>
    <a class="tile testen" href={hrefFor({ name: 'tests' })}>
      <span class="icon" aria-hidden="true">✏️</span>
      <span class="word">Testen</span>
    </a>
  </nav>
  <section class="progress" aria-label="Dein Fortschritt">
    <p><span aria-hidden="true">📖</span> {learned} von {required.length} Themen gelernt</p>
    <p><span aria-hidden="true">🔧</span> {solved} von {BUILD_TASKS.length} Bauaufgaben gelöst</p>
    {#if probe}<p><span aria-hidden="true">📝</span> Letztes Probe-Training: {probe.score} von {probe.total}</p>{/if}
  </section>
  <InstallHint />
</main>

<style>
  .home { max-width: 60rem; margin: 0 auto; padding: 1.5rem; }
  h1 { text-align: center; margin: 0 0 1.5rem; }
  .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1.25rem; }
  .tile {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.5rem;
    min-height: 160px; padding: 1.5rem; border-radius: 1.5rem; color: #fff;
    text-decoration: none; font-weight: 700; box-shadow: 0 4px 0 rgb(0 0 0 / 0.2);
  }
  .tile:active { transform: translateY(2px); box-shadow: 0 2px 0 rgb(0 0 0 / 0.2); }
  .icon { font-size: 3.5rem; line-height: 1; }
  .word { font-size: 2rem; }
  .progress { margin-top: 1.75rem; padding: 0.5rem 1.25rem; border-radius: 1.25rem; background: #fff; border: 3px solid #e6d9bd; }
  .progress p { margin: 0.5rem 0; font-size: 1.1rem; }
  .lernen { background: var(--c-minus); }
  .bauen { background: var(--c-strom); color: #3b2300; }
  .testen { background: var(--c-plus); }
</style>
