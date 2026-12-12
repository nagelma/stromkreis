import type { BuildTask } from '../../tasks/types';
import { gefahrenTasks } from './gefahren';
import { leiterTasks } from './leiter';
import { schalterTasks } from './schalter';
import { schaltplanTasks } from './schaltplan';
import { schaltungenTasks } from './schaltungen';
import { stromkreisTasks } from './stromkreis';

/** Alle Bauaufgaben in der Reihenfolge der Themen (auch die Reihenfolge für „Nächste Aufgabe“). */
export const BUILD_TASKS: BuildTask[] = [
  ...stromkreisTasks, ...leiterTasks, ...schalterTasks, ...schaltplanTasks, ...schaltungenTasks, ...gefahrenTasks,
];

export function taskById(id: string): BuildTask | undefined {
  return BUILD_TASKS.find(t => t.id === id);
}
