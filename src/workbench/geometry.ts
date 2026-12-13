import type { Circuit, Part, PartKind, TerminalRef } from '../sim/types';

export interface Point { x: number; y: number }

export const BOARD = { width: 1200, height: 800 };
export const TERMINAL_HIT_RADIUS = 34;

// Anschluss-Versatz bei Rotation 0 (Anschluss 0 links, Anschluss 1 rechts)
const TERMINAL_OFFSET: Record<PartKind, { dx: number; dy: number }> = {
  battery: { dx: 70, dy: 0 },
  lamp: { dx: 50, dy: 55 },
  switch: { dx: 60, dy: 0 },
  object: { dx: 60, dy: 0 },
};

// halbe Breite/Höhe der Berührungsfläche bei Rotation 0
const PART_HALF_SIZE: Record<PartKind, { w: number; h: number }> = {
  battery: { w: 80, h: 45 },
  lamp: { w: 60, h: 75 },
  switch: { w: 70, h: 40 },
  object: { w: 70, h: 35 },
};

function rotate(dx: number, dy: number, rotation: number): Point {
  switch (rotation) {
    case 90: return { x: -dy, y: dx };
    case 180: return { x: -dx, y: -dy };
    case 270: return { x: dy, y: -dx };
    default: return { x: dx, y: dy };
  }
}

export function terminalPosition(p: Part, t: 0 | 1): Point {
  const o = TERMINAL_OFFSET[p.kind];
  const r = rotate(t === 0 ? -o.dx : o.dx, o.dy, p.rotation);
  return { x: p.x + r.x, y: p.y + r.y };
}

export function hitTerminal(c: Circuit, pt: Point, radius = TERMINAL_HIT_RADIUS): TerminalRef | null {
  let best: TerminalRef | null = null;
  let bestDist = Infinity;
  for (const part of c.parts) {
    for (const t of [0, 1] as const) {
      const pos = terminalPosition(part, t);
      const d = Math.hypot(pos.x - pt.x, pos.y - pt.y);
      if (d <= radius && d < bestDist) {
        bestDist = d;
        best = { partId: part.id, terminal: t };
      }
    }
  }
  return best;
}

// Oberstes (zuletzt hinzugefügtes) Teil unter dem Punkt
export function hitPart(c: Circuit, pt: Point): string | null {
  for (let i = c.parts.length - 1; i >= 0; i--) {
    const p = c.parts[i];
    const half = PART_HALF_SIZE[p.kind];
    const sideways = p.rotation === 90 || p.rotation === 270;
    const hw = sideways ? half.h : half.w;
    const hh = sideways ? half.w : half.h;
    if (Math.abs(pt.x - p.x) <= hw && Math.abs(pt.y - p.y) <= hh) return p.id;
  }
  return null;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

// Geschwungener Kabelpfad: ohne Knickpunkte hängt er in der Mitte leicht durch,
// mit Knickpunkten läuft er als weiche Kurve genau durch jeden Punkt.
export function wirePath(from: Point, to: Point, points: Point[] = []): string {
  if (points.length > 0) return smoothPath([from, ...points, to]);
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const sag = Math.min(80, 20 + dist * 0.25);
  const c1 = { x: from.x + dx * 0.25, y: from.y + dy * 0.25 + sag };
  const c2 = { x: from.x + dx * 0.75, y: from.y + dy * 0.75 + sag };
  return `M ${r1(from.x)} ${r1(from.y)} C ${r1(c1.x)} ${r1(c1.y)}, ${r1(c2.x)} ${r1(c2.y)}, ${r1(to.x)} ${r1(to.y)}`;
}

// Catmull-Rom-Kurve durch alle Punkte, als kubische Bézier-Abschnitte
function smoothPath(pts: Point[]): string {
  let d = `M ${r1(pts[0].x)} ${r1(pts[0].y)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C ${r1(c1.x)} ${r1(c1.y)}, ${r1(c2.x)} ${r1(c2.y)}, ${r1(p2.x)} ${r1(p2.y)}`;
  }
  return d;
}

function distToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** An welcher Stelle der Knickpunkt-Liste ein neuer Punkt unter dem Finger eingefügt wird */
export function bendInsertIndex(from: Point, points: Point[], to: Point, pt: Point): number {
  const pts = [from, ...points, to];
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = distToSegment(pt, pts[i], pts[i + 1]);
    if (d < bestDist) { bestDist = d; best = i; }
  }
  return best;
}

/** Mindestabstand zwischen den Mitten eines neuen und eines vorhandenen Teils */
export const FREE_SPOT_DISTANCE = 180;
const SPOT_STEP = 20;
const SPOT_MARGIN = 100;
const SPOT_CENTER: Point = { x: 600, y: 380 };

// Rasterpunkte auf der Werkbank, die mittigsten zuerst
const SPOT_CANDIDATES: Point[] = (() => {
  const pts: Point[] = [];
  for (let x = SPOT_MARGIN; x <= BOARD.width - SPOT_MARGIN; x += SPOT_STEP) {
    for (let y = SPOT_MARGIN; y <= BOARD.height - SPOT_MARGIN; y += SPOT_STEP) pts.push({ x, y });
  }
  const dist = (p: Point) => Math.hypot(p.x - SPOT_CENTER.x, p.y - SPOT_CENTER.y);
  return pts.sort((a, b) => dist(a) - dist(b));
})();

/** Freier Platz für ein angetipptes Teil: möglichst mittig, aber nicht auf einem anderen Teil. */
export function freeSpot(c: Circuit): Point {
  const free = SPOT_CANDIDATES.find(pt => c.parts.every(p => Math.hypot(p.x - pt.x, p.y - pt.y) >= FREE_SPOT_DISTANCE));
  if (free) return { ...free };
  // Werkbank ist voll: wie früher neben die Mitte
  const n = c.parts.length;
  return { x: 600 + ((n % 5) - 2) * 60, y: 380 + ((Math.floor(n / 5) % 3) - 1) * 60 };
}
