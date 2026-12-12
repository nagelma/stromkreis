import type { Part } from '../sim/types';
import type { Point } from '../workbench/geometry';

export const GRID = 40;

/** Halber Abstand der beiden Anschlüsse eines Symbols (ein Rasterschritt). */
export const SYMBOL_HALF = 2 * GRID;

export function snap(v: number): number {
  return Math.round(v / GRID) * GRID + 0; // + 0 macht aus -0 eine 0
}

/** Mittelpunkt des Symbols auf dem Raster */
export function schematicCenter(p: Part): Point {
  return { x: snap(p.x), y: snap(p.y) };
}

export function isVertical(p: Part): boolean {
  return p.rotation === 90 || p.rotation === 270;
}

/** Anschluss am gerasterten Symbol: Anschluss 0 links, 1 rechts (bei 90°/270° oben/unten gedreht wie in der Bild-Ansicht). */
export function schematicTerminal(p: Part, t: 0 | 1): Point {
  const c = schematicCenter(p);
  const d = t === 0 ? -SYMBOL_HALF : SYMBOL_HALF;
  switch (p.rotation) {
    case 90: return { x: c.x, y: c.y + d };
    case 180: return { x: c.x - d, y: c.y };
    case 270: return { x: c.x, y: c.y - d };
    default: return { x: c.x + d, y: c.y };
  }
}

/** Rechtwinkliger Leitungspfad: erst waagrecht, dann senkrecht – oder umgekehrt, wenn das Symbol senkrecht steht. */
export function orthogonalPath(a: Point, b: Point, verticalFirst = false): string {
  return verticalFirst
    ? `M${a.x} ${a.y} V${b.y} H${b.x}`
    : `M${a.x} ${a.y} H${b.x} V${b.y}`;
}
