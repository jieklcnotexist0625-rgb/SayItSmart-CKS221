import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import Brand from '../components/Brand.jsx';
import { api } from '../api/client.js';
import { homeFor, useAuth } from '../context/AuthContext.jsx';
import { primeNarrator, speakPrompt, speakSymbol } from '../lib/speech.js';
import { cacheGet, cacheSet } from '../offline/db.js';

// The six pictures on the PIN pad — same order as PIN_SYMBOLS in server/db/seed.js.
// A child's PIN is three taps in order, e.g. Aisyah = apple, star, cat = "0-2-3".
export const PIN_SYMBOLS = [
  { emoji: '🍎', name: 'apple' },
  { emoji: '🍌', name: 'banana' },
  { emoji: '⭐', name: 'star' },
  { emoji: '🐱', name: 'cat' },
  { emoji: '☀️', name: 'sun' },
  { emoji: '⚽', name: 'ball' },
];
const PIN_LENGTH = 3;

// WP1 — sign-in. Children use a picture PIN; staff, parents and administrators use a password.
export default function SignIn() {
  const { user, loginWithPassword, loginWithPicturePin } = useAuth();
  const navigate = useNavigate();

  const [children, setChildren] = useState([]);
  const [step, setStep] = useState('who'); // 'who' -> pick avatar, 'pin' -> tap the pictures
  const [child, setChild] = useState(null);
  const [pin, setPin] = useState([]);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [adultError, setAdultError] = useState('');
  const [adultBusy, setAdultBusy] = useState(false);

    useEffect(() => {
    primeNarrator();
    let cancelled = false;
    api
      .get('/api/auth/children', { token: null })
      .then((data) => {
        if (!cancelled) {
          setChildren(data.children);
          void cacheSet('children', data.children);
        }
      })
      .catch(async () => {
        const cached = await cacheGet('children');
        if (!cancelled && Array.isArray(cached)) {
          setChildren(cached);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (user) return <Navigate to={homeFor(user.role)} replace />;

  function pickChild(c) {
    setChild(c);
    setPin([]);
    setError('');
    setStep('pin');
    speakPrompt('helloChild', c.displayName);
  }

  async function submitPin(sequence) {
    setSubmitting(true);
    setError('');
    try {
      const loggedIn = await loginWithPicturePin(child.id, sequence.join('-'));
      speakPrompt('wellDoneChild', loggedIn.displayName);
      navigate(homeFor(loggedIn.role), { replace: true });
    } catch (err) {
      setError(err.message || 'That is not quite right. Let’s try again.');
      setShake(true);
      setPin([]);
      speakPrompt('tryAgain');
      setTimeout(() => setShake(false), 600);
    } finally {
      setSubmitting(false);
    }
  }

  function tapSymbol(index) {
    if (submitting) return;
    if (pin.length === 0) speakSymbol(PIN_SYMBOLS[index].name);
    const next = [...pin, index];
    setPin(next);
    if (next.length === PIN_LENGTH) submitPin(next);
  }

  async function handleAdultLogin(e) {
    e.preventDefault();
    setAdultError('');
    setAdultBusy(true);
    try {
      const loggedIn = await loginWithPassword(username, password);
      navigate(homeFor(loggedIn.role), { replace: true });
    } catch (err) {
      setAdultError(err.message || 'Sign in failed.');
    } finally {
      setAdultBusy(false);
    }
  }

  return (
    <main className="signin">
      <header className="signin__hero">
        <Brand />
        <p className="signin__tagline">Look. Listen. Say it!</p>
        <p className="signin__blurb">Picture flashcards that speak — made for little learners at PPDK.</p>
      </header>

      <div className="signin__grid">
        {/* ---------- Child: picture PIN ---------- */}
        <section className="card signin__card signin__card--child" aria-labelledby="child-login-title">
          {step === 'who' && (
            <>
              <h1 id="child-login-title" className="signin__title">
                Who is learning today?
              </h1>
              <p className="signin__hint">Tap your picture.</p>
              <button
                type="button"
                className="btn btn--ghost tap speak-btn"
                onClick={() => speakPrompt('who')}
              >
                <span aria-hidden="true">🔊</span> Hear the question
              </button>

              <div className="avatar-grid">
                {children.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="avatar-pick tap"
                    onClick={() => pickChild(c)}
                    aria-label={`I am ${c.displayName}`}
                  >
                    <span className="avatar-pick__emoji" aria-hidden="true">
                      {c.avatar}
                    </span>
                    <span className="avatar-pick__name">{c.displayName}</span>
                  </button>
                ))}
                {children.length === 0 && (
                  <p className="signin__hint">
                    The tablet cannot reach the learning server yet. Ask a grown-up to check the connection.
                  </p>
                )}
              </div>
            </>
          )}

          {step === 'pin' && child && (
            <div className={shake ? 'shake' : ''}>
              <div className="pin-head">
                <button
                  type="button"
                  className="btn btn--ghost tap"
                  onClick={() => {
                    setStep('who');
                    setPin([]);
                    setError('');
                  }}
                  aria-label="Back to choose another child"
                >
                  <span aria-hidden="true">←</span> Back
                </button>
                <div className="pin-head__child">
                  <span className="pin-head__avatar" aria-hidden="true">
                    {child.avatar}
                  </span>
                  <span>{child.displayName}</span>
                </div>
              </div>

              <h1 id="child-login-title" className="signin__title">
                Tap your 3 pictures
              </h1>

              <div className="pin-dots" role="status" aria-label={`${pin.length} of ${PIN_LENGTH} pictures chosen`}>
                {Array.from({ length: PIN_LENGTH }).map((_, i) => (
                  <span key={i} className={`pin-dot ${i < pin.length ? 'is-filled' : ''}`} aria-hidden="true">
                    {i < pin.length ? PIN_SYMBOLS[pin[i]].emoji : '•'}
                  </span>
                ))}
              </div>

              <button
                type="button"
                className="btn btn--ghost tap speak-btn"
                onClick={() => speakPrompt('pin')}
              >
                <span aria-hidden="true">🔊</span> Hear the instruction
              </button>

              <div className="pin-pad" role="group" aria-label="Picture PIN pad">
                {PIN_SYMBOLS.map((s, i) => (
                  <button
                    key={s.name}
                    type="button"
                    className="pin-key tap"
                    onClick={() => tapSymbol(i)}
                    disabled={submitting}
                    aria-label={s.name}
                  >
                    <span aria-hidden="true">{s.emoji}</span>
                  </button>
                ))}
              </div>

              {error && (
                <p className="form-error" role="alert">
                  {error}
                </p>
              )}
            </div>
          )}
        </section>

        {/* ---------- Grown-ups: username + password ---------- */}
        <section className="card signin__card signin__card--adult" aria-labelledby="adult-login-title">
          <h2 id="adult-login-title" className="signin__title signin__title--adult">
            Grown-ups
          </h2>
          <p className="signin__hint">Teachers, parents and administrators sign in here.</p>

          <form className="form" onSubmit={handleAdultLogin}>
            <label className="field">
              <span className="field__label">Username</span>
              <input
                className="input"
                type="text"
                name="username"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span className="field__label">Password</span>
              <input
                className="input"
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </label>
            {adultError && (
              <p className="form-error" role="alert">
                {adultError}
              </p>
            )}
            <button type="submit" className="btn btn--teal" disabled={adultBusy}>
              {adultBusy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
          <p className="signin__note">Demo accounts are listed in README.md.</p>
        </section>
      </div>
    </main>
  );
}
