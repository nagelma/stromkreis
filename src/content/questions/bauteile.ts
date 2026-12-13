import type { Circuit } from '../../sim/types'
import type { Question } from '../../quiz/types'
import { battery, lamp, sw, wire } from '../tasks/parts'

// Der Schalter ist offen: der Kreis ist unterbrochen.
const offenerSchalter: Circuit = {
  parts: [battery('B1', 260, 420), sw('S1', 560, 200, false), lamp('L1', 900, 400)],
  wires: [wire('W1', ['B1', 0], ['S1', 0]), wire('W2', ['S1', 1], ['L1', 0]), wire('W3', ['L1', 1], ['B1', 1])],
}

export const bauteileQuestions: Question[] = [
  {
    id: 'bauteile-01', topic: 'bauteile', type: 'choice',
    prompt: 'Welche Lasche der Flachbatterie (4,5 V) ist der Pluspol?',
    options: [{ text: 'Die kurze Lasche' }, { text: 'Die lange Lasche' }, { text: 'Beide Laschen' }, { text: 'Keine von beiden' }],
    correct: [0],
    explain: 'Die kurze Lasche ist der Pluspol (+). Die lange Lasche ist der Minuspol (−).',
  },
  {
    id: 'bauteile-02', topic: 'bauteile', type: 'truefalse',
    prompt: 'Bei der Flachbatterie ist die lange Lasche der Pluspol.',
    correct: false,
    explain: 'Es ist umgekehrt: Die kurze Lasche ist der Pluspol, die lange Lasche ist der Minuspol.',
  },
  {
    id: 'bauteile-03', topic: 'bauteile', type: 'truefalse',
    prompt: 'Der Glühdraht im Lämpchen wird durch den Strom heiß und leuchtet.',
    correct: true,
    explain: 'Der Strom fließt durch den dünnen Glühdraht. Dabei wird er so heiß, dass er leuchtet.',
  },
  {
    id: 'bauteile-04', topic: 'bauteile', type: 'choice',
    prompt: 'Welche zwei Anschlüsse hat das Glühlämpchen? Wähle zwei aus.',
    options: [{ text: 'Schraubsockel' }, { text: 'Kontaktplättchen' }, { text: 'Glaskolben' }, { text: 'Glühdraht' }],
    correct: [0, 1],
    explain: 'An Schraubsockel und Kontaktplättchen fließt der Strom hinein und hinaus. Glaskolben und Glühdraht sind keine Anschlüsse.',
  },
  {
    id: 'bauteile-05', topic: 'bauteile', type: 'match',
    prompt: 'Ordne jedem Bild den richtigen Namen zu.',
    pairs: [
      { left: { kind: 'svg', name: 'batterie-pole' }, right: 'Flachbatterie' },
      { left: { kind: 'svg', name: 'gluehlampe' }, right: 'Glühlämpchen' },
      { left: { kind: 'svg', name: 'fassung' }, right: 'Fassung' },
      { left: { kind: 'svg', name: 'kabel-aufbau' }, right: 'Kabel' },
    ],
    explain: 'Das sind die vier wichtigsten Bauteile für deinen Stromkreis.',
  },
  {
    id: 'bauteile-06', topic: 'bauteile', type: 'match',
    prompt: 'Welcher Teil des Lämpchens passt zu welcher Aufgabe?',
    pairs: [
      { left: 'Glühdraht', right: 'wird heiß und leuchtet' },
      { left: 'Glaskolben', right: 'Glashülle um den Draht' },
      { left: 'Schraubsockel', right: 'Anschluss zum Einschrauben' },
      { left: 'Kontaktplättchen', right: 'Anschluss ganz unten' },
    ],
    explain: 'Der Glühdraht leuchtet. Schraubsockel und Kontaktplättchen sind die beiden Anschlüsse.',
  },
  {
    id: 'bauteile-07', topic: 'bauteile', type: 'cloze',
    prompt: 'Setze die richtigen Wörter ein.',
    text: 'Ein Kabel hat innen {0}. Außen hat es eine Hülle aus {1}. Die Hülle heißt {2}.',
    choices: ['Kupfer', 'Kunststoff', 'Isolierung', 'Papier'],
    answers: ['Kupfer', 'Kunststoff', 'Isolierung'],
    explain: 'Das Metall im Kabel leitet den Strom. Die Kunststoffhülle schützt uns davor.',
  },
  {
    id: 'bauteile-08', topic: 'bauteile', type: 'sort',
    prompt: 'Gehört es zur Batterie oder zum Lämpchen?',
    buckets: ['Batterie', 'Lämpchen'],
    items: [
      { label: 'Pluspol', bucket: 0 },
      { label: 'Minuspol', bucket: 0 },
      { label: 'Glühdraht', bucket: 1 },
      { label: 'Schraubsockel', bucket: 1 },
      { label: 'Kontaktplättchen', bucket: 1 },
    ],
    explain: 'Plus- und Minuspol sind die Anschlüsse der Batterie. Glühdraht, Schraubsockel und Kontaktplättchen gehören zum Lämpchen.',
  },
  {
    id: 'bauteile-09', topic: 'bauteile', type: 'choice',
    prompt: 'Wozu ist der Schalter da?',
    options: [
      { text: 'Er öffnet und schließt den Stromkreis.' },
      { text: 'Er macht die Batterie stärker.' },
      { text: 'Er hält das Lämpchen fest.' },
      { text: 'Er schützt das Kabel.' },
    ],
    correct: [0],
    explain: 'Ist der Schalter zu, ist der Kreis geschlossen. Ist er offen, fließt kein Strom.',
  },
  {
    id: 'bauteile-10', topic: 'bauteile', type: 'choice',
    prompt: 'Der Schalter ist offen. Leuchtet das Lämpchen?',
    image: { kind: 'circuit', circuit: offenerSchalter, view: 'bild' },
    options: [{ text: 'Ja, es leuchtet.' }, { text: 'Nein, es bleibt dunkel.' }],
    correct: [1], simCheck: { lamp: 'L1', lit: false },
    explain: 'Der offene Schalter unterbricht den Kreis. Dann kann kein Strom fließen.',
  },
  {
    id: 'bauteile-11', topic: 'bauteile', type: 'truefalse',
    prompt: 'Die Fassung hält das Lämpchen und hat zwei Anschlüsse.',
    image: { kind: 'svg', name: 'fassung' },
    correct: true,
    explain: 'In die Fassung drehst du das Lämpchen. Über ihre zwei Anschlüsse kommt der Strom hinein und hinaus.',
  },
  {
    id: 'bauteile-12', topic: 'bauteile', type: 'cloze',
    prompt: 'Wann leuchtet das Lämpchen? Setze die richtigen Wörter ein.',
    text: 'Das Lämpchen leuchtet, wenn ein Pol der Batterie den {0} und der andere Pol das {1} berührt.',
    choices: ['Sockel', 'Kontaktplättchen', 'Glaskolben', 'Glühdraht'],
    answers: ['Sockel', 'Kontaktplättchen'],
    explain: 'Sockel und Kontaktplättchen sind die zwei Anschlüsse des Lämpchens. Jeder braucht einen anderen Pol der Batterie.',
  },
  {
    id: 'bauteile-13', topic: 'bauteile', type: 'choice',
    prompt: 'Woraus ist der Glühdraht im Lämpchen?',
    options: [{ text: 'Aus Wolfram' }, { text: 'Aus Glas' }, { text: 'Aus Gummi' }],
    correct: [0],
    explain: 'Der Glühdraht ist aus dem Metall Wolfram. Er hält die große Hitze aus, wenn er leuchtet.',
  },
  {
    id: 'bauteile-14', topic: 'bauteile', type: 'truefalse',
    prompt: 'Das Lämpchen leuchtet, wenn beide Pole der Batterie nur den Schraubsockel berühren.',
    correct: false,
    explain: 'Ein Pol muss den Sockel berühren und der andere Pol das Kontaktplättchen. Sonst fließt kein Strom durch den Glühdraht.',
  },
]
