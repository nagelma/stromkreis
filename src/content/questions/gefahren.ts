import type { Circuit } from '../../sim/types'
import type { Question } from '../../quiz/types'
import { battery, lamp, wire } from '../tasks/parts'

// Abkürzung (W3) am Lämpchen vorbei: Es bleibt dunkel, die Batterie wird heiß.
const abkuerzung: Circuit = {
  parts: [battery('B1', 260, 540), lamp('L1', 860, 340)],
  wires: [
    wire('W1', ['B1', 0], ['L1', 0]), wire('W2', ['L1', 1], ['B1', 1]), wire('W3', ['L1', 0], ['L1', 1]),
  ],
}

export const gefahrenQuestions: Question[] = [
  {
    id: 'gefahren-01', topic: 'gefahren', type: 'choice',
    prompt: 'Mit welcher Stromquelle darfst du in Ruhe experimentieren?',
    options: [{ text: 'Mit der Flachbatterie (4,5 V)' }, { text: 'Mit der Steckdose (230 V)' }, { text: 'Mit beiden, wenn du vorsichtig bist' }],
    correct: [0],
    explain: 'Die Batterie mit 4,5 V ist ungefährlich. Der Strom aus der Steckdose ist lebensgefährlich. Damit machst du nie Experimente.',
  },
  {
    id: 'gefahren-02', topic: 'gefahren', type: 'truefalse',
    prompt: 'Der Strom aus der Steckdose ist lebensgefährlich.',
    correct: true,
    explain: 'Die Steckdose liefert 230 V. Das ist viel zu stark für uns. Darum gelten strenge Regeln.',
  },
  {
    id: 'gefahren-03', topic: 'gefahren', type: 'truefalse',
    prompt: 'Wenn ein Erwachsener dabei ist, darfst du mit Steckdosenstrom experimentieren.',
    correct: false,
    explain: 'Mit Steckdosenstrom gibt es keine Experimente, auch nicht mit Erwachsenen. Experimentiere nur mit Batterien.',
  },
  {
    id: 'gefahren-04', topic: 'gefahren', type: 'sort',
    prompt: 'Was ist ungefährlich und was ist gefährlich?',
    buckets: ['Ungefährlich zum Ausprobieren', 'Gefährlich: nie machen!'],
    items: [
      { label: 'Einen Stromkreis mit Batterie (4,5 V) bauen', bucket: 0 },
      { label: 'Ein Lämpchen an die Batterie halten', bucket: 0 },
      { label: 'Etwas in die Steckdose stecken', bucket: 1 },
      { label: 'Einen Stecker mit nassen Händen anfassen', bucket: 1 },
      { label: 'Auf einen Strommast klettern', bucket: 1 },
    ],
    explain: 'Batterien mit 4,5 V sind ungefährlich. Steckdosen, Wasser, Strommasten und Oberleitungen sind gefährlich, weil dort starker Strom fließt.',
  },
  {
    id: 'gefahren-05', topic: 'gefahren', type: 'cloze',
    prompt: 'Setze die richtigen Wörter ein.',
    text: 'Eine {0} mit 4,5 V ist ungefährlich. Der Strom aus der {1} ist lebensgefährlich.',
    choices: ['Batterie', 'Steckdose', 'Wolke', 'Schnur'],
    answers: ['Batterie', 'Steckdose'],
    explain: 'Die Batterie hat nur 4,5 V, die Steckdose 230 V. Darum experimentierst du nur mit Batterien.',
  },
  {
    id: 'gefahren-06', topic: 'gefahren', type: 'choice',
    prompt: 'Wie ziehst du einen Stecker aus der Steckdose?',
    options: [
      { text: 'Am Stecker, nicht am Kabel.' },
      { text: 'Am Kabel, damit der Stecker ganz bleibt.' },
      { text: 'Mit nassen Händen geht es leichter.' },
    ],
    correct: [0],
    explain: 'Am Kabel zu ziehen kann das Kabel beschädigen. Dann ist es kaputt und gefährlich. Nasse Hände sind immer gefährlich.',
  },
  {
    id: 'gefahren-07', topic: 'gefahren', type: 'choice',
    prompt: 'Du siehst ein kaputtes Kabel. Was tust du?',
    options: [
      { text: 'Ich fasse es nicht an und sage einem Erwachsenen Bescheid.' },
      { text: 'Ich ziehe den Stecker mit nassen Händen.' },
      { text: 'Ich wickle es schnell selbst ein.' },
    ],
    correct: [0],
    explain: 'Ein kaputtes Kabel kann gefährlich sein, auch wenn man nichts sieht. Ein Erwachsener kümmert sich darum.',
  },
  {
    id: 'gefahren-08', topic: 'gefahren', type: 'match',
    prompt: 'Welche Regel gehört dazu?',
    pairs: [
      { left: 'Kaputtes Kabel', right: 'Nicht anfassen, einem Erwachsenen Bescheid sagen' },
      { left: 'Stecker ziehen', right: 'Am Stecker ziehen, nicht am Kabel' },
      { left: 'Strommast und Oberleitung', right: 'Abstand halten, nicht klettern' },
      { left: 'Badewanne', right: 'Kein Elektrogerät in die Nähe' },
    ],
    explain: 'Jede Regel schützt dich vor einer anderen Gefahr. Bei Wasser, Masten und kaputten Kabeln gilt: Finger weg und Abstand halten.',
  },
  {
    id: 'gefahren-09', topic: 'gefahren', type: 'choice',
    prompt: 'Was bedeutet dieses Warnschild mit dem Blitz?',
    image: { kind: 'svg', name: 'warnschild' },
    options: [
      { text: 'Vorsicht, Gefahr durch Strom!' },
      { text: 'Hier kannst du dein Handy aufladen.' },
      { text: 'Hier gibt es ein Licht.' },
    ],
    correct: [0],
    explain: 'Der Blitz warnt vor Strom. Bei diesem Schild bleibst du weg.',
  },
  {
    id: 'gefahren-10', topic: 'gefahren', type: 'choice',
    prompt: 'Was ist ein Kurzschluss?',
    options: [
      { text: 'Der Strom fließt am Lämpchen vorbei direkt von Pol zu Pol.' },
      { text: 'Der Stromkreis ist offen und kein Strom fließt.' },
      { text: 'Das Kabel ist zu kurz.' },
    ],
    correct: [0],
    explain: 'Beim Kurzschluss nimmt der Strom eine Abkürzung. Er fließt nicht durch das Lämpchen.',
  },
  {
    id: 'gefahren-11', topic: 'gefahren', type: 'choice',
    prompt: 'Ein Kabel verbindet die zwei Anschlüsse des Lämpchens. Leuchtet es?',
    image: { kind: 'circuit', circuit: abkuerzung, view: 'bild' },
    options: [{ text: 'Ja, es leuchtet.' }, { text: 'Nein, es bleibt dunkel.' }],
    correct: [1], simCheck: { lamp: 'L1', lit: false },
    explain: 'Der Strom nimmt die Abkürzung durch das Kabel. Durch das Lämpchen fließt er nicht.',
  },
  {
    id: 'gefahren-12', topic: 'gefahren', type: 'findError',
    prompt: 'Das Lämpchen bleibt dunkel und die Batterie wird heiß. Wo nimmt der Strom die Abkürzung?',
    image: { kind: 'circuit', circuit: abkuerzung, view: 'bild' },
    hotspots: [
      { id: 'abkuerzung', label: 'Kabel unter dem Lämpchen (die Abkürzung)', x: 860, y: 430, r: 60 },
      { id: 'batterie', label: 'Batterie', x: 260, y: 540, r: 60 },
      { id: 'kabel', label: 'Kabel', x: 560, y: 525, r: 60 },
    ],
    correct: 'abkuerzung',
    explain: 'Das Kabel unter dem Lämpchen verbindet beide Anschlüsse. So fließt der Strom am Lämpchen vorbei.',
  },
  {
    id: 'gefahren-13', topic: 'gefahren', type: 'truefalse',
    prompt: 'Bei einem Kurzschluss wird die Batterie heiß und ist schnell leer.',
    correct: true,
    explain: 'Der Strom fließt ohne Lämpchen direkt von Pol zu Pol. Darum wird die Batterie heiß und schnell leer.',
  },
  {
    id: 'gefahren-14', topic: 'gefahren', type: 'choice',
    prompt: 'Im Haus gibt es eine Sicherung. Was macht sie bei einem Kurzschluss?',
    options: [
      { text: 'Sie schaltet den Strom ab.' },
      { text: 'Sie macht den Strom stärker.' },
      { text: 'Sie macht das Licht heller.' },
    ],
    correct: [0],
    explain: 'Die Sicherung schaltet den Strom ab. So schützt sie vor Feuer. Strom aus der Steckdose bleibt trotzdem lebensgefährlich.',
  },
  {
    id: 'gefahren-15', topic: 'gefahren', type: 'build', taskId: 'gefahren-1',
    prompt: 'Baue auf der Werkbank einen Kurzschluss. Mit der Batterie ist das ungefährlich.',
    explain: 'Der Strom fließt mit einem Kabel direkt von Pol zu Pol. Das ist ein Kurzschluss.',
  },
  {
    id: 'gefahren-16', topic: 'gefahren', type: 'build', taskId: 'gefahren-2',
    prompt: 'Repariere die Schaltung: Das Lämpchen leuchtet nicht, die Batterie wird heiß.',
    explain: 'Ein Kabel nimmt eine Abkürzung am Lämpchen vorbei. Ohne dieses Kabel fließt der Strom durch das Lämpchen.',
  },
  {
    id: 'gefahren-17', topic: 'gefahren', type: 'choice',
    prompt: 'Es gewittert und du bist draußen. Was ist richtig?',
    options: [
      { text: 'Ich stelle mich niemals unter einen Baum.' },
      { text: 'Ich stelle mich unter den höchsten Baum.' },
      { text: 'Ich lasse schnell noch meinen Drachen steigen.' },
    ],
    correct: [0],
    explain: 'Der Blitz schlägt gern in hohe Bäume ein. Stell dich bei Gewitter niemals unter einen Baum.',
  },
  {
    id: 'gefahren-18', topic: 'gefahren', type: 'truefalse',
    prompt: 'Einen Drachen darf man gut in der Nähe von Stromleitungen steigen lassen.',
    correct: false,
    explain: 'Der Drachen kann sich in der Stromleitung verfangen. Das ist lebensgefährlich. Lass Drachen nur weit weg von Stromleitungen steigen.',
  },
  {
    id: 'gefahren-19', topic: 'gefahren', type: 'sort',
    prompt: 'Richtig oder gefährlich?',
    buckets: ['Richtig', 'Gefährlich'],
    items: [
      { label: 'Vor dem Basteln den Stecker aus der Steckdose ziehen', bucket: 0 },
      { label: 'Mit trockenen Händen den Lichtschalter drücken', bucket: 0 },
      { label: 'In der Badewanne Musik vom Handy am Ladekabel hören', bucket: 1 },
      { label: 'An einem Gerät basteln, dessen Stecker in der Steckdose steckt', bucket: 1 },
      { label: 'Ein Kabel mit kaputter Isolierung anfassen', bucket: 1 },
    ],
    explain: 'Stecker raus vor dem Basteln, trockene Hände, keine Geräte in der Badewanne und Finger weg von kaputten Kabeln.',
  },
]
