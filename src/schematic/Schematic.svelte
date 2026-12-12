<script lang="ts">
  // Schaltplan-Ansicht: dieselben Teile an gerasterten Positionen, Leitungen rechtwinklig.
  import { CURRENT_VISIBLE, MATERIALS } from '../sim/constants'
  import type { Circuit, Part, SimResult } from '../sim/types'
  import CurrentDots from '../workbench/CurrentDots.svelte'
  import { BOARD } from '../workbench/geometry'
  import { isVertical, orthogonalPath, schematicCenter, schematicTerminal } from './schematic'
  import BatterySymbol from './symbols/BatterySymbol.svelte'
  import LampSymbol from './symbols/LampSymbol.svelte'
  import ObjectSymbol from './symbols/ObjectSymbol.svelte'
  import SwitchSymbol from './symbols/SwitchSymbol.svelte'

  let { circuit, sim, ontoggleSwitch }: {
    circuit: Circuit
    sim: SimResult
    ontoggleSwitch?: (id: string) => void
  } = $props()

  const reduced = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
  const partById = $derived(new Map(circuit.parts.map(p => [p.id, p])))

  const wires = $derived(circuit.wires.flatMap(w => {
    const a = partById.get(w.a.partId)
    const b = partById.get(w.b.partId)
    if (!a || !b) return []
    return [{
      id: w.id,
      d: orthogonalPath(schematicTerminal(a, w.a.terminal), schematicTerminal(b, w.b.terminal), isVertical(a)),
      current: sim.wireCurrent[w.id] ?? 0,
    }]
  }))

  function nameOf(p: Part): string {
    switch (p.kind) {
      case 'battery': return 'Batterie'
      case 'lamp': return 'Lämpchen'
      case 'switch': return 'Schalter'
      default: return p.material ? MATERIALS[p.material].name : 'Gegenstand'
    }
  }
</script>

<svg viewBox="0 0 {BOARD.width} {BOARD.height}" class="schematic" role="img" aria-label="Schaltplan">
  <rect width={BOARD.width} height={BOARD.height} rx="28" class="paper" />
  <rect width={BOARD.width} height={BOARD.height} rx="28" class="frame" />

  {#each wires as w (w.id)}
    <path d={w.d} class="line" />
  {/each}

  {#each circuit.parts as p (p.id)}
    {@const c = schematicCenter(p)}
    <g transform="translate({c.x} {c.y}) rotate({p.rotation}) scale(2)" class="symbol">
      {#if p.kind === 'battery'}<BatterySymbol rotation={p.rotation} />
      {:else if p.kind === 'lamp'}<LampSymbol brightness={sim.lampBrightness[p.id] ?? 0} removed={!!p.removed} />
      {:else if p.kind === 'switch'}<SwitchSymbol closed={!!p.closed} ontoggle={() => ontoggleSwitch?.(p.id)} />
      {:else}<ObjectSymbol />{/if}
    </g>
    <text x={c.x} y={c.y + (isVertical(p) ? 100 : 62)} class="name">{nameOf(p)}</text>
  {/each}

  {#each wires as w (w.id)}
    {#if Math.abs(w.current) > CURRENT_VISIBLE}
      <CurrentDots d={w.d} current={w.current} {reduced} />
    {/if}
  {/each}
</svg>

<style>
  .schematic { display: block; width: 100%; height: 100%; overflow: visible; touch-action: manipulation; user-select: none; -webkit-user-select: none; }
  .paper { fill: #fffdf6; }
  .frame { fill: none; stroke: #9c9a8e; stroke-width: 6; }
  .line { fill: none; stroke: #222; stroke-width: 5; stroke-linecap: round; stroke-linejoin: round; }
  .name { font-size: 22px; text-anchor: middle; fill: #4a4a4a; font-family: inherit; pointer-events: none; stroke: #fffdf6; stroke-width: 6px; paint-order: stroke; stroke-linejoin: round; }
</style>
