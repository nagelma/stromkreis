<script lang="ts">
  import { MATERIALS } from '../../sim/constants'
  import type { MaterialId } from '../../sim/types'

  // Testgegenstand, Mittelpunkt (0, 0); Anschlüsse (Krokodilklemmen) bei (±60, 0).
  let { material, rotation = 0, showName = true }: { material: MaterialId; rotation?: number; showName?: boolean } = $props()
  const sideways = $derived(rotation === 90 || rotation === 270)
</script>

<g class="object">
  <!-- Klemmen links und rechts -->
  <path d="M -66 -9 L -44 -5 L -44 5 L -66 9 Z" class="clamp" />
  <path d="M 66 -9 L 44 -5 L 44 5 L 66 9 Z" class="clamp" />

  {#if material === 'bueroklammer'}
    <path d="M -40 6 H 34 A 9 9 0 0 0 34 -12 H -34 A 6 6 0 0 0 -34 0 H 26" class="wire metal" />
  {:else if material === 'nagel'}
    <rect x="-40" y="-14" width="8" height="28" rx="2" class="metal-fill" />
    <path d="M -32 -4 H 32 L 44 0 L 32 4 H -32 Z" class="metal-fill" />
  {:else if material === 'bleistiftmine'}
    <rect x="-44" y="-4" width="88" height="8" rx="4" class="graphite" />
  {:else if material === 'alufolie'}
    <path d="M -42 -14 L -24 -18 L -8 -12 L 10 -19 L 28 -13 L 42 -16 L 38 2 L 43 15 L 22 18 L 4 12 L -14 19 L -30 13 L -43 16 L -38 0 Z" class="foil" />
    <path d="M -24 -6 L -6 4 L 14 -4 L 28 6" class="foil-crease" />
  {:else if material === 'muenze'}
    <circle cx="0" cy="0" r="24" class="coin" />
    <circle cx="0" cy="0" r="17" class="coin-inner" />
    <rect x="-44" y="-4" width="22" height="8" rx="3" class="metal-fill" />
    <rect x="22" y="-4" width="22" height="8" rx="3" class="metal-fill" />
  {:else if material === 'holzstaebchen'}
    <rect x="-46" y="-6" width="92" height="12" rx="6" class="wood" />
    <path d="M -30 -1 H -6 M 8 2 H 30" class="wood-grain" />
  {:else if material === 'radiergummi'}
    <rect x="-34" y="-16" width="68" height="32" rx="6" class="rubber-pink" />
    <rect x="2" y="-16" width="32" height="32" rx="6" class="rubber-blue" />
    <rect x="2" y="-16" width="8" height="32" class="rubber-blue" />
  {:else if material === 'glasstab'}
    <rect x="-46" y="-7" width="92" height="14" rx="7" class="glass" />
    <path d="M -36 -2 H 30" class="glass-shine" />
  {:else if material === 'lineal'}
    <rect x="-46" y="-14" width="92" height="28" rx="3" class="ruler" />
    <path d="M -38 -14 v 10 M -28 -14 v 6 M -18 -14 v 6 M -8 -14 v 10 M 2 -14 v 6 M 12 -14 v 6 M 22 -14 v 10 M 32 -14 v 6" class="ticks" />
  {:else if material === 'gummiband'}
    <ellipse cx="0" cy="0" rx="40" ry="12" class="band" />
  {/if}

  {#if showName}
    <g transform="rotate({-rotation})">
      <text class="name" x={sideways ? 30 : 0} y={sideways ? 6 : 40} text-anchor={sideways ? 'start' : 'middle'}>{MATERIALS[material].name}</text>
    </g>
  {/if}
</g>

<style>
  .clamp { fill: #9aa1a8; stroke: #4f5760; stroke-width: 2; }
  .wire { fill: none; stroke-width: 4; stroke-linecap: round; stroke-linejoin: round; }
  .metal { stroke: #7d868f; }
  .metal-fill { fill: #b8bfc6; stroke: #5f6770; stroke-width: 2; }
  .graphite { fill: #4a4a4f; stroke: #222; stroke-width: 1.5; }
  .foil { fill: #dfe4ea; stroke: #8a939c; stroke-width: 2; stroke-linejoin: round; }
  .foil-crease { fill: none; stroke: #ffffff; stroke-width: 2; }
  .coin { fill: #d6a441; stroke: #8a6516; stroke-width: 2.5; }
  .coin-inner { fill: none; stroke: #f3cf73; stroke-width: 2; }
  .wood { fill: #e6c48f; stroke: #9a7040; stroke-width: 2; }
  .wood-grain { stroke: #b88a50; stroke-width: 1.5; fill: none; }
  .rubber-pink { fill: #f5a3b7; stroke: #a8556b; stroke-width: 2; }
  .rubber-blue { fill: #6fa8dc; stroke: none; }
  .glass { fill: rgb(180 225 245 / 0.75); stroke: #6aa7c0; stroke-width: 2; }
  .glass-shine { stroke: #fff; stroke-width: 3; stroke-linecap: round; }
  .ruler { fill: rgb(120 200 140 / 0.7); stroke: #3f8a52; stroke-width: 2; }
  .ticks { stroke: #2c5f39; stroke-width: 2; }
  .band { fill: none; stroke: #c0603a; stroke-width: 6; }
  .name {
    font-size: 20px; font-weight: 700; fill: #3b2a14; font-family: inherit;
    paint-order: stroke; stroke: #fff8ec; stroke-width: 6px; stroke-linejoin: round;
    pointer-events: none; user-select: none;
  }
</style>
