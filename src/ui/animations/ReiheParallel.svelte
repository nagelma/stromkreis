<script lang="ts">
  // Zwei Kreise nebeneinander. Abwechselnd wird in beiden das zweite Lämpchen herausgedreht.
  // Bei reduzierter Bewegung dreht nur der Knopf.
  import CircuitImage from '../CircuitImage.svelte'
  import { battery, lamp, wire } from '../../content/tasks/parts'
  import { prefersReducedMotion } from '../../lib/motion'
  import type { Circuit } from '../../sim/types'

  const reduced = prefersReducedMotion()
  let out = $state(false)

  const series = $derived<Circuit>({
    parts: [battery('B1', 250, 640), lamp('L1', 500, 280), { ...lamp('L2', 850, 280), removed: out }],
    wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['L2', 0]), wire('W3', ['L2', 1], ['B1', 1])],
  })
  const parallel = $derived<Circuit>({
    parts: [battery('B1', 250, 640), lamp('L1', 550, 250), { ...lamp('L2', 900, 250), removed: out }],
    wires: [
      wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['B1', 0], ['L2', 0]),
      wire('W3', ['L1', 1], ['B1', 1]), wire('W4', ['L2', 1], ['B1', 1]),
    ],
  })

  $effect(() => {
    if (reduced) return
    const id = setInterval(() => { out = !out }, 2500)
    return () => clearInterval(id)
  })
</script>

<figure>
  <div class="pair">
    <div class="side">
      <h3>Reihenschaltung</h3>
      <CircuitImage circuit={series} view="bild" width={340} flow />
      <p>{out ? 'Ein Lämpchen fehlt: Beide sind aus.' : 'Beide leuchten schwächer.'}</p>
    </div>
    <div class="side">
      <h3>Parallelschaltung</h3>
      <CircuitImage circuit={parallel} view="bild" width={340} flow />
      <p>{out ? 'Ein Lämpchen fehlt: Das andere leuchtet weiter.' : 'Beide leuchten hell.'}</p>
    </div>
  </div>
  {#if reduced}
    <button type="button" onclick={() => { out = !out }}>{out ? 'Lämpchen wieder eindrehen' : 'Lämpchen herausdrehen'}</button>
  {/if}
</figure>

<style>
  figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 0.75rem; }
  .pair { display: flex; flex-wrap: wrap; justify-content: center; gap: 1.5rem; width: 100%; }
  .side { display: flex; flex-direction: column; align-items: center; gap: 0.25rem; flex: 1 1 280px; max-width: 360px; }
  h3 { margin: 0; font-size: 1.1rem; }
  p { margin: 0; text-align: center; min-height: 3em; }
  button { min-height: 48px; padding: 0 1.25rem; font: inherit; font-weight: 700; border-radius: 1rem; border: 3px solid var(--c-minus); background: #fff; color: var(--c-minus); }
</style>
