import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ChildHeader from '../components/ChildHeader.jsx';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import { speak } from '../lib/speech.js';

const ACTIVITY_LABEL = {
  flashcard: 'Flashcards',
  matching: 'Match the word',
  'listen-choose': 'Listen & choose',
};

// WP1 — Pack list. One action: tap a pack.
// WP2 (Chiew Yee Fan) adds audio pre-loading here when the pack list opens.
// WP3 (Gabriel Gan) adds the offline cache fallback + sync pill to the header.
export default function Packs() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [packs, setPacks] = useState([]);
  const [stars, setStars] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [packRes, summary] = await Promise.all([api.get('/api/packs'), api.get('/api/attempts/mine')]);
      setPacks(packRes.packs);
      setStars(summary.totals?.stars ?? 0);
      setError('');
    } catch (err) {
      setError(err.message || 'Could not load the activity packs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="child-shell">
      <ChildHeader stars={stars} />
      <main className="child-main">
        <section className="hello">
          <h1 className="hello__title">Hello, {user?.displayName}! 👋</h1>
          <p className="hello__sub">Which pack shall we play?</p>
          <button
            type="button"
            className="btn btn--ghost tap speak-btn"
            onClick={() => speak(`Hello ${user?.displayName}. Which pack shall we play? Tap a picture.`)}
          >
            <span aria-hidden="true">🔊</span> Hear the question
          </button>
        </section>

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
