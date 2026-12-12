import type { MaterialId } from './types';

export const BATTERY_VOLTAGE = 4.5;
export const BATTERY_INTERNAL_R = 0.5;
export const LAMP_R = 10;
/** Kabel, geschlossener Schalter, leitender Gegenstand */
export const CONDUCTOR_R = 0.01;
export const SHORT_CURRENT = 3;
export const GMIN = 1e-9;
export const LIT_THRESHOLD = 0.05;
export const CURRENT_VISIBLE = 0.01;

export const MATERIALS: Record<MaterialId, { name: string; conducts: boolean }> = {
  bueroklammer: { name: 'Büroklammer', conducts: true },
  nagel: { name: 'Nagel', conducts: true },
  bleistiftmine: { name: 'Bleistiftmine (Graphit)', conducts: true },
  alufolie: { name: 'Alufolie', conducts: true },
  muenze: { name: 'Münze', conducts: true },
  holzstaebchen: { name: 'Holzstäbchen', conducts: false },
  radiergummi: { name: 'Radiergummi', conducts: false },
  glasstab: { name: 'Glasstab', conducts: false },
  lineal: { name: 'Kunststofflineal', conducts: false },
  gummiband: { name: 'Gummiband', conducts: false },
};
