import type { Lesson } from './types'

export const alltagLesson: Lesson = {
  topic: 'alltag',
  title: 'Strom nutzen und sparen',
  icon: '🏠',
  taskIds: [],
  blocks: [
    { type: 'h', text: 'Wofür nutzen wir den Strom?' },
    { type: 'p', text: 'Strom wird in Kraftwerken erzeugt. Über Stromleitungen kommt er zu uns nach Hause. Dort nutzen wir ihn ganz unterschiedlich:' },
    { type: 'list', items: [
      'Licht: Lampe, Fernseher, Handy',
      'Wärme: Herd, Heizung, Bügeleisen',
      'Kälte: Kühlschrank, Gefriertruhe, Klimaanlage',
      'Bewegung: Waschmaschine, Spülmaschine, Trockner',
    ] },
    { type: 'figure', image: { kind: 'svg', name: 'steckdose' }, caption: 'Aus der Steckdose kommt der Strom aus dem Kraftwerk. Dicke Leitungen bringen ihn zu uns nach Hause.' },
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
  ],
}
