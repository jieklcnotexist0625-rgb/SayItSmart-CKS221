// Spoken narrator prompts (owner: Lim Chin Jiek).
//
// 1. Recorded clips — /audio/narrator/*.mp3, recorded with the same friendly American girl voice
//    as the word clips (edge-tts, en-US-AnaNeural; see scripts/make_narrator.py). They play
//    through one shared <audio> element, so every prompt sounds like the same girl, loads
//    instantly and keeps working offline.
// 2. Fallback — if a clip cannot play, or a prompt has no recording (e.g. a new child's name),
//    the browser speech synthesiser reads the sentence with the best US girl/female voice it has.
const NARRATOR_DIR = '/audio/narrator/';

const SLUGS = { Aisyah: 'aisyah', Danish: 'danish', 'Mei Ling': 'meiling' };
const slugOf = (name) => SLUGS[name] || null;

// key -> clip file (or null) + the sentence it says (used as the fallback text)
const PROMPTS = {
  who: { clip: () => 'who.mp3', text: () => 'Who is learning today? Tap your picture.' },
  pin: { clip: () => 'pin.mp3', text: () => 'Tap your three pictures in order.' },
  tryAgain: { clip: () => 'try-again.mp3', text: () => "Let's try again." },
  almost: { clip: () => 'almost.mp3', text: () => 'Almost! Try again.' },
  wellDone: { clip: () => 'well-done.mp3', text: () => 'Well done!' },
  helloChild: {
    clip: (name) => (slugOf(name) ? `hello-${slugOf(name)}.mp3` : null),
    text: (name) => `Hello ${name}! Tap your three pictures in order.`,
  },
  whichPack: {
    clip: (name) => (slugOf(name) ? `packs-${slugOf(name)}.mp3` : null),
    text: (name) => `Hello ${name}. Which pack shall we play? Tap a picture.`,
  },
  wellDoneChild: {
    clip: (name) => (slugOf(name) ? `well-done-${slugOf(name)}.mp3` : null),
    text: (name) => `Well done, ${name}!`,
  },
};

let narrator = null;

function narratorAudio() {
  if (!narrator) {
    narrator = new Audio();
    narrator.preload = 'auto';
  }
  return narrator;
}

async function playClip(src) {
  const audio = narratorAudio();
  try {
    audio.pause();
  } catch {
    /* ignore */
  }
  audio.src = src;
  audio.currentTime = 0;
  audio.playbackRate = 1;
  await audio.play(); // rejects if the file is missing or the browser blocks playback
}

// Say a named prompt, e.g. speakPrompt('helloChild', 'Aisyah').
export function speakPrompt(key, name) {
  const prompt = PROMPTS[key];
  if (!prompt) return;
  const text = prompt.text(name);
  const clip = prompt.clip(name);

  stopSpeaking();
  if (clip) {
    playClip(`${NARRATOR_DIR}${clip}`).catch(() => speak(text));
  } else {
    speak(text);
  }
}

// Say the name of a picture on the PIN pad ("apple", "star", …).
// If a recorded clip exists (audio/narrator/symbol-<name>.mp3) it is used; otherwise the
// browser voice says the word.
export function speakSymbol(name) {
  if (!name) return;
  stopSpeaking();
  playClip(`${NARRATOR_DIR}symbol-${name}.mp3`).catch(() => speak(name));
}

// Voices to prefer, best first: Edge/Windows "Natural" US girl voices, then other US female
// voices, then Zira (the local US female voice every Windows machine has).
const PREFERRED_VOICES = [
  /\bAna\b.*Natural/i,
  /\bAna\b Online/i,
  /\bAria\b.*Natural/i,
  /\bAria\b Online/i,
  /\bJenny\b.*Natural/i,
  /\bMichelle\b.*Natural/i,
  /Google US English/i,
  /\bSamantha\b/i,
  /\bZira\b/i,
];

function pickVoice(voices) {
  const us = voices.filter((v) => /^en[-_]US$/i.test(v.lang));
  if (us.length === 0) return voices[0] || null;
  for (const pattern of PREFERRED_VOICES) {
    const hit = us.find((v) => pattern.test(v.name));
    if (hit) return hit;
  }
  // Anything US that is not obviously a male voice, otherwise the first US voice.
  return us.find((v) => !/\b(David|Mark|Guy|Ryan|Male)\b/i.test(v.name)) || us[0];
}

function voicesReady(timeoutMs = 800) {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    const now = synth.getVoices();
    if (now.length) {
      resolve(now);
      return;
    }
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      synth.onvoiceschanged = null;
      resolve(synth.getVoices());
    };
    synth.onvoiceschanged = finish;
    setTimeout(finish, timeoutMs);
  });
}

// Read any sentence with the browser synthesiser, using the best US girl/female voice available.
export function speak(text, { rate = 0.95, pitch = 1.15 } = {}) {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text) return;
    const synth = window.speechSynthesis;
    const say = (voices) => {
      const voice = pickVoice(voices);
      synth.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = rate;
      utterance.pitch = pitch;
      if (voice) utterance.voice = voice;
      synth.speak(utterance);
    };
    const immediate = synth.getVoices();
    if (immediate.length) say(immediate);
    else voicesReady().then(say);
  } catch {
    /* ignore */
  }
}

// Warm the voice list so the first fallback sentence does not wait for voiceschanged.
export function primeNarrator() {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.getVoices();
  } catch {
    /* ignore */
  }
}

export function stopSpeaking() {
  try {
    if (narrator) narrator.pause();
  } catch {
    /* ignore */
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
  } catch {
    /* ignore */
  }
}
