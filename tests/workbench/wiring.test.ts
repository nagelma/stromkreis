import type { TerminalRef } from '../../src/sim/types';
import { dropWireStep, tapTerminalStep } from '../../src/workbench/wiring';

const A: TerminalRef = { partId: 'B1', terminal: 0 };
const B: TerminalRef = { partId: 'L1', terminal: 1 };

test('Tippen: erster Anschluss wählt, zweiter verbindet, derselbe wählt ab', () => {
  expect(tapTerminalStep(null, A)).toEqual({ selected: A });
  expect(tapTerminalStep(A, B)).toEqual({ selected: null, connect: [A, B] });
  expect(tapTerminalStep(A, { ...A })).toEqual({ selected: null });
});

test('Kabel auf einen anderen Anschluss gezogen verbindet', () => {
  expect(dropWireStep(null, A, B)).toEqual({ selected: null, connect: [A, B] });
});

test('Ziehen endet wieder auf dem Start-Anschluss: wirkt wie Tippen', () => {
  // vorher nichts gewählt: Start-Anschluss wird gewählt
  expect(dropWireStep(null, B, { ...B })).toEqual({ selected: B });
  // vorher A gewählt: das zweite „Tippen“ mit Zittern auf B verbindet A und B
  expect(dropWireStep(A, B, { ...B })).toEqual({ selected: null, connect: [A, B] });
});

test('Kabel ins Leere gezogen: nichts passiert, Auswahl bleibt', () => {
  expect(dropWireStep(A, B, null)).toEqual({ selected: A });
  expect(dropWireStep(null, B, null)).toEqual({ selected: null });
});
