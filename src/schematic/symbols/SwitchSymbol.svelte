<script lang="ts">
  // Schalter waagrecht: zwei Kontaktpunkte, offen mit schräger Linie, geschlossen mit gerader Linie.
  // Die große unsichtbare Fläche macht das Antippen leicht.
  let { closed, ontoggle }: { closed: boolean; ontoggle?: () => void } = $props()

  function onkeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ontoggle?.() }
  }
</script>

<g class="switch">
  <path d="M -40 0 H -26 M 26 0 H 40" class="lead" />
  <path d={closed ? 'M -26 0 H 26' : 'M -26 0 L 22 -24'} class="blade" />
  <circle cx="-26" r="5" class="contact" />
  <circle cx="26" r="5" class="contact" />
  <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
  <rect x="-34" y="-26" width="68" height="52" class="tap" role="button" tabindex="0"
    aria-label={closed ? 'Schalter, geschlossen. Antippen zum Öffnen' : 'Schalter, offen. Antippen zum Schließen'}
    aria-pressed={closed} onclick={ontoggle} {onkeydown} />
</g>

<style>
  .lead { fill: none; stroke: #222; stroke-width: 2.5; stroke-linecap: round; }
  .blade { fill: none; stroke: #222; stroke-width: 2.5; stroke-linecap: round; }
  .contact { fill: #222; }
  .tap { fill: transparent; cursor: pointer; }
  .tap:focus-visible { outline: 3px solid #1971c2; }
</style>
