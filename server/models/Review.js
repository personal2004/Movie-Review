import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    imdbID: { type: String, required: true, match: /^tt\d{5,10}$/ },
    movieTitle: { type: String, required: true },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: { validator: Number.isInteger, message: 'Rating must be an integer' },
    },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

// One review per user per movie
reviewSchema.index({ user: 1, imdbID: 1 }, { unique: true });
reviewSchema.index({ imdbID: 1, createdAt: -1 });

export default mongoose.model('Review', reviewSchema);
