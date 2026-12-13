import type { Circuit, MaterialId } from '../../sim/types'
import type { Question } from '../../quiz/types'
import { battery, lamp, objectPart, wire } from '../tasks/parts'

/** Prüfstand: Batterie, Lämpchen und ein Gegenstand in der Lücke. */
const pruefstand = (material: MaterialId): Circuit => ({
  parts: [battery('B1', 260, 420), lamp('L1', 800, 300), objectPart('O1', material, 530, 640)],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['O1', 0]), wire('W3', ['O1', 1], ['B1', 1])],
}) 

// Drei Gegenstände hintereinander: Das Gummiband unterbricht den Kreis.
const dreiGegenstaende: Circuit = {
  parts: [
    battery('B1', 200, 450), lamp('L1', 850, 250),
    objectPart('O1', 'nagel', 400, 650), objectPart('O2', 'gummiband', 620, 650), objectPart('O3', 'muenze', 840, 650),
  ],
  wires: [
    wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['O3', 1]), wire('W3', ['O3', 0], ['O2', 1]),
    wire('W4', ['O2', 0], ['O1', 1]), wire('W5', ['O1', 0], ['B1', 1]),
  ],
}

const JA_NEIN = [{ text: 'Ja, es leuchtet.' }, { text: 'Nein, es bleibt dunkel.' }]

export const leiterQuestions: Question[] = [
  {
    id: 'leiter-01', topic: 'leiter', type: 'choice',
    prompt: 'Im Prüfstand liegt ein Nagel. Leuchtet das Lämpchen?',
    image: { kind: 'circuit', circuit: pruefstand('nagel'), view: 'bild' },
    options: JA_NEIN, correct: [0], simCheck: { lamp: 'L1', lit: true },
    explain: 'Der Nagel ist aus Eisen. Eisen ist ein Metall und leitet den Strom. Der Kreis ist geschlossen.',
  },
  {
    id: 'leiter-02', topic: 'leiter', type: 'choice',
    prompt: 'Im Prüfstand liegt ein Holzstäbchen. Leuchtet das Lämpchen?',
    image: { kind: 'circuit', circuit: pruefstand('holzstaebchen'), view: 'bild' },
    options: JA_NEIN, correct: [1], simCheck: { lamp: 'L1', lit: false },
    explain: 'Holz ist ein Nichtleiter (Isolator). Es lässt keinen Strom durch. Darum bleibt das Lämpchen dunkel.',
  },
  {
    id: 'leiter-03', topic: 'leiter', type: 'choice',
    prompt: 'Im Prüfstand liegt eine Bleistiftmine. Leuchtet das Lämpchen?',
    image: { kind: 'circuit', circuit: pruefstand('bleistiftmine'), view: 'bild' },
    options: JA_NEIN, correct: [0], simCheck: { lamp: 'L1', lit: true },
    explain: 'Die Mine besteht aus Graphit. Graphit leitet den Strom, obwohl es kein Metall ist.',
  },
  {
    id: 'leiter-04', topic: 'leiter', type: 'sort',
    prompt: 'Leiter oder Nichtleiter? Ordne zu.',
    buckets: ['Leiter', 'Nichtleiter (Isolator)'],
    items: [
      { label: 'Münze', bucket: 0 },
      { label: 'Glasstab', bucket: 1 },
      { label: 'Alufolie', bucket: 0 },
      { label: 'Gummiband', bucket: 1 },
      { label: 'Bleistiftmine', bucket: 0 },
      { label: 'Radiergummi', bucket: 1 },
    ],
    explain: 'Metalle und Graphit leiten den Strom. Glas, Gummi und Kunststoff lassen ihn nicht durch.',
  },
  {
    id: 'leiter-05', topic: 'leiter', type: 'truefalse',
    prompt: 'Papier und Stoff lassen den Strom durch.',
    correct: false,
    explain: 'Papier und Stoff sind Nichtleiter (Isolatoren). Sie lassen keinen Strom durch.',
  },
  {
    id: 'leiter-06', topic: 'leiter', type: 'truefalse',
    prompt: 'Ein Prüfstand ist ein Stromkreis mit einer Lücke für Gegenstände.',
    correct: true,
    explain: 'Du legst den Gegenstand in die Lücke. Leuchtet das Lämpchen, ist er ein Leiter. Bleibt es dunkel, ist er ein Nichtleiter.',
  },
  {
    id: 'leiter-07', topic: 'leiter', type: 'truefalse',
    prompt: 'Wasser und dein Körper leiten den Strom aus der Steckdose. Darum darfst du nie mit nassen Händen an Elektrogeräte.',
    correct: true,
    explain: 'Strom aus der Steckdose (230 V) ist lebensgefährlich. Mit nassen Händen fließt er noch leichter durch deinen Körper.',
  },
  {
    id: 'leiter-08', topic: 'leiter', type: 'cloze',
    prompt: 'Setze die richtigen Wörter ein.',
    text: 'Metalle lassen den Strom durch, sie sind {0}. Holz, Kunststoff und Glas lassen ihn nicht durch, sie sind {1}.',
    choices: ['Leiter', 'Nichtleiter', 'Lämpchen'],
    answers: ['Leiter', 'Nichtleiter'],
    explain: 'Leiter lassen den Strom durch. Nichtleiter, auch Isolatoren genannt, lassen ihn nicht durch.',
  },
  {
    id: 'leiter-09', topic: 'leiter', type: 'match',
    prompt: 'Welches Material passt zu welchem Gegenstand?',
    pairs: [
      { left: 'Hülle um ein Kabel', right: 'Kunststoff (Nichtleiter)' },
      { left: 'Draht im Kabel', right: 'Kupfer (Leiter)' },
      { left: 'Bleistiftmine', right: 'Graphit (Leiter)' },
      { left: 'Fensterscheibe', right: 'Glas (Nichtleiter)' },
    ],
    explain: 'Im Kabel leitet das Kupfer den Strom. Die Kunststoffhülle schützt uns davor.',
  },
  {
    id: 'leiter-10', topic: 'leiter', type: 'findError',
    prompt: 'Das Lämpchen bleibt dunkel. Welcher Gegenstand lässt keinen Strom durch?',
    image: { kind: 'circuit', circuit: dreiGegenstaende, view: 'bild' },
    hotspots: [
      { id: 'nagel', label: 'Nagel', x: 400, y: 650, r: 70 },
      { id: 'gummiband', label: 'Gummiband', x: 620, y: 650, r: 70 },
      { id: 'muenze', label: 'Münze', x: 840, y: 650, r: 70 },
    ],
    correct: 'gummiband',
    explain: 'Nagel und Münze sind Metalle und leiten. Das Gummiband ist ein Nichtleiter. Es unterbricht den Kreis.',
  },
  {
    id: 'leiter-11', topic: 'leiter', type: 'choice',
    prompt: 'Warum ist die Hülle um ein Kabel aus Kunststoff?',
    options: [
      { text: 'Kunststoff ist ein Nichtleiter und schützt uns vor dem Strom.' },
      { text: 'Kunststoff leitet den Strom besonders gut.' },
      { text: 'Kunststoff macht das Kabel heiß.' },
      { text: 'Kunststoff lässt das Lämpchen heller leuchten.' },
    ],
    correct: [0],
    explain: 'Die Hülle lässt keinen Strom durch. So kannst du das Kabel anfassen, ohne dass der Strom zu dir fließt.',
  },
  {
    id: 'leiter-12', topic: 'leiter', type: 'choice',
    prompt: 'Welche Dinge leiten den Strom? Es können mehrere richtig sein.',
    options: [
      { text: 'Kupferdraht' },
      { text: 'Münze' },
      { text: 'Radiergummi' },
      { text: 'Holzbrett' },
    ],
    correct: [0, 1],
    explain: 'Kupfer und Münzen sind Metalle und leiten. Radiergummi und Holz sind Nichtleiter.',
  },
  {
    id: 'leiter-13', topic: 'leiter', type: 'build', taskId: 'leiter-1',
    prompt: 'Baue einen Prüfstand und teste die Büroklammer.',
    explain: 'Die Büroklammer liegt mitten im Kreis und das Lämpchen leuchtet. Also ist sie ein Leiter.',
  },
  {
    id: 'leiter-14', topic: 'leiter', type: 'sort',
    prompt: 'Guter Leiter oder Nichtleiter? Ordne zu.',
    buckets: ['Guter Leiter', 'Nichtleiter'],
    items: [
      { label: 'Kupferdraht', bucket: 0 },
      { label: 'Eisen', bucket: 0 },
      { label: 'Wasser', bucket: 0 },
      { label: 'Stein', bucket: 1 },
      { label: 'Sand', bucket: 1 },
      { label: 'Holz', bucket: 1 },
    ],
    explain: 'Kupfer, Eisen, fast alle Metalle und auch Wasser leiten den Strom. Stein, Erde, Sand, Holz, Glas, Gummi und Plastik leiten ihn nicht.',
  },
  {
    id: 'leiter-15', topic: 'leiter', type: 'cloze',
    prompt: 'Setze die richtigen Wörter ein.',
    text: 'Materialien, die den Strom leiten können, nennt man {0}. Leiten sie den Strom nicht, nennt man sie Nichtleiter oder {1}.',
    choices: ['Leiter', 'Isolatoren', 'Batterien', 'Schalter'],
    answers: ['Leiter', 'Isolatoren'],
    explain: 'Leiter lassen den Strom durch. Nichtleiter heißen auch Isolatoren.',
  },
  {
    id: 'leiter-16', topic: 'leiter', type: 'truefalse',
    prompt: 'Wasser leitet den Strom.',
    correct: true,
    explain: 'Wasser leitet den Strom. Darum ist Strom in der Nähe von Wasser so gefährlich.',
  },
]
