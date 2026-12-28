// WP2 — Tap-to-audio latency trials stored in localStorage (owner: Chiew Yee Fan).
// percentile() uses linear interpolation (R-7), matching Google Sheets MEDIAN / PERCENTILE.
export const TRIALS_KEY = 'sayit.trials';

function defaultStorage() {
  try {
    return globalThis?.localStorage ?? null;
  } catch {
    return null;
  }
}

export function loadTrials(storage = defaultStorage()) {
  if (!storage) return [];
  try {
    const raw = storage.getItem(TRIALS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveTrials(trials, storage = defaultStorage()) {
  if (!storage) return;
  try {
    storage.setItem(TRIALS_KEY, JSON.stringify(trials));
  } catch {
    /* ignore quota or privacy errors */
  }
}

export function clearTrials(storage = defaultStorage()) {
  if (!storage) return;
  try {
    storage.removeItem(TRIALS_KEY);
  } catch {
    /* ignore */
  }
}

export function recordTrial(
  { cardId, word, latencyMs, at = new Date().toISOString() },
  storage = defaultStorage()
) {
  if (!Number.isFinite(latencyMs)) return null;
  const list = loadTrials(storage);
  const entry = {
    trial: list.length + 1,
    at,
    cardId,
    word,
    latencyMs: Math.round(latencyMs * 10) / 10,
  };
  list.push(entry);
  saveTrials(list, storage);
  return entry;
}

export function percentile(values, p) {
  const sorted = (values || []).filter(Number.isFinite).sort((a, b) => a - b);
  if (sorted.length === 0) return null;
  const q = Math.min(1, Math.max(0, Number(p)));
  if (sorted.length === 1) return sorted[0];

  const idx = q * (sorted.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  const w = idx - lo;
  return sorted[lo] + w * (sorted[hi] - sorted[lo]);
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

export function trialStats(trials = loadTrials()) {
  const nums = (trials || [])
    .map((item) => (typeof item === 'number' ? item : item?.latencyMs))
    .filter(Number.isFinite);

  if (nums.length === 0) {
    return { count: 0, min: null, median: null, p95: null, max: null };
  }

  return {
    count: nums.length,
    min: round2(percentile(nums, 0)),
    median: round2(percentile(nums, 0.5)),
    p95: round2(percentile(nums, 0.95)),
    max: round2(percentile(nums, 1)),
  };
}

function escapeCsvField(value) {
  const str = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function trialsCsv(trials = loadTrials()) {
  const header = 'trial,at,cardId,word,latencyMs';
  const rows = (trials || []).map((t, i) =>
    [t.trial ?? i + 1, t.at ?? '', t.cardId ?? '', t.word ?? '', t.latencyMs ?? '']
      .map(escapeCsvField)
      .join(',')
  );
  return [header, ...rows].join('\n');
}

if (typeof window !== 'undefined') {
  window.__sayitTrials = {
    load: loadTrials,
    stats: trialStats,
    csv: trialsCsv,
    clear: clearTrials,
  };
}
