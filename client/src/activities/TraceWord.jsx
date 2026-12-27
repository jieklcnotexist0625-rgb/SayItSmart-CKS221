import { useEffect, useMemo, useRef, useState } from 'react';

function buildTiles(word) {
  const chars = Array.from((word || '').toLowerCase());
  const tiles = chars.map((char, id) => ({ id, char }));

  // Simple deterministic shuffle so tile order stays stable across renders.
  for (let i = tiles.length - 1; i > 0; i -= 1) {
    const j = (i * 7 + chars.length) % (i + 1);
    [tiles[i], tiles[j]] = [tiles[j], tiles[i]];
  }

  // Avoid showing a short word already spelled in exact order.
  if (tiles.length > 1 && tiles.every((t, idx) => t.char === chars[idx])) {
    tiles.reverse();
  }

  return tiles;
}

// Trace-word activity — child taps each letter of card.word in order to spell/trace it.
// Uses only the shared activity contract documented in registry.js.
// Non-punitive: wrong letters wiggle with "Almost! Try again." and no star is lost.
export default function TraceWord({ card, onPlay, onAttempt, busy }) {
  const letters = useMemo(() => Array.from((card.word || '').toLowerCase()), [card.word]);
  const tiles = useMemo(() => buildTiles(card.word), [card.word]);

  const [usedIds, setUsedIds] = useState([]);
  const [wrongId, setWrongId] = useState(null);
  const [tryAgain, setTryAgain] = useState(false);
  const wiggleTimer = useRef(null);

  useEffect(() => () => clearTimeout(wiggleTimer.current), []);

  const step = usedIds.length;

  async function handlePicture() {
    if (busy) return;
    await onPlay();
  }

  async function handleTile(tile) {
    if (busy || usedIds.includes(tile.id)) return;

    const expected = letters[step];
    if (tile.char === expected) {
      clearTimeout(wiggleTimer.current);
      setWrongId(null);
      setTryAgain(false);
      const nextUsed = [...usedIds, tile.id];
      setUsedIds(nextUsed);

      if (nextUsed.length === letters.length) {
        await onPlay();
        onAttempt({ correct: true });
      }
      return;
    }

    // Briefly clear and re-set so repeated taps on the same wrong letter wiggle again.
    clearTimeout(wiggleTimer.current);
    setWrongId(null);
    setTryAgain(true);
    requestAnimationFrame(() => {
      setWrongId(tile.id);
      wiggleTimer.current = setTimeout(() => setWrongId(null), 500);
    });
    onAttempt({ correct: false });
  }

  return (
    <div className="activity activity--trace">
      <p className="activity__prompt">Tap the letters in order to spell the word.</p>

      <button
        type="button"
        className="picture-card tap"
        onClick={handlePicture}
        aria-label="Hear the word"
      >
        <span className="picture-card__emoji" aria-hidden="true">
          {card.image}
        </span>
        <span className="picture-card__hint">Tap to hear the word</span>
      </button>

      <div
        role="group"
        aria-label="Spelled letters"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '0.6rem',
          margin: '0.35rem 0',
        }}
      >
        {letters.map((char, idx) => {
          const filled = idx < step;
          const active = idx === step;
          return (
            <span
              key={idx}
              aria-label={filled ? char : 'blank letter'}
              style={{
                display: 'inline-grid',
                placeItems: 'center',
                minWidth: '3.2rem',
                height: '3.6rem',
                padding: '0 0.5rem',
                borderRadius: '18px',
                border: active ? '4px dashed var(--sun-dark)' : '4px solid var(--line)',
                background: filled ? 'var(--mint-soft)' : active ? 'var(--sun-soft)' : 'var(--surface-warm)',
                fontSize: '2rem',
                fontWeight: 900,
                lineHeight: 1,
                textTransform: 'lowercase',
              }}
            >
              {filled ? char : ''}
            </span>
          );
        })}
      </div>

      <div
        role="group"
        aria-label="Letter choices"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '0.9rem',
          width: '100%',
          maxWidth: '560px',
        }}
      >
        {tiles.map((tile) => {
          const used = usedIds.includes(tile.id);
          return (
            <button
              key={tile.id}
              type="button"
              className={`btn btn--choice tap ${wrongId === tile.id ? 'is-wrong' : ''}`}
              onClick={() => handleTile(tile)}
              disabled={busy || used}
              aria-label={`Letter ${tile.char}`}
              style={{
                minWidth: '96px',
                fontSize: '2rem',
                opacity: used ? 0.35 : 1,
              }}
            >
              {tile.char}
            </button>
          );
        })}
      </div>

      {tryAgain && (
        <p className="gentle-feedback" role="status" aria-live="polite">
          Almost! Try again.
        </p>
      )}
    </div>
  );
}
