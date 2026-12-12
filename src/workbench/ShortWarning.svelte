<script lang="ts">
  import SpeakButton from '../speech/SpeakButton.svelte'

  const TEXT = 'Kurzschluss! Der Strom fließt am Lämpchen vorbei direkt von Pol zu Pol. Die Batterie wird heiß und ist schnell leer. An der Steckdose wäre das sehr gefährlich!'
</script>

<div class="short-warning" role="alert">
  <span class="icon" aria-hidden="true">⚠️</span>
  <p>{TEXT}</p>
  <SpeakButton text={TEXT} />
</div>

<style>
  .short-warning {
    display: flex; align-items: center; gap: 0.75rem;
    padding: 0.6rem 0.9rem; border-radius: 1rem;
    background: #fff4e6; border: 3px solid #e03131; color: #5c1010;
    box-shadow: 0 4px 0 rgb(0 0 0 / 0.15);
  }
  .icon { font-size: 2rem; line-height: 1; }
  p { margin: 0; font-size: 0.85rem; line-height: 1.35; font-weight: 700; flex: 1; }
</style>
