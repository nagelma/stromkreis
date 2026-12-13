import type { Lesson } from './types'

export const alltagLesson: Lesson = {
  topic: 'alltag',
  title: 'Strom nutzen und sparen',
  icon: '🏠',
  taskIds: [],
  blocks: [
    { type: 'h', text: 'Wofür nutzen wir den Strom?' },
    { type: 'p', text: 'Strom wird in Kraftwerken erzeugt. Über Stromleitungen kommt er zu uns nach Hause. Dort nutzen wir ihn ganz unterschiedlich:' },
    { type: 'figure', image: { kind: 'svg', name: 'stromweg' }, caption: 'Vom Kraftwerk über Stromleitungen bis in unser Haus.' },
    { type: 'list', items: [
      'Licht: Lampe, Fernseher, Handy',
      'Wärme: Herd, Heizung, Bügeleisen',
      'Kälte: Kühlschrank, Gefriertruhe, Klimaanlage',
      'Bewegung: Waschmaschine, Spülmaschine, Trockner',
    ] },
    { type: 'figure', image: { kind: 'svg', name: 'strom-nutzen' }, caption: 'Licht, Wärme, Kälte und Bewegung: Dafür nutzen wir den Strom.' },
    { type: 'beispiel', text: 'Ein Morgen voller Strom: Das Licht im Bad geht an (Licht). Der Wasserkocher macht Tee heiß (Wärme). Die Milch kommt kalt aus dem Kühlschrank (Kälte). Die Spülmaschine wäscht das Geschirr (Bewegung).' },
    { type: 'merke', text: 'Wir nutzen den Strom für Licht, Wärme, Kälte und Bewegung. Der elektrische Strom erleichtert uns das Leben und die Arbeit.' },
    { type: 'h', text: 'Wie können wir Strom sparen?' },
    { type: 'list', items: [
      'Licht aus, wenn du nicht im Zimmer bist!',
      'Kochtöpfe auf passende Kochplatten stellen!',
      'Kühlschrank immer nur kurz öffnen!',
      'Nicht nur mit elektrischen Spielsachen spielen!',
      'LED-Lampen statt Glühbirnen verwenden!',
      'Waschmaschine und Geschirrspüler erst einschalten, wenn sie ganz voll sind!',
    ] },
      { type: 'beispiel', text: 'Steht die Kühlschranktür lange offen, kommt warme Luft hinein. Dann muss der Kühlschrank viel Strom verbrauchen, um wieder kalt zu werden. Darum: Tür auf, Milch raus, Tür zu!' },
  ],
}
