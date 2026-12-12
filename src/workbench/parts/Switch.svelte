<script lang="ts">
  // Hebelschalter, Mittelpunkt (0, 0); Anschlüsse bei (±60, 0). Der Hebel ist links gelagert.
  let { rotation = 0, closed = false }: { rotation?: number; closed?: boolean } = $props()
</script>

<g class="switch" class:closed>
  <rect x="-70" y="-30" width="140" height="60" rx="12" class="shadow" transform="translate(4 5)" />
  <rect x="-70" y="-30" width="140" height="60" rx="12" class="base" />
  <!-- Kontaktbügel rechts, in den der Hebel einrastet -->
  <path d="M 48 -14 v -8 h 10 v 8" class="clip" />
  <!-- Hebel -->
  <g class="lever" transform="rotate({closed ? 0 : -32} -60 0)">
    <rect x="-62" y="-6" width="122" height="12" rx="6" class="bar" />
    <rect x="22" y="-18" width="26" height="16" rx="7" class="knob" />
  </g>
  <g transform="rotate({-rotation})">
    <text y="24" class="label">{closed ? 'Ein' : 'Aus'}</text>
  </g>
</g>

<style>
  .shadow { fill: rgb(60 30 0 / 0.25); }
  .base { fill: #f8f4ea; stroke: #8b8170; stroke-width: 3; }
  .clip { fill: none; stroke: #7a5b13; stroke-width: 3; }
  .bar { fill: #c9ced4; stroke: #4f5760; stroke-width: 2.5; }
  .knob { fill: #d62839; stroke: #7d1220; stroke-width: 2.5; }
  .lever { transition: transform 0.15s; }
  .label { font-size: 16px; font-weight: 700; fill: #6b6256; text-anchor: middle; font-family: inherit; }
  .closed .label { fill: #2f9e44; }
  text { pointer-events: none; user-select: none; }
</style>
