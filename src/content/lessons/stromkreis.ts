import type { Circuit } from '../../sim/types'
import { battery, lamp, wire } from '../tasks/parts'
import type { Lesson } from './types'

// Geschlossen: Hinweg und Rückweg.
const geschlossen: Circuit = {
  parts: [battery('B1', 260, 420), lamp('L1', 800, 300)],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['B1', 1])],
}

// Nur ein Kabel: der Rückweg fehlt.
const nurEinKabel: Circuit = {
  parts: [battery('B1', 260, 420), lamp('L1', 800, 300)],
  wires: [wire('W1', ['B1', 0], ['L1', 0])],
}

export const stromkreisLesson: Lesson = {
  topic: 'stromkreis',
  title: 'Der einfache Stromkreis',
  icon: '💡',
  taskIds: ['stromkreis-1', 'stromkreis-2', 'stromkreis-3'],
  blocks: [
    { type: 'h', text: 'Damit das Lämpchen leuchtet' },
    { type: 'p', text: 'Du brauchst eine Batterie, ein Lämpchen und Kabel. Aber die Kabel müssen richtig liegen. Sonst bleibt das Lämpchen dunkel.' },
    { type: 'animation', name: 'stromfluss' },
    { type: 'merke', text: 'Der Strom fließt unsichtbar in einem Kreislauf, dem Stromkreislauf. Er fließt nur in einem geschlossenen Kreis: von der Batterie über Kabel zum Lämpchen und zurück zur Batterie.' },
    { type: 'figure', image: { kind: 'circuit', circuit: geschlossen, view: 'bild' }, caption: 'Geschlossener Stromkreis: Ein Kabel ist der Hinweg, das andere der Rückweg. Das Lämpchen leuchtet.' },
    { type: 'p', text: 'Der Strom braucht einen Hinweg und einen Rückweg. Ist der Kreis irgendwo unterbrochen, nennt man ihn offenen Stromkreis. Dann leuchtet nichts.' },
    { type: 'figure', image: { kind: 'circuit', circuit: nurEinKabel, view: 'bild' }, caption: 'Offener Stromkreis: Es gibt nur ein Kabel. Der Rückweg fehlt, das Lämpchen bleibt dunkel.' },
    { type: 'list', items: [
      'Nur ein Kabel: Der Rückweg fehlt.',
      'Beide Kabel am selben Pol der Batterie: Der Kreis ist nicht geschlossen.',
      'Beide Kabel an derselben Stelle des Lämpchens: Der Strom kommt nicht hindurch.',
    ] },
    { type: 'merke', text: 'Ohne Hinweg und Rückweg gibt es kein Licht. Ein offener Stromkreis leuchtet nie.' },
    { type: 'figure', image: { kind: 'svg', name: 'taschenlampe' }, caption: 'In der Taschenlampe steckt ein Stromkreis: Batterien, Metallstreifen, Schalter und Lämpchen.' },
    { type: 'beispiel', text: 'Schaltest du die Taschenlampe ein, schließt der Schalter den Kreis. Der Strom fließt von den Batterien über den Metallstreifen zum Lämpchen und wieder zurück. Das Lämpchen leuchtet.' },
  ],
}
