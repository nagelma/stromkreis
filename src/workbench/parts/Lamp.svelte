<script lang="ts">
  // Lämpchen in Fassung, Mittelpunkt (0, 0); Anschlüsse unten an der Fassung bei (±50, 55).
  let { brightness = 0, removed = false }: { brightness?: number; removed?: boolean } = $props()
  const lit = $derived(!removed && brightness > 0.001)
</script>

<g class="lamp" class:removed class:lit>
  {#if lit}
    <circle cx="0" cy="-36" r="95" fill="url(#lamp-glow)" opacity={Math.min(1, brightness)} class="glow" />
  {/if}
  <!-- Fassung (Sockel aus Porzellan mit Klemmen) -->
  <rect x="-62" y="34" width="124" height="40" rx="10" class="shadow" transform="translate(4 5)" />
  <rect x="-62" y="34" width="124" height="40" rx="10" class="base" />
  <rect x="-26" y="12" width="52" height="26" rx="5" class="collar" />
  <!-- Glühlämpchen -->
  <g class="bulb" transform={removed ? 'translate(22 -30) rotate(24)' : ''}>
    <rect x="-16" y="-6" width="32" height="22" rx="3" class="screw" />
    <path d="M -16 0 h 32 M -16 6 h 32 M -16 12 h 32" class="thread" />
    <path d="M -15 -6 C -15 -16, -32 -26, -32 -44 A 32 32 0 1 1 32 -44 C 32 -26, 15 -16, 15 -6 Z" class="glass" />
    <path d="M -6 -8 L -8 -34 M 6 -8 L 8 -34" class="post" />
    <path d="M -8 -34 l 4 -7 l 4 7 l 4 -7 l 4 7" class="filament" />
    <path d="M -18 -58 a 22 22 0 0 1 12 -12" class="highlight" />
  </g>
</g>

<style>
  .shadow { fill: rgb(60 30 0 / 0.25); }
  .base { fill: #f3efe6; stroke: #8b8170; stroke-width: 3; }
  .collar { fill: #b7bec6; stroke: #5f6770; stroke-width: 3; }
  .screw { fill: #c9ced4; stroke: #5f6770; stroke-width: 2.5; }
  .thread { stroke: #7d858e; stroke-width: 2; fill: none; }
  .glass { fill: rgb(235 245 255 / 0.85); stroke: #6c7a89; stroke-width: 3; transition: fill 0.2s; }
  .post { stroke: #6c7a89; stroke-width: 2.5; fill: none; }
  .filament { stroke: #6b5a3a; stroke-width: 3; fill: none; stroke-linejoin: round; }
  .highlight { stroke: rgb(255 255 255 / 0.9); stroke-width: 5; fill: none; stroke-linecap: round; }
  .lit .glass { fill: #fff3a8; stroke: #d9a400; }
  .lit .filament { stroke: #ff8c00; }
  .removed .glass { fill: #d7d7d7; stroke: #8f8f8f; }
  .removed .screw { fill: #b0b0b0; }
  .glow { pointer-events: none; }
</style>
