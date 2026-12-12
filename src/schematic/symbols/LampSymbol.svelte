<script lang="ts">
  // Lampe: Kreis mit Kreuz, gelb hinterlegt je nach Helligkeit. Herausgedreht: gestrichelt.
  let { brightness, removed = false }: { brightness: number; removed?: boolean } = $props()
  const R = 26
  const K = R * Math.SQRT1_2
</script>

<g class="lamp">
  <path d="M -40 0 H {-R} M {R} 0 H 40" class="lead" />
  <circle r={R} class="fill" style:opacity={removed ? 0 : Math.min(1, Math.max(0, brightness))} />
  <circle r={R} class="ring" class:removed />
  <path d="M {-K} {-K} L {K} {K} M {-K} {K} L {K} {-K}" class="cross" class:removed />
</g>

<style>
  .lead { fill: none; stroke: #222; stroke-width: 2.5; stroke-linecap: round; }
  .fill { fill: #ffd43b; }
  .ring { fill: none; stroke: #222; stroke-width: 2.5; }
  .cross { fill: none; stroke: #222; stroke-width: 2.5; stroke-linecap: round; }
  .removed { stroke-dasharray: 4 3.5; stroke: #666; }
</style>
