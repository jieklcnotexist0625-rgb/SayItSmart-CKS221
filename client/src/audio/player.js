// WP2 — Pre-loaded audio player + tap-to-audio latency measurement (owner: Chiew Yee Fan).
// Uses performance.mark / performance.measure around playClip() and logs each tap.
import { getClip, setClipIfMissing } from './preload.js';

export const CHIME_SRC = '/audio/chime.wav';

let activeWordAudio = null;

export function playClip(src, { rate = 1, overlap = false } = {}) {
  // Look up (or create) synchronously inside the tap handler to preserve user-gesture activation.
  let audio = getClip(src);
  if (!audio) {
    audio = new Audio(src);
    audio.preload = 'auto';
    setClipIfMissing(src, audio);
  }

  if (!overlap) {
    if (activeWordAudio && activeWordAudio !== audio) {
      try {
        activeWordAudio.pause();
      } catch {
        /* ignore */
      }
    }
    activeWordAudio = audio;
  }

  try {
    audio.pause();
    if (audio.readyState > 0) {
      audio.currentTime = 0;
    }
    audio.playbackRate = rate;
  } catch {
    /* ignore */
  }

  return new Promise((resolve, reject) => {
    let settled = false;

    const cleanup = () => {
      clearTimeout(timer);
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('error', onError);
    };

    const onPlaying = () => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    };

    const onError = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(audio.error || new Error(`Could not play ${src}`));
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve();
    }, 3000);

    audio.addEventListener('playing', onPlaying, { once: true });
    audio.addEventListener('error', onError, { once: true });

    try {
      const result = audio.play();
      if (result && typeof result.then === 'function') {
        result.catch((err) => {
          if (settled) return;
          settled = true;
          cleanup();
          reject(err);
        });
      }
    } catch (err) {
      if (settled) return;
      settled = true;
      cleanup();
      reject(err);
    }
  });
}

export async function playFromTap(cardId, src, opts = {}) {
  const tapMark = `sayit:tap:${cardId}`;
  const audioMark = `sayit:audio:${cardId}`;
  const measureName = `sayit:tap-to-audio:${cardId}`;

  const t0 = performance.now();
  try {
    performance.mark(tapMark);
  } catch {
    /* ignore */
  }

  await playClip(src, opts);

  let rawMs;
  try {
    performance.mark(audioMark);
    const entry = performance.measure(measureName, tapMark, audioMark);
    rawMs = Number.isFinite(entry?.duration) ? entry.duration : performance.now() - t0;
  } catch {
    rawMs = performance.now() - t0;
  }

  const latencyMs = Math.max(0, Math.round(rawMs * 10) / 10);
  console.log(`[SayIt] tap -> audio ${latencyMs} ms`);
  return latencyMs;
}

export function playChime() {
  return playClip(CHIME_SRC, { rate: 1, overlap: true }).catch(() => {});
}
