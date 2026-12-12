type Voice = Pick<SpeechSynthesisVoice, 'lang' | 'name'>;

const isGerman = (v: Voice) => v.lang.toLowerCase().replace('_', '-').startsWith('de');

export function createSpeech(synth: SpeechSynthesis | undefined) {
  const listeners: (() => void)[] = [];

  function germanVoice(): SpeechSynthesisVoice | undefined {
    if (!synth) return undefined;
    const voices = synth.getVoices().filter(isGerman);
    return voices.find(v => v.lang.toLowerCase().replace('_', '-') === 'de-de') ?? voices[0];
  }

  // Manche Browser liefern die Stimmen erst später.
  synth?.addEventListener?.('voiceschanged', () => listeners.forEach(cb => cb()));

  return {
    available: (): boolean => germanVoice() !== undefined,
    onChange(cb: () => void): void { listeners.push(cb); },
    speak(text: string): void {
      const voice = germanVoice();
      if (!synth || !voice) return;
      try {
        synth.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.voice = voice;
        u.lang = voice.lang;
        u.rate = 0.9;
        synth.speak(u);
      } catch {
        // Sprachausgabe ist nur eine Zugabe: Fehler ignorieren.
      }
    },
    stop(): void {
      try { synth?.cancel(); } catch { /* ignorieren */ }
    },
  };
}

export const speech = createSpeech(typeof speechSynthesis === 'undefined' ? undefined : speechSynthesis);
