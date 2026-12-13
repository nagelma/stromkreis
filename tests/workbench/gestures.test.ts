import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { createGestures, LONG_PRESS_MS, TAP_SLOP, TAP_SLOP_CSS, type GestureAction } from '../../src/workbench/gestures';
import type { TerminalRef } from '../../src/sim/types';

const R: TerminalRef = { partId: 'B1', terminal: 0 };
const P = { x: 200, y: 200 };
let emitted: GestureAction[];
let g: ReturnType<typeof createGestures>;

beforeEach(() => {
  vi.useFakeTimers();
  emitted = [];
  // Für spawnFromPalette liefert die Werkbank die ID des neuen Teils zurück.
  g = createGestures(a => {
    emitted.push(a);
    return a.type === 'spawnFromPalette' ? 'L9' : undefined;
  });
});
afterEach(() => vi.useRealTimers());

test('Konstanten', () => {
  expect(TAP_SLOP).toBe(10);
  expect(LONG_PRESS_MS).toBe(600);
});

test('kurzes Tippen mit Zittern < 10 px bleibt Tippen', () => {
  g.down(1, { x: 100, y: 100 }, { kind: 'terminal', ref: R }); g.move(1, { x: 106, y: 104 }, false); g.up(1, { x: 106, y: 104 }, false);
  expect(emitted).toEqual([{ type: 'tapTerminal', ref: R }]);
});

test('Tippen auf Teil und auf leere Fläche', () => {
  g.down(1, P, { kind: 'part', id: 'S1' }); g.up(1, P, false);
  g.down(1, P, { kind: 'empty' }); g.up(1, P, false);
  g.down(1, P, { kind: 'wire', id: 'W1' }); g.up(1, P, false); // kurzes Tippen auf ein Kabel wirkt wie leere Fläche
  expect(emitted).toEqual([{ type: 'tapPart', id: 'S1' }, { type: 'tapEmpty' }, { type: 'tapEmpty' }]);
});

test('Bewegung > 10 px auf Teil wird Ziehen, kein Tippen', () => {
  g.down(1, P, { kind: 'part', id: 'L1' });
  g.move(1, { x: 215, y: 200 }, false);
  g.move(1, { x: 260, y: 230 }, false);
  g.up(1, { x: 270, y: 240 }, false);
  expect(emitted).toEqual([
    { type: 'dragPart', id: 'L1', x: 215, y: 200 },
    { type: 'dragPart', id: 'L1', x: 260, y: 230 },
    { type: 'dropPart', id: 'L1', x: 270, y: 240, overPalette: false },
  ]);
});

test('langer Druck ohne Bewegung meldet longPress und danach kein Tippen', () => {
  g.down(1, P, { kind: 'part', id: 'L1' }); vi.advanceTimersByTime(600); g.up(1, P, false);
  expect(emitted).toEqual([{ type: 'longPress', target: { kind: 'part', id: 'L1' } }]);
});

test('langer Druck auf Kabel meldet longPress; Wegziehen danach löscht nichts und zieht nichts', () => {
  g.down(1, P, { kind: 'wire', id: 'W1' }); vi.advanceTimersByTime(LONG_PRESS_MS);
  g.move(1, { x: 400, y: 400 }, true); g.up(1, { x: 400, y: 400 }, true);
  expect(emitted).toEqual([{ type: 'longPress', target: { kind: 'wire', id: 'W1' } }]);
});

test('langer Druck auf Teil mit anschließendem Wegziehen bleibt beim Menü', () => {
  g.down(1, P, { kind: 'part', id: 'L1' }); vi.advanceTimersByTime(700);
  g.move(1, { x: 300, y: 300 }, false); g.up(1, { x: 300, y: 300 }, true);
  expect(emitted).toEqual([{ type: 'longPress', target: { kind: 'part', id: 'L1' } }]);
});

test('kurz vor Ablauf losgelassen bleibt Tippen', () => {
  g.down(1, P, { kind: 'part', id: 'L1' }); vi.advanceTimersByTime(599); g.up(1, P, false);
  vi.advanceTimersByTime(1000);
  expect(emitted).toEqual([{ type: 'tapPart', id: 'L1' }]);
});

test('Bewegung vor Ablauf bricht langen Druck ab', () => {
  g.down(1, P, { kind: 'part', id: 'L1' });
  vi.advanceTimersByTime(300);
  g.move(1, { x: 220, y: 200 }, false);
  vi.advanceTimersByTime(600);
  expect(emitted.some(a => a.type === 'longPress')).toBe(false);
  expect(emitted).toEqual([{ type: 'dragPart', id: 'L1', x: 220, y: 200 }]);
});

test('langer Druck auf Anschluss oder leerer Fläche löst nichts aus', () => {
  g.down(1, P, { kind: 'terminal', ref: R }); vi.advanceTimersByTime(1000);
  expect(emitted).toEqual([]);
  g.cancel(1);
  g.down(1, P, { kind: 'empty' }); vi.advanceTimersByTime(1000);
  expect(emitted).toEqual([]);
});

test('zweiter Finger wird ignoriert', () => {
  g.down(1, P, { kind: 'part', id: 'L1' });
  g.down(2, { x: 500, y: 500 }, { kind: 'part', id: 'B1' });
  g.move(2, { x: 600, y: 600 }, false);
  g.up(2, { x: 600, y: 600 }, false);
  expect(emitted).toEqual([]);
  g.up(1, P, false);
  expect(emitted).toEqual([{ type: 'tapPart', id: 'L1' }]);
});

test('zweiter Finger stört den langen Druck des ersten nicht', () => {
  g.down(1, P, { kind: 'part', id: 'L1' });
  g.down(2, { x: 500, y: 500 }, { kind: 'wire', id: 'W1' });
  g.up(2, { x: 500, y: 500 }, false);
  vi.advanceTimersByTime(LONG_PRESS_MS);
  expect(emitted).toEqual([{ type: 'longPress', target: { kind: 'part', id: 'L1' } }]);
});

test('Ziehen aus der Leiste erzeugt Teil, Loslassen über der Leiste verwirft es', () => {
  const item = { kind: 'lamp' as const };
  g.down(1, { x: 300, y: 850 }, { kind: 'palette', item });
  g.move(1, { x: 300, y: 810 }, true);
  g.move(1, { x: 320, y: 700 }, false);
  g.move(1, { x: 310, y: 840 }, true);
  g.up(1, { x: 310, y: 840 }, true);
  expect(emitted).toEqual([
    { type: 'spawnFromPalette', item, x: 300, y: 810 },
    { type: 'dragPart', id: 'L9', x: 320, y: 700 },
    { type: 'dragPart', id: 'L9', x: 310, y: 840 },
    { type: 'dropPart', id: 'L9', x: 310, y: 840, overPalette: true },
  ]);
});

test('Ziehen aus der Leiste auf die Werkbank: dropPart ohne overPalette', () => {
  const item = { kind: 'object' as const, material: 'nagel' as const };
  g.down(1, { x: 300, y: 850 }, { kind: 'palette', item });
  g.move(1, { x: 300, y: 600 }, false);
  g.up(1, { x: 300, y: 500 }, false);
  expect(emitted).toEqual([
    { type: 'spawnFromPalette', item, x: 300, y: 600 },
    { type: 'dropPart', id: 'L9', x: 300, y: 500, overPalette: false },
  ]);
});

test('Antippen eines Leisten-Teils meldet tapPalette, kein Teil entsteht', () => {
  const item = { kind: 'battery' as const };
  g.down(1, { x: 300, y: 850 }, { kind: 'palette', item }); g.up(1, { x: 303, y: 852 }, true);
  expect(emitted).toEqual([{ type: 'tapPalette', item }]);
});

test('Teil zurück auf die Leiste ziehen meldet overPalette (Workbench legt es nur an den Rand, löscht nicht)', () => {
  g.down(1, P, { kind: 'part', id: 'B1' });
  g.move(1, { x: 200, y: 850 }, true);
  g.up(1, { x: 200, y: 860 }, true);
  expect(emitted).toEqual([
    { type: 'dragPart', id: 'B1', x: 200, y: 850 },
    { type: 'dropPart', id: 'B1', x: 200, y: 860, overPalette: true },
  ]);
});

test('Ziehen von einem Anschluss zieht ein Kabel', () => {
  g.down(1, P, { kind: 'terminal', ref: R });
  g.move(1, { x: 250, y: 200 }, false);
  g.up(1, { x: 400, y: 300 }, false);
  expect(emitted).toEqual([
    { type: 'dragWire', from: R, x: 250, y: 200 },
    { type: 'dropWire', from: R, x: 400, y: 300 },
  ]);
});

test('Ziehen auf leerer Fläche erzeugt nichts', () => {
  g.down(1, P, { kind: 'empty' }); g.move(1, { x: 300, y: 300 }, false); g.up(1, { x: 300, y: 300 }, false);
  vi.advanceTimersByTime(1000);
  expect(emitted).toEqual([]);
});

test('neues down mit derselben Zeiger-ID ersetzt eine verlorene Geste', () => {
  g.down(1, P, { kind: 'part', id: 'L1' });          // up ging verloren
  g.down(1, P, { kind: 'part', id: 'S1' }); g.up(1, P, false);
  vi.advanceTimersByTime(1000);
  expect(emitted).toEqual([{ type: 'tapPart', id: 'S1' }]);
});

describe('cancel', () => {
  test('cancel (z. B. pointercancel) erzeugt keine Aktion', () => {
    g.down(1, P, { kind: 'part', id: 'L1' });
    g.cancel(1);
    vi.advanceTimersByTime(1000);
    g.up(1, P, false);
    expect(emitted).toEqual([]);
  });

  test('cancel während des Ziehens: kein dropPart, nächste Geste funktioniert', () => {
    g.down(1, P, { kind: 'part', id: 'L1' });
    g.move(1, { x: 260, y: 200 }, false);
    g.cancel(1);
    g.up(1, { x: 260, y: 200 }, false);
    expect(emitted).toEqual([{ type: 'dragPart', id: 'L1', x: 260, y: 200 }]);
    g.down(3, P, { kind: 'empty' }); g.up(3, P, false);
    expect(emitted.at(-1)).toEqual({ type: 'tapEmpty' });
  });

  test('cancel eines fremden Fingers ändert nichts', () => {
    g.down(1, P, { kind: 'part', id: 'L1' });
    g.cancel(2);
    g.up(1, P, false);
    expect(emitted).toEqual([{ type: 'tapPart', id: 'L1' }]);
  });
});

describe('Zeiger-Buchhaltung für die Werkbank', () => {
  test('accepts: frei oder derselbe Finger ja, zweiter Finger nein', () => {
    expect(g.accepts(1)).toBe(true);
    expect(g.down(1, P, { kind: 'part', id: 'L1' })).toBe(true);
    expect(g.accepts(1)).toBe(true);
    expect(g.accepts(2)).toBe(false);
    expect(g.down(2, P, { kind: 'part', id: 'B1' })).toBe(false);
  });

  test('owns: nur der aktive Finger, nach up/cancel keiner', () => {
    expect(g.owns(1)).toBe(false);
    g.down(1, P, { kind: 'part', id: 'L1' });
    expect(g.owns(1)).toBe(true);
    expect(g.owns(2)).toBe(false);
    g.cancel(2);
    expect(g.owns(1)).toBe(true);
    g.up(1, P, false);
    expect(g.owns(1)).toBe(false);
    g.down(3, P, { kind: 'empty' });
    g.cancel(3);
    expect(g.owns(3)).toBe(false);
  });

  test('Ziehen des ersten Fingers läuft weiter, wenn ein zweiter Finger kommt und geht', () => {
    g.down(1, P, { kind: 'part', id: 'L1' });
    g.move(1, { x: 230, y: 200 }, false);
    g.down(2, { x: 500, y: 500 }, { kind: 'empty' });
    g.cancel(2);
    g.up(2, { x: 500, y: 500 }, false);
    g.move(1, { x: 260, y: 200 }, false);
    g.up(1, { x: 260, y: 200 }, false);
    expect(emitted).toEqual([
      { type: 'dragPart', id: 'L1', x: 230, y: 200 },
      { type: 'dragPart', id: 'L1', x: 260, y: 200 },
      { type: 'dropPart', id: 'L1', x: 260, y: 200, overPalette: false },
    ]);
  });
});

describe('Tipp-Toleranz in CSS-px', () => {
  test('TAP_SLOP_CSS ist 12', () => {
    expect(TAP_SLOP_CSS).toBe(12);
  });

  test('9 CSS-px Zittern bei Maßstab 0,6 bleibt ein Tippen, 20 CSS-px werden Ziehen', () => {
    const scale = 0.6;
    const out: GestureAction[] = [];
    const h = createGestures(a => { out.push(a); }, undefined, () => TAP_SLOP_CSS / scale);
    h.down(1, P, { kind: 'terminal', ref: R });
    h.move(1, { x: P.x + 9 / scale, y: P.y }, false);
    h.up(1, { x: P.x + 9 / scale, y: P.y }, false);
    expect(out).toEqual([{ type: 'tapTerminal', ref: R }]);
    out.length = 0;
    h.down(1, P, { kind: 'part', id: 'S1' });
    h.move(1, { x: P.x + 20 / scale, y: P.y }, false);
    expect(out[0]?.type).toBe('dragPart');
  });
});

describe('Knickpunkte', () => {
  test('Ziehen an einem Kabel zieht einen neuen Knickpunkt heraus', () => {
    g.down(1, P, { kind: 'wire', id: 'W1' });
    g.move(1, { x: 250, y: 200 }, false);
    g.move(1, { x: 300, y: 260 }, false);
    g.up(1, { x: 310, y: 270 }, false);
    vi.advanceTimersByTime(1000);
    expect(emitted).toEqual([
      { type: 'dragBend', wireId: 'W1', index: null, x: 250, y: 200 },
      { type: 'dragBend', wireId: 'W1', index: null, x: 300, y: 260 },
      { type: 'dropBend', wireId: 'W1', index: null, x: 310, y: 270 },
    ]);
  });

  test('vorhandenen Knickpunkt ziehen verschiebt ihn', () => {
    g.down(1, P, { kind: 'bend', wireId: 'W1', index: 2 });
    g.move(1, { x: 250, y: 200 }, false);
    g.up(1, { x: 260, y: 210 }, false);
    expect(emitted).toEqual([
      { type: 'dragBend', wireId: 'W1', index: 2, x: 250, y: 200 },
      { type: 'dropBend', wireId: 'W1', index: 2, x: 260, y: 210 },
    ]);
  });

  test('Knickpunkt antippen meldet tapBend, kein langer Druck', () => {
    g.down(1, P, { kind: 'bend', wireId: 'W1', index: 0 });
    vi.advanceTimersByTime(1000);
    g.up(1, P, false);
    expect(emitted).toEqual([{ type: 'tapBend', wireId: 'W1', index: 0 }]);
  });
});
