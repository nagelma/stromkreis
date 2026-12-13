import type { Circuit } from '../../sim/types'
import type { Question } from '../../quiz/types'
import { terminalPosition } from '../../workbench/geometry'
import { battery, lamp, wire } from '../tasks/parts'

const closed: Circuit = {
  parts: [battery('B1', 260, 420), lamp('L1', 800, 300)],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['B1', 1])],
}
const oneWire: Circuit = {
  parts: [battery('B1', 260, 420), lamp('L1', 800, 300)],
  wires: [wire('W1', ['B1', 0], ['L1', 0])],
}
// Beide Kabel am Pluspol: Am Minuspol hängt kein Kabel.
const samePole: Circuit = {
  parts: [battery('B1', 260, 420), lamp('L1', 800, 300)],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['B1', 0])],
}

const JA_NEIN = [{ text: 'Ja, es leuchtet.' }, { text: 'Nein, es bleibt dunkel.' }]

export const stromkreisQuestions: Question[] = [
  {
    id: 'stromkreis-01', topic: 'stromkreis', type: 'choice',
    prompt: 'Leuchtet das Lämpchen?',
    image: { kind: 'circuit', circuit: closed, view: 'bild' },
    options: JA_NEIN, correct: [0], simCheck: { lamp: 'L1', lit: true },
    explain: 'Der Strom fließt vom Pluspol durch das Lämpchen zum Minuspol zurück. Der Kreis ist geschlossen.',
  },
  {
    id: 'stromkreis-02', topic: 'stromkreis', type: 'choice',
    prompt: 'Leuchtet das Lämpchen?',
    image: { kind: 'circuit', circuit: oneWire, view: 'bild' },
    options: JA_NEIN, correct: [1], simCheck: { lamp: 'L1', lit: false },
    explain: 'Es gibt nur ein Kabel. Der Strom hat keinen Rückweg zur Batterie. Der Stromkreis ist offen.',
  },
  {
    id: 'stromkreis-03', topic: 'stromkreis', type: 'choice',
    prompt: 'Beide Kabel liegen am Pluspol. Leuchtet das Lämpchen?',
    image: { kind: 'circuit', circuit: samePole, view: 'bild' },
    options: JA_NEIN, correct: [1], simCheck: { lamp: 'L1', lit: false },
    explain: 'Der Strom muss vom Pluspol zum Minuspol fließen. Hier kommt er nie am Minuspol an. Der Kreis ist nicht geschlossen.',
  },
  {
    id: 'stromkreis-04', topic: 'stromkreis', type: 'truefalse',
    prompt: 'Der Strom braucht einen Hinweg und einen Rückweg.',
    correct: true,
    explain: 'Der Strom fließt im Kreis: von der Batterie zum Lämpchen und wieder zurück zur Batterie.',
  },
  {
    id: 'stromkreis-05', topic: 'stromkreis', type: 'truefalse',
    prompt: 'Ein Kabel zwischen Batterie und Lämpchen reicht, damit das Lämpchen leuchtet.',
    correct: false,
    explain: 'Mit nur einem Kabel fehlt der Rückweg. Du brauchst zwei Kabel, damit sich der Kreis schließt.',
  },
  {
    id: 'stromkreis-06', topic: 'stromkreis', type: 'truefalse',
    prompt: 'Wenn beide Kabel am selben Anschluss des Lämpchens liegen, leuchtet es.',
    correct: false,
    explain: 'Der Strom muss an einem Anschluss ins Lämpchen hinein und am anderen wieder hinaus. Sonst kommt er nicht hindurch.',
  },
  {
    id: 'stromkreis-07', topic: 'stromkreis', type: 'truefalse',
    prompt: 'Ist ein Stromkreis irgendwo unterbrochen, nennt man ihn einen offenen Stromkreis.',
    correct: true,
    explain: 'In einem offenen Stromkreis kann kein Strom fließen. Darum leuchtet nichts.',
  },
  {
    id: 'stromkreis-08', topic: 'stromkreis', type: 'cloze',
    prompt: 'Setze die richtigen Wörter ein.',
    text: 'Der Strom fließt von der Batterie über Kabel zum {0} und zurück zur {1}. Dann ist der Stromkreis {2}.',
    choices: ['Lämpchen', 'Batterie', 'geschlossen', 'offen', 'Kabelhülle'],
    answers: ['Lämpchen', 'Batterie', 'geschlossen'],
    explain: 'Nur ein geschlossener Kreis lässt den Strom fließen. Bei einem offenen Stromkreis leuchtet nichts.',
  },
  {
    id: 'stromkreis-09', topic: 'stromkreis', type: 'sort',
    prompt: 'Leuchtet das Lämpchen? Ordne zu.',
    buckets: ['Es leuchtet', 'Es bleibt dunkel'],
    items: [
      { label: 'Zwei Kabel verbinden Batterie und Lämpchen im Kreis', bucket: 0 },
      { label: 'Nur ein Kabel zwischen Batterie und Lämpchen', bucket: 1 },
      { label: 'Beide Kabel liegen am Pluspol', bucket: 1 },
      { label: 'Ein Kabel im Kreis ist durchgeschnitten', bucket: 1 },
      { label: 'Der Kreis ist geschlossen, alle Kabel sitzen fest', bucket: 0 },
    ],
    explain: 'Das Lämpchen leuchtet nur, wenn der Kreis ganz geschlossen ist. Fehlt irgendwo ein Stück, fließt kein Strom.',
  },
  {
    id: 'stromkreis-10', topic: 'stromkreis', type: 'findError',
    prompt: 'Das Lämpchen leuchtet nicht. Welcher Anschluss der Batterie hat kein Kabel?',
    image: { kind: 'circuit', circuit: samePole, view: 'bild' },
    hotspots: [
      { id: 'pluspol', label: 'Pluspol der Batterie', ...terminalPosition(samePole.parts[0], 0), r: 60 },
      { id: 'minuspol', label: 'Minuspol der Batterie', ...terminalPosition(samePole.parts[0], 1), r: 60 },
      { id: 'lampe', label: 'Lämpchen', x: 800, y: 300, r: 70 },
    ],
    correct: 'minuspol',
    explain: 'Am Minuspol hängt kein Kabel. Beide Kabel liegen am Pluspol. Das zweite Kabel muss zum Minuspol führen.',
  },
  {
    id: 'stromkreis-11', topic: 'stromkreis', type: 'choice',
    prompt: 'Was braucht der Strom, damit das Lämpchen leuchtet?',
    options: [
      { text: 'Einen geschlossenen Kreis mit Hinweg und Rückweg' },
      { text: 'Nur eine Batterie in der Nähe' },
      { text: 'Ein Kabel, das am Lämpchen endet' },
      { text: 'Zwei Kabel, die beide am Pluspol liegen' },
    ],
    correct: [0],
    explain: 'Nur wenn der Strom von der Batterie zum Lämpchen und wieder zurück fließen kann, leuchtet es.',
  },
  {
    id: 'stromkreis-12', topic: 'stromkreis', type: 'build', taskId: 'stromkreis-2',
    prompt: 'Mach den Kreis zu! Dann leuchtet das Lämpchen.',
    explain: 'Das fehlende Kabel führt vom Lämpchen zurück zum Minuspol. So schließt sich der Kreis.',
  },
  {
    id: 'stromkreis-13', topic: 'stromkreis', type: 'cloze',
    prompt: 'Setze die richtigen Wörter ein.',
    text: 'Der Strom fließt {0} in einem Kreislauf, dem {1}.',
    choices: ['unsichtbar', 'Stromkreislauf', 'sichtbar', 'Schaltplan'],
    answers: ['unsichtbar', 'Stromkreislauf'],
    explain: 'Strom kann man nicht sehen. Er fließt in einem Kreislauf, dem Stromkreislauf.',
  },
]
