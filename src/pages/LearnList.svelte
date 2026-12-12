<script lang="ts">
  import { lessonFor } from '../content/index'
  import { TOPICS } from '../content/topics'
  import { hrefFor } from '../lib/router.svelte'
  import { progress } from '../progress/progress.svelte'
</script>

<main class="page">
  <a class="back" href={hrefFor({ name: 'home' })}>← Start</a>
  <h1>Lernen</h1>
  <nav class="tiles">
    {#each TOPICS as t (t.id)}
      {@const done = progress.value.lessonsDone.includes(t.id)}
      <a class="tile" class:done href={hrefFor({ name: 'lesson', topic: t.id })}>
        <span class="icon" aria-hidden="true">{lessonFor(t.id)?.icon ?? '📘'}</span>
        <span class="word">{t.title}</span>
        {#if t.optional}<span class="extra">Extra</span>{/if}
        {#if done}<span class="check" role="img" aria-label="gelesen">✓</span>{/if}
      </a>
    {/each}
  </nav>
</main>

<style>
  .page { max-width: 60rem; margin: 0 auto; padding: 1.5rem; }
  .back { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; color: var(--c-minus); font-weight: 700; }
  h1 { margin: 0 0 1rem; }
  .tiles { display: grid; grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr)); gap: 1rem; }
  .tile {
    position: relative; display: flex; align-items: center; gap: 0.9rem; min-height: 96px; padding: 1rem 3rem 1rem 1.25rem;
    border-radius: 1.25rem; background: #fff; border: 3px solid var(--c-minus); color: var(--c-text);
    text-decoration: none; box-shadow: 0 4px 0 rgb(0 0 0 / 0.15);
  }
  .tile:active { transform: translateY(2px); box-shadow: 0 2px 0 rgb(0 0 0 / 0.15); }
  .tile.done { border-color: #1f6b34; }
  .icon { font-size: 2.4rem; line-height: 1; }
  .word { font-weight: 700; font-size: 1.2rem; }
  .extra { position: absolute; left: 1rem; top: -0.7rem; padding: 0 0.7rem; border-radius: 1rem; background: var(--c-strom); color: #3b2300; font-size: 0.8rem; font-weight: 700; }
  .check {
    position: absolute; right: 0.9rem; top: 50%; transform: translateY(-50%); width: 2rem; height: 2rem; border-radius: 50%;
    display: flex; align-items: center; justify-content: center; background: #1f6b34; color: #fff; font-weight: 700;
  }
</style>
