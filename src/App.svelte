<script lang="ts">
  import { router } from './lib/router.svelte'
  import Home from './pages/Home.svelte'
  import Placeholder from './pages/Placeholder.svelte'
  import Build from './pages/Build.svelte'
  import BuildTask from './pages/BuildTask.svelte'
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
  <Placeholder title="Testen" />
{:else if router.route.name === 'quizTopic'}
  <Placeholder title="Kurztest" />
{:else if router.route.name === 'quizProbe'}
  <Placeholder title="Probe" />
{:else if router.route.name === 'result'}
  <Placeholder title="Ergebnis" />
{/if}
