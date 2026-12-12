<script lang="ts">
  import { onMount } from 'svelte'
  import { QUESTIONS, lessonFor } from '../content/index'
  import { loadLastResult, storage } from '../quiz/persist'
  import { TOPICS, type TopicId } from '../content/topics'
  import { hrefFor, navigate, type Route } from '../lib/router.svelte'
  import { correctAnswerItems } from '../quiz/answerText'
  import IllustrationView from '../quiz/ui/IllustrationView.svelte'
  import SpeakButton from '../speech/SpeakButton.svelte'
  import type { Question } from '../quiz/types'
  import { lastResult } from './Quiz.svelte'

  // Nach Neuladen ist der Modulspeicher leer: dann das gespeicherte Ergebnis nehmen.
  const r = lastResult.value ?? loadLastResult(storage(), QUESTIONS)
  if (r) lastResult.value = r
  // Ohne Ergebnis gibt es nichts zu zeigen.
  onMount(() => { if (!r) navigate({ name: 'tests' }) })

  const share = r && r.total > 0 ? r.score / r.total : 0
  const message = share >= 0.9 ? 'Super!' : share >= 0.6 ? 'Gut gemacht!' : 'Du bist auf dem Weg – übe die Themen unten nochmal.'
  const title = (t: TopicId) => TOPICS.find(x => x.id === t)?.title ?? t
  const wrong = r?.items.filter(i => !i.correct) ?? []
  // Vorlesen: Frage, richtige Antwort (nur die Texte) und Erklärung
  const readAloud = (q: Question) => {
    const lines = correctAnswerItems(q).map(a => a.text).filter(t => t !== '')
    return [q.prompt, lines.length > 0 ? `Richtig ist: ${lines.join('. ')}.` : '', q.explain].filter(t => t !== '').join(' ')
  }
  const again: Route = r?.spec.kind === 'topic' ? { name: 'quizTopic', topic: r.spec.topic } : { name: 'quizProbe' }
</script>

{#if r}
  <main class="page">
    <h1>{r.score} von {r.total} Punkten</h1>
    <p class="msg" role="status">{message}</p>

    {#if r.strong.length > 0}
      <section>
        <h2>Das kannst du schon</h2>
        <ul class="topics">
          {#each r.strong as t (t)}<li><a class="chip good" href={hrefFor({ name: 'lesson', topic: t })}>✅ {title(t)}</a></li>{/each}
        </ul>
      </section>
    {/if}
    {#if r.weak.length > 0}
      <section>
        <h2>Das schaust du dir nochmal an</h2>
        <ul class="topics">
          {#each r.weak as t (t)}
            <li><a class="chip" href={hrefFor({ name: 'lesson', topic: t })} data-has-lesson={!!lessonFor(t)}>📖 {title(t)}</a></li>
          {/each}
        </ul>
      </section>
    {/if}

    {#if wrong.length > 0}
      <section>
        <h2>Hier lag die Lösung woanders</h2>
        {#each wrong as w (w.item.q.id)}
          <article class="card">
            <div class="head"><h3>{w.item.q.prompt}</h3><SpeakButton text={readAloud(w.item.q)} /></div>
            <p class="right">Richtig ist:</p>
            <ul class="answers">
              {#each correctAnswerItems(w.item.q) as a, i (i)}
                <!-- Hier darf das Bild leuchten: Die Antwort ist ja schon verraten. -->
                <li class:pic={!!a.image}>{#if a.image}<IllustrationView image={a.image} width={w.item.q.type === 'match' ? 130 : 280} />{/if}{#if a.text}<span>{a.text}</span>{/if}</li>
              {/each}
            </ul>
            <p class="explain">{w.item.q.explain}</p>
          </article>
        {/each}
      </section>
    {/if}

    <nav class="actions">
      <a class="btn primary" href={hrefFor(again)}>Nochmal üben</a>
      <a class="btn" href={hrefFor({ name: 'tests' })}>Zu den Tests</a>
      <a class="btn" href={hrefFor({ name: 'home' })}>Start</a>
    </nav>
  </main>
{/if}

<style>
  .page { max-width: 48rem; margin: 0 auto; padding: 1.5rem; }
  h1 { text-align: center; font-size: 2.6rem; margin: 0.5rem 0; }
  .msg { text-align: center; font-size: 1.5rem; font-weight: 700; color: #1f6f2f; margin: 0 0 1.5rem; }
  h2 { font-size: 1.4rem; margin: 1.5rem 0 0.5rem; }
  .topics { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 0.75rem; }
  .chip {
    display: inline-flex; align-items: center; min-height: 48px; padding: 0 1.1rem; border-radius: 1.5rem; background: #fff;
    border: 3px solid var(--c-minus); color: var(--c-text); font-weight: 700; text-decoration: none;
  }
  .chip.good { border-color: #2f9e44; background: #e6f7e9; }
  .card { margin: 0 0 1rem; padding: 0.75rem 1.25rem; border-radius: 1.25rem; background: #fff; border: 3px solid #d9c9a8; }
  .card .head { display: flex; align-items: flex-start; gap: 0.75rem; }
  .card h3 { margin: 0 0 0.5rem; font-size: 1.1rem; flex: 1; }
  .right { margin: 0; font-weight: 700; color: #1f6f2f; }
  .card ul { margin: 0 0 0.5rem; padding-left: 1.25rem; }
  .answers li.pic { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; margin: 0.35rem 0; }
  .explain { margin: 0; }
  .actions { display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: center; margin-top: 2rem; }
  .btn {
    display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 1.5rem; border-radius: 1.75rem;
    border: 3px solid #8a5a2e; background: #fff; font-weight: 700; color: var(--c-text); text-decoration: none;
  }
  .btn.primary { background: #2f9e44; border-color: #1f6f2f; color: #fff; }
</style>
