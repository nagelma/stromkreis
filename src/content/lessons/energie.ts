import type { Lesson } from './types'

export const energieLesson: Lesson = {
  topic: 'energie',
  title: 'Wie kann man Strom erzeugen?',
  icon: '🌬️',
  taskIds: [],
  blocks: [
    { type: 'h', text: 'Energiequellen für unseren Strom' },
    { type: 'figure', image: { kind: 'svg', name: 'kraftwerke' }, caption: 'Strom kann man mit Wasser, Wind, Sonne oder durch Verbrennen von Kohle, Erdgas und Erdöl erzeugen.' },
    { type: 'list', items: [
      'Wasserkraftwerk: Ein Fluss wird gestaut, so entsteht ein Stausee. Das Wasser treibt eine Turbine an. Die Turbine wandelt die Kraft des Wassers in Strom um. Früher nutzte man Wasserräder aus Holz.',
      'Windkraftwerk: Der Wind dreht die Propeller. Man nennt sie Rotoren. Ein Generator im Windrad macht daraus Strom. Viele Windräder zusammen heißen Windpark. Sie stehen an Land oder im Meer.',
      'Solarenergie: Scheint Sonnenlicht auf eine Solarzelle, erzeugt sie Strom. Das gibt es beim Taschenrechner und auf Hausdächern. Dort heißt es Photovoltaikanlage.',
      'Wärmekraftwerk: Kohle, Erdgas oder Erdöl werden verbrannt. So wird Strom gewonnen.',
      'Atomkraftwerk (AKW): Hier werden Atome gespalten. Atomkraftwerke gehören auch zu den Wärmekraftwerken.',
    ] },
    { type: 'merke', text: 'Je schneller sich die Rotoren eines Windrads drehen, desto mehr Strom wird erzeugt.' },
    { type: 'merke', text: 'Kohle, Erdgas und Erdöl sind fossile Brennstoffe. Sie sind aus toten Pflanzen und Tieren entstanden, die vor langer Zeit unter der Erde verrottet sind. Sie gehen uns irgendwann aus. Wind, Sonne und Wasser gehen nicht aus. Das nennt man erneuerbare Energie.' },
    { type: 'p', text: 'Atomkraftwerke können gefährlich sein. Bei einem Unfall kann Radioaktivität austreten. Das ist für Menschen, Tiere und die Landschaft sehr gefährlich. Deshalb möchten immer mehr Länder ohne Atomkraftwerke auskommen.' },
    { type: 'p', text: 'Das größte Wasserkraftwerk der Welt steht in Brasilien, in Südamerika.' },
  ],
}
