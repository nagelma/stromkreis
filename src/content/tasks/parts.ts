import type { MaterialId, Part, Wire } from '../../sim/types';
import type { PaletteItem } from '../../workbench/gestures';

type Rot = Part['rotation'];
type T = [string, 0 | 1];

export const battery = (id: string, x: number, y: number, rotation: Rot = 0): Part => ({ id, kind: 'battery', x, y, rotation });
export const lamp = (id: string, x: number, y: number, rotation: Rot = 0): Part => ({ id, kind: 'lamp', x, y, rotation, removed: false });
export const sw = (id: string, x: number, y: number, closed: boolean, rotation: Rot = 0): Part => ({ id, kind: 'switch', x, y, rotation, closed });
export const wire = (id: string, a: T, b: T): Wire => ({
  id, a: { partId: a[0], terminal: a[1] }, b: { partId: b[0], terminal: b[1] },
});

export const BATTERY: PaletteItem = { kind: 'battery' };
export const LAMP: PaletteItem = { kind: 'lamp' };
export const SWITCH: PaletteItem = { kind: 'switch' };
export const object = (material: MaterialId): PaletteItem => ({ kind: 'object', material });

export const objectPart = (id: string, material: MaterialId, x: number, y: number, rotation: Rot = 0): Part => ({ id, kind: 'object', x, y, rotation, material });
