import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import { updateVirtualBalance } from '../store/authSlice';
import { toast } from './ui/Toast';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Input from './ui/Input';
import Badge from './ui/Badge';
import { IoWallet, IoShieldCheckmark, IoTime } from 'react-icons/io5';

const BuySellModal = ({
  isOpen,
  onClose,
  symbol,
  companyName,
  currentPrice,
  onSuccess
}) => {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { holdings } = useSelector(state => state.portfolio);
  
  const [quantity, setQuantity] = useState(1);
  const [type, setType] = useState('BUY'); // 'BUY' or 'SELL'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isMarketOpen, setIsMarketOpen] = useState(true);

  // Check if NSE is open: Monday-Friday, 9:15 AM to 3:30 PM IST
  useEffect(() => {
    const checkMarketStatus = () => {
      // Get current time in Indian Standard Time (IST)
      const now = new Date();
      const utcTime = now.getTime() + now.getTimezoneOffset() * 60000;
      const istOffset = 5.5 * 3600000; // IST is UTC + 5:30
      const istDate = new Date(utcTime + istOffset);
      
      const day = istDate.getDay(); // 0 is Sunday, 6 is Saturday
      const hour = istDate.getHours();
      const minute = istDate.getMinutes();
      const timeInMinutes = hour * 60 + minute;

      const isWeekday = day >= 1 && day <= 5;
      const isHours = timeInMinutes >= (9 * 60 + 15) && timeInMinutes <= (15 * 60 + 30);
      
      setIsMarketOpen(isWeekday && isHours);
    };

    checkMarketStatus();
    const interval = setInterval(checkMarketStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  // Find current holdings for this symbol
  const currentHolding = holdings?.find(h => h.symbol === symbol || h.symbol === `${symbol}.NS`)?.quantity || 0;
  const virtualBalance = user?.virtualBalance || 0;

  // Fee calculation (matching backend)
  const qtyNum = parseInt(quantity) || 0;
  const tradeValue = qtyNum * currentPrice;
  const brokerage = tradeValue * 0.001; // 0.1%
  const stt = tradeValue * 0.001; // 0.1%
  const totalFees = brokerage + stt;
  const netCost = type === 'BUY' ? tradeValue + totalFees : tradeValue - totalFees;

  const validateOrder = () => {
    if (qtyNum <= 0) return 'Quantity must be greater than zero.';
    if (type === 'BUY' && netCost > virtualBalance) {
      return 'Insufficient virtual balance for this order.';
    }
    if (type === 'SELL' && qtyNum > currentHolding) {
      return `Insufficient holdings. You only own ${currentHolding} shares of this stock.`;
    }
    return '';
  };

  const handleExecuteOrder = async () => {
    const validationErr = validateOrder();
    if (validationErr) {
      setError(validationErr);
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const formattedSymbol = symbol.endsWith('.NS') ? symbol : `${symbol}.NS`;
      const endpoint = type === 'BUY' ? '/buy' : '/sell';
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/trade${endpoint}`, {
        symbol: formattedSymbol,
        quantity: qtyNum
      }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      dispatch(updateVirtualBalance(res.data.virtualBalance));
      toast.success(`Successfully executed ${type} order of ${qtyNum} shares of ${symbol}.`);
      if (onSuccess) onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || `Failed to execute ${type.toLowerCase()} order.`);
      toast.error(`Order execution failed: ${err.response?.data?.message || 'Server error'}`);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${type === 'BUY' ? 'Buy' : 'Sell'} ${symbol}`}
      size="md"
    >
      <div className="space-y-6">
        
        {/* Toggle Buy/Sell */}
        <div className="flex bg-secondary-bg p-1 rounded-lg border border-border-color/30">
          <button
            onClick={() => { setType('BUY'); setError(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-md tracking-wider transition-all ${
              type === 'BUY' 
                ? 'bg-positive text-white shadow-lg' 
                : 'text-muted hover:text-text-primary'
            }`}
          >
            BUY (LONG)
          </button>
          <button
            onClick={() => { setType('SELL'); setError(''); }}
            className={`flex-1 py-2 text-xs font-bold rounded-md tracking-wider transition-all ${
              type === 'SELL' 
                ? 'bg-negative text-white shadow-lg' 
                : 'text-muted hover:text-text-primary'
            }`}
          >
            SELL (SHORT)
          </button>
        </div>

        {/* Company Details */}
        <div className="p-4 bg-secondary-bg/50 border border-border-color/30 rounded-lg flex justify-between items-center">
          <div>
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Equities Ticker</p>
            <p className="font-bold text-base text-text-primary mt-0.5">{symbol}</p>
            <p className="text-xs text-muted font-medium truncate max-w-xs">{companyName}</p>
          </div>
          <div className="text-right">
            <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Market Price</p>
            <p className="font-mono font-bold text-lg text-text-primary mt-0.5">{formatCurrency(currentPrice)}</p>
          </div>
        </div>

        {/* Market closed banner */}
        {!isMarketOpen && (
          <div className="p-3.5 bg-warning/5 border border-warning/30 text-warning rounded-lg flex items-start gap-2.5">
            <IoTime className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wide">Market Hours Closed</p>
              <p className="text-[11px] font-medium opacity-85 leading-relaxed mt-0.5">
                Indian markets are open Mon-Fri 9:15 AM - 3:30 PM. Order will execute instantly at current price for simulator purposes.
              </p>
            </div>
          </div>
        )}

        {/* Balance metrics */}
        <div className="grid grid-cols-2 gap-4">
          <div className="p-3 bg-secondary-bg/30 border border-border-color/20 rounded-lg">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted uppercase tracking-wider mb-1">
              <IoWallet className="text-primary-accent" />
              Available Cash
            </div>
            <p className="font-mono font-bold text-sm text-text-primary">{formatCurrency(virtualBalance)}</p>
          </div>
          <div className="p-3 bg-secondary-bg/30 border border-border-color/20 rounded-lg">
            <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted uppercase tracking-wider mb-1">
              <IoShieldCheckmark className="text-secondary-accent" />
              Owned Position
            </div>
            <p className="font-mono font-bold text-sm text-text-primary">{currentHolding} Shares</p>
          </div>
        </div>

        {/* Inputs */}
        <div className="space-y-4">
          <Input 
            type="number"
            label="Quantity to trade"
            placeholder="E.g. 10"
            min="1"
            value={quantity}
            onChange={(e) => {
              setQuantity(e.target.value);
              setError('');
            }}
            disabled={loading}
          />
        </div>

        {/* Financial calculations */}
        <div className="p-4 bg-secondary-bg/40 border border-border-color/30 rounded-lg space-y-2.5 text-xs font-semibold">
          <div className="flex justify-between items-center text-text-secondary">
            <span>Estimated Value</span>
            <span className="font-mono">{formatCurrency(tradeValue)}</span>
          </div>
          <div className="flex justify-between items-center text-muted">
            <span>Brokerage Fee (0.1%)</span>
            <span className="font-mono">{formatCurrency(brokerage)}</span>
          </div>
          <div className="flex justify-between items-center text-muted">
            <span>STT / Transaction Tax (0.1%)</span>
            <span className="font-mono">{formatCurrency(stt)}</span>
          </div>
          <div className="border-t border-border-color/30 pt-2.5 flex justify-between items-center text-sm font-bold">
            <span className="text-text-primary">Net transaction value</span>
            <span className={`font-mono text-glow-${type === 'BUY' ? 'negative' : 'positive'} ${type === 'BUY' ? 'text-negative' : 'text-positive'}`}>
              {formatCurrency(netCost)}
            </span>
          </div>
        </div>

        {error && (
          <p className="text-xs text-negative font-bold text-center bg-negative/5 p-2 rounded border border-negative/20">
            {error}
          </p>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button 
            variant="secondary"
            className="flex-1 py-3"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            variant={type === 'BUY' ? 'success' : 'danger'}
            className="flex-1 py-3 uppercase tracking-wider font-bold"
            onClick={handleExecuteOrder}
            isLoading={loading}
          >
            {type} Shares
          </Button>
        </div>

      </div>
    </Modal>
  );
};

export default BuySellModal;
