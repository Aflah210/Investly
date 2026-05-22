import mongoose from 'mongoose';

const watchlistSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  stocks: [{
    symbol: { type: String, required: true },
    addedAt: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

export default mongoose.model('Watchlist', watchlistSchema);
