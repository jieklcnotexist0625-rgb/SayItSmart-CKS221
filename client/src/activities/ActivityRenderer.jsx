import { useState } from 'react';

// SKELETON placeholder — owner: Lim Zhi Ying (WP4, branch wp4-modularity).
//
// Right now this file draws ONE hard-coded activity (a flashcard) so the WP1 learning loop
// can be demonstrated. Your job: turn this into a registry lookup
// (activityType -> component) and move the activity into src/activities/<Name>.jsx.
//
// Shared contract every activity must implement:
//   props.card                 card descriptor from GET /api/packs/:id/cards
//                              { id, packId, word, image, audioFile, activityType, meta }
//   props.onPlay(opts?)        plays the card's clip; opts = { rate } (1 normal, 0.7 slow)
//   props.onAttempt({correct}) reports ONE completed attempt; the player rewards correct:true
//   props.busy                 true while the reward overlay is showing
export default function ActivityRenderer({ card, onPlay, onAttempt, busy }) {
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
        <button type="button" className="btn btn--ghost tap" onClick={() => onPlay()} aria-label="Hear the word again">
          <span aria-hidden="true">🔁</span> Replay
        </button>
        <button
          type="button"
          className="btn btn--ghost tap"
          onClick={() => onPlay({ rate: 0.7 })}
          aria-label="Hear the word slowly"
        >
          <span aria-hidden="true">🐢</span> Slow
        </button>
      </div>

      <button
        type="button"
        className="btn btn--sun btn--wide tap"
        onClick={() => onAttempt({ correct: true })}
        disabled={busy}
      >
        <span aria-hidden="true">🗣️</span> I said it!
      </button>
    </div>
  );
}
