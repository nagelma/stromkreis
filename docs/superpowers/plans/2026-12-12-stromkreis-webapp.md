# Stromkreis-Werkstatt – Implementierungsplan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Eine installierbare, offline-fähige Tablet-Web-App für eine Viertklässlerin (Bayern, HSU): Stromkreise auf einer Werkbank bauen, Lernseiten zu allen Themen lesen und Tests im Stil einer HSU-Probe üben.

**Architecture:** Statische Svelte-5-SPA mit Hash-Routing, auf GitHub Pages veröffentlicht. Der Kern besteht aus reinen TypeScript-Modulen ohne UI-Abhängigkeit: Simulation (Knotenanalyse), Werkbank-Editor, Gesten-Steuerung, Bauaufgaben-Prüfungen, Quiz-Engine und Fortschrittsspeicher. Sie werden test-first mit Vitest gebaut. Die Svelte-Komponenten zeichnen nur und reichen Ereignisse an diese Module weiter. Inhalte (Lernseiten, Fragen, Bauaufgaben) sind TS-Datenmodule unter `src/content/`.

**Tech Stack:** Node 20+, Vite, Svelte 5 (Runes), TypeScript, Vitest + jsdom + @testing-library/svelte, vite-plugin-pwa, @vite-pwa/assets-generator, @fontsource/andika, GitHub Actions → GitHub Pages.

**Spec:** `docs/superpowers/specs/2026-12-12-stromkreis-webapp-design.md`

## Global Constraints

- Sprache der Oberfläche und Inhalte: nur Deutsch, einfache kurze Sätze für Viertklässler. Code-Bezeichner Englisch.
- Fachbegriffe wie im bayerischen Schulbuch: Pluspol, Minuspol, geschlossener/offener Stromkreis, Leiter, Nichtleiter (Isolator), Reihenschaltung, Parallelschaltung, Schaltzeichen, Schaltplan, Kurzschluss. Wo Bücher abweichen, beide Begriffe nennen.
- Keine Zahlen in der Oberfläche außer „4,5 V“ (Batterie) und „230 V“ (Steckdose). Kein Ohm, kein Ampere, keine Messgeräte.
- Keine Note anzeigen, nirgends.
- Keine externen Requests zur Laufzeit: keine CDNs, keine Web-Fonts von außen, keine Analyse-Dienste. Alles wird mitgebaut.
- Keine persönlichen Angaben (Name des Kindes, Familie) in Code, Texten, Repo- oder App-Namen. App-Name: „Stromkreis-Werkstatt“.
- Bedienung per Finger: jede tippbare Fläche mindestens 44 × 44 CSS-px. Löschen nie durch einfaches Antippen.
- Muss in aktuellem Safari (iPadOS) und Chrome (Android) laufen, quer und hoch.
- Stromrichtung in Animationen: technische Stromrichtung, vom Pluspol durch den äußeren Kreis zum Minuspol.
- Fortschritt nur in `localStorage`, Schlüssel `stromkreis.progress`, mit Versionsfeld.

## Review Focus

1. **Seltsame Schaltungen auf der Werkbank:** ein Kabel vom Pluspol direkt zum Minuspol, zwei gegeneinander geschaltete Batterien, ein Lämpchen ohne Verbindung, zwei getrennte Kreise auf einem Tisch, ein Kabel von einem Anschluss zu sich selbst. Erwartung: kein Absturz, kein NaN. Kurzschluss wird erkannt, gegeneinander geschaltete Batterien → Lämpchen dunkel, getrennte Kreise verhalten sich unabhängig, ein Selbst-Kabel wird gar nicht erst angelegt. → Tests in Task 2 und Task 3.
2. **Kaputte oder alte gespeicherte Daten:** `localStorage` enthält Müll, eine andere Version oder einen Aufbau mit Kabeln zu nicht mehr vorhandenen Teilen. Erwartung: Die App startet mit Standardwerten bzw. bereinigtem Aufbau und stürzt nicht ab. → Test in Task 4.
3. **Versehentliche Berührungen:** kleines Zittern beim Antippen, zweiter Finger auf dem Bildschirm, langer Druck mit anschließendem Wegziehen. Erwartung: Ein Tippen mit < 10 px Bewegung bleibt ein Tippen, ein zweiter Finger wird ignoriert, ein langer Druck löscht nie direkt, sondern zeigt nur den Papierkorb. → Tests in Task 5.
4. **Keine deutsche Stimme / keine Sprachausgabe:** `speechSynthesis` fehlt oder liefert die Stimmen erst später (`voiceschanged`). Erwartung: Der Vorlese-Knopf ist unsichtbar, bis eine `de`-Stimme da ist, und es gibt keine Fehler. → Test in Task 4.
5. **Zu kleiner Fragenvorrat oder doppelte Fragen:** Ein Thema hat weniger Fragen als der Kurztest braucht, oder das Probe-Training zieht dieselbe Frage zweimal. Erwartung: nie doppelte Fragen in einem Durchgang. Fragen des letzten Durchgangs werden nur genommen, wenn sonst zu wenige da sind. → Tests in Task 8 und Inhaltsprüfung in Task 10.

---

## Dateistruktur

```
index.html
package.json, vite.config.ts, tsconfig.json, svelte.config.js, pwa-assets.config.ts
public/icon.svg
.github/workflows/deploy.yml
README.md
scripts/export-content.ts            Inhalte als Markdown für die Durchsicht der Eltern
src/main.ts, src/App.svelte          Einstieg, Router-Schalter
src/app.css                          Farben, Schrift, Grundlayout
src/lib/router.svelte.ts             Hash-Router
src/lib/rng.ts                       seedbarer Zufall + shuffle
src/sim/types.ts                     Circuit-, Part-, Wire-Typen
src/sim/constants.ts                 Physik-Konstanten
src/sim/simulate.ts                  Knotenanalyse → SimResult
src/workbench/geometry.ts            Anschluss-Positionen, Treffer-Test, Kabelpfade
src/workbench/editor.ts              reine Bearbeitungsfunktionen auf Circuit
src/workbench/gestures.ts            Gesten-Zustandsautomat (Tippen/Ziehen/Langdruck)
src/workbench/Workbench.svelte       Werkbank (Bild-Ansicht + Umschalter)
src/workbench/parts/*.svelte         Battery, Lamp, Switch, TestObject
src/workbench/WirePath.svelte, CurrentDots.svelte, Palette.svelte, ShortWarning.svelte
src/schematic/schematic.ts           Raster-Einrasten, rechtwinklige Pfade
src/schematic/Schematic.svelte, symbols/*.svelte
src/tasks/types.ts, src/tasks/checks.ts        Prüf-Hilfen
src/content/topics.ts                Themenliste
src/content/tasks/*.ts               Bauaufgaben je Thema
src/content/lessons/*.ts             Lernseiten je Thema
src/content/questions/*.ts           Fragenvorrat je Thema
src/content/index.ts                 sammelt alles
src/content/illustrations/*.svelte   feste SVG-Bilder (Glühlampe, Steckdose, …)
src/quiz/types.ts, draw.ts, evaluate.ts, score.ts
src/quiz/ui/*.svelte                 eine Komponente pro Aufgabentyp
src/progress/progress.ts, progress.svelte.ts
src/speech/speech.ts, SpeakButton.svelte
src/pages/*.svelte                   Home, LearnList, Lesson, Build, BuildTask, TestHome, Quiz, Result
src/ui/CircuitImage.svelte           schreibgeschützte Darstellung eines Circuit (Bild oder Schaltplan)
src/ui/InstallHint.svelte
tests/...                            spiegelt src/
```

---

### Task 1: Projektgerüst, Router, Startseite, Deployment

**Files:**
- Create: `package.json`, `vite.config.ts`, `svelte.config.js`, `tsconfig.json`, `index.html`, `src/main.ts`, `src/App.svelte`, `src/app.css`, `src/lib/router.svelte.ts`, `src/lib/rng.ts`, `src/pages/Home.svelte`, `.github/workflows/deploy.yml`, `README.md`
- Modify: `.gitignore` (bleibt, ggf. ergänzen)
- Test: `tests/lib/router.test.ts`, `tests/lib/rng.test.ts`

**Interfaces:**
- Produces:
  - `type Route = { name: 'home' } | { name: 'learn' } | { name: 'lesson'; topic: TopicId } | { name: 'build' } | { name: 'buildTask'; taskId: string } | { name: 'tests' } | { name: 'quizTopic'; topic: TopicId } | { name: 'quizProbe' } | { name: 'result' }`
  - `parseHash(hash: string): Route` (unbekannt → `home`), `hrefFor(route: Route): string`, `router.route` (reaktiver `$state`), `navigate(route: Route): void`
  - Hashes: `#/`, `#/lernen`, `#/lernen/<topic>`, `#/bauen`, `#/bauen/<taskId>`, `#/testen`, `#/testen/<topic>`, `#/testen/probe`, `#/ergebnis`
  - `mulberry32(seed: number): () => number`, `shuffle<T>(arr: readonly T[], rng: () => number): T[]` (gibt eine Kopie zurück)
  - `TopicId` wird hier als Typ in `src/content/topics.ts` angelegt: `'stromkreis' | 'bauteile' | 'leiter' | 'schalter' | 'schaltplan' | 'schaltungen' | 'gefahren' | 'alltag'`, dazu `TOPICS: { id: TopicId; title: string; optional?: boolean }[]` in der Reihenfolge der Spec (Titel: „Der einfache Stromkreis“, „Bauteile kennen“, „Leiter und Nichtleiter“, „Schalter“, „Schaltzeichen und Schaltplan“, „Reihen- und Parallelschaltung“, „Gefahren durch Strom“, „Strom im Alltag“ mit `optional: true`)

- [ ] **Step 1: Gerüst anlegen.** In einem temporären Ordner `npm create vite@latest tmp -- --template svelte-ts` erzeugen und die Dateien ins Projekt verschieben. Das bestehende `docs/` und die `.gitignore` bleiben erhalten. Dann `npm i -D vitest jsdom @testing-library/svelte @testing-library/jest-dom` und `npm i @fontsource/andika` ausführen. In `vite.config.ts` gehört `base: process.env.BASE_PATH ?? '/'`, dazu `test: { environment: 'jsdom', globals: true }` und `resolve.conditions: ['browser']`, damit Svelte 5 unter Vitest läuft. `npm test` muss `vitest run` sein.
- [ ] **Step 2: Fehlschlagende Tests schreiben.**

```ts
// tests/lib/router.test.ts
test('parst alle Routen', () => {
  expect(parseHash('#/')).toEqual({ name: 'home' });
  expect(parseHash('#/lernen/leiter')).toEqual({ name: 'lesson', topic: 'leiter' });
  expect(parseHash('#/bauen/schalter-1')).toEqual({ name: 'buildTask', taskId: 'schalter-1' });
  expect(parseHash('#/testen/probe')).toEqual({ name: 'quizProbe' });
  expect(parseHash('#/testen/gefahren')).toEqual({ name: 'quizTopic', topic: 'gefahren' });
  expect(parseHash('#/lernen/quatsch')).toEqual({ name: 'home' });
  expect(parseHash('')).toEqual({ name: 'home' });
});
test('hrefFor ist die Umkehrung von parseHash', () => {
  for (const r of [{ name: 'learn' }, { name: 'lesson', topic: 'schalter' }, { name: 'quizProbe' }] as Route[])
    expect(parseHash(hrefFor(r))).toEqual(r);
});
// tests/lib/rng.test.ts
test('mulberry32 ist deterministisch', () => { const a = mulberry32(42), b = mulberry32(42); expect([a(), a()]).toEqual([b(), b()]); });
test('shuffle verändert das Original nicht und behält alle Elemente', () => {
  const src = [1, 2, 3, 4, 5]; const out = shuffle(src, mulberry32(1));
  expect(src).toEqual([1, 2, 3, 4, 5]); expect([...out].sort()).toEqual(src);
});
```

- [ ] **Step 3:** `npm test` → FAIL (Module fehlen).
- [ ] **Step 4: Implementieren.** Router (lauscht auf `hashchange`), rng (Fisher-Yates), `App.svelte` schaltet nach `router.route.name` auf Seiten um. Noch fehlende Seiten bekommen einen Platzhalter mit Überschrift. `Home.svelte` zeigt drei große Kacheln „Lernen“, „Bauen“, „Testen“, mindestens 160 px hoch, mit Symbol und Wort. `app.css`: Schrift Andika (über `@fontsource/andika` importiert), Grundschrift 20 px, kräftige, freundliche Farbpalette als CSS-Variablen (`--c-strom` Orange für Strom, `--c-plus` Rot, `--c-minus` Dunkelgrau/Blau, `--c-holz` für die Werkbank).
- [ ] **Step 5:** `npm test` → PASS. `npm run build` → ohne Fehler.
- [ ] **Step 6: Deployment und README.** `.github/workflows/deploy.yml`: bei Push auf `main` → `actions/checkout`, `actions/setup-node` (20), `npm ci`, `npm test`, `BASE_PATH=/${{ github.event.repository.name }}/ npm run build`, `actions/configure-pages`, `actions/upload-pages-artifact` (`dist`), `actions/deploy-pages`. Die README erklärt auf Deutsch: Repo auf GitHub anlegen (öffentlich, neutraler Name), pushen, unter Settings → Pages „GitHub Actions“ wählen, URL auf dem Tablet öffnen und zum Home-Bildschirm hinzufügen (iPad: Teilen → „Zum Home-Bildschirm“; Android/Chrome: Menü → „App installieren“).
- [ ] **Step 7: Commit** `git add -A && git commit -m "Projektgerüst, Router, Startseite, Deployment"`

---

### Task 2: Simulation

**Files:**
- Create: `src/sim/types.ts`, `src/sim/constants.ts`, `src/sim/simulate.ts`
- Test: `tests/sim/simulate.test.ts`, `tests/sim/fixtures.ts`

**Interfaces:**
- Produces:

```ts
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
export interface Wire { id: string; a: TerminalRef; b: TerminalRef }
export interface Circuit { parts: Part[]; wires: Wire[] }
export interface SimResult {
  short: boolean;                          // irgendeine Batterie im Kurzschluss
  shortBatteries: string[];
  lampBrightness: Record<string, number>;  // 0..1
  wireCurrent: Record<string, number>;     // A; > 0 heißt Fluss von a nach b
  partCurrent: Record<string, number>;     // A; > 0 heißt Fluss von Anschluss 0 nach 1 (Batterie: intern von 1 nach 0 = Entladen)
}
export const MATERIALS: Record<MaterialId, { name: string; conducts: boolean }>;
export function simulate(c: Circuit): SimResult;
```

- Konstanten (`constants.ts`): `BATTERY_VOLTAGE = 4.5`, `BATTERY_INTERNAL_R = 0.5`, `LAMP_R = 10`, `CONDUCTOR_R = 0.01` (Kabel, geschlossener Schalter, leitender Gegenstand), `SHORT_CURRENT = 3`, `GMIN = 1e-9`, `LIT_THRESHOLD = 0.05`, `CURRENT_VISIBLE = 0.01`. `MATERIALS` mit deutschen Namen. Leitend sind Büroklammer, Nagel, Bleistiftmine („Graphit“), Alufolie und Münze. Nicht leitend sind Holzstäbchen, Radiergummi, Glasstab, Kunststofflineal und Gummiband.

- [ ] **Step 1: Fixtures schreiben.** `tests/sim/fixtures.ts` enthält Bausteine wie `battery(id)`, `lamp(id)`, `sw(id, closed)`, `obj(id, material)`, `wire(id, [p, t], [q, t])` und fertige Schaltungen: `simpleCircuit`, `openCircuit` (ein Kabel fehlt), `switchInSeries(closed)`, `twoLampsSeries`, `twoLampsParallel`, `parallelWithOwnSwitch(closedA, closedB)`, `conductorTest(material)`, `directShort`, `bypassedLamp` (Kabel parallel zu einem Lämpchen), `opposingBatteries`, `twoSeparateCircuits`, `twoBatteriesSeries`.
- [ ] **Step 2: Fehlschlagende Tests schreiben** (Helligkeiten jeweils relativ zum einfachen Kreis):

```ts
test('einfacher Kreis: Lämpchen leuchtet voll', () => {
  const r = simulate(simpleCircuit); expect(r.lampBrightness.L1).toBeCloseTo(1, 1); expect(r.short).toBe(false);
});
test('offener Kreis: dunkel, kein Strom', () => {
  const r = simulate(openCircuit); expect(r.lampBrightness.L1).toBeLessThan(LIT_THRESHOLD);
  for (const i of Object.values(r.wireCurrent)) expect(Math.abs(i)).toBeLessThan(CURRENT_VISIBLE);
});
test('Schalter in Reihe', () => {
  expect(simulate(switchInSeries(true)).lampBrightness.L1).toBeGreaterThan(0.9);
  expect(simulate(switchInSeries(false)).lampBrightness.L1).toBeLessThan(LIT_THRESHOLD);
});
test('Reihe: beide sichtbar schwächer, gemeinsam aus', () => {
  const r = simulate(twoLampsSeries);
  for (const id of ['L1', 'L2']) { expect(r.lampBrightness[id]).toBeGreaterThan(LIT_THRESHOLD); expect(r.lampBrightness[id]).toBeLessThan(0.4); }
  const broken = withLampRemoved(twoLampsSeries, 'L1');
  expect(simulate(broken).lampBrightness.L2).toBeLessThan(LIT_THRESHOLD);
});
test('Parallel: beide hell, unabhängig', () => {
  const r = simulate(twoLampsParallel);
  expect(r.lampBrightness.L1).toBeGreaterThan(0.8); expect(r.lampBrightness.L2).toBeGreaterThan(0.8);
  expect(simulate(withLampRemoved(twoLampsParallel, 'L1')).lampBrightness.L2).toBeGreaterThan(0.8);
});
test('Parallel mit eigenem Schalter je Zweig', () => {
  const r = simulate(parallelWithOwnSwitch(true, false));
  expect(r.lampBrightness.L1).toBeGreaterThan(0.8); expect(r.lampBrightness.L2).toBeLessThan(LIT_THRESHOLD);
});
test.each(['bueroklammer', 'nagel', 'bleistiftmine', 'alufolie', 'muenze'] as const)('%s leitet', m =>
  expect(simulate(conductorTest(m)).lampBrightness.L1).toBeGreaterThan(0.9));
test.each(['holzstaebchen', 'radiergummi', 'glasstab', 'lineal', 'gummiband'] as const)('%s leitet nicht', m =>
  expect(simulate(conductorTest(m)).lampBrightness.L1).toBeLessThan(LIT_THRESHOLD));
test('Kurzschluss direkt', () => { const r = simulate(directShort); expect(r.short).toBe(true); expect(r.shortBatteries).toEqual(['B1']); });
test('überbrücktes Lämpchen leuchtet nicht, Kurzschluss', () => {
  const r = simulate(bypassedLamp); expect(r.short).toBe(true); expect(r.lampBrightness.L1).toBeLessThan(LIT_THRESHOLD);
});
test('zwei Batterien in Reihe: heller als eine', () =>
  expect(simulate(twoBatteriesSeries).lampBrightness.L1).toBeGreaterThan(simulate(simpleCircuit).lampBrightness.L1));
test('Stromrichtung: Kabel am Pluspol führt Strom vom Pol weg', () => {
  const r = simulate(simpleCircuit); // W1.a = B1/0 (Plus)
  expect(r.wireCurrent.W1).toBeGreaterThan(CURRENT_VISIBLE);
});
// Review Focus 1
test('gegeneinander geschaltete Batterien: dunkel, kein NaN', () => {
  const r = simulate(opposingBatteries); expect(r.lampBrightness.L1).toBeLessThan(LIT_THRESHOLD);
  for (const v of Object.values(r.wireCurrent)) expect(Number.isFinite(v)).toBe(true);
});
test('zwei getrennte Kreise sind unabhängig', () => {
  const r = simulate(twoSeparateCircuits); expect(r.lampBrightness.L1).toBeGreaterThan(0.9); expect(r.lampBrightness.L2).toBeLessThan(LIT_THRESHOLD);
});
test('loses Lämpchen und leere Werkbank: kein Fehler', () => {
  expect(simulate({ parts: [], wires: [] }).short).toBe(false);
  expect(simulate({ parts: [lamp('L1')], wires: [] }).lampBrightness.L1).toBe(0);
});
```

`withLampRemoved` gehört als Hilfsfunktion in die Fixtures.

- [ ] **Step 3:** `npx vitest run tests/sim` → FAIL.
- [ ] **Step 4: `simulate()` implementieren.** Jeder Anschluss `${partId}:${terminal}` ist ein Knoten. Gestempelt werden Leitwerte für Kabel, geschlossene Schalter und leitende Gegenstände (`CONDUCTOR_R`), Lämpchen, die nicht `removed` sind (`LAMP_R`), und Batterien als Norton-Ersatz: Leitwert `1/BATTERY_INTERNAL_R` zwischen den Polen, Stromquelle `BATTERY_VOLTAGE/BATTERY_INTERNAL_R` in den Pluspol. Offene Schalter, Nichtleiter und herausgedrehte Lämpchen werden nicht gestempelt. `GMIN` kommt von jedem Knoten nach Masse, damit die Matrix nie singulär ist. Gelöst wird mit Gauß-Elimination mit Pivotsuche (die Schaltungen sind klein). Batteriestrom = `(V_ideal − (v0 − v1)) / r`, Kurzschluss bei `> SHORT_CURRENT`. Helligkeit = `min(1, P / P_REF)` mit `P_REF` = Leistung eines Lämpchens im einfachen Kreis, berechnet aus den Konstanten. Kabel, die auf einen fehlenden Teil zeigen, werden ignoriert.
- [ ] **Step 5:** `npx vitest run tests/sim` → PASS.
- [ ] **Step 6: Commit** `git commit -m "Simulation mit Knotenanalyse"` (nach `git add` der neuen Dateien)

---

### Task 3: Werkbank-Editor und Geometrie

**Files:**
- Create: `src/workbench/editor.ts`, `src/workbench/geometry.ts`
- Test: `tests/workbench/editor.test.ts`, `tests/workbench/geometry.test.ts`

**Interfaces:**
- Consumes: Typen aus Task 2.
- Produces:

```ts
// editor.ts – alle Funktionen geben einen neuen Circuit zurück (unveränderlich)
export function addPart(c: Circuit, kind: PartKind, x: number, y: number, opts?: { material?: MaterialId }): { circuit: Circuit; id: string };
export function movePart(c: Circuit, id: string, x: number, y: number): Circuit;
export function rotatePart(c: Circuit, id: string): Circuit;            // +90°
export function removePart(c: Circuit, id: string): Circuit;            // entfernt auch alle Kabel daran
export function addWire(c: Circuit, a: TerminalRef, b: TerminalRef): { circuit: Circuit; id: string | null }; // null = abgelehnt
export function removeWire(c: Circuit, id: string): Circuit;
export function toggleSwitch(c: Circuit, id: string): Circuit;
export function toggleLamp(c: Circuit, id: string): Circuit;            // herein-/herausdrehen
export function sanitize(c: unknown): Circuit;                          // für geladene Daten
// geometry.ts – Werkbank-Koordinaten: viewBox 0 0 1200 800
export const BOARD = { width: 1200, height: 800 };
export const TERMINAL_HIT_RADIUS = 34;
export function terminalPosition(p: Part, t: 0 | 1): { x: number; y: number };
export function hitTerminal(c: Circuit, pt: { x: number; y: number }): TerminalRef | null; // nächster innerhalb Radius
export function hitPart(c: Circuit, pt: { x: number; y: number }): string | null;
export function wirePath(from: Point, to: Point): string;               // geschwungener SVG-Pfad „M … C …“
```

IDs werden fortlaufend pro Art vergeben (`B1`, `L2`, `S1`, `O3`, `W5`), lückenlos auch nach dem Laden (höchste vorhandene Nummer + 1).

- [ ] **Step 1: Fehlschlagende Tests schreiben.**

```ts
test('addWire lehnt Selbstverbindung und Duplikate ab', () => {
  let { circuit: c } = addPart(empty, 'battery', 100, 100);
  const self = addWire(c, { partId: 'B1', terminal: 0 }, { partId: 'B1', terminal: 0 });
  expect(self.id).toBeNull();
  const { circuit: c2 } = addPart(c, 'lamp', 400, 100);
  const w1 = addWire(c2, { partId: 'B1', terminal: 0 }, { partId: 'L1', terminal: 0 });
  const dup = addWire(w1.circuit, { partId: 'L1', terminal: 0 }, { partId: 'B1', terminal: 0 });
  expect(dup.id).toBeNull(); expect(dup.circuit.wires).toHaveLength(1);
});
test('Kabel vom Plus- zum Minuspol derselben Batterie ist erlaubt (Kurzschluss soll man ausprobieren können)', () => {
  const { circuit } = addPart(empty, 'battery', 100, 100);
  expect(addWire(circuit, { partId: 'B1', terminal: 0 }, { partId: 'B1', terminal: 1 }).id).toBe('W1');
});
test('removePart entfernt anhängende Kabel', () => { /* Batterie + Lampe + 2 Kabel; removePart L1 → wires.length 0 */ });
test('IDs nach dem Laden setzen fort', () => { /* sanitize({parts:[{id:'L3',…}]}); addPart lamp → 'L4' */ });
test('sanitize: Müll ergibt leere Werkbank, Kabel zu fehlenden Teilen werden entfernt', () => {
  expect(sanitize('quatsch')).toEqual({ parts: [], wires: [] });
  expect(sanitize({ parts: [validLamp], wires: [{ id: 'W1', a: { partId: 'L1', terminal: 0 }, b: { partId: 'X9', terminal: 1 } }] }).wires).toEqual([]);
});
test('hitTerminal trifft bis zum Radius 34 und wählt den nächsten', () => {
  const c = withBatteryAt(300, 300); const p = terminalPosition(c.parts[0], 0);
  expect(hitTerminal(c, { x: p.x + 30, y: p.y })).toEqual({ partId: 'B1', terminal: 0 });
  expect(hitTerminal(c, { x: p.x + 40, y: p.y })).toBeNull();
});
test('terminalPosition dreht mit', () => { /* rotation 90 vertauscht dx/dy-Lage */ });
```

- [ ] **Step 2:** `npx vitest run tests/workbench` → FAIL.
- [ ] **Step 3: Implementieren.** Anschlüsse liegen bei Rotation 0 links und rechts des Teils: Batterie ±70 px, Lämpchen ±50 px (unten an der Fassung, y +55), Schalter ±60 px, Gegenstand ±60 px. Rotation dreht um den Teilmittelpunkt. Der Abstand zwischen zwei Anschlüssen desselben Teils muss größer als `2 × TERMINAL_HIT_RADIUS` sein.
- [ ] **Step 4:** PASS.
- [ ] **Step 5: Commit** `git commit -m "Werkbank-Editor und Geometrie"`

---

### Task 4: Fortschrittsspeicher und Vorlesen

**Files:**
- Create: `src/progress/progress.ts`, `src/progress/progress.svelte.ts`, `src/speech/speech.ts`, `src/speech/SpeakButton.svelte`
- Test: `tests/progress/progress.test.ts`, `tests/speech/speech.test.ts`

**Interfaces:**
- Consumes: `Circuit`, `sanitize` (Task 3), `TopicId` (Task 1).
- Produces:

```ts
export interface QuizRecord { kind: 'topic' | 'probe'; topic?: TopicId; date: string; score: number; total: number; questionIds: string[]; weakTopics: TopicId[] }
export interface Progress { version: 1; lessonsDone: TopicId[]; tasksSolved: string[]; quizzes: QuizRecord[]; workbench: Circuit | null; installHintDismissed: boolean }
export const STORAGE_KEY = 'stromkreis.progress';
export function defaultProgress(): Progress;
export function loadProgress(storage: Storage): Progress;
export function saveProgress(storage: Storage, p: Progress): void;
export function addQuiz(p: Progress, r: QuizRecord): Progress;   // behält die letzten 30
export function lastQuiz(p: Progress, kind: 'topic' | 'probe', topic?: TopicId): QuizRecord | undefined;
// progress.svelte.ts: reaktiver Store
export const progress: { get value(): Progress; update(fn: (p: Progress) => Progress): void }; // speichert bei jedem update
// speech.ts
export function createSpeech(synth: SpeechSynthesis | undefined): { available(): boolean; onChange(cb: () => void): void; speak(text: string): void; stop(): void };
export const speech: ReturnType<typeof createSpeech>;
```

- [ ] **Step 1: Fehlschlagende Tests schreiben.**

```ts
test('Müll, falsche Version oder fehlender Eintrag → Standardwerte', () => {
  for (const raw of [null, '{kaputt', JSON.stringify({ version: 99 }), JSON.stringify({ version: 1, lessonsDone: 'x' })])
    expect(loadProgress(fakeStorage(raw))).toEqual(defaultProgress());
});
test('gespeicherter Werkbank-Aufbau wird bereinigt', () => { /* workbench mit Kabel zu fehlendem Teil → wires [] */ });
test('speichern und laden ergibt dasselbe', () => { /* roundtrip */ });
test('addQuiz behält nur die letzten 30', () => { /* 35 hinzufügen → 30, die neuesten */ });
test('setItem wirft (Speicher voll / privat) → kein Absturz', () => { expect(() => saveProgress(throwingStorage, defaultProgress())).not.toThrow(); });
// Review Focus 4
test('ohne speechSynthesis nicht verfügbar', () => expect(createSpeech(undefined).available()).toBe(false));
test('Stimmen kommen später: erst nicht verfügbar, nach voiceschanged verfügbar', () => {
  const synth = fakeSynth([]); const s = createSpeech(synth); expect(s.available()).toBe(false);
  const cb = vi.fn(); s.onChange(cb); synth.setVoices([{ lang: 'de-DE', name: 'Anna' }]); synth.fire('voiceschanged');
  expect(s.available()).toBe(true); expect(cb).toHaveBeenCalled();
});
test('nur englische Stimmen → nicht verfügbar', () => expect(createSpeech(fakeSynth([{ lang: 'en-US' }])).available()).toBe(false));
test('speak bricht vorheriges Vorlesen ab und nutzt die deutsche Stimme', () => { /* cancel vor speak, utterance.voice.lang startsWith 'de', rate 0.9 */ });
```

- [ ] **Step 2:** FAIL.
- [ ] **Step 3: Implementieren.** `loadProgress` prüft jedes Feld auf seinen Typ. Ist ein Feld ungültig, kommen die Standardwerte zurück. `workbench` läuft durch `sanitize`. `SpeakButton.svelte` hat die Prop `text: string`, ist ein runder 🔊-Knopf von 48 px und wird nur angezeigt, wenn `speech.available()`.
- [ ] **Step 4:** PASS.
- [ ] **Step 5: Commit** `git commit -m "Fortschrittsspeicher und Vorlesen"`

---

### Task 5: Gesten-Steuerung und Werkbank (Bild-Ansicht)

**Files:**
- Create: `src/workbench/gestures.ts`, `src/workbench/Workbench.svelte`, `src/workbench/Palette.svelte`, `src/workbench/WirePath.svelte`, `src/workbench/CurrentDots.svelte`, `src/workbench/ShortWarning.svelte`, `src/workbench/parts/Battery.svelte`, `Lamp.svelte`, `Switch.svelte`, `TestObject.svelte`, `src/pages/Build.svelte`
- Test: `tests/workbench/gestures.test.ts`

**Interfaces:**
- Consumes: Task 2 (`simulate`, `SimResult`), Task 3 (Editor, Geometrie), Task 4 (`progress`).
- Produces:

```ts
// gestures.ts – reiner Automat, Koordinaten bereits in Werkbank-Koordinaten
export type Target = { kind: 'terminal'; ref: TerminalRef } | { kind: 'part'; id: string } | { kind: 'wire'; id: string } | { kind: 'palette'; item: PaletteItem } | { kind: 'empty' };
export type PaletteItem = { kind: PartKind; material?: MaterialId };
export type GestureAction =
  | { type: 'tapTerminal'; ref: TerminalRef } | { type: 'tapPart'; id: string } | { type: 'tapEmpty' }
  | { type: 'dragPart'; id: string; x: number; y: number } | { type: 'dropPart'; id: string; x: number; y: number; overPalette: boolean }
  | { type: 'spawnFromPalette'; item: PaletteItem; x: number; y: number }
  | { type: 'longPress'; target: { kind: 'part' | 'wire'; id: string } };
export const TAP_SLOP = 10;       // px
export const LONG_PRESS_MS = 600;
export function createGestures(emit: (a: GestureAction) => void, timers?: { set: typeof setTimeout; clear: typeof clearTimeout }): {
  down(pointerId: number, pt: Point, target: Target): void; move(pointerId: number, pt: Point, overPalette: boolean): void;
  up(pointerId: number, pt: Point, overPalette: boolean): void; cancel(pointerId: number): void;
};
// Workbench.svelte
// Props: circuit: Circuit; onchange: (c: Circuit) => void; palette?: PaletteItem[] | 'all'; readonlyLayout?: boolean
```

- [ ] **Step 1: Fehlschlagende Tests schreiben** (mit `vi.useFakeTimers()`):

```ts
test('kurzes Tippen mit Zittern < 10 px bleibt Tippen', () => {
  g.down(1, { x: 100, y: 100 }, { kind: 'terminal', ref: R }); g.move(1, { x: 106, y: 104 }, false); g.up(1, { x: 106, y: 104 }, false);
  expect(emitted).toEqual([{ type: 'tapTerminal', ref: R }]);
});
test('Bewegung > 10 px auf Teil wird Ziehen, kein Tippen', () => { /* dragPart …, dropPart; kein tapPart */ });
test('langer Druck ohne Bewegung meldet longPress und danach kein Tippen', () => {
  g.down(1, P, { kind: 'part', id: 'L1' }); vi.advanceTimersByTime(600); g.up(1, P, false);
  expect(emitted).toEqual([{ type: 'longPress', target: { kind: 'part', id: 'L1' } }]);
});
test('Bewegung vor Ablauf bricht langen Druck ab', () => { /* move 20 px nach 300 ms, advance 600 → kein longPress */ });
test('zweiter Finger wird ignoriert', () => { /* down(1) auf Teil, down(2) auf anderem Teil, up(2) → nichts für Finger 2 */ });
test('Ziehen aus der Leiste erzeugt Teil, Loslassen über der Leiste verwirft es', () => {
  /* down palette, move 40 px → spawnFromPalette; dann dragPart …; up overPalette=true → dropPart overPalette true */
});
test('Teil zurück auf die Leiste ziehen meldet overPalette (Workbench entfernt es dann)', () => { /* … */ });
test('cancel (z. B. pointercancel) erzeugt keine Aktion', () => { /* … */ });
```

- [ ] **Step 2:** FAIL.
- [ ] **Step 3: `gestures.ts` implementieren.** Langer Druck läuft auf Teilen und Kabeln. Auf Anschlüssen löst er nichts aus, auf leerer Fläche ebenfalls nicht.
- [ ] **Step 4:** PASS.
- [ ] **Step 5: Werkbank-UI bauen.** SVG mit `viewBox="0 0 1200 800"` und Holzoptik. Bildschirmpunkte werden per `getScreenCTM().inverse()` umgerechnet, mit `touch-action: none`. Pointer-Events gehen an `createGestures`. Die Aktionen werden so umgesetzt:
  - `tapTerminal`: Ist noch kein Anschluss gewählt, wird dieser markiert (pulsierender Ring). Ist schon einer gewählt, ruft das `addWire` auf und hebt die Markierung auf.
  - `tapEmpty`: hebt die Markierung auf.
  - `tapPart`: Bei einem Schalter `toggleSwitch`, bei einem Lämpchen `toggleLamp`, sonst nichts.
  - `longPress`: zeigt neben dem Ziel ein schwebendes Menü mit 🗑 und, nur bei Teilen, 🔄. Erst das Antippen von 🗑 löscht etwas. Tippen anderswo schließt das Menü.
  - `dropPart` mit `overPalette`: `removePart`.

  Anschlüsse werden als Kreise mit Radius 22 gezeichnet. Die unsichtbare Trefferfläche hat Radius 34, das ergibt mehr als 44 × 44 CSS-px bei Tablet-Skalierung. Während ein Kabel gezogen wird, rasten Kabelenden am nächsten Anschluss ein (`hitTerminal`).

  Darstellung aus `simulate(circuit)` bei jeder Änderung:
  - Lämpchen-Glühen mit Deckkraft gleich der Helligkeit.
  - `CurrentDots` läuft entlang jedes Kabels mit `|I| > CURRENT_VISIBLE`. Die Richtung folgt dem Vorzeichen, die Geschwindigkeit ist proportional zu `min(|I|, 1)`, umgesetzt per `getPointAtLength` und `requestAnimationFrame`. Bei `prefers-reduced-motion` zeigen stattdessen feste Pfeile die Richtung.
  - Kurzschluss: Batterie rot, ⚠️-Symbol, und `ShortWarning` mit Text: „Kurzschluss! Der Strom fließt am Lämpchen vorbei direkt von Pol zu Pol. Die Batterie wird heiß und ist schnell leer. An der Steckdose wäre das sehr gefährlich!“, mit `SpeakButton`.
  - Testgegenstände zeigen ihren Namen. Liegen sie in einem Kreis mit Batterie und Lämpchen, zeigt das Lämpchen das Ergebnis, dazu kein zusätzliches Abzeichen.
  - Herausgedrehte Lämpchen sitzen schief über der Fassung und sind grau.

  `Palette` ist die Leiste unten mit Batterie, Lämpchen, Schalter und einer „Kiste“ mit Testgegenständen. Antippen öffnet die Kiste als Raster mit allen 10 Gegenständen, aus dem man zieht. Kabel stehen nicht in der Leiste, denn Kabel entstehen durch Antippen. Ein kurzer Hinweis über der Werkbank sagt: „Tippe einen Anschluss an und dann einen zweiten – schon liegt ein Kabel.“

  `Build.svelte` zeigt die freie Werkbank, die `progress.value.workbench` lädt und speichert. Dazu kommen ein Knopf „Alles abräumen“ mit Rückfrage und die Liste der Bauaufgaben (die Liste wird in Task 7 gefüllt).
- [ ] **Step 6: Im Browser prüfen.** `npm run dev`, Browser-Ansicht auf Tablet-Größe (1024 × 768 und 768 × 1024). Einen einfachen Kreis bauen: Das Lämpchen leuchtet, Punkte laufen vom Pluspol weg. Mit Kurzschluss: Warnung erscheint. Mit langem Druck löschen. Neu laden: Der Aufbau ist noch da.
- [ ] **Step 7: Commit** `git commit -m "Werkbank mit Gesten, Stromfluss und Kurzschluss-Warnung"`

---

### Task 6: Schaltplan-Ansicht

**Files:**
- Create: `src/schematic/schematic.ts`, `src/schematic/Schematic.svelte`, `src/schematic/symbols/BatterySymbol.svelte`, `LampSymbol.svelte`, `SwitchSymbol.svelte`, `ObjectSymbol.svelte`
- Modify: `src/workbench/Workbench.svelte` (Umschalter oben: „🖼 Bild“ / „⚡ Schaltplan“)
- Test: `tests/schematic/schematic.test.ts`

**Interfaces:**
- Consumes: Task 2, Task 3 (`terminalPosition`).
- Produces:

```ts
export const GRID = 40;
export function snap(v: number): number;
export function schematicTerminal(p: Part, t: 0 | 1): Point;   // Anschluss am gerasterten Symbol
export function orthogonalPath(a: Point, b: Point): string;   // „M ax ay H bx V by“ bzw. erst vertikal, wenn das Symbol senkrecht steht
// Schematic.svelte – Props: circuit: Circuit; sim: SimResult; ontoggleSwitch?: (id: string) => void
```

- [ ] **Step 1: Fehlschlagende Tests schreiben.**

```ts
test('snap rastet auf 40 px', () => { expect(snap(61)).toBe(80); expect(snap(59)).toBe(40); });
test('orthogonalPath enthält nur waagrechte und senkrechte Strecken', () => {
  expect(orthogonalPath({ x: 40, y: 40 }, { x: 200, y: 120 })).toMatch(/^M40 40 H200 V120$/);
});
test('Schaltplan-Anschlüsse liegen auf dem Raster', () => { /* für jede PartKind und Rotation: x % 40 === 0 && y % 40 === 0 */ });
```

- [ ] **Step 2:** FAIL. **Step 3:** implementieren. **Step 4:** PASS.
- [ ] **Step 5: Symbole zeichnen** (DIN, wie in Grundschulbüchern):
  - Batterie: langer dünner Strich (+) und kurzer dicker Strich (−) mit Beschriftung „+“ und „−“.
  - Lampe: Kreis mit Kreuz, gelb hinterlegt mit Deckkraft gleich der Helligkeit. Herausgedreht: Kreis mit Kreuz, gestrichelt.
  - Schalter: zwei Punkte, offen mit schräger Linie, geschlossen mit gerader Linie. Antippen ruft `ontoggleSwitch` auf.
  - Gegenstand: Rechteck mit Namen darunter.

  Leitungen sind rechtwinklig. Stromfluss-Punkte erscheinen auch hier, mit `CurrentDots` auf den orthogonalen Pfaden. Unter jedem Symbol steht klein der Name des Bauteils. Im Schaltplan sind Teile nicht verschiebbar, und es gibt keine Palette.
- [ ] **Step 6: Im Browser prüfen.** Reihen- und Parallelschaltung bauen und umschalten: Das Bild stimmt, der Schalter im Schaltplan schaltet, und zurück in der Bild-Ansicht ist der Zustand gleich.
- [ ] **Step 7: Commit** `git commit -m "Schaltplan-Ansicht"`

---

### Task 7: Bauaufgaben

**Files:**
- Create: `src/tasks/types.ts`, `src/tasks/checks.ts`, `src/content/tasks/stromkreis.ts`, `leiter.ts`, `schalter.ts`, `schaltplan.ts`, `schaltungen.ts`, `gefahren.ts`, `src/content/tasks/index.ts`, `src/pages/BuildTask.svelte`, `src/ui/CircuitImage.svelte`
- Modify: `src/pages/Build.svelte` (Aufgabenliste nach Thema, ✓ für gelöste)
- Test: `tests/tasks/checks.test.ts`, `tests/content/tasks.test.ts`

**Interfaces:**
- Consumes: Task 2, 3, 4, 5, 6.
- Produces:

```ts
export interface CheckResult { ok: boolean; message: string }   // message: kindgerechte Rückmeldung
export interface BuildTask {
  id: string; topic: TopicId; title: string; prompt: string; hint: string;
  start?: Circuit; palette?: PaletteItem[] | 'all'; picture?: { circuit: Circuit; view: 'bild' | 'schaltplan' };
  check: (c: Circuit) => CheckResult;
}
// checks.ts
export function lit(c: Circuit): string[];                                  // IDs leuchtender Lämpchen
export function count(c: Circuit, kind: PartKind): number;
export function switches(c: Circuit): string[];
export function withSwitch(c: Circuit, id: string, closed: boolean): Circuit;
export function withAllSwitches(c: Circuit, closed: boolean): Circuit;
export function withLamp(c: Circuit, id: string, removed: boolean): Circuit;
export function isSeries(c: Circuit, lampIds: string[]): boolean;          // Verhaltensprüfung: einzeln herausdrehen → alle anderen aus
export function isParallel(c: Circuit, lampIds: string[]): boolean;        // einzeln herausdrehen → die anderen leuchten weiter
export function switchControls(c: Circuit, switchId: string, lampIds: string[]): boolean; // zu → alle an, auf → alle aus (übrige Schalter zu)
export const BUILD_TASKS: BuildTask[];                                      // aus content/tasks/index.ts
export function taskById(id: string): BuildTask | undefined;
// CircuitImage.svelte – Props: circuit: Circuit; view: 'bild' | 'schaltplan'; width?: number; hotspots?: …  (schreibgeschützt, mit Simulation)
```

Die Prüfungen schalten Schalter und drehen Lämpchen nur in Kopien der Schaltung, die Werkbank des Kindes bleibt unverändert. Ein Kurzschluss lässt jede Prüfung mit einer passenden Meldung scheitern, außer bei der Aufgabe `gefahren-1`.

**Aufgaben (Inhalt festgelegt, Texte darf der Implementierer kindgerecht formulieren):**

| ID | Auftrag | ok, wenn |
|---|---|---|
| stromkreis-1 | Bring das Lämpchen zum Leuchten. | ≥ 1 Lämpchen leuchtet, kein Kurzschluss |
| stromkreis-2 | Hier fehlt etwas: Mach den Kreis zu! (`start`: offener Kreis) | das Lämpchen aus `start` leuchtet |
| stromkreis-3 | Bring zwei Lämpchen mit einer Batterie zum Leuchten. | ≥ 2 leuchten, kein Kurzschluss |
| leiter-1 | Baue einen Prüfstand: Batterie, Lämpchen und eine Lücke für Gegenstände. Teste die Büroklammer. | Büroklammer liegt in Reihe und das Lämpchen leuchtet |
| leiter-2 | Finde einen Gegenstand, der NICHT leitet, und zeig es im Prüfstand. | ein Nichtleiter liegt in Reihe (Austausch gegen ein Kabel würde das Lämpchen leuchten lassen) und das Lämpchen ist aus |
| leiter-3 | Die Bleistiftmine: leitet sie? Bau es nach. | Bleistiftmine in Reihe, Lämpchen leuchtet |
| schalter-1 | Baue einen Schalter in den Stromkreis ein. | `switchControls(S, [L])` für einen Schalter |
| schalter-2 | Ein Schalter soll zwei Lämpchen gleichzeitig einschalten. | ∃ Schalter mit `switchControls(S, [L1, L2])` |
| schalter-3 | Zwei Lämpchen, jedes mit eigenem Schalter. | zwei Schalter, jeder steuert genau ein anderes Lämpchen, das jeweils andere bleibt unbeeinflusst |
| schaltplan-1 | Baue diesen Schaltplan nach. (`picture`: Batterie, Schalter, Lampe in Reihe, Ansicht Schaltplan) | wie schalter-1 |
| schaltplan-2 | Baue diesen Schaltplan nach. (zwei Lampen in Reihe) | 2 Lämpchen, `isSeries`, leuchten |
| schaltplan-3 | Baue diesen Schaltplan nach. (zwei Lampen parallel, ein Schalter vor beiden) | 2 Lämpchen, `isParallel`, ein Schalter steuert beide |
| schaltungen-1 | Baue eine Reihenschaltung mit zwei Lämpchen. Dreh dann eins heraus – was passiert? | `isSeries`, beide leuchten |
| schaltungen-2 | Baue eine Parallelschaltung mit zwei Lämpchen. | `isParallel`, beide leuchten |
| schaltungen-3 | Drei Lämpchen sollen alle hell leuchten. | 3 Lämpchen, `isParallel`, alle Helligkeiten > 0,8 |
| gefahren-1 | Mach einen Kurzschluss – hier auf der Werkbank ist das ungefährlich! Was passiert mit der Batterie? | `simulate().short === true` |
| gefahren-2 | Hier stimmt etwas nicht: Das Lämpchen leuchtet nicht und die Batterie wird heiß. Repariere es! (`start`: überbrücktes Lämpchen) | Lämpchen leuchtet, kein Kurzschluss |
| gefahren-3 | Repariere: In dieser Schaltung leuchtet ein Lämpchen nicht. (`start`: Parallelschaltung mit Kabel, das ein Lämpchen überbrückt und die Batterie kurzschließt) | beide Lämpchen leuchten, kein Kurzschluss |

- [ ] **Step 1: Fehlschlagende Tests schreiben.** `tests/content/tasks.test.ts`: Jede Aufgabe hat eine Musterlösung (in der Testdatei, als Circuit über die Fixtures aus Task 2) und mindestens eine falsche Lösung.

```ts
test.each(Object.entries(SOLUTIONS))('%s: Musterlösung besteht', (id, c) => expect(taskById(id)!.check(c).ok).toBe(true));
test.each(Object.entries(WRONG))('%s: falsche Lösung scheitert', (id, c) => expect(taskById(id)!.check(c).ok).toBe(false));
test('mindestens 3 Aufgaben je Thema stromkreis, leiter, schalter, schaltplan, schaltungen, gefahren', () => { /* … */ });
test('Aufgaben mit start bestehen ihre eigene Prüfung NICHT schon am Anfang', () => { /* … */ });
test('Kurzschluss lässt schalter-2 scheitern, mit Meldung, die „Kurzschluss“ enthält', () => { /* … */ });
```

Für `checks.ts` gibt es zusätzlich Einheitstests für `isSeries` und `isParallel` (gemischte Schaltung: weder noch) und für `switchControls`.
- [ ] **Step 2:** FAIL. **Step 3:** implementieren. **Step 4:** PASS.
- [ ] **Step 5: `BuildTask.svelte`.** Oben stehen Auftrag mit `SpeakButton` und, falls vorhanden, das Bild (`CircuitImage`). Darunter die Werkbank (startet mit `start` oder leer, wird nicht in `progress.workbench` gespeichert). Unten die Knöpfe „💡 Tipp“ (zeigt `hint`) und „✅ Fertig, prüfen!“. Bei Erfolg: Freude-Animation (Konfetti aus Sternen, ohne Ton), `tasksSolved` ergänzen, Knopf „Nächste Aufgabe“. Bei Misserfolg: `message` freundlich anzeigen, ohne Strafe.
- [ ] **Step 6: Im Browser** zwei Aufgaben lösen und eine falsch abgeben.
- [ ] **Step 7: Commit** `git commit -m "Bauaufgaben mit Verhaltensprüfung"`

---

### Task 8: Quiz-Engine

**Files:**
- Create: `src/quiz/types.ts`, `src/quiz/draw.ts`, `src/quiz/evaluate.ts`, `src/quiz/score.ts`, `src/content/illustrations/names.ts`
- Test: `tests/quiz/draw.test.ts`, `tests/quiz/evaluate.test.ts`, `tests/quiz/score.test.ts`

**Interfaces:**
- Consumes: `mulberry32`, `shuffle` (Task 1), `taskById` (Task 7), `TopicId`.
- Produces:

```ts
export type Illustration = { kind: 'circuit'; circuit: Circuit; view: 'bild' | 'schaltplan' } | { kind: 'svg'; name: IllustrationName };
// in src/content/illustrations/names.ts (in diesem Task anlegen):
export type IllustrationName = 'gluehlampe' | 'batterie-pole' | 'fassung' | 'steckdose' | 'schalter-selbstbau' | 'kabel-aufbau' | 'warnschild';
interface Base { id: string; topic: TopicId; prompt: string; explain: string; image?: Illustration }
export type Question =
  | Base & { type: 'choice'; options: { text?: string; image?: Illustration }[]; correct: number[] }   // ≥1 richtig; bei >1 „Kreuze alle richtigen an“
  | Base & { type: 'truefalse'; correct: boolean }
  | Base & { type: 'findError'; image: Illustration; hotspots: { id: string; x: number; y: number; r: number }[]; correct: string }
  | Base & { type: 'sort'; buckets: [string, string]; items: { label: string; image?: Illustration; bucket: 0 | 1 }[] }
  | Base & { type: 'match'; pairs: { left: Illustration | string; right: string }[] }          // Schaltzeichen ↔ Name
  | Base & { type: 'cloze'; text: string; choices: string[]; answers: string[] }               // text mit {0},{1},…
  | Base & { type: 'build'; taskId: string };
export type Answer = number[] | boolean | string | number[] /*sort: bucket je item*/ | number[] /*match: right-Index je left*/ | string[] | Circuit;
export interface Prepared { q: Question; optionOrder?: number[]; itemOrder?: number[]; rightOrder?: number[] }
export type QuizSpec = { kind: 'topic'; topic: TopicId } | { kind: 'probe' };
export const TOPIC_QUIZ_SIZE = 6;
export const PROBE_SIZE = 14;
export const PROBE_TOPICS: TopicId[];  // alle außer 'alltag'
export function drawQuiz(pool: Question[], spec: QuizSpec, rng: () => number, recentIds: string[]): Prepared[];
export function evaluate(q: Question, a: Answer): boolean;
export function scoreQuiz(items: { q: Question; correct: boolean }[]): { score: number; total: number; strong: TopicId[]; weak: TopicId[] };
```

Regeln:
- Jede Frage zählt einen Punkt und ist nur richtig, wenn sie vollständig richtig ist.
- Probe: 2 Fragen je Thema aus `PROBE_TOPICS` (7 × 2 = 14), höchstens eine `build`-Frage, die Reihenfolge der Themen gemischt.
- Kurztest: 6 Fragen aus dem Thema, höchstens eine `build`.
- `recentIds` (aus dem letzten Durchgang derselben Art) werden nur verwendet, wenn sonst zu wenige da sind. Nie eine Frage doppelt.
- `strong`: Themen mit Anteil richtiger Antworten ≥ 0,75, `weak`: der Rest. Beide Listen enthalten nur Themen, die vorkamen.
- Antwortoptionen, Sortier-Elemente und rechte Spalten werden gemischt. `evaluate` arbeitet immer mit Original-Indizes, die UI rechnet um.

- [ ] **Step 1: Fehlschlagende Tests schreiben.**

```ts
test('Probe: 14 Fragen, je 2 pro Thema, keine doppelt, max. 1 build', () => { /* … */ });
test('Kurztest: 6 Fragen aus dem Thema', () => { /* … */ });
test('verschiedene Seeds ergeben verschiedene Reihenfolgen', () => { /* … */ });
test('kürzlich gestellte Fragen werden gemieden, solange genug andere da sind', () => {
  /* Pool 9 Fragen im Thema, recent = 6 davon → enthält alle 3 anderen, dann 3 aus recent */
});
test('zu kleiner Pool: so viele wie möglich, keine doppelt', () => { /* Pool 4 → 4 Fragen */ });
test('optionOrder ist eine Permutation', () => { /* … */ });
test('evaluate choice: alle und nur die richtigen', () => {
  expect(evaluate(multi, [0, 2])).toBe(true); expect(evaluate(multi, [0])).toBe(false); expect(evaluate(multi, [0, 1, 2])).toBe(false);
});
test('evaluate sort/match/cloze/findError/truefalse', () => { /* je richtig und falsch */ });
test('evaluate build nutzt die Prüfung der Bauaufgabe', () => { /* taskId 'stromkreis-1' + Musterlösung → true */ });
test('scoreQuiz teilt in strong und weak', () => {
  expect(scoreQuiz([{ q: qa1, correct: true }, { q: qa2, correct: true }, { q: qb1, correct: false }, { q: qb2, correct: true }]))
    .toEqual({ score: 3, total: 4, strong: ['stromkreis'], weak: ['leiter'] });
});
```

- [ ] **Step 2:** FAIL. **Step 3:** implementieren. **Step 4:** PASS.
- [ ] **Step 5: Commit** `git commit -m "Quiz-Engine: Ziehen, Bewerten, Auswerten"`

---

### Task 9: Quiz-Oberfläche, Testseiten und Ergebnis

**Files:**
- Create: `src/quiz/ui/ChoiceQ.svelte`, `TrueFalseQ.svelte`, `FindErrorQ.svelte`, `SortQ.svelte`, `MatchQ.svelte`, `ClozeQ.svelte`, `BuildQ.svelte`, `src/quiz/ui/IllustrationView.svelte`, `src/pages/TestHome.svelte`, `src/pages/Quiz.svelte`, `src/pages/Result.svelte`
- Test: `tests/quiz/ui.test.ts`

**Interfaces:**
- Consumes: Task 8, `CircuitImage` (Task 7), `SpeakButton`, `progress`, `Workbench`.
- Produces: Jede Fragekomponente hat die Props `{ item: Prepared; onanswer: (a: Answer) => void }` und meldet die Antwort in Original-Indizes. `Quiz.svelte` behält das letzte Ergebnis im Modul-Zustand `lastResult` (Fragen, Antworten, Bewertung), damit `Result.svelte` es anzeigt. Ein Neuladen auf `#/ergebnis` ohne Ergebnis führt zu `#/testen`.

- [ ] **Step 1: Fehlschlagende Komponententests schreiben** (@testing-library/svelte):

```ts
test('ChoiceQ meldet Original-Indizes trotz gemischter Reihenfolge', async () => {
  /* optionOrder [2,0,1]; Klick auf die erste sichtbare Option, dann „Weiter“ → onanswer([2]) */
});
test('ChoiceQ mit mehreren richtigen zeigt „Kreuze alle richtigen an“', () => { /* … */ });
test('ClozeQ: Lücke antippen, dann Wort antippen füllt die Lücke; Weiter erst, wenn alle Lücken gefüllt', async () => { /* … */ });
test('SortQ: Weiter erst, wenn alle Gegenstände einsortiert sind', async () => { /* Zuordnen per Antippen: Gegenstand antippen, dann Korb antippen */ });
```

- [ ] **Step 2:** FAIL. **Step 3:** implementieren:
  - Zuordnen geht per Ziehen und zusätzlich per „antippen, dann Ziel antippen“. Das ist robuster auf Tablets und lässt sich mit jsdom testen.
  - `FindErrorQ` zeigt das Bild. Ein Tippen setzt einen Marker auf den nächstgelegenen Hotspot im Radius `r`, daneben gibt es eine Fläche „nirgends“. Die Antwort ist die Hotspot-ID.
  - `MatchQ`: links Schaltzeichen (`IllustrationView`), rechts Namen, verbunden durch Antippen beider Seiten.
  - `BuildQ`: Werkbank mit dem Auftrag der Aufgabe. „Fertig“ meldet den Circuit.
  - Jede Frage hat einen `SpeakButton` für `prompt`, bei `choice` und `truefalse` auch für die Optionen.
- [ ] **Step 4:** PASS.
- [ ] **Step 5: Seiten bauen.**
  - `TestHome`: Kachel „Probe-Training“ (mit dem Ergebnis des letzten Mals, „11 von 14“) und je Thema eine Kachel „Kurztest“.
  - `Quiz`: zieht mit `drawQuiz` (Seed `Date.now()`, `recentIds` aus `lastQuiz`). Pro Seite eine Frage, oben eine Fortschrittsleiste („Frage 3 von 14“). Erst nach „Weiter“ wird gewertet, ohne Rückmeldung während des Tests, wie in einer Probe.
  - `Result`: groß „11 von 14 Punkten“ mit freundlichem Satz je nach Anteil (≥ 0,9 „Super!“, ≥ 0,6 „Gut gemacht!“, sonst „Du bist auf dem Weg – übe die Themen unten nochmal.“). Keine Note. Die Listen „Das kannst du schon“ und „Das schaust du dir nochmal an“ verlinken auf die Lernseiten. Darunter jede falsche Frage mit der richtigen Antwort und `explain`. Das Ergebnis wird per `addQuiz` gespeichert.
- [ ] **Step 6: Im Browser** die Testseiten öffnen. Solange es keine Fragen gibt, zeigt `Quiz` „Hier gibt es noch keine Fragen“ und einen Zurück-Knopf und stürzt nicht ab. Das echte Durchspielen folgt in Task 11, Step 5, sobald es Fragen gibt.
- [ ] **Step 7: Commit** `git commit -m "Testseiten und Ergebnis"`

---

### Task 10: Lernseiten-Gerüst, Illustrationen, Inhaltsprüfung

**Files:**
- Create: `src/content/lessons/types.ts`, `src/content/index.ts`, `src/content/illustrations/index.ts`, `src/pages/LearnList.svelte`, `src/pages/Lesson.svelte`, `src/ui/LessonBlock.svelte`, `tests/content/content.test.ts`
- Modify: `src/pages/Home.svelte` (Fortschritt: x von 7 Themen gelernt, gelöste Bauaufgaben, letztes Probe-Training)

**Interfaces:**
- Produces:

```ts
export type Block =
  | { type: 'h'; text: string } | { type: 'p'; text: string } | { type: 'merke'; text: string }   // „Merke“-Kasten
  | { type: 'figure'; image: Illustration; caption: string }
  | { type: 'animation'; name: 'stromfluss' | 'schalter' | 'reihe-parallel' }
  | { type: 'list'; items: string[] };
export interface Lesson { topic: TopicId; title: string; icon: string; blocks: Block[]; taskIds: string[] }
// content/index.ts
export const LESSONS: Lesson[]; export const QUESTIONS: Question[]; export function lessonFor(t: TopicId): Lesson | undefined;
// illustrations/index.ts
export const ILLUSTRATIONS: Record<IllustrationName, Component>;   // Namen aus Task 8
```

- [ ] **Step 1: Inhaltsprüfung als fehlschlagenden Test schreiben** (`tests/content/content.test.ts`). Er gilt für alle späteren Inhalts-Tasks:

```ts
test('jedes Thema hat eine Lernseite', () => { for (const t of TOPICS) expect(lessonFor(t.id)).toBeDefined(); });
test('jedes Pflichtthema hat ≥ 9 Fragen und ≥ 3 verschiedene Aufgabentypen', () => { /* PROBE_TOPICS */ });
test('insgesamt ≥ 63 Fragen; alle 7 Aufgabentypen kommen vor', () => { /* … */ });
test('Fragen-IDs eindeutig, Format <topic>-<nn>', () => { /* … */ });
test('jede Frage ist in sich gültig', () => {
  /* choice: correct nicht leer, Indizes gültig; cloze: Anzahl {n} == answers.length, jede Antwort in choices;
     findError: correct ist eine Hotspot-ID; build: taskById existiert; sort: beide Körbe belegt; match: ≥ 3 Paare;
     svg-Illustrationen existieren in ILLUSTRATIONS; explain nicht leer */
});
test('Fragen mit Schaltungsbild und „leuchtet“: Antwort passt zur Simulation', () => {
  /* Konvention: choice-Fragen mit Feld `simCheck: { lamp: string; lit: boolean }` → simulate(image.circuit) stimmt mit lit überein */
});
test('keine verbotenen Zahlen/Einheiten in Texten', () => {
  /* alle Strings aller Lektionen und Fragen: kein /\bOhm\b|Ampere|\bmA\b|\d+\s?A\b/, Zahlen mit V nur „4,5 V“ oder „230 V“ */
});
test('Lernseiten verweisen nur auf existierende Bauaufgaben', () => { /* … */ });
```

`simCheck?: { lamp: string; lit: boolean }` ergänzt `Base` in `src/quiz/types.ts` als optionales Feld.
- [ ] **Step 2:** FAIL.
- [ ] **Step 3: Gerüst bauen.**
  - `Lesson.svelte`: rendert die Blöcke groß und luftig. Jeder `p`- und `merke`-Block bekommt einen `SpeakButton`. Am Ende stehen „Gelesen ✓“ (setzt `lessonsDone`), „Probier's aus“ (erste Aufgabe aus `taskIds`) und „Teste dich“ (Kurztest).
  - `LearnList`: Kacheln je Thema mit Icon und ✓. „Strom im Alltag“ ist als „Extra“ markiert.
  - Animationen sind kleine Svelte-Komponenten auf Basis von `CircuitImage` mit fester Schaltung:
    - `stromfluss`: einfacher Kreis mit laufenden Punkten.
    - `schalter`: Schalter schaltet alle 2 s um.
    - `reihe-parallel`: zwei Kreise nebeneinander, abwechselnd wird ein Lämpchen herausgedreht.
  - Illustrationen als SVG-Komponenten, mindestens diese: `gluehlampe` (Aufbau mit Glühdraht, Glaskolben, Gewinde, Fußkontakt, beschriftet), `batterie-pole` (Flachbatterie 4,5 V mit kurzer und langer Lasche, Plus und Minus), `fassung`, `steckdose`, `schalter-selbstbau` (Büroklammer und zwei Reißnägel auf Holz), `kabel-aufbau` (Kupferdraht innen, Kunststoffhülle außen), `warnschild` (Blitz-Dreieck).
  - `Home` zeigt den Fortschritt.
- [ ] **Step 4: Filter für noch fehlende Inhalte.** In `tests/content/content.test.ts` steht `const CONTENT_DONE: TopicId[] = []`. Die Themen-Schleifen prüfen nur Themen in dieser Liste. Die beiden Gesamttests („≥ 63 Fragen“, „alle 7 Aufgabentypen“) laufen mit `test.runIf(CONTENT_DONE.length === TOPICS.length)`. Jeder Inhalts-Task trägt seine Themen ein, Task 14 entfernt den Filter. Die Gültigkeitstests pro Frage laufen immer für alle vorhandenen Fragen.
- [ ] **Step 5:** `npm test` → PASS.
- [ ] **Step 6: Commit** `git commit -m "Lernseiten-Gerüst, Illustrationen, Inhaltsprüfung"`

---

### Tasks 11–14: Inhalte

Jeder Inhalts-Task legt `src/content/lessons/<topic>.ts` und `src/content/questions/<topic>.ts` für seine Themen an und trägt sie in `src/content/index.ts` und in `CONTENT_DONE` ein. Der Ablauf ist immer gleich:

- [ ] **Step 1:** Themen in `CONTENT_DONE` eintragen → `npx vitest run tests/content` → FAIL.
- [ ] **Step 2:** Lernseite schreiben: 4 bis 8 Blöcke, mindestens ein „Merke“, mindestens ein Bild oder eine Animation, `taskIds` auf die Aufgaben des Themas aus Task 7.
- [ ] **Step 3:** Mindestens 9 Fragen schreiben, mindestens 3 Aufgabentypen pro Thema, höchstens 2 `build`-Fragen pro Thema. Jede „Leuchtet das Lämpchen?“-Frage bekommt `simCheck`.
- [ ] **Step 4:** `npx vitest run tests/content` → PASS.
- [ ] **Step 5:** Im Browser die Lernseite und einen Kurztest des Themas ansehen. In Task 11 zusätzlich jeden vorhandenen Aufgabentyp einmal richtig und einmal falsch beantworten und die Ergebnisseite prüfen.
- [ ] **Step 6:** Commit `git commit -m "Inhalte: <Themen>"`

Die Kernaussagen unten sind verbindlich. Lernseite und Fragen dürfen nichts behaupten, was ihnen widerspricht, und sollen alle abdecken.

**Task 11 – `stromkreis`, `bauteile`**
- stromkreis: Strom fließt nur in einem geschlossenen Kreis, von der Batterie über Kabel zum Lämpchen und zurück zur Batterie. Ist der Kreis irgendwo unterbrochen (offener Stromkreis), leuchtet nichts. Strom braucht einen Hin- und einen Rückweg. Typische Fehler: nur ein Kabel, beide Kabel am selben Pol, Kabel an derselben Stelle des Lämpchens.
- bauteile: Die Batterie hat einen Pluspol (+) und einen Minuspol (−). Bei der Flachbatterie (4,5 V) ist die kurze Lasche der Pluspol und die lange Lasche der Minuspol. Das Glühlämpchen hat einen Glaskolben, einen Glühdraht, der durch den Strom heiß wird und leuchtet, ein Gewinde und einen Fußkontakt. Die zwei Anschlüsse am Lämpchen sind Gewinde und Fußkontakt. Die Fassung hält das Lämpchen und hat zwei Anschlüsse. Ein Kabel hat innen Metall (Kupfer), außen eine Hülle aus Kunststoff (Isolierung). Der Schalter öffnet und schließt den Stromkreis.

**Task 12 – `leiter`, `schalter`**
- leiter: Leiter lassen Strom durch: Metalle (Eisen, Kupfer, Aluminium, Münzen …) und Graphit (Bleistiftmine). Nichtleiter (Isolatoren) lassen keinen Strom durch: Holz, Kunststoff, Glas, Gummi, Papier, Stoff. Mit einem Prüfstand (Stromkreis mit Lücke) kann man das testen. Isolatoren schützen uns, z. B. die Hülle um Kabel. Wichtig: Wasser und der menschliche Körper leiten Strom aus der Steckdose. Deshalb nie mit nassen Händen an Elektrogeräte!
- schalter: Ein Schalter unterbricht den Stromkreis (aus = offen) oder schließt ihn (an = geschlossen). Selbstbau: Zwei Reißnägel auf einem Brettchen, eine Büroklammer berührt beide (an) oder nur einen (aus). Wo der Schalter in einer Reihe sitzt, ist egal. In einer Parallelschaltung kann jeder Zweig einen eigenen Schalter haben. Beispiele im Alltag: Lichtschalter, Taschenlampe.

**Task 13 – `schaltplan`, `schaltungen`**
- schaltplan: Schaltzeichen sind vereinfachte Zeichen für Bauteile, die überall gleich verstanden werden. Batterie = langer dünner Strich (+) und kurzer dicker Strich (−). Lampe = Kreis mit Kreuz. Schalter offen/geschlossen. Leitung = gerade Linie. Ein Schaltplan wird mit Lineal und rechtwinklig gezeichnet. Fragen: Zeichen zu Bauteil zuordnen (`match`), passenden Schaltplan zum Bild wählen (`choice` mit Bildoptionen aus `CircuitImage`), „Leuchtet die Lampe in diesem Schaltplan?“ (mit `simCheck`).
- schaltungen: Reihenschaltung: Lämpchen hintereinander in einem einzigen Kreis. Sie leuchten schwächer, und ist eins kaputt oder herausgedreht, gehen alle aus (Beispiel: alte Lichterkette). Parallelschaltung: jedes Lämpchen hat seinen eigenen Weg zur Batterie. Alle leuchten hell, und fällt eins aus, leuchten die anderen weiter (Beispiel: Lampen in der Wohnung).

**Task 14 – `gefahren`, `alltag`; Filter entfernen**
- gefahren: Batterie mit 4,5 V ist ungefährlich zum Experimentieren. Der Strom aus der Steckdose (230 V) ist lebensgefährlich. Regeln: nie etwas in die Steckdose stecken, keine Experimente mit Steckdosenstrom, nie mit nassen Händen an Stecker oder Geräte, Elektrogeräte nicht in die Nähe von Wasser (Badewanne), kaputte Kabel nicht anfassen und einem Erwachsenen sagen, Stecker am Stecker herausziehen, nicht am Kabel, Abstand zu Oberleitungen und Strommasten, nicht auf Strommasten oder Bahnwaggons klettern, Warnschild mit Blitz beachten. Kurzschluss: Der Strom fließt am Lämpchen vorbei direkt von Pol zu Pol. Die Batterie wird heiß und schnell leer, an der Steckdose kann es Feuer geben. Die Sicherung schützt dann.
- alltag (Extra, nicht im Probe-Training): Wo wir Strom nutzen (Licht, Wärme, Bewegung, Ton). Woher Strom kommt (Kraftwerk, Sonne, Wind, Batterie). Strom sparen: Licht ausschalten, Geräte ganz ausschalten statt Standby, LED-Lampen. Mindestens 5 Fragen, die Mindestzahl gilt hier nicht.
- Danach `CONTENT_DONE`-Filter aus `tests/content/content.test.ts` entfernen. `npm test` → alles PASS.

---

### Task 15: PWA, Icons, Installationshinweis

**Files:**
- Create: `public/icon.svg`, `pwa-assets.config.ts`, `src/ui/InstallHint.svelte`, `src/lib/standalone.ts`
- Modify: `vite.config.ts`, `index.html`, `src/pages/Home.svelte`, `package.json`
- Test: `tests/lib/standalone.test.ts`

**Interfaces:**
- Produces: `isStandalone(win: Pick<Window, 'matchMedia'> & { navigator: { standalone?: boolean } }): boolean`, `platformHint(ua: string, maxTouchPoints: number): 'ios' | 'android' | 'other'`

- [ ] **Step 1: Fehlschlagende Tests schreiben.**

```ts
test('standalone über display-mode oder navigator.standalone', () => { /* matchMedia('(display-mode: standalone)').matches → true; navigator.standalone true → true; sonst false */ });
test('platformHint', () => {
  expect(platformHint('… iPad …', 5)).toBe('ios');
  expect(platformHint('… Macintosh …', 5)).toBe('ios');      // iPadOS meldet sich als Mac
  expect(platformHint('… Macintosh …', 0)).toBe('other');
  expect(platformHint('… Android …', 5)).toBe('android');
});
```

- [ ] **Step 2:** FAIL. **Step 3:** implementieren. **Step 4:** PASS.
- [ ] **Step 5: PWA einrichten.** `npm i -D vite-plugin-pwa @vite-pwa/assets-generator`.
  - `VitePWA({ registerType: 'autoUpdate', workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'] }, manifest: { name: 'Stromkreis-Werkstatt', short_name: 'Stromkreis', lang: 'de', display: 'standalone', orientation: 'any', background_color, theme_color, start_url: '.', scope: '.' }, pwaAssets: { config: true } })`.
  - Das Icon zeigt ein leuchtendes Lämpchen mit einem Blitz in einem Kreis.
  - `InstallHint` auf der Startseite erscheint nur, wenn die App nicht installiert ist und `installHintDismissed` falsch ist. Je nach Plattform zeigt er die Schritte mit Symbolen, dazu den Satz „So bleibt dein Fortschritt sicher gespeichert.“ und den Knopf „Verstanden“.
- [ ] **Step 6: Prüfen.** `npm run build && npx vite preview`. Im Browser: Manifest und Service Worker sind registriert. Offline (Netzwerk aus) neu laden → die App startet.
- [ ] **Step 7: Commit** `git commit -m "PWA, Icons, Installationshinweis"`

---

### Task 16: Inhalte zur Durchsicht exportieren, Gesamtprüfung

**Files:**
- Create: `scripts/export-content.ts`, `docs/inhalte-zur-durchsicht.md` (erzeugt)
- Modify: `package.json` (`"content:export": "vite-node scripts/export-content.ts"`), `README.md`

- [ ] **Step 1: Exportskript schreiben.** Es schreibt alle Lernseiten (Blöcke als Text, Bilder als „[Bild: name]“) und alle Fragen mit richtiger Antwort und Erklärung, nach Thema gegliedert, in `docs/inhalte-zur-durchsicht.md`. Ausführen mit `npm run content:export`. Prüfen: Die Datei enthält alle 8 Themen und die gleiche Anzahl Fragen wie `QUESTIONS.length`.
- [ ] **Step 2: README ergänzen.** Ein Abschnitt „Inhalte prüfen und ändern“ erklärt, wo die Texte liegen (`src/content/…`), wie man einen Begriff ändert, und dass `npm test` danach prüft, ob alles noch zusammenpasst.
- [ ] **Step 3: Gesamtprüfung.** `npm test` → alle PASS. `npm run build` → ohne Fehler und Warnungen zu fehlenden Modulen. Dann im Browser in Tablet-Größe (1024 × 768 quer und 768 × 1024 hoch) durchgehen:
  - Startseite, ein Thema lernen mit Vorlesen.
  - Eine Bauaufgabe lösen.
  - Einen Kurztest machen.
  - Ein Probe-Training mit Ergebnis machen.
  - Freie Werkbank: Reihe, Parallel, Kurzschluss, Schaltplan-Umschalter.
  - Neu laden: Fortschritt und Werkbank sind noch da.

  Prüfen, dass nirgends eine Note, Ohm oder Ampere auftaucht und alle Knöpfe groß genug sind.
- [ ] **Step 4: Commit** `git commit -m "Inhalte zur Durchsicht, Gesamtprüfung"`
