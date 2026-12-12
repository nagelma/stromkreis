<script lang="ts" module>
  import type { Answer, Prepared, QuizSpec } from '../quiz/types'
  import type { TopicId } from '../content/topics'

  export interface LastResult {
    spec: QuizSpec
    items: { item: Prepared; answer: Answer; correct: boolean }[]
    score: number
    total: number
    strong: TopicId[]
    weak: TopicId[]
  }

  /** Das Ergebnis des letzten Durchgangs; die Ergebnisseite zeigt es an. */
  export const lastResult: { value: LastResult | null } = { value: null }
</script>

<script lang="ts">
  import { QUESTIONS } from '../content/index'
  import { mulberry32 } from '../lib/rng'
  import { hrefFor, navigate } from '../lib/router.svelte'
  import { addQuiz, lastQuiz } from '../progress/progress'
  import { progress } from '../progress/progress.svelte'
  import { drawQuiz } from '../quiz/draw'
  import { evaluate } from '../quiz/evaluate'
  import { scoreQuiz } from '../quiz/score'
  import BuildQ from '../quiz/ui/BuildQ.svelte'
  import ChoiceQ from '../quiz/ui/ChoiceQ.svelte'
  import ClozeQ from '../quiz/ui/ClozeQ.svelte'
  import FindErrorQ from '../quiz/ui/FindErrorQ.svelte'
  import MatchQ from '../quiz/ui/MatchQ.svelte'
  import SortQ from '../quiz/ui/SortQ.svelte'
  import TrueFalseQ from '../quiz/ui/TrueFalseQ.svelte'

  let { spec }: { spec: QuizSpec } = $props()

  const recent = (s: QuizSpec) => lastQuiz(progress.value, s.kind, s.kind === 'topic' ? s.topic : undefined)?.questionIds ?? []
  // Die Seite wird pro Route neu aufgebaut (App), spec ändert sich nie.
  // svelte-ignore state_referenced_locally
  const items = drawQuiz(QUESTIONS, spec, mulberry32(Date.now()), recent(spec))
  const answers: Answer[] = []
  let idx = $state(0)

  const COMPONENTS = { choice: ChoiceQ, truefalse: TrueFalseQ, findError: FindErrorQ, sort: SortQ, match: MatchQ, cloze: ClozeQ, build: BuildQ }

  function answered(a: Answer) {
    // Keine Rückmeldung während des Tests: gewertet wird erst am Ende.
    answers[idx] = a
    if (idx + 1 < items.length) { idx++; return }
    const graded = items.map((item, i) => ({ item, answer: answers[i], correct: evaluate(item.q, answers[i]) }))
    const s = scoreQuiz(graded.map(g => ({ q: g.item.q, correct: g.correct })))
    lastResult.value = { spec, items: graded, ...s }
    progress.update(p => addQuiz(p, {
      kind: spec.kind, ...(spec.kind === 'topic' ? { topic: spec.topic } : {}),
      date: new Date().toISOString(), score: s.score, total: s.total,
      questionIds: items.map(i => i.q.id), weakTopics: s.weak,
    }))
    navigate({ name: 'result' })
  }
</script>

<main class="page">
  <a class="back" href={hrefFor({ name: 'tests' })}>← Testen</a>
  {#if items.length === 0}
    <h1>Hier gibt es noch keine Fragen</h1>
    <p><a class="btn" href={hrefFor({ name: 'tests' })}>Zurück</a></p>
  {:else}
    <div class="bar" role="progressbar" aria-valuemin="1" aria-valuemax={items.length} aria-valuenow={idx + 1} aria-label="Fortschritt">
      <span class="fill" style:width="{((idx + 1) / items.length) * 100}%"></span>
    </div>
    <p class="count">Frage {idx + 1} von {items.length}</p>
    {#key idx}
      {@const Q = COMPONENTS[items[idx].q.type]}
      <Q item={items[idx]} onanswer={answered} />
    {/key}
  {/if}
</main>

<style>
  .page { max-width: 76rem; margin: 0 auto; padding: 1rem 1.25rem 2rem; }
  .back { display: inline-flex; align-items: center; min-height: 44px; min-width: 44px; color: var(--c-minus); font-weight: 700; }
  .bar { height: 16px; border-radius: 8px; background: #e6dcc8; overflow: hidden; margin: 0.25rem 0; }
  .fill { display: block; height: 100%; background: #2f9e44; transition: width 0.3s; }
  .count { margin: 0 0 1rem; font-weight: 700; color: #6b4a22; }
  .btn {
    display: inline-flex; align-items: center; justify-content: center; min-height: 52px; padding: 0 1.5rem; border-radius: 1.75rem;
    border: 3px solid #8a5a2e; background: #fff; font-weight: 700; color: var(--c-text); text-decoration: none;
  }
  @media (prefers-reduced-motion: reduce) { .fill { transition: none; } }
</style>
