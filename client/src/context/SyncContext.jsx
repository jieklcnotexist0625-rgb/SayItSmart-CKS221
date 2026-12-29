import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from './AuthContext.jsx';
import { readOutbox } from '../offline/db.js';
import { createQueueForChild } from '../offline/sync.js';

const SyncContext = createContext(null);

export function SyncProvider({ children }) {
  const { user } = useAuth();
  const childId = user?.role === 'child' ? (user.childId ?? user.id) : null;

  const [online, setOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [outbox, setOutbox] = useState([]);
  const [syncing, setSyncing] = useState(false);
  const [revision, setRevision] = useState(0);

  const queueRef = useRef(null);

  useEffect(() => {
    let active = true;
    if (!childId) {
      queueRef.current = null;
      setOutbox([]);
      return;
    }
    queueRef.current = createQueueForChild(childId);
    readOutbox(childId).then((list) => {
      if (active) setOutbox(list);
    });
    return () => {
      active = false;
    };
  }, [childId]);

  const flush = useCallback(async () => {
    if (!childId || !queueRef.current) return { sent: 0, duplicates: 0, dropped: 0, remaining: 0 };
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return { sent: 0, duplicates: 0, dropped: 0, remaining: outbox.length };
    }
    setSyncing(true);
    try {
      const result = await queueRef.current.flush();
      const latest = await readOutbox(childId);
      setOutbox(latest);
      if (result.sent > 0 || result.duplicates > 0) {
        setRevision((r) => r + 1);
      }
      return result;
    } finally {
      setSyncing(false);
    }
  }, [childId, outbox.length]);

  useEffect(() => {
    const onOnline = () => {
      setOnline(true);
      void flush();
    };
    const onOffline = () => setOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [flush]);

  useEffect(() => {
    if (!childId || !online || outbox.length === 0) return;
    const id = setInterval(() => {
      void flush();
    }, 15000);
    return () => clearInterval(id);
  }, [childId, online, outbox.length, flush]);

  const recordAttempt = useCallback(
    async ({ card, packId, correct = true, latencyMs = null }) => {
      if (!childId || !queueRef.current) return null;
      const item = {
        clientAttemptId: crypto.randomUUID(),
        cardId: card.id,
        packId: packId ?? card.packId ?? card.pack_id,
        word: card.word,
        image: card.image,
        activityType: card.activityType ?? card.activity_type,
        correct,
        latencyMs,
        createdAt: new Date().toISOString(),
      };
      const next = await queueRef.current.enqueue(item);
      setOutbox(next);
      void flush();
      return item;
    },
    [childId, flush]
  );

  const pending = outbox.length;
  const pendingStars = useMemo(
    () => outbox.filter((item) => item.correct !== false).length,
    [outbox]
  );

  const value = useMemo(
    () => ({
      online,
      outbox,
      pending,
      pendingStars,
      syncing,
      revision,
      flush,
      recordAttempt,
    }),
    [online, outbox, pending, pendingStars, syncing, revision, flush, recordAttempt]
  );

  return <SyncContext.Provider value={value}>{children}</SyncContext.Provider>;
}

export function useSync() {
  const ctx = useContext(SyncContext);
  if (!ctx) throw new Error('useSync must be used inside SyncProvider');
  return ctx;
}