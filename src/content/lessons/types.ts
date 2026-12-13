import type { TopicId } from '../topics'
import type { Illustration } from '../../quiz/types'

export type AnimationName = 'stromfluss' | 'schalter' | 'reihe-parallel'

export type Block =
  | { type: 'h'; text: string }
  | { type: 'p'; text: string }
  | { type: 'merke'; text: string }
  | { type: 'beispiel'; text: string }
  | { type: 'figure'; image: Illustration; caption: string }
  | { type: 'animation'; name: AnimationName }
  | { type: 'list'; items: string[] }

export interface Lesson { topic: TopicId; title: string; icon: string; blocks: Block[]; taskIds: string[] }
