// WP2 — Audio pre-loader (owner: Chiew Yee Fan, branch wp2-performance).
// Keeps one buffered Audio element per clip URL in a Map so tapping a card starts
// playback from memory with zero network request on tap.
const clips = new Map();
const pending = new Map();
const blobUrls = new Map();

function waitForReady(audio, timeoutMs = 5000) {
  if (audio.readyState >= 4) {
    return Promise.resolve(audio);
  }
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      audio.removeEventListener('canplaythrough', finish);
      audio.removeEventListener('error', finish);
      resolve(audio);
    };
    const timer = setTimeout(finish, timeoutMs);
    audio.addEventListener('canplaythrough', finish, { once: true });
    audio.addEventListener('error', finish, { once: true });
    try {
      audio.load();
    } catch {
      finish();
    }
  });
}

export function getClip(src) {
  return clips.get(src) || null;
}

export function setClipIfMissing(src, audio) {
  if (src && audio && !clips.has(src)) {
    clips.set(src, audio);
  }
}

export function preloadClip(src) {
  if (!src) return Promise.resolve(null);
  if (pending.has(src)) return pending.get(src);

  const task = (async () => {
    const canUseBlob =
      typeof fetch === 'function' &&
      typeof URL !== 'undefined' &&
      typeof URL.createObjectURL === 'function';

    if (canUseBlob) {
      try {
        const res = await fetch(src);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        const blobUrl = URL.createObjectURL(blob);
        const audio = new Audio();
        audio.preload = 'auto';
        audio.src = blobUrl;
        await waitForReady(audio);
        blobUrls.set(src, blobUrl);
        clips.set(src, audio);
        return audio;
      } catch {
        // Fall back to direct Audio(src) so one fetch/blob quirk never breaks preloading.
      }
    }

    const audio = new Audio(src);
    audio.preload = 'auto';
    await waitForReady(audio);
    clips.set(src, audio);
    return audio;
  })();

  pending.set(src, task);
  return task;
}

export async function preloadClips(sources, onProgress) {
  const unique = [...new Set((sources || []).filter(Boolean))];
  const total = unique.length;
  let done = 0;

  onProgress?.({ done: 0, total });
  if (total === 0) return [];

  return Promise.all(
    unique.map((src) =>
      preloadClip(src).finally(() => {
        done += 1;
        onProgress?.({ done, total });
      })
    )
  );
}

export function clearAudioCache() {
  if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
    for (const blobUrl of blobUrls.values()) {
      try {
        URL.revokeObjectURL(blobUrl);
      } catch {
        /* ignore */
      }
    }
  }
  blobUrls.clear();
  clips.clear();
  pending.clear();
}
