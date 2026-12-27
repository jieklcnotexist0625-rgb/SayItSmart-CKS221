// Activity registry — single map of activityType -> React component.
// Adding a new activity type takes one component file plus one entry below.
//
// Shared contract every registered activity component must implement:
//   props.card                   { id, packId, word, image, audioFile, activityType, meta }
//   props.onPlay(opts?)          plays the card's clip; opts = { rate }  (1 normal, 0.7 slow)
//   props.onAttempt({ correct }) reports ONE completed attempt; the player rewards correct:true
//   props.busy                   true while the reward overlay is showing — ignore taps
import Flashcard from './Flashcard.jsx';
import Matching from './Matching.jsx';
import ListenChoose from './ListenChoose.jsx';
import TraceWord from './TraceWord.jsx';

export const ACTIVITIES = {
  flashcard: Flashcard,
  matching: Matching,
  'listen-choose': ListenChoose,
  'trace-word': TraceWord,
};

export function getActivity(type) {
  return Object.prototype.hasOwnProperty.call(ACTIVITIES, type)
    ? ACTIVITIES[type]
    : undefined;
}
