import type { Circuit } from '../../sim/types';
import {
  count, fail, isParallel, isSeries, lamps, lit, pass, switchControls, switches, unlessShort, withAllSwitches,
} from '../../tasks/checks';
import type { BuildTask } from '../../tasks/types';
import { BATTERY, LAMP, SWITCH, battery, lamp, sw, wire } from './parts';
import { switchControlsALamp } from './schalter';

// Die Bilder liegen auf dem 40er-Raster des Schaltplans: Batterie links, Lämpchen rechts, Schalter oben.
const batteryLeft = battery('B1', 200, 400, 90);

const pictureSwitch: Circuit = {
  parts: [batteryLeft, sw('S1', 600, 320, true), lamp('L1', 1000, 400, 90)],
  wires: [wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]), wire('W3', ['L1', 1], ['B1', 1])],
};
const pictureSeries: Circuit = {
  parts: [batteryLeft, lamp('L1', 500, 320), lamp('L2', 1000, 400, 90)],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['L2', 0]), wire('W3', ['L2', 1], ['B1', 1])],
};
const pictureParallel: Circuit = {
  parts: [batteryLeft, sw('S1', 400, 320, true), lamp('L1', 700, 400, 90), lamp('L2', 1000, 400, 90)],
  wires: [
    wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]), wire('W3', ['L1', 0], ['L2', 0]),
    wire('W4', ['L2', 1], ['L1', 1]), wire('W5', ['L1', 1], ['B1', 1]),
  ],
};

const PLAN_HINT = 'Schau dir den Schaltplan genau an. Jedes Schaltzeichen ist ein Teil von der Werkbank. Jede Linie ist ein Kabel.';

export const schaltplanTasks: BuildTask[] = [
  {
    id: 'schaltplan-1', topic: 'schaltplan', title: 'Schaltplan nachbauen: Schalter',
    prompt: 'Baue diesen Schaltplan nach: Batterie, Schalter und Lämpchen in einem Kreis.',
    hint: PLAN_HINT,
    palette: [BATTERY, LAMP, SWITCH],
    picture: { circuit: pictureSwitch, view: 'schaltplan' },
    check: switchControlsALamp,
  },
  {
    id: 'schaltplan-2', topic: 'schaltplan', title: 'Schaltplan nachbauen: zwei Lämpchen hintereinander',
    prompt: 'Baue diesen Schaltplan nach: zwei Lämpchen hintereinander.',
    hint: PLAN_HINT + ' Die Lämpchen hängen hintereinander in einem Kreis.',
    palette: [BATTERY, LAMP, SWITCH],
    picture: { circuit: pictureSeries, view: 'schaltplan' },
    check: c => unlessShort(c, () => {
      if (count(c, 'battery') === 0) return fail('Du brauchst eine Batterie.');
      if (count(c, 'lamp') !== 2) return fail('Im Schaltplan sind zwei Lämpchen. Baue auch zwei.');
      if (lit(c).length < 2) return fail('Noch leuchten nicht beide Lämpchen. Vergleiche deine Kabel mit dem Schaltplan.');
      return isSeries(c, lamps(c))
        ? pass('Richtig! Die Lämpchen hängen hintereinander. Das ist eine Reihenschaltung.')
        : fail('Die Lämpchen müssen hintereinander hängen, ohne Abzweig. So wie im Schaltplan.');
    }),
  },
  {
    id: 'schaltplan-3', topic: 'schaltplan', title: 'Schaltplan nachbauen: zwei Lämpchen nebeneinander',
    prompt: 'Baue diesen Schaltplan nach: zwei Lämpchen nebeneinander und ein Schalter davor.',
    hint: PLAN_HINT + ' Der Schalter sitzt vor beiden Lämpchen.',
    palette: [BATTERY, LAMP, SWITCH],
    picture: { circuit: pictureParallel, view: 'schaltplan' },
    check: c => unlessShort(c, () => {
      if (count(c, 'battery') === 0) return fail('Du brauchst eine Batterie.');
      if (count(c, 'lamp') !== 2) return fail('Im Schaltplan sind zwei Lämpchen. Baue auch zwei.');
      if (count(c, 'switch') === 0) return fail('Du brauchst einen Schalter.');
      const closed = withAllSwitches(c, true);
      if (lit(closed).length < 2) return fail('Auch mit geschlossenem Schalter leuchten noch nicht beide Lämpchen. Vergleiche deine Kabel mit dem Schaltplan.');
      if (!isParallel(closed, lamps(c))) return fail('Jedes Lämpchen braucht seinen eigenen Weg zur Batterie. So wie im Schaltplan.');
      return switches(c).some(s => switchControls(c, s, lamps(c)))
        ? pass('Super! Beide Lämpchen haben ihren eigenen Weg. Ein Schalter macht beide an und aus.')
        : fail('Der Schalter sitzt im Schaltplan vor beiden Lämpchen. Dann gehen mit einem Schalter beide an und aus.');
    }),
  },
];
