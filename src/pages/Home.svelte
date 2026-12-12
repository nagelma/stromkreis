<script lang="ts">
  import { hrefFor } from '../lib/router.svelte'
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
  .lernen { background: var(--c-minus); }
  .bauen { background: var(--c-strom); color: #3b2300; }
  .testen { background: var(--c-plus); }
</style>
