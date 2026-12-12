import type { Circuit } from '../sim/types';
import { sanitize } from '../workbench/editor';
import { TOPICS, type TopicId } from '../content/topics';

export interface QuizRecord { kind: 'topic' | 'probe'; topic?: TopicId; date: string; score: number; total: number; questionIds: string[]; weakTopics: TopicId[] }
export interface Progress { version: 1; lessonsDone: TopicId[]; tasksSolved: string[]; quizzes: QuizRecord[]; workbench: Circuit | null; installHintDismissed: boolean }

export const STORAGE_KEY = 'stromkreis.progress';
const MAX_QUIZZES = 30;
const KEEP_PROBES = 10;

export function defaultProgress(): Progress {
  return { version: 1, lessonsDone: [], tasksSolved: [], quizzes: [], workbench: null, installHintDismissed: false };
}

const TOPIC_IDS = new Set<string>(TOPICS.map(t => t.id));
const isTopic = (v: unknown): v is TopicId => typeof v === 'string' && TOPIC_IDS.has(v);
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStringArray = (v: unknown): v is string[] => Array.isArray(v) && v.every(x => typeof x === 'string');

// Unbekannte Themen-IDs (z. B. aus einer älteren App-Version) werden herausgefiltert, doppelte entfernt.
function cleanTopics(v: unknown): TopicId[] | null {
  if (!Array.isArray(v)) return null;
  return [...new Set(v.filter(isTopic))];
}

// Ungültige Quiz-Einträge werden verworfen; ist `quizzes` selbst kein Array, ist das Feld ungültig.
function cleanQuiz(v: unknown): QuizRecord | null {
  if (!isObj(v)) return null;
  if (v.kind !== 'topic' && v.kind !== 'probe') return null;
  if (typeof v.date !== 'string' || !Number.isFinite(v.score) || !Number.isFinite(v.total)) return null;
  if (!isStringArray(v.questionIds)) return null;
  const weakTopics = cleanTopics(v.weakTopics);
  if (!weakTopics) return null;
  const r: QuizRecord = { kind: v.kind, date: v.date, score: v.score as number, total: v.total as number, questionIds: v.questionIds, weakTopics };
  if (isTopic(v.topic)) r.topic = v.topic;
  return r;
}

// Liefert immer einen gültigen Fortschritt, wirft nie. Ist ein Feld vom falschen Typ, gelten die Standardwerte für alles.
export function loadProgress(storage: Storage): Progress {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return defaultProgress();
    const d: unknown = JSON.parse(raw);
    if (!isObj(d) || d.version !== 1) return defaultProgress();
    const lessonsDone = cleanTopics(d.lessonsDone);
    if (!lessonsDone || !isStringArray(d.tasksSolved) || !Array.isArray(d.quizzes) || typeof d.installHintDismissed !== 'boolean') return defaultProgress();
    if (d.workbench !== null && !isObj(d.workbench)) return defaultProgress();
    const quizzes = d.quizzes.map(cleanQuiz).filter((q): q is QuizRecord => q !== null);
    return {
      version: 1, lessonsDone, tasksSolved: d.tasksSolved, quizzes: pruneQuizzes(quizzes),
      workbench: d.workbench === null ? null : sanitize(d.workbench),
      installHintDismissed: d.installHintDismissed,
    };
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(storage: Storage, p: Progress): void {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Speicher voll oder gesperrt (privater Modus): Fortschritt bleibt nur im Arbeitsspeicher.
  }
}

/**
 * Kürzt die Liste auf höchstens MAX_QUIZZES Einträge. Immer erhalten bleiben der neueste Kurztest pro Thema
 * und die neuesten KEEP_PROBES Probe-Trainings; der Rest wird mit den neuesten übrigen aufgefüllt. Die Reihenfolge bleibt.
 */
export function pruneQuizzes(qs: QuizRecord[]): QuizRecord[] {
  if (qs.length <= MAX_QUIZZES) return qs;
  const keep = new Set<number>();
  const topicsSeen = new Set<string>();
  let probes = 0;
  for (let i = qs.length - 1; i >= 0; i--) {
    const q = qs[i];
    if (q.kind === 'probe') { if (probes < KEEP_PROBES) { keep.add(i); probes++; } }
    else if (q.topic && !topicsSeen.has(q.topic)) { keep.add(i); topicsSeen.add(q.topic); }
  }
  for (let i = qs.length - 1; i >= 0 && keep.size < MAX_QUIZZES; i--) keep.add(i);
  return qs.filter((_, i) => keep.has(i));
}

export function addQuiz(p: Progress, r: QuizRecord): Progress {
  return { ...p, quizzes: pruneQuizzes([...p.quizzes, r]) };
}

export function lastQuiz(p: Progress, kind: 'topic' | 'probe', topic?: TopicId): QuizRecord | undefined {
  for (let i = p.quizzes.length - 1; i >= 0; i--) {
    const q = p.quizzes[i];
    if (q.kind === kind && (kind === 'probe' || q.topic === topic)) return q;
  }
  return undefined;
}
