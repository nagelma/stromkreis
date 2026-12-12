<script lang="ts">
  // Batterie waagrecht gezeichnet: Anschluss 0 (Pluspol) links, Anschluss 1 (Minuspol) rechts.
  // rotation dreht nur die Beschriftung zurück, damit „+“ und „−“ aufrecht stehen.
  let { rotation = 0 }: { rotation?: number } = $props()
</script>

<g class="battery">
  <path d="M -40 0 H -8 M 8 0 H 40" class="lead" />
  <path d="M -8 -26 V 26" class="plus-line" />
  <path d="M 8 -13 V 13" class="minus-line" />
  <text x="-24" y="-16" transform="rotate({-rotation} -24 -16)" class="sign">+</text>
  <text x="24" y="-16" transform="rotate({-rotation} 24 -16)" class="sign">−</text>
</g>

<style>
  .lead { fill: none; stroke: #222; stroke-width: 2.5; stroke-linecap: round; }
  .plus-line { stroke: #222; stroke-width: 2; stroke-linecap: round; }
  .minus-line { stroke: #222; stroke-width: 5; stroke-linecap: butt; }
  .sign { font-size: 13px; font-weight: 700; text-anchor: middle; fill: #222; font-family: inherit; }
</style>
