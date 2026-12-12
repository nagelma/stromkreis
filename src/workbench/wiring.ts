import type { TerminalRef } from '../sim/types';

// Auswahl-Logik für neue Kabel: erst einen Anschluss antippen, dann den zweiten (oder direkt ziehen).

export interface WireStep {
  /** gewählter erster Anschluss danach */
  selected: TerminalRef | null;
  /** neues Kabel zwischen diesen beiden Anschlüssen */
  connect?: [TerminalRef, TerminalRef];
}

export const sameRef = (a: TerminalRef | null, b: TerminalRef | null): boolean =>
  !!a && !!b && a.partId === b.partId && a.terminal === b.terminal;

export function tapTerminalStep(selected: TerminalRef | null, ref: TerminalRef): WireStep {
  if (!selected) return { selected: ref };
  if (sameRef(selected, ref)) return { selected: null };
  return { selected: null, connect: [selected, ref] };
}

/** snap: Anschluss unter dem Finger beim Loslassen (oder null) */
export function dropWireStep(selected: TerminalRef | null, from: TerminalRef, snap: TerminalRef | null): WireStep {
  if (snap && !sameRef(snap, from)) return { selected: null, connect: [from, snap] };
  // Finger ist auf dem Start-Anschluss geblieben: Das war ein Tippen mit Zittern.
  if (snap) return tapTerminalStep(selected, from);
  return { selected };
}
