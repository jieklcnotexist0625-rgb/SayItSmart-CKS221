import { describe, it, expect, vi } from 'vitest';
import { createAttemptQueue } from '../src/offline/queue.js';

function makeMemoryStore(initial = []) {
  let data = [...initial];
  return {
    read: async () => [...data],
    write: async (next) => {
      data = [...next];
    },
    peek: () => [...data],
  };
}

const sample = (id) => ({ clientAttemptId: id, cardId: 1, packId: 1, correct: true, latencyMs: 50 });

describe('createAttemptQueue', () => {
  it('enqueue is local-only and never calls send', async () => {
    const store = makeMemoryStore();
    const send = vi.fn();
    const q = createAttemptQueue({ ...store, send });

    await q.enqueue(sample('attempt-001'));
    expect(send).not.toHaveBeenCalled();
    expect(store.peek()).toHaveLength(1);
  });

  it('ignores duplicate enqueue with same clientAttemptId', async () => {
    const store = makeMemoryStore();
    const q = createAttemptQueue({ ...store, send: vi.fn() });

    await q.enqueue(sample('attempt-001'));
    await q.enqueue(sample('attempt-001'));
    expect(store.peek()).toHaveLength(1);
  });

  it('flush sends in order and empties outbox', async () => {
    const store = makeMemoryStore([sample('a-1'), sample('a-2'), sample('a-3')]);
    const order = [];
    const q = createAttemptQueue({
      ...store,
      send: async (item) => {
        order.push(item.clientAttemptId);
        return { ok: true, status: 201, duplicate: false };
      },
    });

    const res = await q.flush();
    expect(order).toEqual(['a-1', 'a-2', 'a-3']);
    expect(res).toEqual({ sent: 3, duplicates: 0, dropped: 0, remaining: 0 });
    expect(store.peek()).toHaveLength(0);
  });

  it('treats 200 duplicate:true as delivered', async () => {
    const store = makeMemoryStore([sample('a-1')]);
    const q = createAttemptQueue({
      ...store,
      send: async () => ({ ok: true, status: 200, duplicate: true }),
    });

    const res = await q.flush();
    expect(res).toEqual({ sent: 0, duplicates: 1, dropped: 0, remaining: 0 });
    expect(store.peek()).toHaveLength(0);
  });

  it('keeps remaining items on network failure and resumes later', async () => {
    const store = makeMemoryStore([sample('a-1'), sample('a-2')]);
    let fail = true;
    const q = createAttemptQueue({
      ...store,
      send: async () => {
        if (fail) throw new Error('offline');
        return { ok: true, status: 201, duplicate: false };
      },
    });

    const first = await q.flush();
    expect(first.remaining).toBe(2);
    expect(store.peek()).toHaveLength(2);

    fail = false;
    const second = await q.flush();
    expect(second).toEqual({ sent: 2, duplicates: 0, dropped: 0, remaining: 0 });
  });

  it('stops on 5xx without dropping', async () => {
    const store = makeMemoryStore([sample('a-1'), sample('a-2')]);
    const q = createAttemptQueue({
      ...store,
      send: async () => ({ ok: false, status: 503 }),
    });

    const res = await q.flush();
    expect(res.remaining).toBe(2);
    expect(store.peek()).toHaveLength(2);
  });

  it('drops permanent 4xx and continues with the rest', async () => {
    const store = makeMemoryStore([sample('bad-1'), sample('good-2')]);
    const onDrop = vi.fn();
    const q = createAttemptQueue({
      ...store,
      onDrop,
      send: async (item) =>
        item.clientAttemptId === 'bad-1'
          ? { ok: false, status: 400 }
          : { ok: true, status: 201, duplicate: false },
    });

    const res = await q.flush();
    expect(onDrop).toHaveBeenCalledTimes(1);
    expect(res).toEqual({ sent: 1, duplicates: 0, dropped: 1, remaining: 0 });
  });

  it('shares one run when flush is called concurrently', async () => {
    const store = makeMemoryStore([sample('a-1')]);
    let calls = 0;
    const q = createAttemptQueue({
      ...store,
      send: async () => {
        calls += 1;
        await new Promise((r) => setTimeout(r, 20));
        return { ok: true, status: 201, duplicate: false };
      },
    });

    const [r1, r2] = await Promise.all([q.flush(), q.flush()]);
    expect(calls).toBe(1);
    expect(r1).toEqual(r2);
  });
});
