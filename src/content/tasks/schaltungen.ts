import { simulate } from '../../sim/simulate';
import { count, fail, isParallel, isSeries, lamps, lit, pass, screwedIn, unlessShort } from '../../tasks/checks';
import type { BuildTask } from '../../tasks/types';
import { BATTERY, LAMP } from './parts';

export const schaltungenTasks: BuildTask[] = [
  {
    id: 'schaltungen-1', topic: 'schaltungen', title: 'Reihenschaltung',
    prompt: 'Baue eine Reihenschaltung mit zwei Lämpchen. Dreh dann ein Lämpchen heraus. Was passiert?',
    hint: 'Bei der Reihenschaltung hängen die Lämpchen hintereinander in einem Kreis. Tippe auf ein Lämpchen, dann dreht es sich heraus.',
    palette: [BATTERY, LAMP],
    // Die Aufgabe sagt „Dreh dann ein Lämpchen heraus“: geprüft wird darum der Aufbau mit eingedrehten Lämpchen.
    check: raw => { const c = screwedIn(raw); return unlessShort(c, () => {
      if (count(c, 'battery') === 0) return fail('Du brauchst eine Batterie.');
      if (count(c, 'lamp') !== 2) return fail('Du brauchst genau zwei Lämpchen.');
      if (lit(c).length < 2) return fail('Noch leuchten nicht beide Lämpchen. Der Strom muss durch beide hindurch fließen.');
      return isSeries(c, lamps(c))
        ? pass('Richtig! Das ist eine Reihenschaltung. Dreh ein Lämpchen heraus: Dann gehen beide aus.')
        : fail('Die Lämpchen hängen noch nicht hintereinander. Der Strom soll nur einen Weg haben, durch beide Lämpchen.');
    }); },
  },
  {
    id: 'schaltungen-2', topic: 'schaltungen', title: 'Parallelschaltung',
    prompt: 'Baue eine Parallelschaltung mit zwei Lämpchen. Dreh dann ein Lämpchen heraus. Was passiert?',
    hint: 'Bei der Parallelschaltung hat jedes Lämpchen seinen eigenen Weg zur Batterie. Der Strom teilt sich auf.',
    palette: [BATTERY, LAMP],
    check: raw => { const c = screwedIn(raw); return unlessShort(c, () => {
      if (count(c, 'battery') !== 1) return fail(count(c, 'battery') === 0 ? 'Du brauchst eine Batterie.' : 'Nimm nur eine Batterie. Beide Lämpchen hängen an ihr.');
      if (count(c, 'lamp') !== 2) return fail('Du brauchst genau zwei Lämpchen.');
      if (lit(c).length < 2) return fail('Noch leuchten nicht beide Lämpchen. Jedes Lämpchen braucht Kabel zum Pluspol und zum Minuspol.');
      return isParallel(c, lamps(c))
        ? pass('Richtig! Das ist eine Parallelschaltung. Dreh ein Lämpchen heraus: Das andere leuchtet weiter.')
        : fail('Die Lämpchen sind noch nicht parallel. Jedes Lämpchen braucht seinen eigenen Weg zur Batterie.');
    }); },
  },
  {
    id: 'schaltungen-3', topic: 'schaltungen', title: 'Drei helle Lämpchen',
    prompt: 'Drei Lämpchen sollen alle hell leuchten.',
    hint: 'Hängen die Lämpchen hintereinander, werden sie schwach. Gib jedem Lämpchen seinen eigenen Weg zur Batterie.',
    palette: [BATTERY, LAMP],
    check: c => unlessShort(c, () => {
      if (count(c, 'battery') !== 1) return fail(count(c, 'battery') === 0 ? 'Du brauchst eine Batterie.' : 'Nimm nur eine Batterie. Alle drei Lämpchen hängen an ihr.');
      if (count(c, 'lamp') !== 3) return fail('Du brauchst genau drei Lämpchen.');
      if (lit(c).length < 3) return fail('Noch leuchten nicht alle drei Lämpchen. Jedes braucht einen Weg durch den Stromkreis.');
      if (!isParallel(c, lamps(c))) return fail('Die Lämpchen leuchten nur schwach. Gib jedem Lämpchen seinen eigenen Weg zur Batterie.');
      const { lampBrightness } = simulate(c);
      return lamps(c).every(id => lampBrightness[id] > 0.8)
        ? pass('Prima! Alle drei Lämpchen leuchten hell. Jedes hat seinen eigenen Weg.')
        : fail('Die Lämpchen leuchten noch nicht richtig hell. Gib jedem Lämpchen seine eigenen Kabel zur Batterie.');
    }),
  },
];
