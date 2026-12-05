import mongoose from 'mongoose';
import User from '../models/User.js';
import Watchlist from '../models/Watchlist.js';
import Review from '../models/Review.js';
import * as omdb from '../services/omdbService.js';
import { signToken, requireAuth } from '../middleware/auth.js';
import { badInput, forbidden, notFound, unauthenticated } from '../utils/errors.js';
import { assertImdbId, validateRegister, validateLogin, validateReview } from '../utils/validators.js';

const TYPES = ['movie', 'series', 'episode'];
const iso = (d) => (d ? new Date(d).toISOString() : null);
const assertObjectId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw badInput('Invalid ID');
  return id;
};

const Query = {
  searchMovies: async (_, { query, page = 1, type }) => {
    const q = (query || '').trim();
    if (!q) throw badInput('Please enter a movie title to search');
    if (q.length > 100) throw badInput('Search text is too long');
    if (!Number.isInteger(page) || page < 1 || page > 100) throw badInput('Invalid page number');
    if (type && !TYPES.includes(type)) throw badInput('Type must be movie, series or episode');
    return omdb.searchMovies({ query: q, page, type: type || undefined });
  },

  movieDetails: (_, { imdbID }) => omdb.getMovieDetails(assertImdbId(imdbID)),

  // myWatchlist: (_, __, ctx) => {
  //   const user = requireAuth(ctx);
  //   return Watchlist.find({ user: user.id }).sort({ addedAt: -1 });
  // },

myWatchlist: async (_, __, ctx) => {
  const user = requireAuth(ctx);

  const watchlist = await Watchlist.find({
    user: user.id
  }).sort({ addedAt: -1 }).exec();

  return watchlist;
},


  movieReviews: (_, { imdbID }, ctx) => ctx.loaders.reviewsByMovie.load(assertImdbId(imdbID)),

  myReviews: (_, __, ctx) => {
    const user = requireAuth(ctx);
    return Review.find({ user: user.id }).sort({ createdAt: -1 });
  },

  me: async (_, __, ctx) => {
    const { id } = requireAuth(ctx);
    const user = await User.findById(id);
    if (!user) throw unauthenticated('Account not found. Please log in again.');
    return user;
  },
};

const Mutation = {
  register: async (_, { input }) => {
    const { name, email, password } = validateRegister(input);
    if (await User.exists({ email })) throw badInput('An account with this email already exists');
    try {
      const user = await User.create({ name, email, passwordHash: await User.hashPassword(password) });
      return { token: signToken(user.id), user };
    } catch (err) {
      if (err.code === 11000) throw badInput('An account with this email already exists');
      throw err;
    }
  },

  login: async (_, { input }) => {
    const { email, password } = validateLogin(input);
    const user = await User.findOne({ email }).select('+passwordHash');
    // Same message for unknown email and wrong password (no account enumeration)
    if (!user || !(await user.comparePassword(password))) throw unauthenticated('Invalid email or password');
    return { token: signToken(user.id), user };
  },

  addToWatchlist: async (_, { imdbID }, ctx) => {
    const user = requireAuth(ctx);
    assertImdbId(imdbID);
    if (await Watchlist.exists({ user: user.id, imdbID })) throw badInput('This movie is already in your watchlist');
    // Movie data comes from OMDb on the server, never trusted from the client
    const movie = await omdb.getMovieDetails(imdbID);
    try {
      return await Watchlist.create({
        user: user.id,
        imdbID,
        title: movie.Title,
        poster: movie.Poster,
        year: movie.Year,
        type: movie.Type,
      });
    } catch (err) {
      if (err.code === 11000) throw badInput('This movie is already in your watchlist');
      throw err;
    }
  },

  removeFromWatchlist: async (_, { imdbID }, ctx) => {
    const user = requireAuth(ctx);
    assertImdbId(imdbID);
    // Filtering by user guarantees nobody can remove another user's entry
    const removed = await Watchlist.findOneAndDelete({ user: user.id, imdbID });
    if (!removed) throw notFound('This movie is not in your watchlist');
    return removed;
  },

  addReview: async (_, { input }, ctx) => {
    const user = requireAuth(ctx);
    assertImdbId(input.imdbID);
    const { rating, text } = validateReview(input);
    if (await Review.exists({ user: user.id, imdbID: input.imdbID }))
      throw badInput('You have already reviewed this movie. Edit your existing review instead.');
    const movie = await omdb.getMovieDetails(input.imdbID);
    try {
      return await Review.create({ user: user.id, imdbID: input.imdbID, movieTitle: movie.Title, rating, text });
    } catch (err) {
      if (err.code === 11000) throw badInput('You have already reviewed this movie');
      throw err;
    }
  },

  updateReview: async (_, { id, input }, ctx) => {
    const user = requireAuth(ctx);
    assertObjectId(id);
    const { rating, text } = validateReview(input);
    const review = await Review.findById(id);
    if (!review) throw notFound('Review not found');
    if (String(review.user) !== user.id) throw forbidden('You can only edit your own reviews');
    review.rating = rating;
    review.text = text;
    return review.save();
  },

  deleteReview: async (_, { id }, ctx) => {
    const user = requireAuth(ctx);
    assertObjectId(id);
    const review = await Review.findById(id);
    if (!review) throw notFound('Review not found');
    if (String(review.user) !== user.id) throw forbidden('You can only delete your own reviews');
    await review.deleteOne();
    return review;
  },
};

// ---- Nested resolvers ----
const Movie = {
  reviews: (m, _, ctx) => ctx.loaders.reviewsByMovie.load(m.imdbID),
  reviewCount: async (m, _, ctx) => (await ctx.loaders.reviewsByMovie.load(m.imdbID)).length,
  averageRating: async (m, _, ctx) => {
    const list = await ctx.loaders.reviewsByMovie.load(m.imdbID);
    if (!list.length) return null;
    return Math.round((list.reduce((s, r) => s + r.rating, 0) / list.length) * 10) / 10;
  },
};

const User_ = {
  // Private fields are only returned to the owner
  email: (u, _, ctx) => (ctx.user?.id === String(u._id) ? u.email : null),
  createdAt: (u) => iso(u.createdAt),
  watchlist: async (u, _, ctx) => {
  if (ctx.user?.id !== String(u._id)) {
    return [];
  }

  return await Watchlist.find({
    user: u._id
  }).sort({ addedAt: -1 }).exec();
},

  // watchlist: (u, _, ctx) =>
  //   ctx.user?.id === String(u._id) ? Watchlist.find({ user: u._id }).sort({ addedAt: -1 }) : [],
  
  reviews: (u) => Review.find({ user: u._id }).sort({ createdAt: -1 }),
};

const WatchlistItem = {
  addedAt: (w) => iso(w.addedAt),
  movie: (w) => omdb.getMovieDetails(w.imdbID),
};

const Review_ = {
  createdAt: (r) => iso(r.createdAt),
  updatedAt: (r) => iso(r.updatedAt),
  user: (r, _, ctx) => ctx.loaders.user.load(String(r.user)),
  isMine: (r, _, ctx) => !!ctx.user && String(r.user) === ctx.user.id,
};

export const resolvers = { Query, Mutation, Movie, User: User_, WatchlistItem, Review: Review_ };
