<script lang="ts">
  import type { Block } from '../content/lessons/types'
  import IllustrationView from '../quiz/ui/IllustrationView.svelte'
  import SpeakButton from '../speech/SpeakButton.svelte'
  import ReiheParallel from './animations/ReiheParallel.svelte'
  import Schalter from './animations/Schalter.svelte'
  import Stromfluss from './animations/Stromfluss.svelte'

  let { block }: { block: Block } = $props()
</script>

{#if block.type === 'h'}
  <h2>{block.text}</h2>
{:else if block.type === 'p'}
  <div class="row"><p>{block.text}</p><SpeakButton text={block.text} /></div>
{:else if block.type === 'merke'}
  <aside class="merke">
    <div class="row"><p><strong>Merke:</strong> {block.text}</p><SpeakButton text={`Merke: ${block.text}`} /></div>
  </aside>
{:else if block.type === 'beispiel'}
  <aside class="beispiel">
    <div class="row"><p><strong>Beispiel:</strong> {block.text}</p><SpeakButton text={`Beispiel: ${block.text}`} /></div>
  </aside>
{:else if block.type === 'figure'}
  <figure><IllustrationView image={block.image} width={520} /><figcaption><span>{block.caption}</span><SpeakButton text={block.caption} /></figcaption></figure>
{:else if block.type === 'animation'}
  <div class="anim">
    {#if block.name === 'stromfluss'}<Stromfluss />
    {:else if block.name === 'schalter'}<Schalter />
    {:else}<ReiheParallel />{/if}
  </div>
{:else}
  <!-- nach Stelle, nicht nach Text: Ein doppelter Punkt darf die Seite nicht abstürzen lassen -->
  <div class="row"><ul>{#each block.items as item, i (i)}<li>{item}</li>{/each}</ul><SpeakButton text={block.items.map(t => t.replace(/[.!?:]\s*$/, '')).join('. ') + '.'} /></div>
{/if}

<style>
  h2 { font-size: 1.6rem; margin: 2rem 0 0.5rem; }
  .row { display: flex; align-items: flex-start; gap: 0.75rem; }
  p { margin: 0.5rem 0; font-size: 1.15rem; line-height: 1.7; flex: 1; }
  .row :global(.speak) { flex: none; margin-top: 0.4rem; }
  .merke { margin: 1.25rem 0; padding: 0.75rem 1.25rem; border-radius: 1.25rem; background: #fff3c4; border: 3px solid var(--c-strom); }
  .merke strong { color: #8a4b00; }
  .beispiel { margin: 1.25rem 0; padding: 0.75rem 1.25rem; border-radius: 1.25rem; background: #e9f6ec; border: 3px dashed #4c9a5e; }
  .beispiel strong { color: #2f6b3d; }
  figure { margin: 1.25rem 0; display: flex; flex-direction: column; align-items: center; gap: 0.5rem; }
  figcaption { display: flex; align-items: center; justify-content: center; gap: 0.75rem; text-align: center; font-size: 1rem; }
  figcaption :global(.speak) { flex: none; }
  .anim { margin: 1.25rem 0; padding: 1rem; border-radius: 1.25rem; background: #fff; border: 3px solid #e6d9bd; }
  ul { margin: 0.5rem 0; padding-left: 1.5rem; font-size: 1.15rem; line-height: 1.8; flex: 1; }
</style>
