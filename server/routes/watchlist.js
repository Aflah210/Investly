import express from 'express';
import Watchlist from '../models/Watchlist.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// Get user's watchlist
router.get('/', authMiddleware, async (req, res) => {
  try {
    let watchlist = await Watchlist.findOne({ user: req.user.id });
    if (!watchlist) {
      watchlist = new Watchlist({ user: req.user.id, stocks: [] });
      await watchlist.save();
    }
    res.json(watchlist);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Add stock to watchlist
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { symbol } = req.body;
    let watchlist = await Watchlist.findOne({ user: req.user.id });
    
    if (!watchlist) {
      watchlist = new Watchlist({ user: req.user.id, stocks: [] });
    }

    if (!watchlist.stocks.some(s => s.symbol === symbol)) {
      watchlist.stocks.push({ symbol });
      await watchlist.save();
    }
    
    res.json(watchlist);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Remove stock from watchlist
router.delete('/:symbol', authMiddleware, async (req, res) => {
  try {
    const { symbol } = req.params;
    let watchlist = await Watchlist.findOne({ user: req.user.id });
    
    if (watchlist) {
      watchlist.stocks = watchlist.stocks.filter(s => s.symbol !== symbol);
      await watchlist.save();
    }
    
    res.json(watchlist);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
