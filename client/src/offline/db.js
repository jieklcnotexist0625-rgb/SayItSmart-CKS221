import { createStore, get, set } from 'idb-keyval';

const store = createStore('sayit-smart', 'keyval');

export async function getValue(key, fallback = null) {
  const val = await get(key, store);
  return val === undefined ? fallback : val;
}

export async function setValue(key, value) {
  await set(key, value, store);
  return value;
}

export async function cacheGet(key) {
  const entry = await getValue(`cache:${key}`, null);
  return entry ? entry.value : null;
}

export async function cacheSet(key, value) {
  await setValue(`cache:${key}`, { value, updatedAt: Date.now() });
  return value;
}

export function outboxKey(childId) {
  return `outbox:${childId}`;
}

export async function readOutbox(childId) {
  if (!childId) return [];
  const list = await getValue(outboxKey(childId), []);
  return Array.isArray(list) ? list : [];
}

export async function writeOutbox(childId, list) {
  if (!childId) return [];
  await setValue(outboxKey(childId), list);
  return list;
}
