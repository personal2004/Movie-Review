import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { useWatchlist } from '../hooks/useWatchlist';

export default function Header() {
  const { user, logout } = useAuth();
  const { openDrawer, toast } = useUI();
  const { count } = useWatchlist();

  const onWatchlist = () => {
    if (!user) return toast('Log in to view your watchlist', 'info');
    openDrawer();
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header__bar">
          <Link to="/" className="logo" aria-label="CineList home">
            <svg className="logo__mark" viewBox="0 0 34 34" fill="none" aria-hidden="true">
              <path d="M7 5.5h20v23H7zM7 11h20M12 5.5l-3 5.5m11-5.5-3 5.5m11-5.5-3 5.5" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
              <path d="m15 15 7 4-7 4v-8Z" fill="currentColor" />
            </svg>
            {/* <span className="logo__name">CineList</span> */}
          </Link>
          <nav className="header__nav" aria-label="Main navigation">
            <NavLink to="/" end className="header__browse">Browse</NavLink>
            <button className="icon-btn" onClick={onWatchlist} aria-label={`Open watchlist (${count} movies)`}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" />
              </svg>
              <span className="hide-sm">Watchlist</span>
              {user && count > 0 && <span className="badge">{count}</span>}
            </button>
            {user ? (
              <>
                <span className="avatar" title={user.name} aria-label={`Signed in as ${user.name}`}>
                  {user.name?.[0]?.toUpperCase()}
                </span>
                <button className="btn btn--ghost btn--sm" onClick={logout}>Log out</button>
              </>
            ) : (
              <>
                <NavLink to="/login" className="btn btn--ghost btn--sm">Log in</NavLink>
                <NavLink to="/register" className="btn btn--sm">Sign up</NavLink>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
