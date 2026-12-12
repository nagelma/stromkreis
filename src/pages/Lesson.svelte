<script lang="ts">
  import { lessonFor } from '../content/index'
  import { TOPICS, type TopicId } from '../content/topics'
  import { hrefFor } from '../lib/router.svelte'
  import { progress } from '../progress/progress.svelte'
  import LessonBlock from '../ui/LessonBlock.svelte'

  let { topic }: { topic: TopicId } = $props()

  const lesson = $derived(lessonFor(topic))
  const title = $derived(TOPICS.find(t => t.id === topic)?.title ?? '')
  const done = $derived(progress.value.lessonsDone.includes(topic))
  const firstTask = $derived(lesson?.taskIds[0])

  function markDone() {
    progress.update(p => p.lessonsDone.includes(topic) ? p : { ...p, lessonsDone: [...p.lessonsDone, topic] })
  }
</script>

<main class="page">
  <a class="back" href={hrefFor({ name: 'learn' })}>← Lernen</a>
  {#if lesson}
    <h1><span aria-hidden="true">{lesson.icon}</span> {lesson.title}</h1>
    <article>
      {#each lesson.blocks as block, i (i)}<LessonBlock {block} />{/each}
    </article>
    <div class="actions">
      <button type="button" class="act read" class:done onclick={markDone}>{done ? 'Gelesen ✓' : 'Gelesen'}</button>
      {#if firstTask}
        <a class="act try" href={hrefFor({ name: 'buildTask', taskId: firstTask })}>Probier's aus</a>
      {/if}
      <a class="act test" href={hrefFor({ name: 'quizTopic', topic })}>Teste dich</a>
    </div>
  {:else}
    <h1>{title}</h1>
    <p class="soon">Diese Lernseite ist noch nicht fertig.</p>
  {/if}
</main>

<style>
  .page { max-width: 46rem; margin: 0 auto; padding: 1.5rem 1.5rem 3rem; }
  .back { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; color: var(--c-minus); font-weight: 700; }
  h1 { margin: 0.5rem 0 0; }
  .actions { display: flex; flex-wrap: wrap; gap: 1rem; margin-top: 2.5rem; }
  .act {
    display: inline-flex; align-items: center; justify-content: center; min-height: 56px; padding: 0 1.5rem;
    font: inherit; font-size: 1.2rem; font-weight: 700; border-radius: 1.25rem; text-decoration: none; cursor: pointer;
    border: 3px solid; box-shadow: 0 4px 0 rgb(0 0 0 / 0.18);
  }
  .read { background: #fff; color: #1f6b34; border-color: #1f6b34; }
  .read.done { background: #1f6b34; color: #fff; }
  .try { background: var(--c-strom); color: #3b2300; border-color: #8a4b00; }
  .test { background: var(--c-plus); color: #fff; border-color: #7d1220; }
  .soon { font-size: 1.2rem; }
</style>
