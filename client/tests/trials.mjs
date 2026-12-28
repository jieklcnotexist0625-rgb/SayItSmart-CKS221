import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  TRIALS_KEY,
  clearTrials,
  loadTrials,
  percentile,
  recordTrial,
  trialStats,
  trialsCsv,
} from '../src/lib/trials.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
    raw: store,
  };
}

describe('percentile', () => {
  it('returns null for empty input', () => {
    assert.equal(percentile([], 0.5), null);
    assert.equal(percentile([NaN, Infinity, null], 0.95), null);
  });

  it('returns the sole value for single-element input', () => {
    assert.equal(percentile([4.2], 0), 4.2);
    assert.equal(percentile([4.2], 0.5), 4.2);
    assert.equal(percentile([4.2], 0.95), 4.2);
    assert.equal(percentile([4.2], 1), 4.2);
  });

  it('computes exact median for odd and even counts without mutating input', () => {
    const odd = [9, 1, 5];
    assert.equal(percentile(odd, 0.5), 5);
    assert.deepEqual(odd, [9, 1, 5]);

    const even = [10, 2, 8, 4];
    assert.equal(percentile(even, 0.5), 6);
    assert.deepEqual(even, [10, 2, 8, 4]);
  });

  it('matches Google Sheets MEDIAN / PERCENTILE for 1..50', () => {
    const nums = Array.from({ length: 50 }, (_, i) => i + 1);
    assert.equal(percentile(nums, 0), 1);
    assert.equal(percentile(nums, 0.5), 25.5);
    assert.ok(Math.abs(percentile(nums, 0.95) - 47.55) < 1e-9);
    assert.equal(percentile(nums, 1), 50);
  });

  it('ignores non-finite values', () => {
    assert.equal(percentile([10, NaN, 2, Infinity, 6], 0.5), 6);
  });
});

describe('trialStats', () => {
  it('returns null stats when there are no valid trials', () => {
    assert.deepEqual(trialStats([]), {
      count: 0,
      min: null,
      median: null,
      p95: null,
      max: null,
    });
  });

  it('accepts both trial objects and raw numbers', () => {
    const trials = Array.from({ length: 50 }, (_, i) => ({
      trial: i + 1,
      latencyMs: i + 1,
    }));
    const expected = { count: 50, min: 1, median: 25.5, p95: 47.55, max: 50 };
    assert.deepEqual(trialStats(trials), expected);
    assert.deepEqual(
      trialStats(trials.map((t) => t.latencyMs)),
      expected
    );
  });
});

describe('storage helpers', () => {
  it('records sequential trials under sayit.trials with 1-decimal rounding', () => {
    const storage = createMemoryStorage();
    const first = recordTrial(
      { cardId: 1, word: 'cat', latencyMs: 3.456, at: '2026-12-27T01:00:00.000Z' },
      storage
    );
    const second = recordTrial(
      { cardId: 1, word: 'cat', latencyMs: 5.12, at: '2026-12-27T01:00:01.000Z' },
      storage
    );

    assert.deepEqual(first, {
      trial: 1,
      at: '2026-12-27T01:00:00.000Z',
      cardId: 1,
      word: 'cat',
      latencyMs: 3.5,
    });
    assert.equal(second.trial, 2);
    assert.equal(second.latencyMs, 5.1);
    assert.ok(storage.raw.has(TRIALS_KEY));
    assert.equal(loadTrials(storage).length, 2);

    assert.equal(recordTrial({ cardId: 1, word: 'cat', latencyMs: NaN }, storage), null);
    assert.equal(loadTrials(storage).length, 2);

    clearTrials(storage);
    assert.deepEqual(loadTrials(storage), []);
  });

  it('recovers gracefully from corrupt JSON in storage', () => {
    const storage = createMemoryStorage();
    storage.setItem(TRIALS_KEY, '{not valid json');
    assert.deepEqual(loadTrials(storage), []);
  });
});

describe('trialsCsv', () => {
  it('exports header plus 50 rows for 50 trials', () => {
    const trials = Array.from({ length: 50 }, (_, i) => ({
      trial: i + 1,
      at: '2026-12-27T01:00:00.000Z',
      cardId: 1,
      word: 'cat',
      latencyMs: 4.2,
    }));
    const csv = trialsCsv(trials);
    const lines = csv.split('\n');
    assert.equal(lines[0], 'trial,at,cardId,word,latencyMs');
    assert.equal(lines.length, 51);
    assert.equal(lines[1], '1,2026-12-27T01:00:00.000Z,1,cat,4.2');
    assert.equal(lines[50], '50,2026-12-27T01:00:00.000Z,1,cat,4.2');
  });

  it('escapes commas and quotes per RFC-4180', () => {
    const csv = trialsCsv([
      {
        trial: 1,
        at: '2026-12-27T01:00:00.000Z',
        cardId: 2,
        word: 'hi, "cat"',
        latencyMs: 3.1,
      },
    ]);
    assert.equal(
      csv.split('\n')[1],
      '1,2026-12-27T01:00:00.000Z,2,"hi, ""cat""",3.1'
    );
  });
});
