import type { Circuit } from '../../sim/types';
import {
  count, fail, lamps, lit, missingBasics, pass, switchControls, switches, unlessShort, withAllSwitches, withSwitch,
} from '../../tasks/checks';
import type { BuildTask, CheckResult } from '../../tasks/types';
import { BATTERY, LAMP, SWITCH } from './parts';

/** Es gibt einen Schalter, der ein Lämpchen an- und ausmacht (Kernprüfung auch für schaltplan-1). */
export function switchControlsALamp(c: Circuit): CheckResult {
  return unlessShort(c, () => {
    const basics = missingBasics(c);
    if (basics) return basics;
    if (count(c, 'switch') === 0) return fail('Du brauchst einen Schalter.');
    const ok = switches(c).some(s => lamps(c).some(l => switchControls(c, s, [l])));
    return ok
      ? pass('Prima! Mit dem Schalter machst du das Lämpchen an und aus.')
      : fail('Der Schalter macht das Lämpchen noch nicht an und aus. Er muss mitten im Stromkreis liegen, damit der Strom durch ihn fließt.');
  });
}

/** Schalter s und t steuern genau die Lämpchen a und b: a leuchtet nur, wenn s zu ist, b nur, wenn t zu ist. */
function followsOwnSwitch(c: Circuit, s: string, t: string, a: string, b: string): boolean {
  const base = withAllSwitches(c, true);
  return [true, false].every(sc => [true, false].every(tc => {
    const on = lit(withSwitch(withSwitch(base, s, sc), t, tc));
    return on.includes(a) === sc && on.includes(b) === tc;
  }));
}

export const schalterTasks: BuildTask[] = [
  {
    id: 'schalter-1', topic: 'schalter', title: 'Schalter einbauen',
    prompt: 'Baue einen Schalter in den Stromkreis ein.',
    hint: 'Der Schalter kommt mitten in den Kreis, zum Beispiel zwischen Pluspol und Lämpchen. Tippe auf den Schalter, um ihn zu schalten.',
    palette: [BATTERY, LAMP, SWITCH],
    check: switchControlsALamp,
  },
  {
    id: 'schalter-2', topic: 'schalter', title: 'Ein Schalter, zwei Lämpchen',
    prompt: 'Ein Schalter soll zwei Lämpchen gleichzeitig einschalten.',
    hint: 'Der Schalter muss vor beiden Lämpchen liegen. Dann geht der ganze Strom durch den Schalter.',
    palette: [BATTERY, LAMP, SWITCH],
    check: c => unlessShort(c, () => {
      if (count(c, 'switch') === 0) return fail('Du brauchst einen Schalter.');
      if (count(c, 'lamp') < 2) return fail('Du brauchst zwei Lämpchen.');
      const ls = lamps(c);
      const ok = switches(c).some(s => ls.some((a, i) => ls.slice(i + 1).some(b => switchControls(c, s, [a, b]))));
      return ok
        ? pass('Toll! Mit einem Schalter gehen beide Lämpchen zusammen an und aus.')
        : fail('Der Schalter macht noch nicht beide Lämpchen an und aus. Er muss so liegen, dass aller Strom durch ihn fließt.');
    }),
  },
  {
    id: 'schalter-3', topic: 'schalter', title: 'Zwei Lämpchen, zwei Schalter',
    prompt: 'Baue zwei Lämpchen, jedes mit einem eigenen Schalter.',
    hint: 'Jedes Lämpchen bekommt seinen eigenen Weg zur Batterie. In jedem Weg sitzt ein Schalter. Probiere beide Schalter aus.',
    palette: [BATTERY, LAMP, SWITCH],
    check: c => unlessShort(c, () => {
      if (count(c, 'battery') !== 1) return fail(count(c, 'battery') === 0 ? 'Du brauchst eine Batterie.' : 'Nimm nur eine Batterie. Beide Lämpchen hängen an ihr.');
      if (count(c, 'switch') < 2) return fail('Du brauchst zwei Schalter.');
      if (count(c, 'lamp') < 2) return fail('Du brauchst zwei Lämpchen.');
      const ss = switches(c);
      const ls = lamps(c);
      const ok = ss.some(s => ss.some(t => s !== t && ls.some(a => ls.some(b => a !== b && followsOwnSwitch(c, s, t, a, b)))));
      return ok
        ? pass('Klasse! Jeder Schalter macht genau sein Lämpchen an und aus. Das andere bleibt, wie es ist.')
        : fail('Jedes Lämpchen braucht seinen eigenen Schalter. Ein Schalter darf nur ein Lämpchen steuern, und das andere darf nicht mitgehen.');
    }),
  },
];
