<script lang="ts">
  import type { Question } from '../types'
  import SpeakButton from '../../speech/SpeakButton.svelte'
  import IllustrationView from './IllustrationView.svelte'
  import './quiz.css'

  let { q, showImage = true }: { q: Question; showImage?: boolean } = $props()
</script>

<div class="q-head">
  <h2>{q.prompt}</h2>
  <SpeakButton text={q.prompt} />
</div>
{#if showImage && q.image}
  <div class="q-image"><IllustrationView image={q.image} width={420} live={false} /></div>
{/if}
