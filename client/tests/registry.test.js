import { describe, expect, it } from 'vitest';
import { ACTIVITIES, getActivity } from '../src/activities/registry.js';

const SEEDED_ACTIVITY_TYPES = ['flashcard', 'matching', 'listen-choose'];

describe('activity registry', () => {
  it('is a plain object', () => {
    expect(ACTIVITIES).not.toBeNull();
    expect(typeof ACTIVITIES).toBe('object');
    expect(Array.isArray(ACTIVITIES)).toBe(false);
    expect(Object.getPrototypeOf(ACTIVITIES)).toBe(Object.prototype);
  });

  it.each(SEEDED_ACTIVITY_TYPES)('resolves seeded activityType "%s" to a function', (type) => {
    expect(Object.prototype.hasOwnProperty.call(ACTIVITIES, type)).toBe(true);
    expect(typeof getActivity(type)).toBe('function');
  });

  it('returns undefined for unknown or prototype property types', () => {
    expect(getActivity('does-not-exist')).toBeUndefined();
    expect(getActivity('')).toBeUndefined();
    expect(getActivity(undefined)).toBeUndefined();
    expect(getActivity(null)).toBeUndefined();
    expect(getActivity('toString')).toBeUndefined();
    expect(getActivity('constructor')).toBeUndefined();
  });
});
