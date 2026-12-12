import type { TopicId } from '../content/topics';
import type { Circuit } from '../sim/types';
import type { PaletteItem } from '../workbench/gestures';

export interface CheckResult { ok: boolean; message: string }   // message: kindgerechte Rückmeldung

export interface BuildTask {
  id: string; topic: TopicId; title: string; prompt: string; hint: string;
  start?: Circuit; palette?: PaletteItem[] | 'all'; picture?: { circuit: Circuit; view: 'bild' | 'schaltplan' };
  check: (c: Circuit) => CheckResult;
}
