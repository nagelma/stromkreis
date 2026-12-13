export type PartKind = 'battery' | 'lamp' | 'switch' | 'object';
export type MaterialId = 'bueroklammer' | 'nagel' | 'bleistiftmine' | 'alufolie' | 'muenze'
  | 'holzstaebchen' | 'radiergummi' | 'glasstab' | 'lineal' | 'gummiband';
export interface Part {
  id: string; kind: PartKind; x: number; y: number; rotation: 0 | 90 | 180 | 270;
  closed?: boolean;      // nur switch
  removed?: boolean;     // nur lamp: herausgedreht = „ausgefallen“
  material?: MaterialId; // nur object
}
export interface TerminalRef { partId: string; terminal: 0 | 1 } // battery: 0 = Pluspol, 1 = Minuspol
/** points: Knickpunkte auf der Werkbank (nur fürs Aussehen; Simulation und Schaltplan ignorieren sie) */
export interface Wire { id: string; a: TerminalRef; b: TerminalRef; points?: { x: number; y: number }[] }
export interface Circuit { parts: Part[]; wires: Wire[] }
export interface SimResult {
  short: boolean;                          // irgendeine Batterie im Kurzschluss
  shortBatteries: string[];
  lampBrightness: Record<string, number>;  // 0..1
  wireCurrent: Record<string, number>;     // A; > 0 heißt Fluss von a nach b
  partCurrent: Record<string, number>;     // A; > 0 heißt Fluss von Anschluss 0 nach 1 (Batterie: intern von 1 nach 0 = Entladen)
}
