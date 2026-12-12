import { count, fail, lit, missingBasics, pass, unlessShort } from '../../tasks/checks';
import type { BuildTask } from '../../tasks/types';
import { BATTERY, LAMP, battery, lamp, wire } from './parts';

const NOT_LIT =
  'Das Lämpchen leuchtet noch nicht. Der Strom muss im Kreis fließen: vom Pluspol durch das Lämpchen zum Minuspol. Prüfe deine Kabel!';

export const stromkreisTasks: BuildTask[] = [
  {
    id: 'stromkreis-1', topic: 'stromkreis', title: 'Bring das Lämpchen zum Leuchten',
    prompt: 'Bring das Lämpchen zum Leuchten! Du brauchst eine Batterie, ein Lämpchen und Kabel.',
    hint: 'Tippe einen Anschluss an und dann einen zweiten. So legst du ein Kabel. Verbinde den Pluspol mit dem Lämpchen und das Lämpchen mit dem Minuspol.',
    palette: [BATTERY, LAMP],
    check: c => unlessShort(c, () => missingBasics(c) ?? (lit(c).length >= 1
      ? pass('Super! Das Lämpchen leuchtet. Dein Stromkreis ist geschlossen.')
      : fail(NOT_LIT))),
  },
  {
    id: 'stromkreis-2', topic: 'stromkreis', title: 'Mach den Kreis zu',
    prompt: 'Hier fehlt etwas: Mach den Kreis zu! Dann leuchtet das Lämpchen.',
    hint: 'Ein Kabel liegt schon da. Der Strom muss auch wieder zur Batterie zurück. Verbinde das Lämpchen mit dem Minuspol.',
    start: {
      parts: [battery('B1', 260, 420), lamp('L1', 860, 380)],
      wires: [wire('W1', ['B1', 0], ['L1', 0])],
    },
    palette: [],
    check: c => unlessShort(c, () => lit(c).includes('L1')
      ? pass('Geschafft! Jetzt ist der Kreis zu und das Lämpchen leuchtet.')
      : fail(c.parts.some(p => p.id === 'L1')
        ? 'Das Lämpchen leuchtet noch nicht. Der Kreis ist noch offen. Es fehlt ein Kabel zurück zur Batterie.'
        : 'Das Lämpchen von vorhin ist weg. Fang noch einmal neu an. Dann bleibt alles liegen.')),
  },
  {
    id: 'stromkreis-3', topic: 'stromkreis', title: 'Zwei Lämpchen, eine Batterie',
    prompt: 'Bring zwei Lämpchen mit einer Batterie zum Leuchten.',
    hint: 'Du kannst die Lämpchen hintereinander hängen. Oder jedes Lämpchen bekommt eigene Kabel zur Batterie.',
    palette: [BATTERY, LAMP],
    check: c => unlessShort(c, () => {
      if (count(c, 'battery') !== 1) return fail(count(c, 'battery') === 0 ? 'Du brauchst eine Batterie.' : 'Nimm nur eine Batterie.');
      if (count(c, 'lamp') < 2) return fail('Du brauchst zwei Lämpchen.');
      if (lit(c).length >= 2) return pass('Prima! Beide Lämpchen leuchten mit einer Batterie.');
      return fail(lit(c).length === 1
        ? 'Erst ein Lämpchen leuchtet. Das zweite braucht auch einen Weg durch den Stromkreis.'
        : NOT_LIT);
    }),
  },
];
