import type { Lesson } from './types'

export const bauteileLesson: Lesson = {
  topic: 'bauteile',
  title: 'Bauteile kennen',
  icon: '🔋',
  taskIds: [],
  blocks: [
    { type: 'h', text: 'Die wichtigsten Bauteile' },
    { type: 'figure', image: { kind: 'svg', name: 'batterie-pole' }, caption: 'Die Flachbatterie (4,5 V) hat zwei Laschen: den Pluspol (+) und den Minuspol (−).' },
    { type: 'merke', text: 'Bei der Flachbatterie ist die kurze Lasche der Pluspol und die lange Lasche der Minuspol. Achtung: Beim Schaltzeichen der Batterie ist es umgekehrt. Dort ist der lange Strich der Pluspol.' },
    { type: 'figure', image: { kind: 'svg', name: 'gluehlampe' }, caption: 'Das Glühlämpchen hat einen Glaskolben, einen Glühdraht, ein Gewinde und einen Fußkontakt.' },
    { type: 'p', text: 'Der Glühdraht wird durch den Strom heiß und leuchtet. Gewinde und Fußkontakt sind die zwei Anschlüsse des Lämpchens.' },
    { type: 'figure', image: { kind: 'svg', name: 'fassung' }, caption: 'Die Fassung hält das Lämpchen fest. Sie hat zwei Anschlüsse für die Kabel.' },
    { type: 'figure', image: { kind: 'svg', name: 'kabel-aufbau' }, caption: 'Ein Kabel hat innen Metall (Kupfer). Außen hat es eine Hülle aus Kunststoff, die Isolierung.' },
    { type: 'merke', text: 'Der Schalter öffnet und schließt den Stromkreis.' },
  ],
}
