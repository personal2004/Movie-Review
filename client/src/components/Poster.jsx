import { useState } from 'react';

// A stable hue per title, so posters without artwork still look distinct
const hueFor = (s = '') => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

export default function Poster({ src, title, className = '' }) {
  const [failed, setFailed] = useState(false);
  const hasPoster = src && src !== 'N/A' && !failed;

  return (
    <div className={`poster ${hasPoster ? '' : 'poster--fallback'} ${className}`}>
      {hasPoster ? (
        <img src={src} alt={`${title} poster`} loading="lazy" onError={() => setFailed(true)} />
      ) : (
        <div className="poster-art" style={{ '--h': hueFor(title) }} role="img" aria-label={`${title} – no poster available`}>
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="m10 9 5 3-5 3V9Z" fill="currentColor" />
          </svg>
          <span className="poster-art__title">{title || 'Untitled'}</span>
          <span className="poster-art__caption">No poster available</span>
        </div>
      )}
    </div>
  );
}
