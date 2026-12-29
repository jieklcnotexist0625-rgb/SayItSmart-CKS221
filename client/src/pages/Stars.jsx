import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import ChildHeader from '../components/ChildHeader.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSync } from '../context/SyncContext.jsx';
import { fetchMySummary } from '../lib/data.js';

const BADGES = [
  { id: 'first', emoji: '🌟', label: 'First star', need: 1 },
  { id: 'five', emoji: '🚀', label: '5 stars', need: 5 },
  { id: 'ten', emoji: '🏆', label: '10 stars', need: 10 },
  { id: 'twenty', emoji: '👑', label: '20 stars', need: 20 },
];

// WP1 — star display. Stars are never revoked: a star is a correct attempt.
// WP3 (Gabriel Gan) adds the offline cache + stars still waiting in the outbox.
export default function Stars() {
  const { user } = useAuth();
  const childId = user?.childId ?? user?.id ?? 'me';
  const { outbox, pendingStars, revision } = useSync();
  const location = useLocation();
  const earned = location.state?.earned ?? 0;
  const packTitle = location.state?.packTitle;

  const [summary, setSummary] = useState({ totals: { stars: 0, attempts: 0 }, recent: [] });
  const [fromCache, setFromCache] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchMySummary(childId)
      .then((data) => {
        if (!cancelled) {
          setSummary(data);
          setFromCache(Boolean(data.fromCache));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [childId, revision]);

  const total = (summary.totals?.stars ?? 0) + pendingStars;

  const pendingCards = [...outbox]
    .reverse()
    .filter((a) => a.correct !== false)
    .map((a) => ({ key: a.clientAttemptId, emoji: a.image || '⭐', word: a.word || 'Card' }));

  const serverCards = (summary.recent || [])
    .filter((a) => a.correct)
    .map((a) => ({ key: a.id, emoji: a.image, word: a.word }));

  const recentStars = [...pendingCards, ...serverCards].slice(0, 12);

  return (
    <div className="child-shell">
      <ChildHeader stars={total} />
      <main className="child-main stars-main">
        {earned > 0 && (
          <p className="finish-banner" role="status">
            🎉 You finished {packTitle ? `${packTitle}` : 'the pack'}! You earned {earned} new star{earned > 1 ? 's' : ''}.
          </p>
        )}

        {fromCache && (
          <p className="notice" role="status">
            📴 Showing saved stars from this tablet (offline).
          </p>
        )}

        <section className="card stars-hero" aria-labelledby="stars-title">
          <div className="stars-hero__big" aria-hidden="true">
            ⭐
          </div>
          <h1 id="stars-title" className="stars-hero__title">
            {total} star{total === 1 ? '' : 's'}!
          </h1>
          <p className="stars-hero__sub">
            {total === 0
              ? 'Finish a card to earn your first star.'
              : `Great job, ${user?.displayName}! Every star is yours to keep.`}
          </p>
        </section>

        <section className="badges" aria-label="Badges earned">
          {BADGES.map((b) => {
            const unlocked = total >= b.need;
            return (
              <div
                key={b.id}
                className={`badge ${unlocked ? 'is-unlocked' : ''}`}
                aria-label={`${b.label}: ${unlocked ? 'earned' : 'not yet'}`}
              >
                <span className="badge__emoji" aria-hidden="true">
                  {unlocked ? b.emoji : '🔒'}
                </span>
                <span className="badge__label">{b.label}</span>
              </div>
            );
          })}
        </section>

        <section className="stars-recent" aria-labelledby="recent-title">
          <h2 id="recent-title" className="section-title">
            My star cards
          </h2>
          {recentStars.length === 0 ? (
            <p className="notice">Your star cards will appear here.</p>
          ) : (
            <ul className="star-cards">
              {recentStars.map((item) => (
                <li key={item.key} className="star-card">
                  <span className="star-card__emoji" aria-hidden="true">
                    {item.emoji}
                  </span>
                  <span className="star-card__word">{item.word}</span>
                  <span className="star-card__star" aria-hidden="true">
                    ⭐
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="row row--center">
          <Link to="/packs" className="btn btn--teal tap">
            <span aria-hidden="true">←</span> Back to packs
          </Link>
        </div>
      </main>
    </div>
  );
}
