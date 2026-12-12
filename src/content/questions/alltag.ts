import type { Question } from '../../quiz/types'

export const alltagQuestions: Question[] = [
  {
    id: 'alltag-01', topic: 'alltag', type: 'match',
    prompt: 'Was macht das Gerät mit dem Strom?',
    pairs: [
      { left: 'Lampe', right: 'Licht' },
      { left: 'Toaster', right: 'Wärme' },
      { left: 'Ventilator', right: 'Bewegung' },
      { left: 'Radio', right: 'Ton' },
    ],
    explain: 'Die Lampe leuchtet, der Toaster wird heiß, der Ventilator dreht sich und das Radio spielt Töne.',
  },
  {
    id: 'alltag-02', topic: 'alltag', type: 'choice',
    prompt: 'Woher kommt der Strom für die Steckdose?',
    options: [
      { text: 'Aus einem Kraftwerk, über Leitungen.' },
      { text: 'Aus einer großen Batterie in der Wand.' },
      { text: 'Aus der Luft im Zimmer.' },
    ],
    correct: [0],
    explain: 'Im Kraftwerk wird Strom erzeugt. Leitungen bringen ihn bis in die Steckdose.',
  },
  {
    id: 'alltag-03', topic: 'alltag', type: 'choice',
    prompt: 'Welche Quelle liefert Strom für eine Taschenlampe?',
    options: [{ text: 'Die Batterie' }, { text: 'Das Windrad' }, { text: 'Das Kraftwerk' }],
    correct: [0],
    explain: 'Die Taschenlampe trägst du mit dir herum. Darum hat sie ihre eigene Batterie.',
  },
  {
    id: 'alltag-04', topic: 'alltag', type: 'truefalse',
    prompt: 'Auch Geräte im Standby brauchen weiter etwas Strom.',
    correct: true,
    explain: 'Im Standby ist das Gerät nicht richtig aus. Es braucht immer noch ein bisschen Strom. Ganz ausschalten spart Strom.',
  },
  {
    id: 'alltag-05', topic: 'alltag', type: 'truefalse',
    prompt: 'LED-Lampen brauchen mehr Strom als alte Glühlampen.',
    correct: false,
    explain: 'LED-Lampen brauchen weniger Strom bei gleichem Licht. Sie sparen Strom.',
  },
  {
    id: 'alltag-06', topic: 'alltag', type: 'cloze',
    prompt: 'Setze die richtigen Wörter ein.',
    text: 'Strom kommt aus dem {0} und von der {1}. Ein Windrad nutzt den {2}.',
    choices: ['Kraftwerk', 'Sonne', 'Wind', 'Mond', 'Schalter'],
    answers: ['Kraftwerk', 'Sonne', 'Wind'],
    explain: 'Ein Kraftwerk erzeugt Strom. Auch die Sonne und der Wind können Strom liefern, zum Beispiel mit Solaranlagen und Windrädern.',
  },
  {
    id: 'alltag-07', topic: 'alltag', type: 'sort',
    prompt: 'Spart man damit Strom oder verschwendet man ihn?',
    buckets: ['Spart Strom', 'Verschwendet Strom'],
    items: [
      { label: 'Licht ausmachen, wenn man den Raum verlässt', bucket: 0 },
      { label: 'Den Fernseher ganz ausschalten', bucket: 0 },
      { label: 'Eine LED-Lampe benutzen', bucket: 0 },
      { label: 'Das Licht im leeren Zimmer brennen lassen', bucket: 1 },
      { label: 'Geräte immer im Standby lassen', bucket: 1 },
    ],
    explain: 'Strom sparst du, wenn nichts unnötig an ist. Geräte, die niemand braucht, schaltest du ganz aus.',
  },
  {
    id: 'alltag-08', topic: 'alltag', type: 'choice',
    prompt: 'Was macht ein Föhn hauptsächlich mit dem Strom?',
    options: [{ text: 'Wärme und Bewegung (warme Luft)' }, { text: 'Nur Licht' }, { text: 'Nur Töne' }],
    correct: [0],
    explain: 'Der Föhn erwärmt die Luft und ein kleiner Ventilator bläst sie heraus. Licht und Töne sind nicht seine Aufgabe.',
  },
]
