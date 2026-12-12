<script lang="ts">
  import { isStandalone, platformHint } from '../lib/standalone'
  import { progress } from '../progress/progress.svelte'

  const standalone = isStandalone(window as unknown as Parameters<typeof isStandalone>[0])
  const platform = platformHint(navigator.userAgent, navigator.maxTouchPoints ?? 0)
  const visible = $derived(!standalone && !progress.value.installHintDismissed)

  function dismiss(): void {
    progress.update(p => ({ ...p, installHintDismissed: true }))
  }
</script>

{#if visible}
  <section class="hint" aria-label="App auf dem Tablet speichern">
    <h2><span aria-hidden="true">📲</span> Stromkreis-Werkstatt auf dein Tablet legen</h2>
    {#if platform === 'ios'}
      <ol>
        <li><span class="sym" aria-hidden="true">⬆️</span> Tippe unten oder oben auf „Teilen“.</li>
        <li><span class="sym" aria-hidden="true">➕</span> Tippe auf „Zum Home-Bildschirm“.</li>
        <li><span class="sym" aria-hidden="true">✅</span> Tippe auf „Hinzufügen“.</li>
      </ol>
    {:else if platform === 'android'}
      <ol>
        <li><span class="sym" aria-hidden="true">⋮</span> Tippe oben rechts auf die drei Punkte.</li>
        <li><span class="sym" aria-hidden="true">➕</span> Tippe auf „App installieren“ oder „Zum Startbildschirm“.</li>
        <li><span class="sym" aria-hidden="true">✅</span> Tippe auf „Installieren“.</li>
      </ol>
    {:else}
      <p>Öffne im Browser-Menü „App installieren“ oder „Zum Startbildschirm hinzufügen“.</p>
    {/if}
    <p class="safe">So bleibt dein Fortschritt sicher gespeichert.</p>
    <button type="button" onclick={dismiss}>Verstanden</button>
  </section>
{/if}

<style>
  .hint { margin-top: 1.75rem; padding: 1rem 1.25rem; border-radius: 1.25rem; background: #fff; border: 3px solid var(--c-strom); }
  h2 { margin: 0 0 0.5rem; font-size: 1.3rem; }
  ol { margin: 0.5rem 0; padding-left: 1.5rem; }
  li { margin: 0.4rem 0; }
  .sym { display: inline-block; min-width: 1.5rem; text-align: center; }
  .safe { font-weight: 700; }
  button {
    min-width: 44px; min-height: 48px; padding: 0.5rem 1.5rem; border: 0; border-radius: 1rem;
    background: var(--c-minus); color: #fff; font: inherit; font-weight: 700; cursor: pointer;
  }
</style>
