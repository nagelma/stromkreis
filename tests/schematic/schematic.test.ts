import { describe, expect, test } from 'vitest';
import { GRID, orthogonalPath, schematicTerminal, snap } from '../../src/schematic/schematic';
import type { Part, PartKind } from '../../src/sim/types';

test('snap rastet auf 40 px', () => {
  expect(GRID).toBe(40);
  expect(snap(61)).toBe(80);
  expect(snap(59)).toBe(40);
  expect(snap(-3)).toBe(0);
});

describe('orthogonalPath', () => {
  test('enthält nur waagrechte und senkrechte Strecken', () => {
    expect(orthogonalPath({ x: 40, y: 40 }, { x: 200, y: 120 })).toMatch(/^M40 40 H200 V120$/);
  });
  test('senkrecht zuerst, wenn das Symbol senkrecht steht', () => {
    expect(orthogonalPath({ x: 40, y: 40 }, { x: 200, y: 120 }, true)).toBe('M40 40 V120 H200');
  });
});

describe('schematicTerminal', () => {
  const kinds: PartKind[] = ['battery', 'lamp', 'switch', 'object'];
  const rotations = [0, 90, 180, 270] as const;
  test.each(kinds.flatMap(k => rotations.map(r => [k, r] as const)))('%s bei %i° liegt auf dem Raster', (kind, rotation) => {
    const p: Part = { id: 'p', kind, x: 313, y: 487, rotation };
    for (const t of [0, 1] as const) {
      const pt = schematicTerminal(p, t);
      expect(pt.x % GRID === 0 && pt.y % GRID === 0).toBe(true);
    }
  });
  test('Drehung 90° stellt das Symbol senkrecht, Anschluss 0 oben', () => {
    const p: Part = { id: 'p', kind: 'battery', x: 400, y: 400, rotation: 90 };
    const a = schematicTerminal(p, 0), b = schematicTerminal(p, 1);
    expect(a.x).toBe(b.x);
    expect(a.y).toBeLessThan(b.y);
  });
  test('Drehung 180° vertauscht links und rechts', () => {
    const p: Part = { id: 'p', kind: 'lamp', x: 400, y: 400, rotation: 180 };
    expect(schematicTerminal(p, 0).x).toBeGreaterThan(schematicTerminal(p, 1).x);
  });
});
