import type { Lesson } from './types'

export const gefahrenLesson: Lesson = {
  topic: 'gefahren',
  title: 'Gefahren durch Strom',
  icon: '⚠️',
  taskIds: ['gefahren-1', 'gefahren-2', 'gefahren-3'],
  blocks: [
    { type: 'h', text: 'Achtung Strom! Lebensgefahr!' },
    { type: 'p', text: 'Mit der Flachbatterie (4,5 V) kannst du in Ruhe experimentieren. Sie ist ungefährlich. Der Strom aus der Steckdose ist ganz anders.' },
    { type: 'figure', image: { kind: 'svg', name: 'steckdose' }, caption: 'Die Steckdose liefert 230 V. Das ist viel zu stark für uns.' },
    { type: 'merke', text: 'Der Strom aus der Steckdose (230 V) ist lebensgefährlich. Mit Steckdosenstrom machst du nie Experimente. Experimentiere nur mit Batterien.' },
    { type: 'list', items: [
      'Experimentiere niemals mit etwas anderem als mit einer Batterie!',
      'Bastle niemals an elektrischen Geräten herum, solange der Stecker in der Steckdose steckt!',
      'Spiele niemals an Steckdosen herum!',
      'Berühre niemals einen Schalter mit nassen Händen! Wasser leitet den Strom.',
      'Benutze niemals elektrische Geräte, während du in der Badewanne sitzt! Absolute Lebensgefahr!',
      'Stelle dich bei einem Gewitter niemals unter einen Baum!',
      'Lasse Drachen niemals in der Nähe von Stromleitungen steigen!',
      'Berühre niemals ein Kabel, bei dem die Isolierung beschädigt ist! Sag einem Erwachsenen Bescheid.',
      'Zieh den Stecker am Stecker heraus, nicht am Kabel.',
      'Klettere nie auf Strommasten oder Bahnwaggons. Halte Abstand zu Oberleitungen.',
    ] },
    { type: 'figure', image: { kind: 'svg', name: 'gefahren-regeln' }, caption: 'Vier gefährliche Orte: Badewanne, Baum bei Gewitter, Stromleitungen und kaputte Kabel.' },
    { type: 'figure', image: { kind: 'svg', name: 'warnschild' }, caption: 'Das Warnschild mit dem Blitz heißt: Vorsicht, Gefahr durch Strom! Bleib weg.' },
    { type: 'p', text: 'Ein Kurzschluss entsteht, wenn der Strom am Lämpchen vorbei direkt von Pol zu Pol fließt. Er nimmt eine Abkürzung. Die Batterie wird heiß und ist schnell leer. An der Steckdose kann dabei Feuer entstehen.' },
    { type: 'merke', text: 'Kurzschluss: Der Strom fließt direkt von Pol zu Pol. Im Haus schaltet dann die Sicherung den Strom ab.' },
      { type: 'beispiel', text: 'Du hältst ein Kabel direkt vom Pluspol zum Minuspol der Flachbatterie. Das Lämpchen daneben geht aus und die Batterie wird warm. Das ist ein Kurzschluss. Nimm das Kabel schnell wieder weg.' },
  ],
}
