// The SayIt Smart wordmark: a speech bubble with three dots + the name.
export default function Brand({ to = '/', className = '' }) {
  return (
    <span className={`brand ${className}`}>
      <span className="brand__mark" aria-hidden="true">
        <svg viewBox="0 0 64 64" width="44" height="44" role="presentation">
          <rect x="4" y="6" width="56" height="42" rx="18" fill="#0E7C6B" />
          <path d="M20 44 L18 58 L34 46 Z" fill="#0E7C6B" />
          <circle cx="20" cy="27" r="5" fill="#FFF6E5" />
          <circle cx="32" cy="27" r="5" fill="#FFC94D" />
          <circle cx="44" cy="27" r="5" fill="#FFF6E5" />
        </svg>
      </span>
      <span className="brand__name">
        SayIt<span className="brand__accent">Smart</span>
      </span>
    </span>
  );
}
