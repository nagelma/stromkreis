<script lang="ts">
  // Flachbatterie 4,5 V, Mittelpunkt (0, 0); Anschluss 0 (Pluspol) links, 1 (Minuspol) rechts.
  let { rotation = 0, short = false }: { rotation?: number; short?: boolean } = $props()
</script>

<g class="battery" class:short>
  <!-- Kontaktzungen -->
  <rect x="-72" y="-7" width="20" height="14" rx="3" class="tongue" />
  <rect x="52" y="-7" width="20" height="14" rx="3" class="tongue" />
  <!-- Gehäuse -->
  <rect x="-58" y="-42" width="116" height="84" rx="10" class="shadow" transform="translate(4 5)" />
  <rect x="-58" y="-42" width="116" height="84" rx="10" class="body" />
  <rect x="-58" y="-42" width="116" height="22" rx="10" class="cap" />
  <rect x="-58" y="-28" width="116" height="8" class="cap" />
  <path d="M -46 30 q 46 8 92 0" class="shine" />
  <g transform="rotate({-rotation})">
    <text class="volt" y="12">4,5 V</text>
  </g>
  {#if short}
    <g transform="rotate({-rotation})">
      <text class="warn" y="-58">⚠️</text>
    </g>
  {/if}
</g>

<style>
  .tongue { fill: #d9b24a; stroke: #7a5b13; stroke-width: 2; }
  .shadow { fill: rgb(60 30 0 / 0.25); }
  .body { fill: #2f6fb5; stroke: #1b3d66; stroke-width: 3; transition: fill 0.3s; }
  .cap { fill: #f2c230; }
  .shine { fill: none; stroke: rgb(255 255 255 / 0.35); stroke-width: 4; stroke-linecap: round; }
  .volt { font-size: 28px; font-weight: 700; fill: #fff; text-anchor: middle; font-family: inherit; }
  .short .body { fill: #e03131; stroke: #8a1414; }
  .short .cap { fill: #ff8787; }
  .warn { font-size: 40px; text-anchor: middle; }
  text { pointer-events: none; user-select: none; }
</style>
