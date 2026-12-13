<script lang="ts">
  // Schreibgeschützte Darstellung einer Schaltung (als Bild der Werkbank oder als Schaltplan), mit Simulation.
  import { simulate } from '../sim/simulate'
  import type { Circuit, SimResult } from '../sim/types'
  import Schematic from '../schematic/Schematic.svelte'
  import { schematicCenter } from '../schematic/schematic'
  import { BOARD, terminalPosition, wirePath } from '../workbench/geometry'
  import { CURRENT_VISIBLE } from '../sim/constants'
  import { prefersReducedMotion } from '../lib/motion'
  import CurrentDots from '../workbench/CurrentDots.svelte'
  import WirePath from '../workbench/WirePath.svelte'
  import Battery from '../workbench/parts/Battery.svelte'
  import Lamp from '../workbench/parts/Lamp.svelte'
  import Switch from '../workbench/parts/Switch.svelte'
  import TestObject from '../workbench/parts/TestObject.svelte'

  // flow: in der Bild-Ansicht laufende Punkte (oder bei reduzierter Bewegung feste Pfeile) auf den Kabeln zeigen
  // live: false zeigt die Schaltung „ausgeschaltet“ (kein Licht, kein Kurzschluss, keine Punkte), damit Quizbilder die Antwort nicht verraten
  let { circuit, view, width = 460, flow = false, live = true }: { circuit: Circuit; view: 'bild' | 'schaltplan'; width?: number; flow?: boolean; live?: boolean } = $props()
  const reduced = prefersReducedMotion()

  const WIRE_COLORS = ['#d62839', '#2b6cb0', '#2f9e44', '#f08c00', '#7b3fa0']
  const TERMINALS = [0, 1] as const

  const NEUTRAL: SimResult = { short: false, shortBatteries: [], lampBrightness: {}, wireCurrent: {}, partCurrent: {} }
  const sim = $derived(live ? simulate(circuit) : NEUTRAL)

  // Der Schaltplan füllt nur einen Streifen der Fläche: oben und unten wird zugeschnitten, damit er größer erscheint.
  const crop = $derived.by(() => {
    const ys = circuit.parts.map(p => schematicCenter(p).y)
    if (ys.length === 0) return { top: 0, height: BOARD.height }
    const top = Math.max(0, Math.min(...ys) - 110)
    const bottom = Math.min(BOARD.height, Math.max(...ys) + 140)
    return { top, height: Math.max(bottom - top, 240) }
  })
  const partById = $derived(new Map(circuit.parts.map(p => [p.id, p])))
  const wires = $derived(circuit.wires.flatMap(w => {
    const a = partById.get(w.a.partId)
    const b = partById.get(w.b.partId)
    if (!a || !b) return []
    const n = Number(/\d+/.exec(w.id)?.[0] ?? 0)
    return [{ id: w.id, d: wirePath(terminalPosition(a, w.a.terminal), terminalPosition(b, w.b.terminal), w.points), color: WIRE_COLORS[n % WIRE_COLORS.length], current: sim.wireCurrent[w.id] ?? 0 }]
  }))
</script>

<div class="image" class:plan={view === 'schaltplan'} style:width="min(100%, {width}px)"
  style:aspect-ratio={view === 'schaltplan' ? `${BOARD.width} / ${crop.height}` : undefined}
  role="img" aria-label={view === 'schaltplan' ? 'Schaltplan zum Nachbauen' : 'Bild zum Nachbauen'}>
  {#if view === 'schaltplan'}
    <div class="inner" style:transform="translateY(-{(crop.top / BOARD.height) * 100}%)"><Schematic {circuit} {sim} /></div>
  {:else}
    <svg viewBox="0 0 {BOARD.width} {BOARD.height}" class="board" aria-hidden="true">
      <defs>
        <radialGradient id="lamp-glow">
          <stop offset="0" stop-color="#fff7b0" stop-opacity="1" />
          <stop offset="0.45" stop-color="#ffd43b" stop-opacity="0.6" />
          <stop offset="1" stop-color="#ffd43b" stop-opacity="0" />
        </radialGradient>
      </defs>
      <rect width={BOARD.width} height={BOARD.height} rx="28" class="wood" />
      {#each circuit.parts as p (p.id)}
        <g transform="translate({p.x} {p.y}) rotate({p.rotation})">
          {#if p.kind === 'battery'}<Battery rotation={p.rotation} short={sim.shortBatteries.includes(p.id)} />
          {:else if p.kind === 'lamp'}<Lamp brightness={sim.lampBrightness[p.id] ?? 0} removed={!!p.removed} />
          {:else if p.kind === 'switch'}<Switch rotation={p.rotation} closed={!!p.closed} />
          {:else if p.material}<TestObject material={p.material} rotation={p.rotation} />{/if}
        </g>
      {/each}
      {#each wires as w (w.id)}
        <WirePath id={w.id} d={w.d} color={w.color} />
      {/each}
      {#if flow}
        {#each wires as w (w.id)}
          {#if Math.abs(w.current) > CURRENT_VISIBLE}<CurrentDots d={w.d} current={w.current} {reduced} />{/if}
        {/each}
      {/if}
      {#each circuit.parts as p (p.id)}
        {#each TERMINALS as t (t)}
          {@const pos = terminalPosition(p, t)}
          <circle cx={pos.x} cy={pos.y} r="22" class="dot" class:plus={p.kind === 'battery' && t === 0} class:minus={p.kind === 'battery' && t === 1} />
        {/each}
      {/each}
    </svg>
  {/if}
</div>

<style>
  .image { aspect-ratio: 3 / 2; pointer-events: none; user-select: none; -webkit-user-select: none; border-radius: 1rem; box-shadow: 0 3px 0 rgb(0 0 0 / 0.18); }
  .image.plan { overflow: hidden; background: #fffdf6; border: 3px solid #9c9a8e; }
  .inner { width: 100%; aspect-ratio: 3 / 2; }
  .board { display: block; width: 100%; height: 100%; overflow: visible; }
  .wood { fill: #deae73; stroke: #9c6a33; stroke-width: 10; }
  .dot { fill: #d9b24a; stroke: #7a5b13; stroke-width: 4; }
  .dot.plus { fill: var(--c-plus); stroke: #7d1220; }
  .dot.minus { fill: #2b2f36; stroke: #0d0f12; }
</style>
