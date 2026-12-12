import { TOPICS, type TopicId } from '../content/topics'

export type Route =
  | { name: 'home' }
  | { name: 'learn' }
  | { name: 'lesson'; topic: TopicId }
  | { name: 'build' }
  | { name: 'buildTask'; taskId: string }
  | { name: 'tests' }
  | { name: 'quizTopic'; topic: TopicId }
  | { name: 'quizProbe' }
  | { name: 'result' }

const HOME: Route = { name: 'home' }

function asTopic(s: string | undefined): TopicId | null {
  const t = TOPICS.find((x) => x.id === s)
  return t ? t.id : null
}

export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean)
  const [head, arg, ...rest] = parts
  if (rest.length > 0) return HOME
  switch (head) {
    case undefined:
      return HOME
    case 'lernen': {
      if (arg === undefined) return { name: 'learn' }
      const topic = asTopic(arg)
      return topic ? { name: 'lesson', topic } : HOME
    }
    case 'bauen': {
      if (arg === undefined) return { name: 'build' }
      try {
        return { name: 'buildTask', taskId: decodeURIComponent(arg) }
      } catch {
        return HOME
      }
    }
    case 'testen': {
      if (arg === undefined) return { name: 'tests' }
      if (arg === 'probe') return { name: 'quizProbe' }
      const topic = asTopic(arg)
      return topic ? { name: 'quizTopic', topic } : HOME
    }
    case 'ergebnis':
      return arg === undefined ? { name: 'result' } : HOME
    default:
      return HOME
  }
}

export function hrefFor(route: Route): string {
  switch (route.name) {
    case 'home': return '#/'
    case 'learn': return '#/lernen'
    case 'lesson': return `#/lernen/${route.topic}`
    case 'build': return '#/bauen'
    case 'buildTask': return `#/bauen/${encodeURIComponent(route.taskId)}`
    case 'tests': return '#/testen'
    case 'quizTopic': return `#/testen/${route.topic}`
    case 'quizProbe': return '#/testen/probe'
    case 'result': return '#/ergebnis'
  }
}

export const router = $state<{ route: Route }>({ route: parseHash(globalThis.location?.hash ?? '') })

if (typeof window !== 'undefined') {
  window.addEventListener('hashchange', () => {
    router.route = parseHash(window.location.hash)
  })
}

export function navigate(route: Route): void {
  window.location.hash = hrefFor(route)
}
