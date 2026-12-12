<script lang="ts">
  import { MATERIALS } from '../sim/constants'
  import type { PaletteItem } from './gestures'
  import Battery from './parts/Battery.svelte'
  import Lamp from './parts/Lamp.svelte'
  import Switch from './parts/Switch.svelte'
  import TestObject from './parts/TestObject.svelte'

  // Leiste unten: Batterie, Lämpchen, Schalter und eine Kiste mit Testgegenständen.
  // Ziehen startet über `onpick` (die Werkbank übernimmt den Finger), Antippen der Kiste öffnet sie.
  let { items, onpick, boxOpen = $bindable(false) }: {
    items: PaletteItem[]
    onpick: (e: PointerEvent, item: PaletteItem) => void
    boxOpen?: boolean
  } = $props()

  const LABEL = { battery: 'Batterie 4,5 V', lamp: 'Lämpchen', switch: 'Schalter', object: '' } as const
  const parts = $derived(items.filter(i => i.kind !== 'object'))
  const objects = $derived(items.filter(i => i.kind === 'object' && i.material))
</script>

<div class="palette" data-palette>
  {#if boxOpen && objects.length > 0}
    <div class="box-grid" role="dialog" aria-label="Kiste mit Testgegenständen">
      <div class="box-head">
        <span>Zieh einen Gegenstand auf die Werkbank.</span>
        <button type="button" class="close" aria-label="Kiste schließen" onclick={() => (boxOpen = false)}>✕</button>
      </div>
      <div class="grid">
        {#each objects as item (item.material)}
          <button type="button" class="item obj" onpointerdown={e => onpick(e, item)}>
            <svg viewBox="-75 -30 150 60" aria-hidden="true"><TestObject material={item.material!} showName={false} /></svg>
            <span>{MATERIALS[item.material!].name}</span>
          </button>
        {/each}
      </div>
    </div>
  {/if}

  <div class="bar">
    {#each parts as item (item.kind)}
      <button type="button" class="item" onpointerdown={e => onpick(e, item)}>
        <svg viewBox={item.kind === 'lamp' ? '-80 -85 160 165' : '-85 -55 170 110'} aria-hidden="true">
          {#if item.kind === 'battery'}<Battery />
          {:else if item.kind === 'lamp'}<Lamp />
          {:else if item.kind === 'switch'}<Switch />{/if}
        </svg>
        <span>{LABEL[item.kind]}</span>
      </button>
    {/each}
    {#if objects.length > 0}
      <button type="button" class="item box" class:open={boxOpen} aria-expanded={boxOpen} onclick={() => (boxOpen = !boxOpen)}>
        <svg viewBox="0 0 120 80" aria-hidden="true">
          <path d="M 10 30 L 60 18 L 110 30 L 110 72 L 10 72 Z" fill="#b07a3e" stroke="#6e4618" stroke-width="3" stroke-linejoin="round" />
          <path d="M 10 30 L 110 30" stroke="#6e4618" stroke-width="3" />
          <circle cx="40" cy="22" r="9" fill="#d6a441" stroke="#8a6516" stroke-width="2" />
          <rect x="55" y="6" width="8" height="26" rx="4" fill="#e6c48f" stroke="#9a7040" stroke-width="2" transform="rotate(20 59 19)" />
          <rect x="72" y="14" width="22" height="14" rx="4" fill="#f5a3b7" stroke="#a8556b" stroke-width="2" />
        </svg>
        <span>Kiste</span>
      </button>
    {/if}
  </div>
</div>

<style>
  .palette { position: relative; }
  .bar {
    display: flex; justify-content: center; gap: 0.6rem; flex-wrap: wrap;
    padding: 0.5rem; border-radius: 0 0 1.25rem 1.25rem;
    background: #8a5a2e; box-shadow: inset 0 6px 8px rgb(0 0 0 / 0.25);
  }
  .item {
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.1rem;
    min-width: 88px; min-height: 64px; padding: 0.3rem 0.6rem;
    border: 3px solid #5b3a17; border-radius: 1rem; background: #fff8ec;
    font: inherit; font-size: 0.75rem; font-weight: 700; color: var(--c-text);
    touch-action: none; user-select: none; -webkit-user-select: none; cursor: grab;
    box-shadow: 0 3px 0 rgb(0 0 0 / 0.25);
  }
  .item svg { width: 64px; height: 42px; overflow: visible; }
  .box { cursor: pointer; background: #ffe8b0; }
  .box.open { background: #ffd166; }
  .box-grid {
    position: absolute; left: 50%; bottom: calc(100% + 0.5rem); transform: translateX(-50%);
    width: min(36rem, 96vw); padding: 0.6rem; border-radius: 1.25rem;
    background: #fff8ec; border: 4px solid #8a5a2e; box-shadow: 0 8px 20px rgb(0 0 0 / 0.3);
    z-index: 5;
  }
  .box-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; font-size: 0.8rem; font-weight: 700; padding: 0 0.25rem 0.4rem; }
  .close { width: 48px; height: 48px; border-radius: 50%; border: 2px solid #8a5a2e; background: #fff; font-size: 1.2rem; cursor: pointer; }
  .grid { display: grid; grid-template-columns: repeat(5, 1fr); gap: 0.4rem; }
  .obj { min-width: 0; min-height: 76px; font-size: 0.65rem; line-height: 1.15; text-align: center; padding: 0.3rem 0.2rem; }
  .obj svg { width: 72px; height: 30px; }
</style>
