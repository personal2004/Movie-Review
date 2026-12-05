import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { useWatchlist } from '../hooks/useWatchlist';

export default function WatchlistButton({ imdbID, variant = 'icon' }) {
  const { user } = useAuth();
  const { has, add, remove, busy } = useWatchlist();
  const { openDrawer, toast } = useUI();
  const navigate = useNavigate();
  const location = useLocation();
  const inList = has(imdbID);

  const onClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast('Please log in to save movies to your watchlist', 'info');
      navigate('/login', { state: { from: location.pathname + location.search } });
      return;
    }
    try {
      if (inList) {
        await remove(imdbID);
        toast('Removed from watchlist');
      } else {
        await add(imdbID);
        openDrawer(); // slide the drawer in; the current page stays visible
        toast('Added to your watchlist', 'success');
      }
    } catch (err) {
      toast(err.graphQLErrors?.[0]?.message || err.message, 'error');
    }
  };

  const label = inList ? 'Saved. Click to remove from watchlist' : 'Add to watchlist';

  if (variant === 'full') {
    return (
      <button className={`btn ${inList ? 'btn--active' : ''}`} onClick={onClick} disabled={busy}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill={inList ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
        </svg>
        {inList ? 'Saved to watchlist' : 'Add to watchlist'}
      </button>
    );
  }
  return (
    <button
      className={`fav-btn ${inList ? 'fav-btn--active' : ''}`}
      onClick={onClick}
      disabled={busy}
      aria-label={label}
      title={label}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill={inList ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
        <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
      </svg>
    </button>
  );
}
