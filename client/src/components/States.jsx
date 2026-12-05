export function Loading({ label = 'Loading…' }) {
  return (
    <div className="state" role="status">
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function SkeletonGrid({ count = 12 }) {
  return (
    <div className="grid" role="status" aria-label="Searching">
      {Array.from({ length: count }).map((_, i) => (
        <div className="skeleton" key={i} aria-hidden="true">
          <div className="skeleton__poster" />
          <div className="skeleton__line" />
          <div className="skeleton__line skeleton__line--short" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  const message =
    error?.graphQLErrors?.[0]?.message ||
    error?.message ||
    'Something went wrong. Please try again.';

  return (
    <div className="state state--error" role="alert">
      <p className="state__title">That didn’t load</p>
      <p className="muted">{message}</p>
      {onRetry && (
        <button className="btn btn--ghost" onClick={() => onRetry()}>
          Try again
        </button>
      )}
    </div>
  );
}

export function Empty({ title, text, children }) {
  return (
    <div className="state">
      <svg className="state__icon" width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4" />
      </svg>
      <p className="state__title">{title}</p>
      {text && <p className="muted">{text}</p>}
      {children}
    </div>
  );
}
