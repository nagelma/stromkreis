import type { Circuit } from '../../sim/types'
import { battery, lamp, sw, wire } from '../tasks/parts'
import type { Lesson } from './types'

// Batterie links, Schalter oben, Lämpchen rechts: dieselbe Schaltung als Bild und als Schaltplan.
const kreis: Circuit = {
  parts: [battery('B1', 200, 400, 90), sw('S1', 600, 320, true), lamp('L1', 1000, 400, 90)],
  wires: [wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]), wire('W3', ['L1', 1], ['B1', 1])],
}

export const schaltplanLesson: Lesson = {
  topic: 'schaltplan',
  title: 'Schaltzeichen und Schaltplan',
  icon: '📐',
  taskIds: ['schaltplan-1', 'schaltplan-2', 'schaltplan-3'],
  blocks: [
    { type: 'h', text: 'Eine Geheimschrift für Stromkreise' },
    { type: 'p', text: 'Einen Stromkreis zu zeichnen, ist mühsam. Darum gibt es Schaltzeichen. Das sind vereinfachte Zeichen für Bauteile. Auf der ganzen Welt versteht man sie gleich. Eine Zeichnung mit Schaltzeichen nennt man Schaltskizze oder Schaltplan.' },
    { type: 'figure', image: { kind: 'circuit', circuit: kreis, view: 'schaltplan' }, caption: 'Ein Schaltplan: links die Batterie, oben der Schalter, rechts das Lämpchen. Die Linien sind die Leitungen.' },
    { type: 'merke', text: 'Batterie: ein langer dünner Strich (Pluspol, +) und ein kurzer dicker Strich (Minuspol, −). Lampe: ein Kreis mit einem Kreuz. Schalter: offen mit schräger Linie, geschlossen mit gerader Linie. Leitung: eine gerade Linie.' },
    { type: 'figure', image: { kind: 'svg', name: 'schaltzeichen' }, caption: 'Die wichtigsten Schaltzeichen auf einen Blick.' },
    { type: 'merke', text: 'Achtung: Beim Schaltzeichen ist der lange Strich der Pluspol. Bei der echten Flachbatterie ist es umgekehrt: Dort ist die kurze Lasche der Pluspol.' },
    { type: 'p', text: 'Einen Schaltplan zeichnest du mit dem Lineal. Die Linien laufen immer rechtwinklig, also nur waagrecht und senkrecht. So kann jeder den Plan gut lesen.' },
    { type: 'figure', image: { kind: 'circuit', circuit: kreis, view: 'bild' }, caption: 'Derselbe Stromkreis als Bild von der Werkbank. Vergleiche mit dem Schaltplan: Jedes Bauteil hat sein Schaltzeichen.' },
    { type: 'beispiel', text: 'So liest du einen Schaltplan: Fahre mit dem Finger die Linie entlang. Du startest an der Batterie, kommst am Schalter und am Lämpchen vorbei und landest wieder an der Batterie. Dann ist der Kreis geschlossen.' },
    { type: 'p', text: 'Probier es aus: Baue einen Schaltplan auf der Werkbank nach. Oder suche zu einem Bild den passenden Schaltplan.' },
  ],
}
