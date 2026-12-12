<script lang="ts">
  // Ein einfacher Kreis: Die Punkte laufen vom Pluspol durch das Lämpchen zum Minuspol.
  import CircuitImage from '../CircuitImage.svelte'
  import { battery, lamp, wire } from '../../content/tasks/parts'
  import type { Circuit } from '../../sim/types'

  const circuit: Circuit = {
    parts: [battery('B1', 600, 650), lamp('L1', 600, 250)],
    wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['B1', 1])],
  }
</script>

<figure>
  <CircuitImage {circuit} view="bild" width={520} flow />
  <figcaption>Der Strom läuft im Kreis: vom Pluspol durch das Lämpchen zum Minuspol.</figcaption>
</figure>

<style>
  figure { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
  figcaption { text-align: center; }
</style>
