import { describe, expect, test } from 'vitest';
import { addPart, rotatePart } from '../../src/workbench/editor';
import {
  BOARD, FREE_SPOT_DISTANCE, TERMINAL_HIT_RADIUS, bendInsertIndex, freeSpot, hitPart, hitTerminal, terminalPosition, wirePath,
} from '../../src/workbench/geometry';
import type { Circuit, PartKind } from '../../src/sim/types';

const empty: Circuit = { parts: [], wires: [] };
const single = (kind: PartKind, x = 300, y = 300) => addPart(empty, kind, x, y).circuit;

test('Board ist 1200 x 800', () => expect(BOARD).toEqual({ width: 1200, height: 800 }));

describe('terminalPosition', () => {
  test.each([['battery', 70, 0], ['lamp', 50, 55], ['switch', 60, 0], ['object', 60, 0]] as const)(
    '%s bei Rotation 0', (kind, dx, dy) => {
      const p = single(kind).parts[0];
      expect(terminalPosition(p, 0)).toEqual({ x: 300 - dx, y: 300 + dy });
      expect(terminalPosition(p, 1)).toEqual({ x: 300 + dx, y: 300 + dy });
    });

  test('Anschlüsse eines Teils liegen weiter als 2 x Trefferradius auseinander', () => {
    for (const kind of ['battery', 'lamp', 'switch', 'object'] as const) {
      for (let r = 0; r < 4; r++) {
        let c = single(kind);
        for (let i = 0; i < r; i++) c = rotatePart(c, c.parts[0].id);
        const a = terminalPosition(c.parts[0], 0);
        const b = terminalPosition(c.parts[0], 1);
        expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(2 * TERMINAL_HIT_RADIUS);
      }
    }
  });

  test('dreht mit (Batterie, 90 Grad: Anschluss 0 oben, 1 unten)', () => {
    const c = rotatePart(single('battery'), 'B1');
    expect(c.parts[0].rotation).toBe(90);
    expect(terminalPosition(c.parts[0], 0)).toEqual({ x: 300, y: 230 });
    expect(terminalPosition(c.parts[0], 1)).toEqual({ x: 300, y: 370 });
  });

  test('Lämpchen dreht um den Mittelpunkt (180 Grad: Fassung oben)', () => {
    let c = single('lamp');
    c = rotatePart(rotatePart(c, 'L1'), 'L1');
    expect(terminalPosition(c.parts[0], 0)).toEqual({ x: 350, y: 245 });
    expect(terminalPosition(c.parts[0], 1)).toEqual({ x: 250, y: 245 });
  });
});

describe('hitTerminal', () => {
  test('trifft bis zum Radius 34', () => {
    const c = single('battery');
    const p = terminalPosition(c.parts[0], 0);
    expect(hitTerminal(c, { x: p.x + 30, y: p.y })).toEqual({ partId: 'B1', terminal: 0 });
    expect(hitTerminal(c, { x: p.x + 34, y: p.y })).toEqual({ partId: 'B1', terminal: 0 });
    expect(hitTerminal(c, { x: p.x + 40, y: p.y })).toBeNull();
  });

  test('wählt den nächsten Anschluss', () => {
    let c = single('battery', 300, 300);
    c = addPart(c, 'lamp', 300 - 70 + 40, 300).circuit; // Lampenanschluss 0 bei x = 270 - 50 + ... in Reichweite beider
    const batt = terminalPosition(c.parts[0], 0);
    const lampT = terminalPosition(c.parts[1], 0);
    const mid = { x: (batt.x * 3 + lampT.x) / 4, y: (batt.y * 3 + lampT.y) / 4 };
    expect(hitTerminal(c, mid)?.partId).toBe('B1');
    const mid2 = { x: (batt.x + lampT.x * 3) / 4, y: (batt.y + lampT.y * 3) / 4 };
    expect(hitTerminal(c, mid2)?.partId).toBe('L1');
  });

  test('leere Werkbank: null', () => expect(hitTerminal(empty, { x: 5, y: 5 })).toBeNull());

  test('optionaler größerer Radius (kleine Bildschirme)', () => {
    const c = single('battery');
    const p = terminalPosition(c.parts[0], 0);
    expect(hitTerminal(c, { x: p.x + 40, y: p.y }, 40)).toEqual({ partId: 'B1', terminal: 0 });
    expect(hitTerminal(c, { x: p.x + 41, y: p.y }, 40)).toBeNull();
  });
});

describe('hitPart', () => {
  test('trifft die Mitte, verfehlt weit daneben', () => {
    const c = single('lamp');
    expect(hitPart(c, { x: 300, y: 300 })).toBe('L1');
    expect(hitPart(c, { x: 600, y: 600 })).toBeNull();
  });
  test('bei Überlappung gewinnt das oberste (zuletzt hinzugefügte) Teil', () => {
    let c = single('battery');
    c = addPart(c, 'switch', 310, 300).circuit;
    expect(hitPart(c, { x: 305, y: 300 })).toBe('S1');
  });
  test('Rotation vertauscht Breite und Höhe', () => {
    const c = single('battery');
    expect(hitPart(c, { x: 370, y: 300 })).toBe('B1');
    expect(hitPart(c, { x: 300, y: 350 })).toBeNull();
    const r = rotatePart(c, 'B1');
    expect(hitPart(r, { x: 370, y: 300 })).toBeNull();
    expect(hitPart(r, { x: 300, y: 350 })).toBe('B1');
  });
});

describe('wirePath', () => {
  test('beginnt bei from, endet bei to, ist ein kubischer Pfad ohne NaN', () => {
    const d = wirePath({ x: 10, y: 20 }, { x: 410, y: 220 });
    expect(d).toMatch(/^M 10 20 C /);
    expect(d).toMatch(/410 220$/);
    expect(d).not.toMatch(/NaN/);
  });
  test('gleicher Start und Ende ergibt keinen NaN', () => {
    expect(wirePath({ x: 5, y: 5 }, { x: 5, y: 5 })).not.toMatch(/NaN/);
  });
});

describe('freeSpot', () => {
  const far = (c: Circuit, pt: { x: number; y: number }) => c.parts.every(p => Math.hypot(p.x - pt.x, p.y - pt.y) >= FREE_SPOT_DISTANCE);

  test('leere Werkbank: nahe der Mitte', () => {
    const pt = freeSpot(empty);
    expect(Math.abs(pt.x - BOARD.width / 2)).toBeLessThan(150);
    expect(Math.abs(pt.y - BOARD.height / 2)).toBeLessThan(150);
  });

  test('zehn Teile nacheinander: keins liegt auf einem anderen', () => {
    let c = empty;
    for (let i = 0; i < 10; i++) {
      const pt = freeSpot(c);
      expect(far(c, pt)).toBe(true);
      expect(pt.x).toBeGreaterThanOrEqual(70); expect(pt.x).toBeLessThanOrEqual(BOARD.width - 70);
      expect(pt.y).toBeGreaterThanOrEqual(70); expect(pt.y).toBeLessThanOrEqual(BOARD.height - 70);
      c = addPart(c, 'lamp', pt.x, pt.y).circuit;
    }
  });

  test('nach dem Löschen landet das neue Teil nicht auf einem vorhandenen', () => {
    let c = empty;
    for (let i = 0; i < 3; i++) { const pt = freeSpot(c); c = addPart(c, 'lamp', pt.x, pt.y).circuit; }
    c = { ...c, parts: c.parts.slice(1) };
    expect(far(c, freeSpot(c))).toBe(true);
  });
});

describe('Kabel mit Knickpunkten', () => {
  const from = { x: 0, y: 0 };
  const to = { x: 300, y: 0 };
  const bends = [{ x: 100, y: 100 }, { x: 200, y: 100 }];

  test('der Pfad läuft durch jeden Knickpunkt und endet am Ziel', () => {
    const d = wirePath(from, to, bends);
    expect(d.startsWith('M 0 0')).toBe(true);
    expect(d).toContain('100 100');
    expect(d).toContain('200 100');
    expect(d.trim().endsWith('300 0')).toBe(true);
    expect(d.match(/C/g)).toHaveLength(3); // ein Bogen pro Abschnitt
  });

  test('ohne Knickpunkte bleibt der durchhängende Bogen', () => {
    expect(wirePath(from, to, [])).toBe(wirePath(from, to));
  });

  test('bendInsertIndex wählt den Abschnitt, der dem Finger am nächsten ist', () => {
    expect(bendInsertIndex(from, [], to, { x: 150, y: 30 })).toBe(0);
    expect(bendInsertIndex(from, bends, to, { x: 40, y: 50 })).toBe(0);
    expect(bendInsertIndex(from, bends, to, { x: 150, y: 110 })).toBe(1);
    expect(bendInsertIndex(from, bends, to, { x: 260, y: 40 })).toBe(2);
  });
});
