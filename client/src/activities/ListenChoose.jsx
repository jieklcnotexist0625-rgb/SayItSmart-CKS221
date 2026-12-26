import { useEffect, useRef, useState } from 'react';

// Listen & Choose activity — "Hear the word" button + 3 picture buttons from card.meta.options.
// Each option in card.meta.options has shape { word, image }.
// Non-punitive: wrong picks gently wiggle and show "Almost! Try again." without losing stars.
export default function ListenChoose({ card, onPlay, onAttempt, busy }) {
  const [wrongWord, setWrongWord] = useState(null);
  const [tryAgain, setTryAgain] = useState(false);
  const wiggleTimer = useRef(null);

  useEffect(() => () => clearTimeout(wiggleTimer.current), []);

  const options = Array.isArray(card.meta?.options) ? card.meta.options : [];

  async function handleHear(opts) {
    if (busy) return;
    await onPlay(opts);
  }

  async function handlePick(option) {
    if (busy) return;

    if (option.word === card.word) {
      clearTimeout(wiggleTimer.current);
      setWrongWord(null);
      setTryAgain(false);
      await onPlay();
      onAttempt({ correct: true });
      return;
    }

    // Briefly clear and re-set so repeated taps on the same wrong picture wiggle again.
    clearTimeout(wiggleTimer.current);
    setWrongWord(null);
    setTryAgain(true);
    requestAnimationFrame(() => {
      setWrongWord(option.word);
      wiggleTimer.current = setTimeout(() => setWrongWord(null), 500);
    });
    onAttempt({ correct: false });
  }

  return (
    <div className="activity activity--listen">
      <p className="activity__prompt">Listen, then pick the right picture.</p>

      <div className="activity__actions">
        <button
          type="button"
          className="btn btn--sun btn--hear tap"
          onClick={() => handleHear()}
          disabled={busy}
        >
          <span aria-hidden="true">🔊</span> Hear the word
        </button>
        <button
          type="button"
          className="btn btn--ghost tap"
          onClick={() => handleHear({ rate: 0.7 })}
          disabled={busy}
          aria-label="Hear the word slowly"
        >
          <span aria-hidden="true">🐢</span> Slow
        </button>
      </div>

      <div className="choice-grid choice-grid--pictures" role="group" aria-label="Picture choices">
        {options.map((option) => (
          <button
            key={option.word}
            type="button"
            className={`picture-choice tap ${wrongWord === option.word ? 'is-wrong' : ''}`}
            onClick={() => handlePick(option)}
            disabled={busy}
            aria-label={option.word}
          >
            <span aria-hidden="true">{option.image}</span>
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
