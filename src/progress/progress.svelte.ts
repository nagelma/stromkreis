import { defaultProgress, loadProgress, saveProgress, type Progress } from './progress';

function getStorage(): Storage | undefined {
  try {
    return (globalThis as { localStorage?: Storage }).localStorage;
  } catch {
    return undefined; // Zugriff kann in manchen Browsermodi selbst werfen
  }
}

const storage = getStorage();
let state = $state<Progress>(storage ? loadProgress(storage) : defaultProgress());

export const progress = {
  get value(): Progress { return state; },
  update(fn: (p: Progress) => Progress): void {
    state = fn($state.snapshot(state) as Progress);
    if (storage) saveProgress(storage, state);
  },
};
