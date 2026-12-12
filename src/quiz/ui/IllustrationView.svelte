<script lang="ts">
  import { ILLUSTRATIONS } from '../../content/illustrations'
  import CircuitImage from '../../ui/CircuitImage.svelte'
  import type { Illustration } from '../types'

  // live: false für Quizbilder, damit Lämpchen und Kurzschluss die Antwort nicht verraten
  let { image, width = 360, live = true }: { image: Illustration; width?: number; live?: boolean } = $props()

  const Svg = $derived(image.kind === 'svg' ? ILLUSTRATIONS[image.name] : undefined)
</script>

{#if image.kind === 'circuit'}
  <CircuitImage circuit={image.circuit} view={image.view} {width} {live} />
{:else if Svg}
  <div class="svg" style:width="min(100%, {width}px)"><Svg /></div>
{:else}
  <div class="missing" style:width="min(100%, {width}px)" role="img" aria-label="Bild folgt">🖼️</div>
{/if}

<style>
  .svg { aspect-ratio: 3 / 2; }
  .svg :global(svg) { display: block; width: 100%; height: 100%; }
  .missing {
    aspect-ratio: 3 / 2; display: flex; align-items: center; justify-content: center; font-size: 3rem;
    border-radius: 1rem; background: #f1e8d8; border: 3px dashed #b99b6b;
  }
</style>
