import type { MaterialId, PartKind, TerminalRef } from '../sim/types';
import type { Point } from './geometry';

// Reiner Gesten-Automat: Koordinaten sind bereits Werkbank-Koordinaten.
// Nur ein Finger zählt; weitere Finger werden ignoriert, bis der erste losgelassen ist.

export type PaletteItem = { kind: PartKind; material?: MaterialId };
export type Target =
  | { kind: 'terminal'; ref: TerminalRef } | { kind: 'part'; id: string } | { kind: 'wire'; id: string }
  | { kind: 'palette'; item: PaletteItem } | { kind: 'empty' }
  | { kind: 'bend'; wireId: string; index: number };
export type GestureAction =
  | { type: 'tapTerminal'; ref: TerminalRef } | { type: 'tapPart'; id: string } | { type: 'tapEmpty' }
  | { type: 'dragPart'; id: string; x: number; y: number } | { type: 'dropPart'; id: string; x: number; y: number; overPalette: boolean }
  | { type: 'spawnFromPalette'; item: PaletteItem; x: number; y: number }
  | { type: 'longPress'; target: { kind: 'part' | 'wire'; id: string } }
  // Ergänzungen: Leisten-Teil nur angetippt; Kabel direkt von Anschluss zu Anschluss ziehen
  | { type: 'tapPalette'; item: PaletteItem }
  | { type: 'dragWire'; from: TerminalRef; x: number; y: number } | { type: 'dropWire'; from: TerminalRef; x: number; y: number }
  // Knickpunkte: index null = neuen Punkt aus dem Kabel ziehen, sonst vorhandenen Punkt verschieben
  | { type: 'dragBend'; wireId: string; index: number | null; x: number; y: number }
  | { type: 'dropBend'; wireId: string; index: number | null; x: number; y: number }
  | { type: 'tapBend'; wireId: string; index: number };

export const TAP_SLOP = 10;       // Werkbank-Einheiten (Standard, wenn kein Maßstab bekannt ist)
export const TAP_SLOP_CSS = 12;   // CSS-px: so weit darf ein Kinderfinger zittern, ohne dass aus Tippen Ziehen wird
export const LONG_PRESS_MS = 600;

type Timers = { set: typeof setTimeout; clear: typeof clearTimeout };

interface Active {
  pointerId: number;
  start: Point;
  target: Target;
  /** pending: noch Tippen möglich; drag: zieht; done: Geste ist erledigt, Rest wird ignoriert */
  mode: 'pending' | 'drag' | 'done';
  timer?: ReturnType<typeof setTimeout>;
  /** ID des gezogenen Teils (bei Leisten-Teilen erst nach spawnFromPalette bekannt) */
  partId?: string;
}

/**
 * `emit` darf bei `spawnFromPalette` die ID des neu angelegten Teils zurückgeben;
 * nur dann folgen dragPart/dropPart für dieses Teil.
 * `slop` liefert die Tipp-Toleranz in Werkbank-Einheiten (die Werkbank rechnet TAP_SLOP_CSS über ihren Maßstab um).
 */
export function createGestures(emit: (a: GestureAction) => string | void, timers?: Timers, slop: () => number = () => TAP_SLOP) {
  const set: Timers['set'] = timers?.set ?? (((fn: () => void, ms?: number) => setTimeout(fn, ms)) as Timers['set']);
  const clear: Timers['clear'] = timers?.clear ?? ((id?: ReturnType<typeof setTimeout>) => clearTimeout(id));
  let active: Active | null = null;

  function stopTimer(a: Active) {
    if (a.timer !== undefined) { clear(a.timer); a.timer = undefined; }
  }

  function startDrag(a: Active, pt: Point) {
    stopTimer(a);
    const t = a.target;
    if (t.kind === 'part') {
      a.mode = 'drag'; a.partId = t.id;
      emit({ type: 'dragPart', id: t.id, x: pt.x, y: pt.y });
    } else if (t.kind === 'palette') {
      const id = emit({ type: 'spawnFromPalette', item: t.item, x: pt.x, y: pt.y });
      if (typeof id === 'string') { a.mode = 'drag'; a.partId = id; } else a.mode = 'done';
    } else if (t.kind === 'terminal') {
      a.mode = 'drag';
      emit({ type: 'dragWire', from: t.ref, x: pt.x, y: pt.y });
    } else if (t.kind === 'wire' || t.kind === 'bend') {
      a.mode = 'drag';
      emitBend('dragBend', t, pt);
    } else {
      a.mode = 'done'; // leere Fläche lässt sich nicht ziehen
    }
  }

  function emitBend(type: 'dragBend' | 'dropBend', t: Target, pt: Point) {
    if (t.kind === 'wire') emit({ type, wireId: t.id, index: null, x: pt.x, y: pt.y });
    else if (t.kind === 'bend') emit({ type, wireId: t.wireId, index: t.index, x: pt.x, y: pt.y });
  }

  function tap(t: Target) {
    switch (t.kind) {
      case 'terminal': emit({ type: 'tapTerminal', ref: t.ref }); break;
      case 'part': emit({ type: 'tapPart', id: t.id }); break;
      case 'palette': emit({ type: 'tapPalette', item: t.item }); break;
      case 'bend': emit({ type: 'tapBend', wireId: t.wireId, index: t.index }); break;
      default: emit({ type: 'tapEmpty' });
    }
  }

  return {
    /** Würde `down` diesen Finger annehmen? (frei, oder derselbe Finger nach verlorenem up) */
    accepts(pointerId: number): boolean {
      return !active || active.pointerId === pointerId;
    },

    /** Gehört die laufende Geste diesem Finger? */
    owns(pointerId: number): boolean {
      return !!active && active.pointerId === pointerId;
    },

    /** Liefert false, wenn der Finger ignoriert wird (zweiter Finger). */
    down(pointerId: number, pt: Point, target: Target): boolean {
      if (active && active.pointerId === pointerId) { stopTimer(active); active = null } // up ging verloren
      if (active) return false; // zweiter Finger
      const a: Active = { pointerId, start: { ...pt }, target, mode: 'pending' };
      active = a;
      if (target.kind === 'part' || target.kind === 'wire') {
        const longTarget = { kind: target.kind, id: target.id };
        a.timer = set(() => {
          a.timer = undefined;
          if (active !== a || a.mode !== 'pending') return;
          a.mode = 'done';
          emit({ type: 'longPress', target: longTarget });
        }, LONG_PRESS_MS);
      }
      return true;
    },

    move(pointerId: number, pt: Point, _overPalette: boolean): void {
      const a = active;
      if (!a || a.pointerId !== pointerId) return;
      if (a.mode === 'pending') {
        if (Math.hypot(pt.x - a.start.x, pt.y - a.start.y) > slop()) startDrag(a, pt);
        return;
      }
      if (a.mode !== 'drag') return;
      if (a.target.kind === 'terminal') emit({ type: 'dragWire', from: a.target.ref, x: pt.x, y: pt.y });
      else if (a.target.kind === 'wire' || a.target.kind === 'bend') emitBend('dragBend', a.target, pt);
      else if (a.partId !== undefined) emit({ type: 'dragPart', id: a.partId, x: pt.x, y: pt.y });
    },

    up(pointerId: number, pt: Point, overPalette: boolean): void {
      const a = active;
      if (!a || a.pointerId !== pointerId) return;
      active = null;
      stopTimer(a);
      if (a.mode === 'pending') tap(a.target);
      else if (a.mode === 'drag') {
        if (a.target.kind === 'terminal') emit({ type: 'dropWire', from: a.target.ref, x: pt.x, y: pt.y });
        else if (a.target.kind === 'wire' || a.target.kind === 'bend') emitBend('dropBend', a.target, pt);
        else if (a.partId !== undefined) emit({ type: 'dropPart', id: a.partId, x: pt.x, y: pt.y, overPalette });
      }
    },

    cancel(pointerId: number): void {
      const a = active;
      if (!a || a.pointerId !== pointerId) return;
      stopTimer(a);
      active = null;
    },
  };
}
