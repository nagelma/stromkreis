import type { Circuit } from '../../sim/types'
import { battery, lamp, objectPart, wire } from '../tasks/parts'
import type { Lesson } from './types'

// Prüfstand mit Holzstäbchen: Das Lämpchen bleibt dunkel.
const pruefstandHolz: Circuit = {
  parts: [battery('B1', 260, 420), lamp('L1', 800, 300), objectPart('O1', 'holzstaebchen', 530, 640)],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['O1', 0]), wire('W3', ['O1', 1], ['B1', 1])],
}

// Prüfstand: Stromkreis mit einer Lücke, in der der Nagel liegt.
const pruefstand: Circuit = {
  parts: [battery('B1', 260, 420), lamp('L1', 800, 300), objectPart('O1', 'nagel', 530, 640)],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['O1', 0]), wire('W3', ['O1', 1], ['B1', 1])],
}

export const leiterLesson: Lesson = {
  topic: 'leiter',
  title: 'Leiter und Nichtleiter',
  icon: '🔩',
  taskIds: ['leiter-1', 'leiter-2', 'leiter-3'],
  blocks: [
    { type: 'h', text: 'Wer lässt den Strom durch?' },
    { type: 'p', text: 'Nicht jeder Gegenstand lässt Strom durch. Das kannst du mit einem Prüfstand testen. Das ist ein Stromkreis mit einer Lücke. In die Lücke legst du den Gegenstand.' },
    { type: 'figure', image: { kind: 'circuit', circuit: pruefstand, view: 'bild' }, caption: 'Prüfstand: Der Nagel liegt in der Lücke. Das Lämpchen leuchtet. Der Nagel leitet den Strom.' },
    { type: 'merke', text: 'Gute Leiter lassen den Strom durch: Kupferdraht, Eisen und fast alle Metalle. Auch Wasser leitet den Strom. Und Graphit, die Bleistiftmine. Dann leuchtet das Lämpchen.' },
    { type: 'merke', text: 'Schlechte Leiter oder Nichtleiter lassen keinen Strom durch: Gummi und Plastik, Stein und Erde, Holz, Sand und Glas. Auch Papier und Stoff. Dann bleibt das Lämpchen dunkel.' },
    { type: 'figure', image: { kind: 'circuit', circuit: pruefstandHolz, view: 'bild' }, caption: 'Jetzt liegt ein Holzstäbchen in der Lücke. Das Lämpchen bleibt dunkel. Holz leitet den Strom nicht.' },
    { type: 'figure', image: { kind: 'svg', name: 'leiter-nichtleiter' }, caption: 'Links Leiter, rechts Nichtleiter.' },
    { type: 'merke', text: 'Materialien, die den Strom leiten können, nennt man Leiter. Leiten sie den Strom nicht, nennt man sie Nichtleiter oder Isolatoren.' },
    { type: 'p', text: 'Nichtleiter sind sehr nützlich. Die Hülle um ein Kabel ist aus Kunststoff. Sie schützt uns, weil kein Strom durch sie fließt. Wasser und dein Körper leiten den Strom aus der Steckdose. Fass deshalb nie mit nassen Händen an Elektrogeräte!' },
      { type: 'beispiel', text: 'Schau dir ein Kabel an: Innen ist ein Kupferdraht, ein guter Leiter. Außen ist eine Hülle aus Plastik, ein Nichtleiter. So fließt der Strom im Draht, aber nicht in deine Hand.' },
  ],
}
