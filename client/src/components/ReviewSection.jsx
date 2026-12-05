import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useMutation, useQuery } from '@apollo/client';
import { MOVIE_REVIEWS, MOVIE_DETAILS } from '../graphql/queries';
import { ADD_REVIEW, UPDATE_REVIEW, DELETE_REVIEW } from '../graphql/mutations';
import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { Loading, ErrorState, Empty } from './States';

function Stars({ value, onChange }) {
  return (
    <div className="stars" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          type="button"
          key={n}
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className={n <= value ? 'star star--on' : 'star'}
          onClick={() => onChange?.(n)}
          disabled={!onChange}
        >
          ★
        </button>
      ))}
    </div>
  );
}

export default function ReviewSection({ imdbID }) {
  const { user } = useAuth();
  const { toast } = useUI();
  const location = useLocation();
  const { data, loading, error, refetch } = useQuery(MOVIE_REVIEWS, { variables: { imdbID } });

  const [editingId, setEditingId] = useState(null);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [formError, setFormError] = useState('');

  const opts = {
    refetchQueries: [{ query: MOVIE_REVIEWS, variables: { imdbID } }, { query: MOVIE_DETAILS, variables: { imdbID } }],
    awaitRefetchQueries: true,
  };
  const [addReview, { loading: adding }] = useMutation(ADD_REVIEW, opts);
  const [updateReview, { loading: updating }] = useMutation(UPDATE_REVIEW, opts);
  const [deleteReview] = useMutation(DELETE_REVIEW, opts);

  const reviews = data?.movieReviews ?? [];
  const mine = reviews.find((r) => r.isMine);
  const showForm = user && (!mine || editingId);

  const reset = () => { setEditingId(null); setRating(0); setText(''); setFormError(''); };
  const msg = (err) => err.graphQLErrors?.[0]?.message || err.message;

  const onSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!rating) return setFormError('Please choose a rating');
    if (!text.trim()) return setFormError('Please write a review');
    try {
      if (editingId) {
        await updateReview({ variables: { id: editingId, input: { rating, text } } });
        toast('Review updated', 'success');
      } else {
        await addReview({ variables: { input: { imdbID, rating, text } } });
        toast('Review posted', 'success');
      }
      reset();
    } catch (err) {
      setFormError(msg(err));
    }
  };

  const onEdit = (r) => { setEditingId(r.id); setRating(r.rating); setText(r.text); setFormError(''); };

  const onDelete = async (r) => {
    if (!window.confirm('Delete your review?')) return;
    try {
      await deleteReview({ variables: { id: r.id } });
      toast('Review deleted');
      if (editingId === r.id) reset();
    } catch (err) {
      toast(msg(err), 'error');
    }
  };

  return (
    <section className="reviews" id="reviews">
      <div className="reviews__head">
        <h2>What viewers think</h2>
        {reviews.length > 0 && <span className="muted">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</span>}
      </div>

      {!user && (
        <p className="reviews__login">
          <Link to="/login" state={{ from: location.pathname }}>Log in</Link> to rate this title and write a review.
        </p>
      )}

      {showForm && (
        <form className="form review-form" onSubmit={onSubmit}>
          <span className="form__label" id="rating-label">Your rating</span>
          <Stars value={rating} onChange={setRating} />
          <label htmlFor="review-text">Your review</label>
          <textarea
            id="review-text"
            rows={4}
            maxLength={2000}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What stayed with you after the credits?"
          />
          {formError && <p className="form__error" role="alert">{formError}</p>}
          <div className="row">
            <button className="btn" disabled={adding || updating}>
              {editingId ? 'Save changes' : 'Post review'}
            </button>
            {editingId && <button type="button" className="btn btn--ghost" onClick={reset}>Cancel</button>}
          </div>
        </form>
      )}

      {loading && !data ? (
        <Loading label="Loading reviews..." />
      ) : error && !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : reviews.length === 0 ? (
        <Empty title="No reviews yet" text="Be the first to say what you thought." />
      ) : (
        <ul className="review-list">
          {reviews.map((r) => (
            <li key={r.id} className="review">
              <span className="avatar" aria-hidden="true">{r.user.name?.[0]?.toUpperCase()}</span>
              <div className="review__main">
                <div className="review__head">
                  <strong>{r.user.name}</strong>
                  <Stars value={r.rating} />
                  <span className="muted">{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="review__text">{r.text}</p>
              {r.isMine && (
                <div className="row">
                  <button className="btn btn--ghost btn--sm" onClick={() => onEdit(r)}>Edit</button>
                  <button className="btn btn--ghost btn--sm" onClick={() => onDelete(r)}>Delete</button>
                </div>
              )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
