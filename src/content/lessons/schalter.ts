import type { Circuit } from '../../sim/types'
import { battery, lamp, sw, wire } from '../tasks/parts'
import type { Lesson } from './types'

// Zwei Wege zur Batterie, jeder mit eigenem Schalter: oben an, unten aus.
const parallel: Circuit = {
  parts: [
    battery('B1', 200, 420), sw('S1', 520, 200, true), lamp('L1', 850, 200),
    sw('S2', 520, 600, false), lamp('L2', 850, 560),
  ],
  wires: [
    wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]), wire('W3', ['L1', 1], ['B1', 1]),
    wire('W4', ['B1', 0], ['S2', 0]), wire('W5', ['S2', 1], ['L2', 0]), wire('W6', ['L2', 1], ['B1', 1]),
  ],
}

export const schalterLesson: Lesson = {
  topic: 'schalter',
  title: 'Der Schalter',
  icon: '🔘',
  taskIds: ['schalter-1', 'schalter-2', 'schalter-3'],
  blocks: [
    { type: 'h', text: 'Strom an und aus' },
    { type: 'p', text: 'Mit einem Schalter kannst du den Stromkreis öffnen und schließen. So machst du das Licht an und aus, ohne ein Kabel abzuziehen.' },
    { type: 'animation', name: 'schalter' },
    { type: 'merke', text: 'Schalter aus: Der Stromkreis ist offen, das Lämpchen bleibt dunkel. Schalter an: Der Stromkreis ist geschlossen, das Lämpchen leuchtet.' },
    { type: 'figure', image: { kind: 'svg', name: 'schalter-selbstbau' }, caption: 'Selbstbau-Schalter: Zwei Reißnägel auf einem Brettchen. Die Büroklammer berührt beide, der Schalter ist an. Berührt sie nur einen, ist er aus.' },
    { type: 'p', text: 'Wo der Schalter in einer Reihe sitzt, ist egal. Er kann vor oder hinter dem Lämpchen liegen. Der Kreis wird an jeder Stelle unterbrochen.' },
    { type: 'figure', image: { kind: 'circuit', circuit: parallel, view: 'bild' }, caption: 'In einer Parallelschaltung kann jeder Zweig einen eigenen Schalter haben. Oben ist der Schalter an, unten aus.' },
    { type: 'p', text: 'Im Alltag benutzt du Schalter oft: den Lichtschalter im Zimmer, den Knopf an der Taschenlampe oder die Klingel an der Haustür.' },
    { type: 'figure', image: { kind: 'svg', name: 'schalter-alltag' }, caption: 'Schalter im Alltag: Jeder öffnet und schließt einen Stromkreis.' },
    { type: 'beispiel', text: 'Drückst du den Lichtschalter, schließt sich der Stromkreis zur Lampe an der Decke. Sie leuchtet. Drückst du noch einmal, öffnet sich der Kreis und es wird dunkel.' },
  ],
}
