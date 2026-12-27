import { useState } from 'react';

// Flashcard activity — tap the picture to hear the word, replay/slow, then "I said it!".
// Implements the shared activity contract documented in registry.js.
export default function Flashcard({ card, onPlay, onAttempt, busy }) {
  const [heard, setHeard] = useState(false);

  async function handlePicture() {
    if (busy) return;
    setHeard(true);
    await onPlay();
  }

  return (
    <div className="activity activity--flashcard">
      <p className="activity__prompt">Tap the picture to hear the word.</p>

      <button
        type="button"
        className="picture-card tap"
        onClick={handlePicture}
        aria-label={`${card.word}. Tap to hear the word.`}
      >
        <span className="picture-card__emoji" aria-hidden="true">
          {card.image}
        </span>
        <span className="picture-card__hint">{heard ? 'Tap again to hear it 🔁' : 'Tap me! 👆'}</span>
      </button>

      <p className="activity__word">{card.word}</p>

      <div className="activity__actions">
        <button
          type="button"
          className="btn btn--ghost tap"
          onClick={() => {
            if (!busy) onPlay();
          }}
          aria-label="Hear the word again"
        >
          <span aria-hidden="true">🔁</span> Replay
        </button>
        <button
          type="button"
          className="btn btn--ghost tap"
          onClick={() => {
            if (!busy) onPlay({ rate: 0.7 });
          }}
          aria-label="Hear the word slowly"
        >
          <span aria-hidden="true">🐢</span> Slow
        </button>
      </div>

      <button
        type="button"
        className="btn btn--sun btn--wide tap"
        onClick={() => {
          if (!busy) onAttempt({ correct: true });
        }}
        disabled={busy}
      >
        <span aria-hidden="true">🗣️</span> I said it!
      </button>
    </div>
  );
}
