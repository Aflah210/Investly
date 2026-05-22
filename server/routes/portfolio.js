import express from 'express';
import Portfolio from '../models/Portfolio.js';
import authMiddleware from '../middleware/auth.js';

const router = express.Router();

// Get user's portfolio
router.get('/', authMiddleware, async (req, res) => {
  try {
    let portfolio = await Portfolio.findOne({ user: req.user.id });
    if (!portfolio) {
      portfolio = new Portfolio({ user: req.user.id, holdings: [] });
      await portfolio.save();
    }
    res.json(portfolio);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

// Add/Update holding
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { symbol, quantity, averageBuyPrice } = req.body;
    let portfolio = await Portfolio.findOne({ user: req.user.id });
    
    if (!portfolio) {
      portfolio = new Portfolio({ user: req.user.id, holdings: [] });
    }

    const existingIndex = portfolio.holdings.findIndex(h => h.symbol === symbol);
    if (existingIndex >= 0) {
        portfolio.holdings[existingIndex].quantity = quantity;
        portfolio.holdings[existingIndex].averageBuyPrice = averageBuyPrice;
    } else {
        portfolio.holdings.push({ symbol, quantity, averageBuyPrice });
    }
    
    await portfolio.save();
    res.json(portfolio);
  } catch (error) {
    res.status(500).json({ message: 'Server Error' });
  }
});

export default router;
