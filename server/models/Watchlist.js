import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  imdbID: { type: String, required: true, match: /^tt\d{5,10}$/ },
  title: { type: String, required: true },
  poster: { type: String, default: null },
  year: { type: String, default: null },
  type: { type: String, default: null },
  addedAt: { type: Date, default: Date.now },
});

// One entry per user per movie
watchlistSchema.index({ user: 1, imdbID: 1 }, { unique: true });

export default mongoose.model('Watchlist', watchlistSchema);
