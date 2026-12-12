import type { Circuit } from '../../sim/types'
import type { Question } from '../../quiz/types'
import { battery, lamp, wire } from '../tasks/parts'

/** Reihenschaltung: zwei Lämpchen hintereinander. */
const reihe = (removed = false): Circuit => ({
  parts: [battery('B1', 250, 640), lamp('L1', 500, 280), { ...lamp('L2', 850, 280), removed }],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['L2', 0]), wire('W3', ['L2', 1], ['B1', 1])],
})
/** Parallelschaltung: jedes Lämpchen hat seinen eigenen Weg. */
const parallel = (removed = false): Circuit => ({
  parts: [battery('B1', 250, 640), lamp('L1', 550, 250), { ...lamp('L2', 900, 250), removed }],
  wires: [
    wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['B1', 0], ['L2', 0]),
    wire('W3', ['L1', 1], ['B1', 1]), wire('W4', ['L2', 1], ['B1', 1]),
  ],
})
/** Parallelschaltung, bei der dem rechten Lämpchen ein Kabel zum Minuspol fehlt. */
const parallelMitFehler: Circuit = {
  parts: [battery('B1', 200, 400, 90), lamp('L1', 700, 400, 90), lamp('L2', 1000, 400, 90)],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 0], ['L2', 0]), wire('W3', ['L1', 1], ['B1', 1])],
}

const JA_NEIN = [{ text: 'Ja, es leuchtet weiter.' }, { text: 'Nein, es geht auch aus.' }]

export const schaltungenQuestions: Question[] = [
  {
    id: 'schaltungen-01', topic: 'schaltungen', type: 'choice',
    prompt: 'Zwei Lämpchen hängen hintereinander. Das rechte Lämpchen wird herausgedreht. Leuchtet das linke Lämpchen weiter?',
    image: { kind: 'circuit', circuit: reihe(true), view: 'bild' },
    options: JA_NEIN, correct: [1], simCheck: { lamp: 'L1', lit: false },
    explain: 'Beide Lämpchen liegen im selben Kreis. Fehlt eins, ist der Kreis offen und es fließt kein Strom.',
  },
  {
    id: 'schaltungen-02', topic: 'schaltungen', type: 'choice',
    prompt: 'Jedes Lämpchen hat seinen eigenen Weg. Das rechte Lämpchen wird herausgedreht. Leuchtet das linke Lämpchen weiter?',
    image: { kind: 'circuit', circuit: parallel(true), view: 'bild' },
    options: JA_NEIN, correct: [0], simCheck: { lamp: 'L1', lit: true },
    explain: 'Das linke Lämpchen hat seinen eigenen Weg zur Batterie. Der Kreis ist weiter geschlossen.',
  },
  {
    id: 'schaltungen-03', topic: 'schaltungen', type: 'choice',
    prompt: 'Bei einer alten Lichterkette ist ein Lämpchen kaputt. Alle Lämpchen sind aus. Welche Schaltung ist das?',
    options: [
      { text: 'Eine Reihenschaltung' },
      { text: 'Eine Parallelschaltung' },
      { text: 'Ein Kurzschluss' },
      { text: 'Ein Schaltplan' },
    ],
    correct: [0],
    explain: 'Die Lämpchen hängen hintereinander in einem Kreis. Ist eins kaputt, ist der Kreis unterbrochen.',
  },
  {
    id: 'schaltungen-04', topic: 'schaltungen', type: 'choice',
    prompt: 'Welche Schaltung zeigt das Bild?',
    image: { kind: 'circuit', circuit: parallel(false), view: 'bild' },
    options: [
      { text: 'Eine Reihenschaltung, weil beide Lämpchen an einer Batterie hängen' },
      { text: 'Eine Parallelschaltung, weil jedes Lämpchen seinen eigenen Weg hat' },
    ],
    correct: [1],
    explain: 'Von der Batterie führen zwei Wege weg, zu jedem Lämpchen einer. So sieht eine Parallelschaltung aus.',
  },
  {
    id: 'schaltungen-05', topic: 'schaltungen', type: 'truefalse',
    prompt: 'In einer Reihenschaltung leuchten die Lämpchen schwächer als in einer Parallelschaltung.',
    correct: true,
    explain: 'In der Reihe müssen sich die Lämpchen den einen Weg teilen. In der Parallelschaltung leuchten alle hell.',
  },
  {
    id: 'schaltungen-06', topic: 'schaltungen', type: 'truefalse',
    prompt: 'In einer Parallelschaltung gehen alle Lämpchen aus, wenn eins kaputt ist.',
    correct: false,
    explain: 'Jedes Lämpchen hat seinen eigenen Weg zur Batterie. Fällt eins aus, leuchten die anderen weiter.',
  },
  {
    id: 'schaltungen-07', topic: 'schaltungen', type: 'sort',
    prompt: 'Passt das zur Reihenschaltung oder zur Parallelschaltung?',
    buckets: ['Reihenschaltung', 'Parallelschaltung'],
    items: [
      { label: 'Ist ein Lämpchen kaputt, gehen alle aus', bucket: 0 },
      { label: 'Die Lämpchen leuchten nur schwach', bucket: 0 },
      { label: 'Alle Lämpchen leuchten hell', bucket: 1 },
      { label: 'Fällt ein Lämpchen aus, leuchten die anderen weiter', bucket: 1 },
    ],
    explain: 'Bei der Reihenschaltung gibt es nur einen Weg für den Strom. Bei der Parallelschaltung hat jedes Lämpchen seinen eigenen Weg.',
  },
  {
    id: 'schaltungen-08', topic: 'schaltungen', type: 'match',
    prompt: 'Was gehört zusammen?',
    pairs: [
      { left: 'Eine alte Lichterkette', right: 'Reihenschaltung' },
      { left: 'Die Lampen in einer Wohnung', right: 'Parallelschaltung' },
      { left: 'Ein Kabel ist nicht angeschlossen, das Lämpchen bleibt dunkel', right: 'Offener Stromkreis' },
    ],
    explain: 'Eine Lichterkette hat nur einen Weg. In der Wohnung hat jede Lampe ihren eigenen Weg, darum geht nicht alles aus.',
  },
  {
    id: 'schaltungen-09', topic: 'schaltungen', type: 'cloze',
    prompt: 'Setze die richtigen Wörter ein.',
    text: 'In der {0} hängen die Lämpchen hintereinander. Ist eins kaputt, gehen {1} aus. In der {2} hat jedes Lämpchen seinen eigenen Weg.',
    choices: ['Reihenschaltung', 'alle', 'Parallelschaltung', 'Batterie'],
    answers: ['Reihenschaltung', 'alle', 'Parallelschaltung'],
    explain: 'In der Reihe gibt es nur einen Weg. Ist er an einer Stelle unterbrochen, geht alles aus.',
  },
  {
    id: 'schaltungen-10', topic: 'schaltungen', type: 'findError',
    prompt: 'Die Lämpchen sollen parallel geschaltet sein. Das rechte Lämpchen bleibt dunkel. Wo fehlt ein Kabel?',
    image: { kind: 'circuit', circuit: parallelMitFehler, view: 'bild' },
    hotspots: [
      { id: 'rechts-unten', label: 'Rechtes Lämpchen: Kabel zurück zum Minuspol fehlt', x: 945, y: 450, r: 60 },
      { id: 'batterie', label: 'Batterie', x: 200, y: 400, r: 70 },
      { id: 'lampe-links', label: 'Linkes Lämpchen', x: 700, y: 400, r: 60 },
    ],
    correct: 'rechts-unten',
    explain: 'Das rechte Lämpchen hat nur ein Kabel, es hat keinen Weg zurück zum Minuspol. Darum ist sein Kreis offen.',
  },
  {
    id: 'schaltungen-11', topic: 'schaltungen', type: 'build', taskId: 'schaltungen-1',
    prompt: 'Baue eine Reihenschaltung mit zwei Lämpchen. Dreh dann ein Lämpchen heraus. Was passiert?',
    explain: 'Du siehst: In der Reihenschaltung gehen beide Lämpchen aus, weil der einzige Weg unterbrochen ist.',
  },
  {
    id: 'schaltungen-12', topic: 'schaltungen', type: 'build', taskId: 'schaltungen-2',
    prompt: 'Baue eine Parallelschaltung mit zwei Lämpchen. Dreh dann ein Lämpchen heraus. Was passiert?',
    explain: 'Du siehst: In der Parallelschaltung leuchtet das andere Lämpchen weiter, weil es seinen eigenen Weg hat.',
  },
]
