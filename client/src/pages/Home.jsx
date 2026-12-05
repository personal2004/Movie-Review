import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import { SEARCH_MOVIES } from '../graphql/queries';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import MovieCard from '../components/MovieCard';
import CinematicBanner from '../components/CinematicBanner';
import { SkeletonGrid, ErrorState, Empty } from '../components/States';

const MOODS = ['Heist', 'Space', 'Detective', 'Road trip', 'Zombie', 'Time travel', 'Musical', 'Love'];

export default function Home() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') || 'Harry Potter';
  const page = Math.max(1, parseInt(params.get('page') || '1', 10) || 1);
  const type = params.get('type') || '';

  const [input, setInput] = useState(q);
  const debounced = useDebouncedValue(input.trim());

  // Keep the URL (and therefore the search) in sync with the input, debounced
  useEffect(() => {
    if (debounced === q) return;
    const next = new URLSearchParams(params);
    debounced ? next.set('q', debounced) : next.delete('q');
    next.delete('page');
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const { data, loading, error, refetch } = useQuery(SEARCH_MOVIES, {
    variables: { query: q, page, type: type || null },
    skip: !q,
  });

  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    value ? next.set(key, value) : next.delete(key);
    if (key !== 'page') next.delete('page');
    setParams(next);
    if (key !== 'page') window.scrollTo({ top: 0 });
  };

  const pickMood = (label) => {
    setInput(label);
    setParam('q', label);
  };

  const surprise = () => {
    const pool = MOODS.filter((m) => m.toLowerCase() !== q.toLowerCase());
    pickMood(pool[Math.floor(Math.random() * pool.length)]);
  };

  const result = data?.searchMovies;

  return (
    <>
      
<section className="hero">
  {/* Cinematic background overlay */}
  <div className="hero__background" aria-hidden="true" />

  <div className="hero__content">
    <span className="hero__eyebrow">
      <span className="hero__eyebrow-dot" />
      YOUR NEXT MOVIE NIGHT STARTS HERE
    </span>

    <h1>
      What are we
      <span className="hero__title-highlight"> watching tonight?</span>
    </h1>

    <p className="hero__subtitle">
      Search any film or series, save it for later,
      and tell other viewers what you thought.
    </p>

    <form
      className="ticket"
      onSubmit={(e) => {
        e.preventDefault();
        setParam('q', input.trim());
      }}
      role="search"
    >
      <label className="ticket__field">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>

        <input
          type="search"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Try “Inception” or “Batman”"
          aria-label="Search movies and series"
        />
      </label>

      <span className="ticket__perf" aria-hidden="true" />

      <div className="ticket__actions">
        <select
          value={type}
          onChange={(e) => setParam('type', e.target.value)}
          aria-label="Type"
        >
          <option value="">Movies and series</option>
          <option value="movie">Movies</option>
          <option value="series">Series</option>
        </select>

        <button className="ticket__go">Search</button>
      </div>
    </form>

    <div className="moods" role="group" aria-label="Start with a mood">
      <span className="moods__label">
        Not sure yet? Start with a mood:
      </span>

      {MOODS.map((m) => (
        <button
          type="button"
          key={m}
          className={`chip ${
            q.toLowerCase() === m.toLowerCase()
              ? 'chip--on'
              : ''
          }`}
          onClick={() => pickMood(m)}
        >
          {m}
        </button>
      ))}
    </div>
  </div>
  
<div className="hero__visual">
  <div className="hero__visual-glow" />

  {/* Main featured movie artwork */}
  <div className="hero__featured">
    <img
      src="https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=900&q=85"
      alt="Cinematic movie theater atmosphere"
    />

    <div className="hero__featured-overlay">
      <span className="hero__featured-tag">
        CINELIST PICKS
      </span>

      <h2>Tonight's<br />cinema mood.</h2>

      <p>Find your next unforgettable story.</p>
    </div>
  </div>

  {/* Floating movie cards */}
  <div className="hero__floating-card hero__floating-card--one">
    <img
      src="https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=500&q=80"
      alt="Movie theater screen"
    />
    <span>THE BIG SCREEN</span>
  </div>

  <div className="hero__floating-card hero__floating-card--two">
    <img
      src="https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=500&q=80"
      alt="Film camera and cinematic production"
    />
    <span>STORIES THAT STAY</span>
  </div>

  
</div>

</section>


{/* MOVIE COLLECTIONS */}
<section className="collections-section">
  <div className="section-intro">
    <div>
      <span className="section-kicker">FIND YOUR NEXT STORY</span>
      <h2>Explore Your Movie Universe</h2>
      <p>Different moods. Different worlds. One place to discover them all.</p>
    </div>
    <span className="collection-count">04 COLLECTIONS</span>
  </div>

  <div className="collections-grid">

    <button
      className="collection-card collection-card--space"
      onClick={() => pickMood('Interstellar')}
    >
      <img
        src="https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=700&q=85"
        alt="Space and galaxies"
      />
      <span className="collection-overlay">
        <small>EXPLORE THE UNKNOWN</small>
        <strong>Beyond<br />The Universe</strong>
        <span className="collection-link">Explore movies ↗</span>
      </span>
    </button>

    <button
      className="collection-card collection-card--thriller"
      onClick={() => pickMood('Inception')}
    >
      <img
        src="https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=85"
        alt="Dark mysterious city"
      />
      <span className="collection-overlay">
        <small>THINK BEYOND REALITY</small>
        <strong>Mind<br />Bending</strong>
        <span className="collection-link">Explore movies ↗</span>
      </span>
    </button>

    <button
      className="collection-card collection-card--action"
      onClick={() => pickMood('The Dark Knight')}
    >
      <img
        src="https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=700&q=85"
        alt="Dramatic night city"
      />
      <span className="collection-overlay">
        <small>FEEL THE ADRENALINE</small>
        <strong>Action<br />Unleashed</strong>
        <span className="collection-link">Explore movies ↗</span>
      </span>
    </button>

    <button
      className="collection-card collection-card--magic"
      onClick={() => pickMood('Harry Potter')}
    >
      <img
        src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=700&q=85"
        alt="Magical fantasy forest"
      />
      <span className="collection-overlay">
        <small>ENTER ANOTHER WORLD</small>
        <strong>Magic &<br />Fantasy</strong>
        <span className="collection-link">Explore movies ↗</span>
      </span>
    </button>

  </div>
</section>


      <section className="results-section" id="results" aria-live="polite">
      {!q ? (
        <Empty title="Search for a title to begin" text="Try “Inception”, “Batman” or “Star Wars”, or pick a mood above." />
      ) : loading && !result ? (
        <SkeletonGrid />
      ) : error && !result ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : result && result.movies.length === 0 ? (
        <Empty title={`Nothing found for “${q}”`} text="Check the spelling, switch the type filter to “Movies and series”, or try another title." />
      ) : result ? (
        <>
          <div className="results-heading">
            <h2>Results for “{q}”</h2>
            <p className="muted">{Number(result.totalResults).toLocaleString()} titles found</p>
          </div>
          <div className={`grid ${loading ? 'grid--loading' : ''}`}>
            {result.movies.map((m) => <MovieCard key={m.imdbID} movie={m} />)}
          </div>
          {result.totalPages > 1 && (
            <div className="pager">
              <button className="btn btn--ghost" disabled={page <= 1} onClick={() => setParam('page', String(page - 1))}>
                Previous
              </button>
              <span className="muted">Page {result.page} of {Math.min(result.totalPages, 100)}</span>
              <button
                className="btn btn--ghost"
                disabled={page >= Math.min(result.totalPages, 100)}
                onClick={() => setParam('page', String(page + 1))}
              >
                Next
              </button>
            </div>
          )}
        </>
      ) : null}
      </section>


{/* CINELIST SPOTLIGHT */}
<section className="spotlight-section">
  <div className="spotlight-image">
    <img
      src="https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=1200&q=85"
      alt="Cinematic film experience"
    />
  </div>

  <div className="spotlight-content">
    <span className="section-kicker">THE CINELIST SPOTLIGHT</span>

    <h2>
      Every great story
      <span> deserves to be discovered.</span>
    </h2>

    <p>
      From mind-bending adventures to unforgettable characters,
      discover stories that stay with you long after the credits roll.
    </p>

    <button
      className="spotlight-btn"
      onClick={() => pickMood('Interstellar')}
    >
      Discover a movie <span>↗</span>
    </button>
  </div>
</section>

{/* WHY CINELIST */}
<section className="why-section">
  <div className="section-intro why-intro">
    <div>
      <span className="section-kicker">MORE THAN MOVIES</span>
      <h2>Your Movie Experience, Simplified</h2>
      <p>Everything you need to make your next movie night memorable.</p>
    </div>
  </div>

  <div className="why-grid">

    <article className="why-card">
      <div className="why-icon">⌕</div>
      <h3>Discover Movies</h3>
      <p>
        Search films and series, explore different stories,
        and find something worth watching.
      </p>
    </article>

    <article className="why-card">
      <div className="why-icon">♡</div>
      <h3>Build Your Watchlist</h3>
      <p>
        Save your favorite movies and keep all your
        future watch ideas in one place.
      </p>
    </article>

    <article className="why-card">
      <div className="why-icon">✎</div>
      <h3>Share Your Reviews</h3>
      <p>
        Share your thoughts, express your opinions,
        and help other movie lovers discover great films.
      </p>
    </article>

  </div>
</section>

      <CinematicBanner onSurprise={surprise} />
    </>
  );
}
