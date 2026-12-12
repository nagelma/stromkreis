import { createSpeech } from '../../src/speech/speech';

type V = { lang: string; name?: string };
function fakeSynth(initial: V[]) {
  let voices = initial;
  const listeners: Record<string, (() => void)[]> = {};
  const spoken: any[] = [];
  const calls: string[] = [];
  return {
    getVoices: () => voices,
    addEventListener: (t: string, cb: () => void) => { (listeners[t] ??= []).push(cb); },
    removeEventListener: () => {},
    cancel: () => { calls.push('cancel'); },
    speak: (u: any) => { calls.push('speak'); spoken.push(u); },
    setVoices: (v: V[]) => { voices = v; },
    fire: (t: string) => (listeners[t] ?? []).forEach(cb => cb()),
    spoken, calls,
  };
}
const asSynth = (s: unknown) => s as SpeechSynthesis;

beforeEach(() => {
  (globalThis as any).SpeechSynthesisUtterance = class { text: string; rate = 1; voice: any = null; lang = ''; constructor(t: string) { this.text = t; } };
});

test('ohne speechSynthesis nicht verfügbar, speak/stop wirft nicht', () => {
  const s = createSpeech(undefined);
  expect(s.available()).toBe(false);
  expect(() => { s.speak('Hallo'); s.stop(); s.onChange(() => {}); }).not.toThrow();
});

test('Stimmen kommen später: erst nicht verfügbar, nach voiceschanged verfügbar', () => {
  const synth = fakeSynth([]); const s = createSpeech(asSynth(synth)); expect(s.available()).toBe(false);
  const cb = vi.fn(); s.onChange(cb); synth.setVoices([{ lang: 'de-DE', name: 'Anna' }]); synth.fire('voiceschanged');
  expect(s.available()).toBe(true); expect(cb).toHaveBeenCalled();
});

test('nur englische Stimmen → nicht verfügbar', () => {
  const s = createSpeech(asSynth(fakeSynth([{ lang: 'en-US' }])));
  expect(s.available()).toBe(false);
});

test('speak bricht ab, nutzt deutsche Stimme (de-DE bevorzugt) mit rate 0.9', () => {
  const synth = fakeSynth([{ lang: 'de-AT', name: 'Hans' }, { lang: 'en-US', name: 'Bob' }, { lang: 'de-DE', name: 'Anna' }]);
  const s = createSpeech(asSynth(synth));
  s.speak('Der Strom fließt.');
  expect(synth.calls).toEqual(['cancel', 'speak']);
  const u = synth.spoken[0];
  expect(u.text).toBe('Der Strom fließt.');
  expect(u.voice.name).toBe('Anna');
  expect(u.voice.lang.startsWith('de')).toBe(true);
  expect(u.rate).toBe(0.9);
});

test('andere deutsche Variante wird genommen, wenn kein de-DE da ist', () => {
  const synth = fakeSynth([{ lang: 'de_AT', name: 'Hans' }]);
  createSpeech(asSynth(synth)).speak('x');
  expect(synth.spoken[0].voice.name).toBe('Hans');
});

test('speak ohne deutsche Stimme tut nichts', () => {
  const synth = fakeSynth([{ lang: 'en-US' }]);
  createSpeech(asSynth(synth)).speak('x');
  expect(synth.spoken).toHaveLength(0);
});

test('stop ruft cancel', () => {
  const synth = fakeSynth([]); createSpeech(asSynth(synth)).stop();
  expect(synth.calls).toEqual(['cancel']);
});
