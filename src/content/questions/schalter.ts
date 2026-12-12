import type { Circuit } from '../../sim/types'
import type { Question } from '../../quiz/types'
import { battery, lamp, sw, wire } from '../tasks/parts'

/** Einfacher Kreis mit Schalter zwischen Pluspol und Lämpchen. */
const mitSchalter = (closed: boolean): Circuit => ({
  parts: [battery('B1', 260, 500), sw('S1', 520, 200, closed), lamp('L1', 850, 300)],
  wires: [wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]), wire('W3', ['L1', 1], ['B1', 1])],
})

// Parallelschaltung: oben Schalter zu, unten Schalter offen.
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

// Reihe: Der Schalter S2 hinter dem Lämpchen ist offen.
const zweiSchalter: Circuit = {
  parts: [battery('B1', 200, 450), sw('S1', 480, 200, true), lamp('L1', 850, 250), sw('S2', 700, 650, false)],
  wires: [
    wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]),
    wire('W3', ['L1', 1], ['S2', 1]), wire('W4', ['S2', 0], ['B1', 1]),
  ],
}

const JA_NEIN = [{ text: 'Ja, es leuchtet.' }, { text: 'Nein, es bleibt dunkel.' }]

export const schalterQuestions: Question[] = [
  {
    id: 'schalter-01', topic: 'schalter', type: 'choice',
    prompt: 'Der Schalter ist geschlossen (an). Leuchtet das Lämpchen?',
    image: { kind: 'circuit', circuit: mitSchalter(true), view: 'bild' },
    options: JA_NEIN, correct: [0], simCheck: { lamp: 'L1', lit: true },
    explain: 'Der geschlossene Schalter lässt den Strom durch. Der Stromkreis ist geschlossen.',
  },
  {
    id: 'schalter-02', topic: 'schalter', type: 'choice',
    prompt: 'Der Schalter ist offen (aus). Leuchtet das Lämpchen?',
    image: { kind: 'circuit', circuit: mitSchalter(false), view: 'bild' },
    options: JA_NEIN, correct: [1], simCheck: { lamp: 'L1', lit: false },
    explain: 'Der offene Schalter unterbricht den Stromkreis. Der Strom kommt nicht weiter.',
  },
  {
    id: 'schalter-03', topic: 'schalter', type: 'choice',
    prompt: 'Jedes Lämpchen hat seinen eigenen Schalter. Leuchtet das untere Lämpchen?',
    image: { kind: 'circuit', circuit: parallel, view: 'bild' },
    options: JA_NEIN, correct: [1], simCheck: { lamp: 'L2', lit: false },
    explain: 'Der Schalter im unteren Zweig ist offen. Der Strom kann nur durch den oberen Zweig fließen.',
  },
  {
    id: 'schalter-04', topic: 'schalter', type: 'choice',
    prompt: 'In der Reihe liegen zwei Schalter. Einer ist offen. Leuchtet das Lämpchen?',
    image: { kind: 'circuit', circuit: zweiSchalter, view: 'bild' },
    options: JA_NEIN, correct: [1], simCheck: { lamp: 'L1', lit: false },
    explain: 'Der Strom muss durch beide Schalter. Ist einer offen, ist der ganze Kreis offen.',
  },
  {
    id: 'schalter-05', topic: 'schalter', type: 'truefalse',
    prompt: 'Ist der Schalter aus, ist der Stromkreis offen.',
    correct: true,
    explain: 'Der ausgeschaltete Schalter unterbricht den Kreis. Darum fließt kein Strom.',
  },
  {
    id: 'schalter-06', topic: 'schalter', type: 'truefalse',
    prompt: 'Der Schalter muss direkt neben der Batterie sitzen, sonst funktioniert er nicht.',
    correct: false,
    explain: 'Wo der Schalter in der Reihe sitzt, ist egal. Er unterbricht den Kreis an jeder Stelle.',
  },
  {
    id: 'schalter-07', topic: 'schalter', type: 'truefalse',
    prompt: 'In einer Parallelschaltung kann jeder Zweig einen eigenen Schalter haben.',
    correct: true,
    explain: 'Jeder Zweig ist ein eigener Weg zur Batterie. Ein Schalter in einem Zweig schaltet nur dieses Lämpchen.',
  },
  {
    id: 'schalter-08', topic: 'schalter', type: 'sort',
    prompt: 'Ist der Stromkreis offen oder geschlossen? Ordne zu.',
    buckets: ['Stromkreis geschlossen', 'Stromkreis offen'],
    items: [
      { label: 'Die Büroklammer berührt beide Reißnägel', bucket: 0 },
      { label: 'Die Büroklammer berührt nur einen Reißnagel', bucket: 1 },
      { label: 'Die Taschenlampe leuchtet', bucket: 0 },
      { label: 'Der Lichtschalter steht auf „aus“', bucket: 1 },
    ],
    explain: 'Nur wenn der Strom ganz herum fließen kann, ist der Kreis geschlossen. Dann leuchtet die Lampe.',
  },
  {
    id: 'schalter-09', topic: 'schalter', type: 'cloze',
    prompt: 'Setze die richtigen Wörter ein.',
    text: 'Zwei {0} stecken auf einem Brettchen. Die {1} berührt beide. Dann ist der Schalter {2}.',
    choices: ['Reißnägel', 'Büroklammer', 'an', 'aus', 'Papier'],
    answers: ['Reißnägel', 'Büroklammer', 'an'],
    explain: 'Die Büroklammer verbindet die beiden Reißnägel. So kann der Strom fließen. Der Schalter ist an.',
  },
  {
    id: 'schalter-10', topic: 'schalter', type: 'findError',
    prompt: 'Das Lämpchen bleibt dunkel. Welcher Schalter ist offen?',
    image: { kind: 'circuit', circuit: zweiSchalter, view: 'bild' },
    hotspots: [
      { id: 's1', label: 'Schalter S1 (oben)', x: 480, y: 200, r: 70 },
      { id: 's2', label: 'Schalter S2 (unten)', x: 700, y: 650, r: 70 },
      { id: 'lampe', label: 'Lämpchen', x: 850, y: 250, r: 70 },
    ],
    correct: 's2',
    explain: 'Der Schalter unten ist offen. Er unterbricht den Stromkreis. Der obere Schalter ist geschlossen.',
  },
  {
    id: 'schalter-11', topic: 'schalter', type: 'choice',
    prompt: 'Die Büroklammer berührt beide Reißnägel. Was stimmt?',
    image: { kind: 'svg', name: 'schalter-selbstbau' },
    options: [
      { text: 'Der Schalter ist an. Der Stromkreis ist geschlossen.' },
      { text: 'Der Schalter ist aus. Der Stromkreis ist offen.' },
      { text: 'Der Schalter ist kaputt, weil Metall auf Metall liegt.' },
      { text: 'Der Schalter ist an, aber der Kreis ist offen.' },
    ],
    correct: [0],
    explain: 'Die Büroklammer aus Metall verbindet beide Reißnägel. So kann der Strom hindurch fließen.',
  },
  {
    id: 'schalter-12', topic: 'schalter', type: 'match',
    prompt: 'Welcher Schalter gehört wozu?',
    pairs: [
      { left: 'Lichtschalter', right: 'macht die Lampe im Zimmer an und aus' },
      { left: 'Schalter an der Taschenlampe', right: 'macht die Lampe in deiner Hand an und aus' },
      { left: 'Büroklammer auf Reißnägeln', right: 'Schalter zum Selbstbauen' },
    ],
    explain: 'Jeder Schalter öffnet oder schließt einen Stromkreis. Im Alltag begegnen sie dir überall.',
  },
  {
    id: 'schalter-13', topic: 'schalter', type: 'build', taskId: 'schalter-3',
    prompt: 'Baue zwei Lämpchen, jedes mit einem eigenen Schalter.',
    explain: 'Jedes Lämpchen hat seinen eigenen Weg zur Batterie. Der Schalter in diesem Weg schaltet nur dieses Lämpchen.',
  },
]
