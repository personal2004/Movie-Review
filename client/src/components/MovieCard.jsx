import { Link } from 'react-router-dom';
import WatchlistButton from './WatchlistButton';
import Poster from './Poster';

export default function MovieCard({ movie }) {
  return (
    <article className="card">
      <div className="card__poster">
        <Link to={`/movie/${movie.imdbID}`} className="card__link" aria-label={`${movie.Title}, ${movie.Year}`}>
          <Poster src={movie.Poster} title={movie.Title} />
        </Link>
        <div className="card__fav"><WatchlistButton imdbID={movie.imdbID} /></div>
      </div>
      <Link to={`/movie/${movie.imdbID}`} className="card__body">
        <h3 className="card__title" title={movie.Title}>{movie.Title}</h3>
        <p className="card__meta">
          <span>{movie.Year}</span>
          <span className="tag">{movie.Type}</span>
        </p>
      </Link>
    </article>
  );
}
