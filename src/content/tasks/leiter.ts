import { MATERIALS } from '../../sim/constants';
import type { Circuit, MaterialId } from '../../sim/types';
import { fail, lit, missingBasics, pass, unlessShort, withMaterial } from '../../tasks/checks';
import type { BuildTask, CheckResult } from '../../tasks/types';
import { BATTERY, LAMP, object } from './parts';

const objectsOf = (c: Circuit, material: MaterialId) => c.parts.filter(p => p.kind === 'object' && p.material === material);

/** Leitender Gegenstand liegt in Reihe: ersetzt man ihn durch einen Nichtleiter, wird es dunkler. */
function conductorTest(c: Circuit, material: MaterialId, article: string, okMessage: string): CheckResult {
  return unlessShort(c, () => {
    const found = objectsOf(c, material);
    if (found.length === 0) return fail(`Leg ${article} in deinen Prüfstand.`);
    const base = lit(c).length;
    if (base === 0) return fail(`Das Lämpchen bleibt dunkel. Ist der Prüfstand ein geschlossener Kreis? ${article[0].toUpperCase()}${article.slice(1)} muss mitten im Stromkreis liegen.`);
    const inSeries = found.some(o => lit(withMaterial(c, o.id, 'holzstaebchen')).length < base);
    return inSeries ? pass(okMessage) : fail(`Das Lämpchen leuchtet, aber nicht wegen ${article.replace(/^die /, 'der ')}. Leg sie mitten in den Stromkreis, in die Lücke.`);
  });
}

export const leiterTasks: BuildTask[] = [
  {
    id: 'leiter-1', topic: 'leiter', title: 'Prüfstand mit Büroklammer',
    prompt: 'Baue einen Prüfstand: Batterie, Lämpchen und eine Lücke für Gegenstände. Teste die Büroklammer.',
    hint: 'Die Büroklammer kommt mitten in den Stromkreis, in die Lücke. Der Strom muss durch sie hindurch fließen.',
    palette: [BATTERY, LAMP, object('bueroklammer')],
    check: c => unlessShort(c, () => missingBasics(c) ?? conductorTest(c, 'bueroklammer', 'die Büroklammer',
      'Prima! Das Lämpchen leuchtet. Die Büroklammer leitet den Strom. Sie ist ein Leiter.')),
  },
  {
    id: 'leiter-2', topic: 'leiter', title: 'Ein Nichtleiter im Prüfstand',
    prompt: 'Finde einen Gegenstand, der NICHT leitet, und zeig es im Prüfstand.',
    hint: 'Probiere die Gegenstände nacheinander aus. Bei einem Nichtleiter bleibt das Lämpchen dunkel. Lass ihn dann im Prüfstand liegen.',
    palette: [BATTERY, LAMP, ...(Object.keys(MATERIALS) as MaterialId[]).map(object)],
    check: c => unlessShort(c, () => {
      const basics = missingBasics(c);
      if (basics) return basics;
      const non = c.parts.filter(p => p.kind === 'object' && p.material && !MATERIALS[p.material].conducts);
      if (non.length === 0) return fail('Nimm einen Gegenstand, der den Strom nicht leitet, in deinen Prüfstand.');
      if (lit(c).length > 0) return fail('Das Lämpchen leuchtet. Dann leitet dein Gegenstand den Strom. Such einen anderen!');
      // Würde ein Leiter an dieser Stelle das Lämpchen zum Leuchten bringen, liegt der Gegenstand wirklich im Kreis.
      const inSeries = non.some(o => lit(withMaterial(c, o.id, 'bueroklammer')).length > 0);
      return inSeries
        ? pass('Richtig! Das Lämpchen bleibt dunkel. Dein Gegenstand lässt den Strom nicht durch. Er ist ein Nichtleiter.')
        : fail('Der Gegenstand muss mitten im Stromkreis liegen. Nur dann sieht man, dass er den Strom nicht durchlässt.');
    }),
  },
  {
    id: 'leiter-3', topic: 'leiter', title: 'Leitet die Bleistiftmine?',
    prompt: 'Die Bleistiftmine: Leitet sie den Strom? Baue es nach und probiere es aus.',
    hint: 'Die Bleistiftmine kommt in die Lücke im Prüfstand, mitten in den Stromkreis. Leuchtet das Lämpchen?',
    palette: [BATTERY, LAMP, object('bleistiftmine')],
    check: c => unlessShort(c, () => missingBasics(c) ?? conductorTest(c, 'bleistiftmine', 'die Bleistiftmine',
      'Super! Das Lämpchen leuchtet. Die Bleistiftmine leitet den Strom. Sie besteht aus Graphit.')),
  },
];
