import { api, ApiError } from '../api/client.js';
import { readOutbox, writeOutbox } from './db.js';
import { createAttemptQueue } from './queue.js';

export function createQueueForChild(childId) {
  return createAttemptQueue({
    read: () => readOutbox(childId),
    write: (list) => writeOutbox(childId, list),
    send: async (item) => {
      try {
        const res = await api.post('/api/attempts', {
          clientAttemptId: item.clientAttemptId,
          cardId: item.cardId,
          correct: item.correct,
          latencyMs: item.latencyMs,
        });
        return {
          ok: true,
          status: res?.duplicate ? 200 : 201,
          duplicate: Boolean(res?.duplicate),
        };
      } catch (err) {
        if (err instanceof ApiError && err.network) {
          throw err;
        }
        if (err instanceof ApiError) {
          return { ok: false, status: err.status, code: err.code, message: err.message };
        }
        throw err;
      }
    },
    onDrop: (item, res) => {
      console.warn('[SayIt sync] dropped permanent failure:', item.clientAttemptId, res);
    },
  });
}