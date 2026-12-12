import { simulate } from '../../sim/simulate';
import { fail, lamps, lit, pass, unlessShort } from '../../tasks/checks';
import type { BuildTask } from '../../tasks/types';
import { BATTERY, LAMP, battery, lamp, wire } from './parts';

const NOT_LIT = 'Das Lämpchen leuchtet noch nicht. Schau genau hin: Wo kann der Strom eine Abkürzung nehmen?';

export const gefahrenTasks: BuildTask[] = [
  {
    id: 'gefahren-1', topic: 'gefahren', title: 'Kurzschluss auf der Werkbank',
    prompt: 'Mach einen Kurzschluss. Hier auf der Werkbank ist das ungefährlich! Was passiert mit der Batterie?',
    hint: 'Verbinde den Pluspol mit einem Kabel direkt mit dem Minuspol. Der Strom nimmt dann die Abkürzung.',
    palette: [BATTERY, LAMP],
    check: c => simulate(c).short
      ? pass('Das ist ein Kurzschluss! Der Strom nimmt die Abkürzung. Die Batterie würde heiß und wäre schnell leer. Hier ist es ungefährlich. An der Steckdose wäre es lebensgefährlich!')
      : fail('Noch kein Kurzschluss. Verbinde den Pluspol mit einem Kabel direkt mit dem Minuspol.'),
  },
  {
    id: 'gefahren-2', topic: 'gefahren', title: 'Repariere: Lämpchen bleibt dunkel',
    prompt: 'Hier stimmt etwas nicht: Das Lämpchen leuchtet nicht und die Batterie wird heiß. Repariere es!',
    hint: 'Ein Kabel nimmt eine Abkürzung am Lämpchen vorbei. Halte das Kabel lange gedrückt, dann kannst du es wegwerfen.',
    start: {
      parts: [battery('B1', 260, 540), lamp('L1', 860, 340)],
      wires: [
        wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['B1', 1]), wire('W3', ['L1', 0], ['L1', 1]),
      ],
    },
    palette: [],
    check: c => unlessShort(c, () => lit(c).includes('L1')
      ? pass('Repariert! Ohne die Abkürzung fließt der Strom durch das Lämpchen. Es leuchtet.')
      : fail(NOT_LIT)),
  },
  {
    id: 'gefahren-3', topic: 'gefahren', title: 'Repariere: ein Lämpchen leuchtet nicht',
    prompt: 'Repariere: In dieser Schaltung leuchtet ein Lämpchen nicht.',
    hint: 'Ein Kabel nimmt eine Abkürzung an einem Lämpchen vorbei. Halte das falsche Kabel lange gedrückt, dann kannst du es wegwerfen.',
    start: {
      parts: [battery('B1', 200, 560), lamp('L1', 550, 300), lamp('L2', 950, 300)],
      wires: [
        wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['B1', 0], ['L2', 0]),
        wire('W3', ['L1', 1], ['B1', 1]), wire('W4', ['L2', 1], ['B1', 1]),
        wire('W5', ['L1', 0], ['L1', 1]),
      ],
    },
    palette: [],
    check: c => unlessShort(c, () => {
      const ls = lamps(c);
      return ls.length >= 2 && lit(c).length === ls.length
        ? pass('Repariert! Jetzt leuchten beide Lämpchen.')
        : fail(NOT_LIT);
    }),
  },
];
