<script lang="ts">
  import { router } from './lib/router.svelte'
  import Home from './pages/Home.svelte'
  import Placeholder from './pages/Placeholder.svelte'
  import Build from './pages/Build.svelte'
  import BuildTask from './pages/BuildTask.svelte'
  import TestHome from './pages/TestHome.svelte'
  import Quiz from './pages/Quiz.svelte'
  import Result from './pages/Result.svelte'
</script>

{#if router.route.name === 'home'}
  <Home />
{:else if router.route.name === 'learn'}
  <Placeholder title="Lernen" />
{:else if router.route.name === 'lesson'}
  <Placeholder title="Lernseite" />
{:else if router.route.name === 'build'}
  <Build />
{:else if router.route.name === 'buildTask'}
  {#key router.route.taskId}
    <BuildTask taskId={router.route.taskId} />
  {/key}
{:else if router.route.name === 'tests'}
  <TestHome />
{:else if router.route.name === 'quizTopic'}
  {#key router.route.topic}
    <Quiz spec={{ kind: 'topic', topic: router.route.topic }} />
  {/key}
{:else if router.route.name === 'quizProbe'}
  <Quiz spec={{ kind: 'probe' }} />
{:else if router.route.name === 'result'}
  <Result />
{/if}
