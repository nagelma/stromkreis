import type { Lesson } from './types'

export const energieLesson: Lesson = {
  topic: 'energie',
  title: 'Wie kann man Strom erzeugen?',
  icon: '🌬️',
  taskIds: [],
  blocks: [
    { type: 'h', text: 'Energiequellen für unseren Strom' },
    { type: 'figure', image: { kind: 'svg', name: 'kraftwerke' }, caption: 'Strom kann man mit Wasser, Wind, Sonne oder durch Verbrennen von Kohle, Erdgas und Erdöl erzeugen.' },
    { type: 'figure', image: { kind: 'svg', name: 'wasserkraftwerk' }, caption: 'Wasserkraftwerk: Das Wasser aus dem Stausee strömt durch die Mauer und dreht die Turbine.' },
    { type: 'p', text: 'Wasserkraftwerk: Ein Fluss wird gestaut, so entsteht ein Stausee. Das Wasser treibt eine Turbine an. Die Turbine wandelt die Kraft des Wassers in Strom um. Früher nutzte man dafür Wasserräder aus Holz. Das größte Wasserkraftwerk steht in Brasilien, in Südamerika.' },
    { type: 'figure', image: { kind: 'svg', name: 'windrad-aufbau' }, caption: 'Windrad: Der Wind dreht die Rotoren. Der Generator oben in der Gondel macht daraus Strom.' },
    { type: 'p', text: 'Windkraftwerk: Die Propeller eines Windrads heißen Rotoren. Im Inneren ist ein Generator. Er wandelt die Kraft des Windes in Strom um. Viele Windräder zusammen heißen Windpark. Sie stehen an Land oder im Meer.' },
    { type: 'merke', text: 'Je schneller sich die Rotoren eines Windrads drehen, desto mehr Strom wird erzeugt.' },
    { type: 'figure', image: { kind: 'svg', name: 'solarzelle' }, caption: 'Sonnenlicht trifft auf die Solarzelle. Sie erzeugt Strom, und das Lämpchen leuchtet.' },
    { type: 'p', text: 'Solarenergie: Wenn Sonnenlicht auf eine Solarzelle trifft, erzeugt sie Strom. Große Solarzellen auf dem Hausdach nennt man Photovoltaikanlage.' },
    { type: 'beispiel', text: 'Ein Solartaschenrechner braucht keine Batterie. Halte ihn ins Licht, dann rechnet er. Deckst du die Solarzelle mit dem Finger ab, wird die Anzeige schwach.' },
    { type: 'p', text: 'Wärmekraftwerk: Kohle, Erdgas oder Erdöl werden verbrannt. So wird Strom gewonnen. Auch das Atomkraftwerk (AKW) ist ein Wärmekraftwerk. Dort werden Atome gespalten.' },
    { type: 'merke', text: 'Kohle, Erdgas und Erdöl sind fossile Brennstoffe. Sie sind aus toten Pflanzen und Tieren entstanden, die vor langer Zeit unter der Erde verrottet sind. Sie gehen uns irgendwann aus. Wind, Sonne und Wasser gehen nicht aus. Das nennt man erneuerbare Energie.' },
    { type: 'p', text: 'Atomkraftwerke können gefährlich sein. Bei einem Unfall kann Radioaktivität austreten. Das ist für Menschen, Tiere und die Landschaft sehr gefährlich. Deshalb möchten immer mehr Länder ohne Atomkraftwerke auskommen.' },
  ],
}
