<script lang="ts">
  import { speech } from './speech'

  let { text }: { text: string } = $props()
  let available = $state(speech.available())
  speech.onChange(() => { available = speech.available() })
</script>

{#if available}
  <button type="button" class="speak" aria-label="Vorlesen" onclick={() => speech.speak(text)}>🔊</button>
{/if}

<style>
  .speak {
    width: 48px;
    height: 48px;
    min-width: 48px;
    border-radius: 50%;
    border: 2px solid currentColor;
    background: #fff;
    font-size: 1.5rem;
    line-height: 1;
    padding: 0;
    cursor: pointer;
  }
</style>
