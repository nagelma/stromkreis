import type { Circuit } from '../../sim/types'
import type { Illustration, Question } from '../../quiz/types'
import { battery, lamp, sw, wire } from '../tasks/parts'

const plan = (circuit: Circuit): Illustration => ({ kind: 'circuit', circuit, view: 'schaltplan' })
const bild = (circuit: Circuit): Illustration => ({ kind: 'circuit', circuit, view: 'bild' })

// Alle Schaltungen liegen auf dem Raster des Schaltplans: Batterie links, Schalter oder Lämpchen rechts davon.
const B = battery('B1', 200, 400, 90)

/** Batterie, Schalter und Lämpchen in einem Kreis. */
const mitSchalter = (closed: boolean, withReturn = true): Circuit => ({
  parts: [B, sw('S1', 600, 320, closed), lamp('L1', 1000, 400, 90)],
  wires: [
    wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]),
    ...(withReturn ? [wire('W3', ['L1', 1], ['B1', 1])] : []),
  ],
})
/** Batterie und Lämpchen ohne Schalter. */
const ohneSchalter: Circuit = {
  parts: [B, lamp('L1', 1000, 400, 90)],
  wires: [wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['B1', 1])],
}
/** Zwei Lämpchen hintereinander; ohne W2 fehlt die Leitung zwischen ihnen. */
const reihe = (withMiddle = true): Circuit => ({
  parts: [B, lamp('L1', 500, 320), lamp('L2', 1000, 400, 90)],
  wires: [
    wire('W1', ['B1', 0], ['L1', 0]), wire('W3', ['L2', 1], ['B1', 1]),
    ...(withMiddle ? [wire('W2', ['L1', 1], ['L2', 0])] : []),
  ],
})
/** Zwei Lämpchen nebeneinander; ohne W4 hat das rechte Lämpchen keinen Rückweg. */
const parallel = (withReturn = true): Circuit => ({
  parts: [B, lamp('L1', 700, 400, 90), lamp('L2', 1000, 400, 90)],
  wires: [
    wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 0], ['L2', 0]), wire('W3', ['L1', 1], ['B1', 1]),
    ...(withReturn ? [wire('W4', ['L2', 1], ['L1', 1])] : []),
  ],
})
const JA_NEIN = [{ text: 'Ja, sie leuchtet.' }, { text: 'Nein, sie bleibt dunkel.' }]

export const schaltplanQuestions: Question[] = [
  {
    id: 'schaltplan-01', topic: 'schaltplan', type: 'match',
    prompt: 'Welches Schaltzeichen gehört zu welchem Bauteil?',
    pairs: [
      { left: { kind: 'svg', name: 'symbol-batterie' }, right: 'Batterie' },
      { left: { kind: 'svg', name: 'symbol-lampe' }, right: 'Lampe' },
      { left: { kind: 'svg', name: 'symbol-schalter-offen' }, right: 'Schalter offen' },
      { left: { kind: 'svg', name: 'symbol-schalter-zu' }, right: 'Schalter geschlossen' },
    ],
    explain: 'Die Batterie hat einen langen und einen kurzen Strich, die Lampe einen Kreis mit Kreuz. Beim offenen Schalter ist die Linie schräg, beim geschlossenen gerade.',
  },
  {
    id: 'schaltplan-14', topic: 'schaltplan', type: 'match',
    prompt: 'Welche Beschreibung gehört zu welchem Schaltzeichen?',
    pairs: [
      { left: 'Ein langer dünner und ein kurzer dicker Strich', right: 'Batterie' },
      { left: 'Ein Kreis mit einem Kreuz', right: 'Lampe' },
      { left: 'Eine Linie, die schräg weg vom zweiten Punkt zeigt', right: 'Schalter offen' },
    ],
    explain: 'Der lange dünne Strich ist der Pluspol, der kurze dicke der Minuspol. Beim offenen Schalter berührt die Linie den zweiten Punkt nicht.',
  },
  {
    id: 'schaltplan-02', topic: 'schaltplan', type: 'choice',
    prompt: 'Welcher Schaltplan gehört zu diesem Bild?',
    image: bild(mitSchalter(true)),
    options: [
      { image: plan(mitSchalter(false)) },
      { image: plan(mitSchalter(true)) },
      { image: plan(mitSchalter(true, false)) },
      { image: plan(ohneSchalter) },
    ],
    correct: [1],
    explain: 'Im Bild ist der Schalter geschlossen und der Kreis ist ganz verbunden. Nur ein Schaltplan zeigt das genau so.',
  },
  {
    id: 'schaltplan-03', topic: 'schaltplan', type: 'choice',
    prompt: 'Welcher Schaltplan gehört zu diesem Bild mit zwei Lämpchen?',
    image: bild(reihe()),
    options: [
      { image: plan(parallel()) },
      { image: plan(reihe(false)) },
      { image: plan(reihe()) },
      { image: plan(ohneSchalter) },
    ],
    correct: [2],
    explain: 'Im Bild hängen die Lämpchen hintereinander in einem einzigen Kreis. Im Schaltplan ist das eine Reihenschaltung.',
  },
  {
    id: 'schaltplan-04', topic: 'schaltplan', type: 'choice',
    prompt: 'Welcher Schaltplan gehört zu diesem Bild? Jedes Lämpchen hat seinen eigenen Weg.',
    image: bild(parallel()),
    options: [
      { image: plan(parallel()) },
      { image: plan(reihe()) },
      { image: plan(parallel(false)) },
      { image: plan(ohneSchalter) },
    ],
    correct: [0],
    explain: 'Im Bild laufen von der Batterie zwei Wege zu den Lämpchen. Das zeigt der Schaltplan mit den zwei Lämpchen nebeneinander.',
  },
  {
    id: 'schaltplan-05', topic: 'schaltplan', type: 'choice',
    prompt: 'Leuchtet die Lampe in diesem Schaltplan?',
    image: plan(mitSchalter(true)),
    options: JA_NEIN, correct: [0], simCheck: { lamp: 'L1', lit: true },
    explain: 'Der Schalter ist geschlossen und alle Leitungen sind verbunden. Der Stromkreis ist geschlossen.',
  },
  {
    id: 'schaltplan-06', topic: 'schaltplan', type: 'choice',
    prompt: 'Leuchtet die Lampe in diesem Schaltplan?',
    image: plan(mitSchalter(false)),
    options: JA_NEIN, correct: [1], simCheck: { lamp: 'L1', lit: false },
    explain: 'Der Schalter ist offen: Die Linie ist schräg und berührt den zweiten Punkt nicht. Der Stromkreis ist offen.',
  },
  {
    id: 'schaltplan-07', topic: 'schaltplan', type: 'choice',
    prompt: 'Der Schalter ist geschlossen. Leuchtet die Lampe in diesem Schaltplan?',
    image: plan(mitSchalter(true, false)),
    options: JA_NEIN, correct: [1], simCheck: { lamp: 'L1', lit: false },
    explain: 'Die Leitung von der Lampe zur Batterie fehlt. Der Strom hat keinen Rückweg, der Kreis ist offen.',
  },
  {
    id: 'schaltplan-08', topic: 'schaltplan', type: 'truefalse',
    prompt: 'Einen Schaltplan zeichnet man mit dem Lineal. Die Leitungen sind gerade Linien und laufen rechtwinklig.',
    correct: true,
    explain: 'So bleibt der Plan sauber und jeder kann ihn gut lesen.',
  },
  {
    id: 'schaltplan-09', topic: 'schaltplan', type: 'truefalse',
    prompt: 'Jeder darf sich für die Lampe sein eigenes Zeichen ausdenken.',
    correct: false,
    explain: 'Schaltzeichen sind für alle gleich. Nur dann versteht jeder jeden Schaltplan.',
  },
  {
    id: 'schaltplan-10', topic: 'schaltplan', type: 'choice',
    prompt: 'Wie sieht das Schaltzeichen der Lampe aus?',
    options: [
      { text: 'Ein langer und ein kurzer Strich' },
      { text: 'Ein Kreis mit einem Kreuz' },
      { text: 'Ein Quadrat mit einem Punkt' },
      { text: 'Eine gerade Linie mit einem Knick' },
    ],
    correct: [1],
    explain: 'Die Lampe ist ein Kreis mit Kreuz. Der lange und der kurze Strich gehören zur Batterie.',
  },
  {
    id: 'schaltplan-11', topic: 'schaltplan', type: 'cloze',
    prompt: 'Setze die richtigen Wörter ein.',
    text: 'Das Schaltzeichen der Batterie hat einen {0} dünnen Strich für den Pluspol und einen {1} dicken Strich für den Minuspol.',
    choices: ['langen', 'kurzen', 'runden'],
    answers: ['langen', 'kurzen'],
    explain: 'Der lange dünne Strich ist der Pluspol (+). Der kurze dicke Strich ist der Minuspol (−).',
  },
  {
    id: 'schaltplan-12', topic: 'schaltplan', type: 'sort',
    prompt: 'Gehört das zum Schaltplan oder zum Bild von der Werkbank?',
    buckets: ['Schaltplan', 'Bild von der Werkbank'],
    items: [
      { label: 'Die Lampe ist ein Kreis mit Kreuz', bucket: 0 },
      { label: 'Alle Linien sind gerade und rechtwinklig', bucket: 0 },
      { label: 'Die bunten Kabel hängen ein wenig durch', bucket: 1 },
      { label: 'Man sieht den Glaskolben der Lampe', bucket: 1 },
    ],
    explain: 'Im Schaltplan stehen nur einfache Zeichen und gerade Linien. Auf dem Bild sieht man die Bauteile, wie sie wirklich aussehen.',
  },
  {
    id: 'schaltplan-13', topic: 'schaltplan', type: 'build', taskId: 'schaltplan-2',
    prompt: 'Baue diesen Schaltplan nach: zwei Lämpchen hintereinander.',
    explain: 'Du liest den Schaltplan und baust jedes Schaltzeichen als Bauteil nach. Jede Linie wird ein Kabel.',
  },
  {
    id: 'schaltplan-15', topic: 'schaltplan', type: 'truefalse',
    prompt: 'Beim Schaltzeichen der Batterie ist der lange Strich der Minuspol.',
    correct: false,
    explain: 'Beim Schaltzeichen ist der lange Strich der Pluspol. Bei der echten Flachbatterie ist es umgekehrt: Dort ist die kurze Lasche der Pluspol.',
  },
  {
    id: 'schaltplan-16', topic: 'schaltplan', type: 'cloze',
    prompt: 'Setze die richtigen Wörter ein.',
    text: 'Wenn du einen Stromkreis zeichnen willst, verwendest du bestimmte {0}. Das nennt man eine {1} oder einen Schaltplan.',
    choices: ['Symbole', 'Schaltskizze', 'Batterie', 'Farben'],
    answers: ['Symbole', 'Schaltskizze'],
    explain: 'Für Bauteile gibt es feste Symbole, die Schaltzeichen. Die Zeichnung heißt Schaltskizze oder Schaltplan.',
  },
]
