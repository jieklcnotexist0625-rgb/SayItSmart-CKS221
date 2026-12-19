// Reward overlay shown after a correct attempt. Non-punitive: only success is celebrated.
export default function StarBurst({ show, message = 'You did it!', stars = 1 }) {
  if (!show) return null;
  return (
    <div className="star-burst" role="status" aria-live="assertive">
      <div className="star-burst__card">
        <div className="star-burst__stars" aria-hidden="true">
          {Array.from({ length: stars }).map((_, i) => (
            <span key={i} className="star-burst__star">
              ⭐
            </span>
          ))}
        </div>
        <p className="star-burst__message">{message}</p>
        <p className="star-burst__sub">
          +{stars} star{stars > 1 ? 's' : ''}
        </p>
      </div>
    </div>
  );
}
