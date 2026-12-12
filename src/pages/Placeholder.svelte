<script lang="ts">
  import { hrefFor } from '../lib/router.svelte'
  let { title }: { title: string } = $props()
</script>

<main class="page">
  <a class="back" href={hrefFor({ name: 'home' })}>← Start</a>
  <h1>{title}</h1>
</main>

<style>
  .page { max-width: 60rem; margin: 0 auto; padding: 1.5rem; }
  .back { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; color: var(--c-minus); font-weight: 700; }
</style>
