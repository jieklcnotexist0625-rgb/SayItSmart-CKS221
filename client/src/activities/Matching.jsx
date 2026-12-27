import { useEffect, useRef, useState } from 'react';

// Matching activity — big picture + 3 word buttons from card.meta.options.
// Non-punitive: wrong picks gently wiggle and show "Almost! Try again." without losing stars.
export default function Matching({ card, onPlay, onAttempt, busy }) {
  const [wrongWord, setWrongWord] = useState(null);
  const [tryAgain, setTryAgain] = useState(false);
  const wiggleTimer = useRef(null);

  useEffect(() => () => clearTimeout(wiggleTimer.current), []);

  const options = Array.isArray(card.meta?.options) ? card.meta.options : [];

  async function handlePick(option) {
    if (busy) return;

    if (option === card.word) {
      clearTimeout(wiggleTimer.current);
      setWrongWord(null);
      setTryAgain(false);
      await onPlay();
      onAttempt({ correct: true });
      return;
    }

    // Briefly clear and re-set so repeated taps on the same wrong word wiggle again.
    clearTimeout(wiggleTimer.current);
    setWrongWord(null);
    setTryAgain(true);
    requestAnimationFrame(() => {
      setWrongWord(option);
      wiggleTimer.current = setTimeout(() => setWrongWord(null), 500);
    });
    onAttempt({ correct: false });
  }

  return (
    <div className="activity activity--matching">
      <p className="activity__prompt">Pick the word that matches the picture.</p>

      <div className="picture-card picture-card--still" role="img" aria-label="Picture to match">
        <span className="picture-card__emoji" aria-hidden="true">
          {card.image}
        </span>
      </div>

      <div className="choice-grid" role="group" aria-label="Word choices">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            className={`btn btn--choice tap ${wrongWord === option ? 'is-wrong' : ''}`}
            onClick={() => handlePick(option)}
            disabled={busy}
          >
            {option}
          </button>
        ))}
      </div>

      {tryAgain && (
        <p className="gentle-feedback" role="status" aria-live="polite">
          Almost! Try again.
        </p>
      )}
    </div>
  );
}
