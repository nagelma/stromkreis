<script lang="ts">
  // Ein Kabel als geschwungene Linie. Die Fläche direkt auf dem Kabel (data-wire-core) hat Vorrang vor Teilen,
  // die breite unsichtbare Trefferfläche (data-wire) nur auf freier Fläche.
  let { id, d, color, marked = false }: { id: string; d: string; color: string; marked?: boolean } = $props()
</script>

<g class="wire" class:marked>
  <path {d} class="hit" data-wire={id} />
  <path {d} class="shadow" />
  <path {d} class="outline" />
  <path {d} class="core" style:stroke={color} />
  <path {d} class="shine" />
  <path {d} class="grip" data-wire-core={id} />
</g>

<style>
  path { fill: none; stroke-linecap: round; }
  .hit { stroke: transparent; stroke-width: 44; pointer-events: stroke; }
  .shadow { stroke: rgb(60 30 0 / 0.22); stroke-width: 16; transform: translate(3px, 5px); pointer-events: none; }
  .outline { stroke: rgb(0 0 0 / 0.45); stroke-width: 15; pointer-events: none; }
  .core { stroke-width: 11; pointer-events: none; }
  .grip { stroke: transparent; stroke-width: 26; pointer-events: stroke; }
  .shine { stroke: rgb(255 255 255 / 0.3); stroke-width: 3; transform: translate(-1px, -3px); pointer-events: none; }
  .marked .outline { stroke: #fff; stroke-width: 22; stroke-dasharray: 10 8; }
</style>
