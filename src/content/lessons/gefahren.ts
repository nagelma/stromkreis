import type { Lesson } from './types'

export const gefahrenLesson: Lesson = {
  topic: 'gefahren',
  title: 'Gefahren durch Strom',
  icon: '⚠️',
  taskIds: ['gefahren-1', 'gefahren-2', 'gefahren-3'],
  blocks: [
    { type: 'h', text: 'Batterie und Steckdose' },
    { type: 'p', text: 'Mit der Flachbatterie (4,5 V) kannst du in Ruhe experimentieren. Sie ist ungefährlich. Der Strom aus der Steckdose ist ganz anders.' },
    { type: 'figure', image: { kind: 'svg', name: 'steckdose' }, caption: 'Die Steckdose liefert 230 V. Das ist viel zu stark für uns.' },
    { type: 'merke', text: 'Der Strom aus der Steckdose (230 V) ist lebensgefährlich. Mit Steckdosenstrom machst du nie Experimente. Experimentiere nur mit Batterien.' },
    { type: 'list', items: [
      'Steck nie etwas in die Steckdose.',
      'Fass Stecker und Geräte nie mit nassen Händen an.',
      'Halte Elektrogeräte vom Wasser fern, zum Beispiel von der Badewanne.',
      'Ein kaputtes Kabel fasst du nicht an. Sag einem Erwachsenen Bescheid.',
      'Zieh den Stecker am Stecker heraus, nicht am Kabel.',
      'Halte Abstand zu Oberleitungen und Strommasten. Klettere nie auf Strommasten oder Bahnwaggons.',
    ] },
    { type: 'figure', image: { kind: 'svg', name: 'warnschild' }, caption: 'Das Warnschild mit dem Blitz heißt: Vorsicht, Gefahr durch Strom! Bleib weg.' },
    { type: 'p', text: 'Ein Kurzschluss entsteht, wenn der Strom am Lämpchen vorbei direkt von Pol zu Pol fließt. Er nimmt eine Abkürzung. Die Batterie wird heiß und ist schnell leer. An der Steckdose kann dabei Feuer entstehen.' },
    { type: 'merke', text: 'Kurzschluss: Der Strom fließt direkt von Pol zu Pol. Im Haus schaltet dann die Sicherung den Strom ab.' },
  ],
}
