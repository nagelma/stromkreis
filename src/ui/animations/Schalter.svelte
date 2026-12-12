<script lang="ts">
  // Der Schalter schaltet alle 2 Sekunden um. Bei reduzierter Bewegung schaltet nur der Knopf.
  import CircuitImage from '../CircuitImage.svelte'
  import { battery, lamp, sw, wire } from '../../content/tasks/parts'
  import { prefersReducedMotion } from '../../lib/motion'
  import type { Circuit } from '../../sim/types'

  const reduced = prefersReducedMotion()
  let closed = $state(true)

  const circuit = $derived<Circuit>({
    parts: [battery('B1', 250, 620), sw('S1', 600, 220, closed), lamp('L1', 900, 420)],
    wires: [wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]), wire('W3', ['L1', 1], ['B1', 1])],
  })

  $effect(() => {
    if (reduced) return
    const id = setInterval(() => { closed = !closed }, 2000)
    return () => clearInterval(id)
  })
</script>

<figure>
  <CircuitImage {circuit} view="bild" width={520} flow />
  {#if reduced}
    <button type="button" onclick={() => { closed = !closed }}>Schalter umlegen</button>
  {/if}
  <figcaption>{closed ? 'Schalter zu: Der Stromkreis ist geschlossen. Das Lämpchen leuchtet.' : 'Schalter auf: Der Stromkreis ist offen. Das Lämpchen bleibt dunkel.'}</figcaption>
</figure>

<style>
  figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
  figcaption { text-align: center; }
  button { min-height: 48px; padding: 0 1.25rem; font: inherit; font-weight: 700; border-radius: 1rem; border: 3px solid var(--c-minus); background: #fff; color: var(--c-minus); }
</style>
