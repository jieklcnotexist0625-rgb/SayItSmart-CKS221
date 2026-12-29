export function createAttemptQueue({ read, write, send, onDrop }) {
  let inFlight = null;

  async function enqueue(item) {
    const list = await read();
    if (list.some((x) => x.clientAttemptId === item.clientAttemptId)) {
      return list;
    }
    const next = [...list, item];
    await write(next);
    return next;
  }

  async function runFlush() {
    let sent = 0;
    let duplicates = 0;
    let dropped = 0;

    while (true) {
      const list = await read();
      if (list.length === 0) break;

      const head = list[0];
      let res;
      try {
        res = await send(head);
      } catch {
        // Network error — keep head and stop until back online
        break;
      }

      const status = res?.status ?? (res?.ok ? 201 : 500);
      if (status === 201 || (status === 200 && res?.duplicate) || res?.ok) {
        if (res?.duplicate) duplicates += 1;
        else sent += 1;
        await write(list.slice(1));
        continue;
      }

      // Transient server/auth/rate-limit errors: stop without dropping
      if (status >= 500 || status === 401 || status === 408 || status === 429 || status === 0) {
        break;
      }

      // Permanent 4xx: drop this item and continue with the rest
      if (status >= 400 && status < 500) {
        dropped += 1;
        if (onDrop) onDrop(head, res);
        await write(list.slice(1));
        continue;
      }

      break;
    }

    const remaining = (await read()).length;
    if (sent > 0 || duplicates > 0 || dropped > 0) {
      console.log(
        `[SayIt sync] queue drained: ${sent} sent, ${duplicates} duplicate(s), ${remaining} remaining`
      );
    }
    return { sent, duplicates, dropped, remaining };
  }

  function flush() {
    if (!inFlight) {
      inFlight = runFlush().finally(() => {
        inFlight = null;
      });
    }
    return inFlight;
  }

  return { enqueue, flush };
}
