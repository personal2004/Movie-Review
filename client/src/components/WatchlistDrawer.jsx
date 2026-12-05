import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useUI } from '../context/UIContext';
import { useAuth } from '../context/AuthContext';
import { useWatchlist } from '../hooks/useWatchlist';
import { Loading, ErrorState, Empty } from './States';
import Poster from './Poster';

export default function WatchlistDrawer() {
  const { drawerOpen, closeDrawer, toast } = useUI();
  const { user } = useAuth();
  const { items, count, loading, error, refetch, remove, busy } = useWatchlist();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => e.key === 'Escape' && closeDrawer();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, closeDrawer]);

  const onRemove = async (imdbID) => {
    try {
      await remove(imdbID);
      toast('Removed from watchlist');
    } catch (err) {
      toast(err.graphQLErrors?.[0]?.message || err.message, 'error');
    }
  };

  return (
    <>
      <div className={`overlay ${drawerOpen ? 'overlay--open' : ''}`} onClick={closeDrawer} aria-hidden="true" />
      <aside
        className={`drawer ${drawerOpen ? 'drawer--open' : ''}`}
        role="dialog"
        aria-label="Watchlist"
        aria-hidden={!drawerOpen}
      >
        <div className="drawer__head">
          <h2>Your watchlist <span className="badge">{count}</span></h2>
          <button className="icon-btn" onClick={closeDrawer} aria-label="Close watchlist">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <div className="drawer__body">
          {!user ? (
            <Empty title="Log in to see your watchlist" text="Your saved titles will show up here." />
          ) : loading ? (
            <Loading />
          ) : error && !items.length ? (
            <ErrorState error={error} onRetry={refetch} />
          ) : items.length === 0 ? (
            <Empty title="Your watchlist is empty" text="Tap the bookmark on any poster to save it for later." />
          ) : (
            <ul className="wl-list">
              {items.map((m) => (
                <li key={m.imdbID} className="wl-item">
                  <Link to={`/movie/${m.imdbID}`} onClick={closeDrawer} className="wl-item__poster">
                    <Poster src={m.poster} title={m.title} />
                  </Link>
                  <div className="wl-item__info">
                    <Link to={`/movie/${m.imdbID}`} onClick={closeDrawer} className="wl-item__title">{m.title}</Link>
                    <span className="muted">{m.year}</span>
                  </div>
                  <button className="btn btn--ghost btn--sm" onClick={() => onRemove(m.imdbID)} disabled={busy}>
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
}
