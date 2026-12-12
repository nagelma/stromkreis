import type { Lesson } from './types'

export const alltagLesson: Lesson = {
  topic: 'alltag',
  title: 'Strom im Alltag',
  icon: '💡',
  taskIds: [],
  blocks: [
    { type: 'h', text: 'Wo wir Strom nutzen' },
    { type: 'p', text: 'Strom ist überall um uns herum. Er kann viele Dinge tun:' },
    { type: 'list', items: [
      'Licht: Lampen leuchten.',
      'Wärme: Herd, Toaster und Föhn werden heiß.',
      'Bewegung: Ventilator und Mixer drehen sich.',
      'Ton: Radio und Klingel machen Geräusche.',
    ] },
    { type: 'figure', image: { kind: 'svg', name: 'steckdose' }, caption: 'Der Strom für die Steckdose kommt aus einem Kraftwerk. Dicke Leitungen bringen ihn zu uns nach Hause.' },
    { type: 'p', text: 'Strom kommt aus dem Kraftwerk, von der Sonne und vom Wind. Auch eine Batterie liefert Strom, zum Beispiel für die Taschenlampe.' },
    { type: 'merke', text: 'Strom kann leuchten, wärmen, bewegen und Töne machen. Er kommt zum Beispiel aus Kraftwerken, von der Sonne, vom Wind und aus Batterien.' },
    { type: 'p', text: 'Strom ist wertvoll. Du kannst ihn sparen: Mach das Licht aus, wenn du den Raum verlässt. Schalte Geräte ganz aus, statt sie im Standby zu lassen. LED-Lampen brauchen weniger Strom als alte Glühlampen.' },
  ],
}
