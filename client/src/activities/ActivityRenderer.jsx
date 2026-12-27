import { getActivity } from './registry.js';

// Looks up card.activityType in the registry and renders the matching activity component.
// Shared contract documented in src/activities/registry.js.
export default function ActivityRenderer({ card, onPlay, onAttempt, busy }) {
  const Activity = getActivity(card?.activityType);

  if (!Activity) {
    return (
      <div className="activity activity--unknown" role="status">
        <p className="picture-card__emoji" aria-hidden="true">
          🧩
        </p>
        <p className="activity__prompt">This activity isn&apos;t ready yet.</p>
        <p className="notice">
          We couldn&apos;t find activity type <strong>{card?.activityType || 'unknown'}</strong>.
        </p>
      </div>
    );
  }

  return <Activity key={card.id} card={card} onPlay={onPlay} onAttempt={onAttempt} busy={busy} />;
}
