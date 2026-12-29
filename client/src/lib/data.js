import { api, ApiError } from '../api/client.js';
import { cacheGet, cacheSet } from '../offline/db.js';

export async function fetchPacks() {
  try {
    const data = await api.get('/api/packs');
    await cacheSet('packs', data);
    return { ...data, fromCache: false };
  } catch (err) {
    if (err instanceof ApiError && !err.network) throw err;
    const cached = await cacheGet('packs');
    if (cached) return { ...cached, fromCache: true };
    throw err;
  }
}

export async function fetchCards(packId) {
  const key = `cards:${packId}`;
  try {
    const data = await api.get(`/api/packs/${packId}/cards`);
    await cacheSet(key, data);
    return { ...data, fromCache: false };
  } catch (err) {
    if (err instanceof ApiError && !err.network) throw err;
    const cached = await cacheGet(key);
    if (cached) return { ...cached, fromCache: true };
    throw err;
  }
}

export async function fetchMySummary(childId = 'me') {
  const key = `summary:${childId}`;
  try {
    const data = await api.get('/api/attempts/mine');
    await cacheSet(key, data);
    return { ...data, fromCache: false };
  } catch (err) {
    if (err instanceof ApiError && !err.network) throw err;
    const cached = await cacheGet(key);
    if (cached) return { ...cached, fromCache: true };
    throw err;
  }
}
