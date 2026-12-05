import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@apollo/client';
import { MOVIE_DETAILS } from '../graphql/queries';
import WatchlistButton from '../components/WatchlistButton';
import ReviewSection from '../components/ReviewSection';
import { Loading, ErrorState } from '../components/States';
import Poster from '../components/Poster';

const FACTS = [
  ['Director', 'Director'], ['Actors', 'Actors'], ['Language', 'Language'], ['Country', 'Country'],
  ['Released', 'Released'], ['Type', 'Type'], ['Awards', 'Awards'],
];
const WIDE = new Set(['Actors', 'Awards']);
const has = (v) => v && v !== 'N/A';

function ScoreRing({ value }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <svg className="ring" width="76" height="76" viewBox="0 0 76 76" aria-hidden="true">
      <circle cx="38" cy="38" r={r} className="ring__track" />
      <circle cx="38" cy="38" r={r} className="ring__bar" strokeDasharray={`${(c * value) / 10} ${c}`} transform="rotate(-90 38 38)" />
      <text x="38" y="44" textAnchor="middle" className="ring__text">{value.toFixed(1)}</text>
    </svg>
  );
}

export default function MovieDetails() {
  const { imdbID } = useParams();
  const navigate = useNavigate();
  const { data, loading, error, refetch } = useQuery(MOVIE_DETAILS, { variables: { imdbID } });
  const m = data?.movieDetails;

  if (loading && !m) return <Loading label="Loading movie…" />;
  if (!m) return <ErrorState error={error} onRetry={refetch} />;

  const imdb = parseFloat(m.imdbRating);
  const genres = has(m.Genre) ? m.Genre.split(',').map((g) => g.trim()) : [];

  return (
    <>
      {has(m.Poster) && (
        <div className="backdrop" style={{ backgroundImage: `url(${m.Poster})` }} aria-hidden="true" />
      )}

      <button className="btn btn--ghost btn--sm back" onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
        Back
      </button>

      <div className="details">
        <div className="details__poster">
          <Poster src={m.Poster} title={m.Title} />
        </div>

        <div className="details__info">
          <h1>{m.Title}</h1>

          <div className="details__meta">
            {has(m.Year) && <span>{m.Year}</span>}
            {has(m.Runtime) && <span>{m.Runtime}</span>}
            {has(m.Rated) && <span className="rated">{m.Rated}</span>}
          </div>

          {genres.length > 0 && (
            <ul className="chips" aria-label="Genres">
              {genres.map((g) => <li key={g} className="chip chip--static">{g}</li>)}
            </ul>
          )}

          <div className="scores">
            {!Number.isNaN(imdb) && (
              <div className="score">
                <ScoreRing value={imdb} />
                <div>
                  <strong>IMDb rating</strong>
                  <span className="muted">{imdb.toFixed(1)} out of 10</span>
                </div>
              </div>
            )}
            {m.averageRating != null && (
              <div className="score">
                <span className="score__star" aria-hidden="true">★</span>
                <div>
                  <strong>{m.averageRating} from viewers</strong>
                  <span className="muted">{m.reviewCount} {m.reviewCount === 1 ? 'review' : 'reviews'} on CineList</span>
                </div>
              </div>
            )}
          </div>

          {has(m.Plot) && <p className="plot">{m.Plot}</p>}

          <div className="details__actions">
            <WatchlistButton imdbID={m.imdbID} variant="full" />
            <a className="btn btn--ghost" href="#reviews">Read reviews</a>
          </div>

          <dl className="facts">
            {FACTS.filter(([, key]) => has(m[key])).map(([label, key]) => (
              <div key={key} className={WIDE.has(key) ? 'facts__wide' : ''}>
                <dt>{label}</dt>
                <dd>{m[key]}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <ReviewSection imdbID={m.imdbID} />
    </>
  );
}
