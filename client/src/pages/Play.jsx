import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ChildHeader from '../components/ChildHeader.jsx';
import StarBurst from '../components/StarBurst.jsx';
import ActivityRenderer from '../activities/ActivityRenderer.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSync } from '../context/SyncContext.jsx';
import { fetchCards, fetchMySummary } from '../lib/data.js';
import { speakPrompt, stopSpeaking } from '../lib/speech.js';
import { CHIME_SRC, playChime, playFromTap } from '../audio/player.js';
import { preloadClips } from '../audio/preload.js';
import { recordTrial } from '../lib/trials.js';

// WP1 — the card (play) screen. One action at a time: hear the word, say it, get a star.
//
// This is the leader's skeleton. Three owners grow it on their branches:
//   WP2 (Chiew Yee Fan)  : replace the naive `new Audio()` below with the pre-loaded clip player
//                          and measure tap -> sound (performance.mark + trials + latency chip).
//   WP3 (Gabriel Gan)    : replace the direct POST with the durable IndexedDB outbox + sync queue,
//                          and show the sync pill / offline state.
//   WP4 (Lim Zhi Ying)   : ActivityRenderer becomes a registry lookup so any activityType renders.
export default function Play() {
  const { packId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const childId = user?.childId ?? user?.id ?? 'me';
  const { online, pendingStars, revision, recordAttempt } = useSync();

  const [pack, setPack] = useState(null);
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fromCache, setFromCache] = useState(false);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [earned, setEarned] = useState(0);
  const [serverStars, setServerStars] = useState(0);
  const [lastLatencyMs, setLastLatencyMs] = useState(null);

  const advanceTimer = useRef(null);
  const lastLatencyRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCards(packId);
      setPack(data.pack);
      setCards(data.cards);
      setFromCache(Boolean(data.fromCache));
      setIndex(0);
      setEarned(0);
    } catch (err) {
      setError(err.message || 'Could not open this pack.');
    } finally {
      setLoading(false);
    }
  }, [packId]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    fetchMySummary(childId)
      .then((s) => setServerStars(s.totals?.stars ?? 0))
      .catch(() => {});
  }, [childId, revision]);

  useEffect(
    () => () => {
      clearTimeout(advanceTimer.current);
      stopSpeaking();
    },
    []
  );

  const card = cards[index];

  useEffect(() => {
    lastLatencyRef.current = null;
    setLastLatencyMs(null);
  }, [card?.id]);

  useEffect(() => {
    if (cards.length === 0) return;
    preloadClips([...cards.map((c) => c.audioFile).filter(Boolean), CHIME_SRC]);
  }, [cards]);

  async function handlePlay(opts = {}) {
    if (!card) return;
    const rate = opts.rate || 1;
    try {
      const latencyMs = await playFromTap(card.id, card.audioFile, { rate });
      lastLatencyRef.current = latencyMs;
      setLastLatencyMs(latencyMs);
      if (rate === 1) {
        recordTrial({ cardId: card.id, word: card.word, latencyMs });
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        console.warn('[SayIt] could not play clip:', err?.message);
      }
    }
  }

  async function handleAttempt({ correct }) {
    if (!card || busy) return;

    // WP3: record to IndexedDB outbox first, sync in background.
    await recordAttempt({
      card,
      packId: pack?.id ?? Number(packId),
      correct,
      latencyMs: lastLatencyRef.current,
    });

    if (!correct) {
      speakPrompt('almost');
      return;
    }

    // Reward: star + chime, then move to the next card.
    setBusy(true);
    setEarned((n) => n + 1);
    await playChime();
    speakPrompt('wellDone');

    const isLast = index >= cards.length - 1;
    clearTimeout(advanceTimer.current);
    advanceTimer.current = setTimeout(() => {
      if (isLast) {
        navigate('/stars', { state: { earned: earned + 1, packTitle: pack?.title }, replace: true });
        return;
      }
      setIndex((i) => i + 1);
      setBusy(false);
    }, 1500);
  }

  const stars = serverStars + pendingStars;

  return (
    <div className="child-shell">
      <ChildHeader stars={stars} />

      <main className="child-main play-main">
        <div className="play-top">
          <Link to="/packs" className="btn btn--ghost tap play-back" aria-label="Back to the packs">
            <span aria-hidden="true">←</span> Packs
          </Link>
          {pack && (
            <h1 className="play-title">
              <span className="play-title__emoji" aria-hidden="true">
                {pack.emoji}
              </span>
              <span>{pack.title}</span>
            </h1>
          )}
          {cards.length > 0 && (
            <p className="play-progress" aria-live="polite">
              Card {Math.min(index + 1, cards.length)} of {cards.length}
            </p>
          )}
        </div>

        {cards.length > 0 && (
          <div className="progress-dots" aria-hidden="true">
            {cards.map((c, i) => (
              <span key={c.id} className={`progress-dot ${i < index ? 'is-done' : ''} ${i === index ? 'is-now' : ''}`} />
            ))}
          </div>
        )}

        {(!online || fromCache) && (
          <p className="notice" role="status">
            📴 Offline mode — your stars are saved on this tablet and will sync automatically.
          </p>
        )}

        {error && (
          <p className="notice notice--warn" role="alert">
            {error}
          </p>
        )}
        {loading && <p className="notice">Getting the cards ready…</p>}

        {!loading && !error && card && (
          <section className="card play-card" aria-label={`${pack?.title} card ${index + 1}`}>
            <ActivityRenderer card={card} onPlay={handlePlay} onAttempt={handleAttempt} busy={busy} />
          </section>
        )}

        {lastLatencyMs !== null && (
          <p className="latency-chip" role="status" aria-live="polite">
            ⚡ tap → sound {lastLatencyMs} ms
          </p>
        )}
      </main>

      <StarBurst show={busy} message="You did it!" stars={1} />
    </div>
  );
}
