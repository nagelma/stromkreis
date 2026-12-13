import type { Circuit } from '../../sim/types'
import { battery, lamp, wire } from '../tasks/parts'
import type { Lesson } from './types'

// Reihenschaltung: beide Lämpchen hintereinander in einem Kreis.
const reihe: Circuit = {
  parts: [battery('B1', 200, 420), lamp('L1', 600, 250), lamp('L2', 950, 250)],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['L2', 0]), wire('W3', ['L2', 1], ['B1', 1])],
}

// Parallelschaltung als Schaltplan: Jedes Lämpchen hat seinen eigenen Weg zur Batterie.
const parallel: Circuit = {
  parts: [battery('B1', 200, 400, 90), lamp('L1', 700, 400, 90), lamp('L2', 1000, 400, 90)],
  wires: [
    wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 0], ['L2', 0]),
    wire('W3', ['L2', 1], ['L1', 1]), wire('W4', ['L1', 1], ['B1', 1]),
  ],
}

export const schaltungenLesson: Lesson = {
  topic: 'schaltungen',
  title: 'Reihen- und Parallelschaltung',
  icon: '💡',
  taskIds: ['schaltungen-1', 'schaltungen-2', 'schaltungen-3'],
  blocks: [
    { type: 'h', text: 'Zwei Lämpchen, zwei Möglichkeiten' },
    { type: 'p', text: 'Du kannst zwei Lämpchen an eine Batterie anschließen. Es gibt zwei Arten, das zu tun. Sie verhalten sich ganz verschieden.' },
    { type: 'animation', name: 'reihe-parallel' },
    { type: 'merke', text: 'Reihenschaltung: Die Lämpchen hängen hintereinander in einem einzigen Kreis. Sie leuchten schwächer. Ist eins kaputt oder herausgedreht, gehen alle aus.' },
    { type: 'figure', image: { kind: 'circuit', circuit: reihe, view: 'bild' }, caption: 'Reihenschaltung: Der Strom muss erst durch das eine Lämpchen, dann durch das andere. Beide leuchten schwächer.' },
    { type: 'merke', text: 'Parallelschaltung: Jedes Lämpchen hat seinen eigenen Weg zur Batterie. Alle leuchten hell. Fällt eins aus, leuchten die anderen weiter.' },
    { type: 'figure', image: { kind: 'circuit', circuit: parallel, view: 'schaltplan' }, caption: 'Parallelschaltung als Schaltplan: Der Strom teilt sich auf. Jedes Lämpchen hat seinen eigenen Weg.' },
    { type: 'figure', image: { kind: 'circuit', circuit: parallel, view: 'bild' }, caption: 'Dieselbe Parallelschaltung als Bild: Beide Lämpchen leuchten hell.' },
    { type: 'beispiel', text: 'Eine alte Lichterkette ist eine Reihenschaltung: Ist ein Lämpchen kaputt, geht die ganze Kette aus.' },
    { type: 'beispiel', text: 'Die Lampen in eurer Wohnung sind parallel geschaltet: Geht im Flur eine Lampe kaputt, leuchtet die Küche trotzdem weiter.' },
  ],
}
