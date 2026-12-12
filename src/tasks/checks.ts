import { LIT_THRESHOLD } from '../sim/constants';
import { simulate } from '../sim/simulate';
import type { Circuit, MaterialId, PartKind } from '../sim/types';
import type { CheckResult } from './types';

export type { BuildTask, CheckResult } from './types';
// Die Aufgaben selbst liegen unter content/tasks; hier nur der gemeinsame Zugang.
// (Kreisimport ist ungefährlich: die Aufgaben benutzen die Prüf-Hilfen nur innerhalb ihrer check-Funktionen.)
export { BUILD_TASKS, taskById } from '../content/tasks/index';

// Alle Funktionen hier arbeiten nur auf Kopien: die Werkbank des Kindes bleibt unverändert.

/** IDs der leuchtenden Lämpchen */
export function lit(c: Circuit): string[] {
  const { lampBrightness } = simulate(c);
  return c.parts.filter(p => p.kind === 'lamp' && !p.removed && (lampBrightness[p.id] ?? 0) > LIT_THRESHOLD).map(p => p.id);
}

export function count(c: Circuit, kind: PartKind): number {
  return c.parts.filter(p => p.kind === kind).length;
}

export function lamps(c: Circuit): string[] {
  return c.parts.filter(p => p.kind === 'lamp').map(p => p.id);
}

export function switches(c: Circuit): string[] {
  return c.parts.filter(p => p.kind === 'switch').map(p => p.id);
}

export function withSwitch(c: Circuit, id: string, closed: boolean): Circuit {
  return { ...c, parts: c.parts.map(p => (p.id === id && p.kind === 'switch' ? { ...p, closed } : p)) };
}

export function withAllSwitches(c: Circuit, closed: boolean): Circuit {
  return { ...c, parts: c.parts.map(p => (p.kind === 'switch' ? { ...p, closed } : p)) };
}

export function withLamp(c: Circuit, id: string, removed: boolean): Circuit {
  return { ...c, parts: c.parts.map(p => (p.id === id && p.kind === 'lamp' ? { ...p, removed } : p)) };
}

/** Kopie, in der alle Lämpchen eingedreht sind: Geprüft wird dann der Aufbau, nicht ein gerade herausgedrehtes Lämpchen. */
export function screwedIn(c: Circuit): Circuit {
  return { ...c, parts: c.parts.map(p => (p.kind === 'lamp' && p.removed ? { ...p, removed: false } : p)) };
}

/** Ist gerade ein Lämpchen herausgedreht? */
export function hasRemovedLamp(c: Circuit): boolean {
  return c.parts.some(p => p.kind === 'lamp' && p.removed);
}

export const REMOVED_LAMP_HINT = 'Ein Lämpchen ist herausgedreht. Tippe es an, dann ist es wieder drin.';

export function withMaterial(c: Circuit, id: string, material: MaterialId): Circuit {
  return { ...c, parts: c.parts.map(p => (p.id === id && p.kind === 'object' ? { ...p, material } : p)) };
}

const allIn = (ids: string[], set: string[]) => ids.every(id => set.includes(id));

/**
 * Reihenschaltung: Alle genannten Lämpchen (mindestens zwei) leuchten, und dreht man eins heraus,
 * gehen alle anderen aus. Geprüft wird der Zustand der Schaltung so, wie sie ist (Schalter ggf. vorher schließen).
 */
export function isSeries(c: Circuit, lampIds: string[]): boolean {
  if (lampIds.length < 2 || !allIn(lampIds, lamps(c)) || !allIn(lampIds, lit(c))) return false;
  return lampIds.every(id => {
    const others = lampIds.filter(o => o !== id);
    const stillLit = lit(withLamp(c, id, true));
    return others.every(o => !stillLit.includes(o));
  });
}

/** Parallelschaltung: Alle genannten Lämpchen (mindestens zwei) leuchten, und dreht man eins heraus, leuchten die anderen weiter. */
export function isParallel(c: Circuit, lampIds: string[]): boolean {
  if (lampIds.length < 2 || !allIn(lampIds, lamps(c)) || !allIn(lampIds, lit(c))) return false;
  return lampIds.every(id => allIn(lampIds.filter(o => o !== id), lit(withLamp(c, id, true))));
}

/** Schalter zu → alle genannten Lämpchen leuchten, Schalter auf → keins davon. Alle übrigen Schalter sind dabei zu. */
export function switchControls(c: Circuit, switchId: string, lampIds: string[]): boolean {
  if (lampIds.length === 0 || !switches(c).includes(switchId) || !allIn(lampIds, lamps(c))) return false;
  const base = withAllSwitches(c, true);
  const on = lit(withSwitch(base, switchId, true));
  const off = lit(withSwitch(base, switchId, false));
  return allIn(lampIds, on) && lampIds.every(id => !off.includes(id));
}

export const SHORT_MESSAGE =
  'Achtung, Kurzschluss! Der Strom nimmt eine Abkürzung direkt vom Pluspol zum Minuspol. Nimm das Kabel weg, das die Abkürzung macht.';

/** Meldung, wenn die Schaltung einen Kurzschluss hat (auch erst bei geschlossenen Schaltern); sonst null. */
export function shortFailure(c: Circuit): CheckResult | null {
  return simulate(c).short || simulate(withAllSwitches(c, true)).short ? { ok: false, message: SHORT_MESSAGE } : null;
}

export const fail = (message: string): CheckResult => ({ ok: false, message });
export const pass = (message: string): CheckResult => ({ ok: true, message });

/** Kurzschluss-Meldung vor jeder anderen Rückmeldung (alle Aufgaben außer „Mach einen Kurzschluss“). */
export function unlessShort(c: Circuit, check: () => CheckResult): CheckResult {
  return shortFailure(c) ?? check();
}

/** Ohne Batterie oder Lämpchen gibt es nichts zu prüfen. */
export function missingBasics(c: Circuit): CheckResult | null {
  if (count(c, 'battery') === 0) return fail('Du brauchst eine Batterie.');
  if (count(c, 'lamp') === 0) return fail('Du brauchst ein Lämpchen.');
  return null;
}
