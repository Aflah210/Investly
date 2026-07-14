import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from '../components/ui/Toast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { TableSkeleton } from '../components/ui/Loader';
import BuySellModal from '../components/BuySellModal';
import Input from '../components/ui/Input';
import { 
  IoBookmark, 
  IoGrid, 
  IoList, 
  IoTrash, 
  IoFlash, 
  IoEye, 
  IoSearch 
} from 'react-icons/io5';

// Cap & Sector Static Database lookup for mock listings inside watchlists
const stockMetaData = {
  RELIANCE: { name: 'Reliance Industries', sector: 'Energy', aiScore: 8.5 },
  TCS: { name: 'Tata Consultancy Services', sector: 'IT', aiScore: 9.1 },
  HDFCBANK: { name: 'HDFC Bank', sector: 'Financials', aiScore: 7.8 },
  ICICIBANK: { name: 'ICICI Bank', sector: 'Financials', aiScore: 8.2 },
  INFY: { name: 'Infosys', sector: 'IT', aiScore: 8.0 },
  ITC: { name: 'ITC Ltd.', sector: 'Consumer Staples', aiScore: 8.7 },
  SBIN: { name: 'State Bank of India', sector: 'Financials', aiScore: 7.2 },
  BHARTIARTL: { name: 'Bharti Airtel', sector: 'Communication Services', aiScore: 8.4 },
  LT: { name: 'Larsen & Toubro', sector: 'Industrials', aiScore: 8.6 },
  TATAMOTORS: { name: 'Tata Motors', sector: 'Consumer Discretionary', aiScore: 7.5 },
  WIPRO: { name: 'Wipro', sector: 'IT', aiScore: 8.1 },
  COALINDIA: { name: 'Coal India', sector: 'Energy', aiScore: 6.9 },
  ZOMATO: { name: 'Zomato Ltd.', sector: 'Consumer Discretionary', aiScore: 7.4 },
  HAL: { name: 'Hindustan Aeronautics', sector: 'Industrials', aiScore: 8.9 },
  SUZLON: { name: 'Suzlon Energy', sector: 'Industrials', aiScore: 5.8 },
  YESBANK: { name: 'Yes Bank', sector: 'Financials', aiScore: 4.8 },
  TATACHEM: { name: 'Tata Chemicals', sector: 'Materials', aiScore: 7.0 },
  MRF: { name: 'MRF', sector: 'Consumer Discretionary', aiScore: 8.3 }
};

const Watchlist = () => {
  const navigate = useNavigate();
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marketData, setMarketData] = useState({});
  const [isGridView, setIsGridView] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Trade Modal
  const [isTradeOpen, setIsTradeOpen] = useState(false);
  const [selectedTradeSymbol, setSelectedTradeSymbol] = useState('');
  const [selectedTradePrice, setSelectedTradePrice] = useState(0);

  const fetchWatchlistData = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/watchlist`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const stocksList = res.data?.stocks || [];
      setWatchlist(stocksList);

      if (stocksList.length > 0) {
        const symbols = stocksList.map(s => s.symbol.replace('.NS', '')).join(',');
        const priceRes = await axios.get(`http://localhost:8000/api/stocks/batch?tickers=${encodeURIComponent(symbols)}`);
        setMarketData(priceRes.data);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to load watchlist.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWatchlistData();
  }, []);

  const handleRemove = async (symbol) => {
    const formatted = symbol.endsWith('.NS') ? symbol : `${symbol}.NS`;
    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/api/watchlist/${formatted}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      setWatchlist(prev => prev.filter(s => s.symbol !== formatted));
      toast.info(`Removed ${symbol} from watchlist.`);
    } catch (err) {
      console.error(err);
      toast.error("Failed to remove watchlist item.");
    }
  };

  const triggerTrade = (symbol, price) => {
    setSelectedTradeSymbol(symbol);
    setSelectedTradePrice(price);
    setIsTradeOpen(true);
  };

  // Filtered lists
  const processedWatchlist = useMemo(() => {
    return watchlist.map(s => {
      const cleanSym = s.symbol.replace('.NS', '');
      const meta = stockMetaData[cleanSym] || { name: `${cleanSym} Ltd.`, sector: 'General', aiScore: 7.0 };
      const live = marketData[cleanSym] || { currentPrice: 1000, percentChange: 0 };
      return {
        ...s,
        symbol: cleanSym,
        name: meta.name,
        sector: meta.sector,
        aiScore: meta.aiScore,
        currentPrice: live.currentPrice,
        percentChange: live.percentChange
      };
    }).filter(s => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q);
    });
  }, [watchlist, marketData, searchTerm]);

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val);
  };

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto select-none">
      
      {/* Title */}
      <div className="flex justify-between items-center border-b border-border-color/30 pb-6">
        <div>
          <h1 className="text-3xl font-black text-text-primary tracking-tight">Your Watchlist</h1>
          <p className="text-muted text-sm mt-1 font-medium">Keep tabs on potential buy configurations.</p>
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={4} cols={5} />
      ) : watchlist.length === 0 ? (
        <EmptyState 
          title="Watchlist is currently empty"
          description="Build watchlist tags to track prices. Explore the market intelligence lists to start."
          icon={IoBookmark}
          actionLabel="Explore Market Stocks"
          onActionClick={() => navigate('/explore')}
        />
      ) : (
        <>
          {/* Query Filters */}
          <div className="p-4 bg-card-bg/40 border border-border-color/30 rounded-custom flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex-1 max-w-md w-full">
              <Input 
                icon={IoSearch}
                placeholder="Query watchlisted stocks..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            {/* View toggler */}
            <div className="flex items-center gap-2 border border-border-color/30 p-1 bg-secondary-bg/50 rounded-lg shrink-0">
              <button 
                onClick={() => setIsGridView(true)}
                className={`p-1.5 rounded-md transition-all ${isGridView ? 'bg-card-bg text-primary-accent shadow-sm' : 'text-muted hover:text-text-primary'}`}
              >
                <IoGrid className="w-4.5 h-4.5" />
              </button>
              <button 
                onClick={() => setIsGridView(false)}
                className={`p-1.5 rounded-md transition-all ${!isGridView ? 'bg-card-bg text-primary-accent shadow-sm' : 'text-muted hover:text-text-primary'}`}
              >
                <IoList className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* Cards or Table */}
          {processedWatchlist.length > 0 ? (
            isGridView ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {processedWatchlist.map((stock) => {
                  const isGainer = stock.percentChange >= 0;
                  return (
                    <div 
                      key={stock.symbol}
                      className="bg-card-bg border border-border-color/40 hover:border-primary-accent/40 rounded-custom p-5 flex flex-col justify-between group transition-all duration-300 hover:-translate-y-0.5"
                    >
                      <div>
                        {/* Header */}
                        <div className="flex justify-between items-start gap-2 border-b border-border-color/20 pb-3">
                          <div>
                            <h4 
                              onClick={() => navigate(`/stock/${stock.symbol}`)}
                              className="font-bold text-base text-text-primary hover:text-primary-accent transition-colors cursor-pointer tracking-tight"
                            >
                              {stock.symbol}
                            </h4>
                            <p className="text-[10px] text-muted font-medium uppercase truncate max-w-[120px]">{stock.name}</p>
                          </div>
                          
                          <button 
                            onClick={() => handleRemove(stock.symbol)}
                            className="p-1.5 rounded-lg text-muted hover:text-negative hover:bg-negative/10 transition-all cursor-pointer"
                            title="Remove watchlist tag"
                          >
                            <IoTrash className="w-4.5 h-4.5" />
                          </button>
                        </div>

                        {/* Price Details */}
                        <div className="mt-4 flex justify-between items-end">
                          <div>
                            <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Market Price</p>
                            <p className="font-mono font-bold text-base text-text-primary mt-0.5">{formatCurrency(stock.currentPrice)}</p>
                          </div>
                          <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded-md ${
                            isGainer ? 'bg-positive/10 text-positive' : 'bg-negative/10 text-negative'
                          }`}>
                            {isGainer ? '+' : ''}{stock.percentChange}%
                          </span>
                        </div>

                        {/* Badges info */}
                        <div className="mt-4 pt-3.5 border-t border-border-color/20 flex justify-between items-center text-[10px] font-bold text-muted uppercase">
                          <span>{stock.sector}</span>
                          <Badge variant={stock.aiScore >= 8 ? 'success' : 'secondary'}>
                            AI: {stock.aiScore}/10
                          </Badge>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-5 flex gap-2.5">
                        <Button 
                          variant="secondary" 
                          size="sm"
                          className="flex-1"
                          onClick={() => navigate(`/stock/${stock.symbol}`)}
                          icon={IoEye}
                        >
                          Details
                        </Button>
                        <Button 
                          variant="primary" 
                          size="sm"
                          className="flex-1"
                          onClick={() => triggerTrade(stock.symbol, stock.currentPrice)}
                          icon={IoFlash}
                        >
                          Buy
                        </Button>
                      </div>

                    </div>
                  );
                })}
              </div>
            ) : (
              <Table headers={['Symbol', 'Company Name', 'Sector', 'Live Price', 'Change %', 'AI Score', 'Actions']}>
                {processedWatchlist.map((stock) => {
                  const isGainer = stock.percentChange >= 0;
                  return (
                    <tr key={stock.symbol} className="hover:bg-secondary-bg/30 transition-colors">
                      <td className="px-6 py-4">
                        <span 
                          onClick={() => navigate(`/stock/${stock.symbol}`)}
                          className="font-bold text-text-primary hover:text-primary-accent cursor-pointer"
                        >
                          {stock.symbol}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs font-medium text-muted max-w-[200px] truncate">{stock.name}</td>
                      <td className="px-6 py-4 text-xs font-semibold text-text-secondary">{stock.sector}</td>
                      <td className="px-6 py-4 font-mono text-xs font-bold text-text-primary">{formatCurrency(stock.currentPrice)}</td>
                      <td className="px-6 py-4">
                        <span className={`text-xs font-bold font-mono ${isGainer ? 'text-positive' : 'text-negative'}`}>
                          {isGainer ? '+' : ''}{stock.percentChange}%
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant={stock.aiScore >= 8 ? 'success' : 'secondary'}>
                          {stock.aiScore}/10
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button 
                            variant="secondary" 
                            size="sm" 
                            className="py-1"
                            onClick={() => navigate(`/stock/${stock.symbol}`)}
                            icon={IoEye}
                          >
                            View
                          </Button>
                          <Button 
                            variant="primary" 
                            size="sm" 
                            className="py-1"
                            onClick={() => triggerTrade(stock.symbol, stock.currentPrice)}
                            icon={IoFlash}
                          >
                            Buy
                          </Button>
                          <Button 
                            variant="danger" 
                            size="sm" 
                            className="py-1"
                            onClick={() => handleRemove(stock.symbol)}
                            icon={IoTrash}
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </Table>
            )
          ) : (
            <div className="p-8 border border-dashed border-border-color/30 rounded-custom text-center text-muted text-xs">
              No watchlist items match search filter.
            </div>
          )}
        </>
      )}

      {/* Buy/Sell Modal */}
      {isTradeOpen && (
        <BuySellModal 
          isOpen={isTradeOpen}
          onClose={() => setIsTradeOpen(false)}
          symbol={selectedTradeSymbol}
          companyName={stockMetaData[selectedTradeSymbol]?.name || `${selectedTradeSymbol} Ltd.`}
          currentPrice={selectedTradePrice}
          onSuccess={fetchWatchlistData}
        />
      )}

    </div>
  );
};

export default Watchlist;
