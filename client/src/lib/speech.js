// Spoken prompts through the browser speech synthesiser. Every prompt on a child
// screen is also spoken aloud; failures are silent so the app never breaks on a device
// without a voice installed.
export function speak(text, { rate = 0.95 } = {}) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = rate;
    utterance.pitch = 1.1;
    window.speechSynthesis.speak(utterance);
  } catch {
    /* ignore */
  }
}

export function stopSpeaking() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}
