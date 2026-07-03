import express from 'express';
import axios from 'axios';
import auth from '../middleware/auth.js';
import User from '../models/User.js';
import Portfolio from '../models/Portfolio.js';
import Transaction from '../models/Transaction.js';
import { TRADING_CONFIG } from '../config/trading.js';

const router = express.Router();
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Helper to get latest price from AI Service
const getLatestPrice = async (ticker) => {
  try {
    const response = await axios.get(`${AI_SERVICE_URL}/api/stocks/${ticker}/fundamentals`);
    return response.data?.fundamentals?.currentPrice;
  } catch (error) {
    console.error('Error fetching latest price from AI service:', error.message);
    return null;
  }
};

router.post('/buy', auth, async (req, res) => {
  try {
    const { symbol, quantity } = req.body;
    
    if (!symbol || !quantity || quantity <= 0) {
      return res.status(400).json({ message: 'Invalid symbol or quantity' });
    }

    const currentPrice = await getLatestPrice(symbol);
    if (!currentPrice) {
      return res.status(400).json({ message: 'Unable to fetch current market price for this symbol' });
    }

    const tradeValue = currentPrice * quantity;
    const fees = TRADING_CONFIG.calculateFees(tradeValue);
    const totalAmount = tradeValue + fees.totalFees;

    const user = await User.findById(req.user.id);
    if (user.virtualBalance < totalAmount) {
      return res.status(400).json({ message: 'Insufficient virtual funds for this transaction' });
    }

    // Deduct balance
    user.virtualBalance -= totalAmount;
    await user.save();

    // Log transaction
    const transaction = new Transaction({
      user: user._id,
      symbol,
      type: 'BUY',
      quantity,
      price: currentPrice,
      totalAmount,
      fees: {
        brokerage: fees.brokerage,
        stt: fees.stt,
        total: fees.totalFees
      }
    });
    await transaction.save();

    // Update Portfolio
    let portfolio = await Portfolio.findOne({ user: user._id });
    if (!portfolio) {
      portfolio = new Portfolio({ user: user._id, holdings: [] });
    }

    const holdingIndex = portfolio.holdings.findIndex(h => h.symbol === symbol);
    if (holdingIndex >= 0) {
      const holding = portfolio.holdings[holdingIndex];
      const newTotalQuantity = holding.quantity + quantity;
      const newTotalCost = (holding.averageBuyPrice * holding.quantity) + (currentPrice * quantity);
      holding.averageBuyPrice = newTotalCost / newTotalQuantity;
      holding.quantity = newTotalQuantity;
    } else {
      portfolio.holdings.push({
        symbol,
        quantity,
        averageBuyPrice: currentPrice
      });
    }
    await portfolio.save();

    res.status(200).json({
      message: 'Buy order executed successfully',
      transaction,
      virtualBalance: user.virtualBalance
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error processing buy order' });
  }
});

router.post('/sell', auth, async (req, res) => {
  try {
    const { symbol, quantity } = req.body;
    
    if (!symbol || !quantity || quantity <= 0) {
      return res.status(400).json({ message: 'Invalid symbol or quantity' });
    }

    const portfolio = await Portfolio.findOne({ user: req.user.id });
    if (!portfolio) {
      return res.status(400).json({ message: 'Portfolio not found' });
    }

    const holdingIndex = portfolio.holdings.findIndex(h => h.symbol === symbol);
    if (holdingIndex < 0 || portfolio.holdings[holdingIndex].quantity < quantity) {
      return res.status(400).json({ message: 'Insufficient holdings to sell' });
    }

    const currentPrice = await getLatestPrice(symbol);
    if (!currentPrice) {
      return res.status(400).json({ message: 'Unable to fetch current market price for this symbol' });
    }

    const tradeValue = currentPrice * quantity;
    const fees = TRADING_CONFIG.calculateFees(tradeValue);
    const totalAmount = tradeValue - fees.totalFees; // Proceeds minus fees

    const user = await User.findById(req.user.id);
    user.virtualBalance += totalAmount;
    await user.save();

    // Log transaction
    const transaction = new Transaction({
      user: user._id,
      symbol,
      type: 'SELL',
      quantity,
      price: currentPrice,
      totalAmount,
      fees: {
        brokerage: fees.brokerage,
        stt: fees.stt,
        total: fees.totalFees
      }
    });
    await transaction.save();

    // Update Portfolio
    const holding = portfolio.holdings[holdingIndex];
    holding.quantity -= quantity;
    
    if (holding.quantity === 0) {
      portfolio.holdings.splice(holdingIndex, 1);
    }
    
    await portfolio.save();

    res.status(200).json({
      message: 'Sell order executed successfully',
      transaction,
      virtualBalance: user.virtualBalance
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error processing sell order' });
  }
});

router.get('/history', auth, async (req, res) => {
  try {
    const transactions = await Transaction.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json(transactions);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching transaction history' });
  }
});

export default router;
