import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ChildHeader from '../components/ChildHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSync } from '../context/SyncContext.jsx';
import { fetchCards, fetchMySummary, fetchPacks } from '../lib/data.js';
import { speakPrompt } from '../lib/speech.js';
import { CHIME_SRC } from '../audio/player.js';
import { preloadClips } from '../audio/preload.js';

const ACTIVITY_LABEL = {
  flashcard: 'Flashcards',
  matching: 'Match the word',
  'listen-choose': 'Listen & choose',
};

// WP1 — pack list. One action: tap a pack.
// WP2 (Chiew Yee Fan) adds audio pre-loading here when the pack list opens.
// WP3 (Gabriel Gan) adds the offline cache fallback + sync pill to the header.
export default function Packs() {
  const { user } = useAuth();
  const childId = user?.childId ?? user?.id ?? 'me';
  const { pendingStars, revision } = useSync();
  const navigate = useNavigate();

  const [packs, setPacks] = useState([]);
  const [stars, setStars] = useState(0);
  const [fromCache, setFromCache] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [soundProgress, setSoundProgress] = useState({ done: 0, total: 0 });

  const load = useCallback(async () => {
    try {
      const [packRes, summary] = await Promise.all([fetchPacks(), fetchMySummary(childId)]);
      setPacks(packRes.packs);
      setStars(summary.totals?.stars ?? 0);
      setFromCache(Boolean(packRes.fromCache || summary.fromCache));
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load the activity packs.');
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    load();
  }, [load, revision]);

  useEffect(() => {
    if (packs.length === 0) return;
    let cancelled = false;

    (async () => {
      const cardLists = await Promise.all(
        packs.map((p) =>
          fetchCards(p.id)
            .then((r) => r.cards || [])
            .catch(() => [])
        )
      );
      if (cancelled) return;

      const sources = [...cardLists.flat().map((c) => c.audioFile).filter(Boolean), CHIME_SRC];
      await preloadClips(sources, ({ done, total }) => {
        if (!cancelled) setSoundProgress({ done, total });
      });
    })();

    return () => {
      cancelled = true;
    };
  }, [packs]);

  return (
    <div className="child-shell">
      <ChildHeader stars={stars + pendingStars} />
      <main className="child-main">
        <section className="hello">
          <h1 className="hello__title">Hello, {user?.displayName}! 👋</h1>
          <p className="hello__sub">Which pack shall we play?</p>
          <button
            type="button"
            className="btn btn--ghost tap speak-btn"
            onClick={() => speakPrompt('whichPack', user?.displayName)}
          >
            <span aria-hidden="true">🔊</span> Hear the question
          </button>
        </section>

        <p className="sounds-status" role="status" aria-live="polite">
          {soundProgress.total > 0
            ? soundProgress.done < soundProgress.total
              ? `🎧 Getting sounds ready… ${soundProgress.done}/${soundProgress.total}`
              : '🎧 All sounds are ready'
            : ''}
        </p>

        {fromCache && (
          <p className="notice" role="status">
            📴 Showing saved packs from this tablet (offline).
          </p>
        )}

        {error && (
          <p className="notice notice--warn" role="alert">
            {error}
          </p>
        )}

        {loading ? (
          <p className="notice">Loading packs…</p>
        ) : (
          <ul className="pack-grid">
            {packs.map((pack) => (
              <li key={pack.id}>
                <button
                  type="button"
                  className={`pack-card pack-card--${pack.accent} tap`}
                  onClick={() => navigate(`/play/${pack.id}`)}
                  aria-label={`${pack.title}. ${pack.subtitle}. ${pack.cardCount} cards.`}
                >
                  <span className="pack-card__emoji" aria-hidden="true">
                    {pack.emoji}
                  </span>
                  <span className="pack-card__title">{pack.title}</span>
                  <span className="pack-card__sub">{pack.subtitle}</span>
                  <span className="pack-card__meta">
                    <span className="chip">{pack.cardCount} cards</span>
                    {(pack.activityTypes || []).map((t) => (
                      <span key={t} className="chip chip--soft">
                        {ACTIVITY_LABEL[t] || t}
                      </span>
                    ))}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="row row--center">
          <Link to="/stars" className="btn btn--sun tap">
            <span aria-hidden="true">⭐</span> My stars
          </Link>
        </div>
      </main>
    </div>
  );
}