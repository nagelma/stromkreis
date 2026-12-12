<script lang="ts">
  import { TOPICS } from '../content/topics'
  import { hrefFor } from '../lib/router.svelte'
  import { lastQuiz } from '../progress/progress'
  import { progress } from '../progress/progress.svelte'

  const probe = $derived(lastQuiz(progress.value, 'probe'))
  const last = (id: (typeof TOPICS)[number]['id']) => lastQuiz(progress.value, 'topic', id)
</script>

<main class="page">
  <a class="back" href={hrefFor({ name: 'home' })}>← Start</a>
  <h1>Testen</h1>

  <a class="tile probe" href={hrefFor({ name: 'quizProbe' })}>
    <span class="icon" aria-hidden="true">📝</span>
    <span class="text">
      <span class="word">Probe-Training</span>
      <span class="sub">So ähnlich wie die Probe in der Schule.</span>
      {#if probe}<span class="last">Letztes Mal: {probe.score} von {probe.total}</span>{/if}
    </span>
  </a>

  <h2>Kurztest zu einem Thema</h2>
  <nav class="tiles">
    {#each TOPICS as t (t.id)}
      {@const l = last(t.id)}
      <a class="tile" href={hrefFor({ name: 'quizTopic', topic: t.id })}>
        <span class="word">{t.title}</span>
        {#if l}<span class="last">Letztes Mal: {l.score} von {l.total}</span>{/if}
      </a>
    {/each}
  </nav>
</main>

<style>
  .page { max-width: 60rem; margin: 0 auto; padding: 1.5rem; }
  .back { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; color: var(--c-minus); font-weight: 700; }
  h1 { margin: 0 0 1rem; }
  h2 { font-size: 1.4rem; margin: 1.5rem 0 0.75rem; }
  .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); gap: 1rem; }
  .tile {
    display: flex; flex-direction: column; justify-content: center; gap: 0.25rem; min-height: 96px; padding: 1rem 1.25rem;
    border-radius: 1.25rem; background: #fff; border: 3px solid var(--c-minus); color: var(--c-text);
    text-decoration: none; box-shadow: 0 4px 0 rgb(0 0 0 / 0.15);
  }
  .tile:active { transform: translateY(2px); box-shadow: 0 2px 0 rgb(0 0 0 / 0.15); }
  .probe { flex-direction: row; align-items: center; gap: 1rem; background: var(--c-plus); border-color: #7d1220; color: #fff; min-height: 128px; }
  .probe .icon { font-size: 3rem; }
  .text { display: flex; flex-direction: column; }
  .word { font-weight: 700; font-size: 1.2rem; }
  .probe .word { font-size: 1.8rem; }
  .sub, .last { font-size: 0.85rem; }
  .last { font-weight: 700; }
</style>
