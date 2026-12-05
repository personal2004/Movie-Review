import DataLoader from 'dataloader';
import User from '../models/User.js';
import Review from '../models/Review.js';

// Created per request: batches many lookups into one DB query (avoids N+1)
export function createLoaders() {
  return {
    user: new DataLoader(async (ids) => {
      const users = await User.find({ _id: { $in: ids } });
      const map = new Map(users.map((u) => [String(u._id), u]));
      return ids.map((id) => map.get(String(id)) || null);
    }),
    reviewsByMovie: new DataLoader(async (imdbIDs) => {
      const reviews = await Review.find({ imdbID: { $in: imdbIDs } }).sort({ createdAt: -1 });
      const map = new Map(imdbIDs.map((id) => [id, []]));
      reviews.forEach((r) => map.get(r.imdbID).push(r));
      return imdbIDs.map((id) => map.get(id));
    }),
  };
}
