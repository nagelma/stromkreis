import { STORAGE_KEY } from '../../src/progress/progress';

test('Store speichert bei jedem update in localStorage', async () => {
  localStorage.clear();
  const { progress } = await import('../../src/progress/progress.svelte');
  progress.update(p => ({ ...p, tasksSolved: ['t1'] }));
  expect(progress.value.tasksSolved).toEqual(['t1']);
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).tasksSolved).toEqual(['t1']);
});
