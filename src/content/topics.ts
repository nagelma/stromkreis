export type TopicId =
  | 'stromkreis'
  | 'bauteile'
  | 'leiter'
  | 'schalter'
  | 'schaltplan'
  | 'schaltungen'
  | 'gefahren'
  | 'alltag'

export const TOPICS: { id: TopicId; title: string; optional?: boolean }[] = [
  { id: 'stromkreis', title: 'Der einfache Stromkreis' },
  { id: 'bauteile', title: 'Bauteile kennen' },
  { id: 'leiter', title: 'Leiter und Nichtleiter' },
  { id: 'schalter', title: 'Schalter' },
  { id: 'schaltplan', title: 'Schaltzeichen und Schaltplan' },
  { id: 'schaltungen', title: 'Reihen- und Parallelschaltung' },
  { id: 'gefahren', title: 'Gefahren durch Strom' },
  { id: 'alltag', title: 'Strom im Alltag', optional: true },
]
