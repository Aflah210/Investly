import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from '../components/ui/Toast';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import Dropdown from '../components/ui/Dropdown';
import { TableSkeleton } from '../components/ui/Loader';
import BuySellModal from '../components/BuySellModal';
import { 
  IoSearch, 
  IoGrid, 
  IoList, 
  IoBookmark, 
  IoBookmarkOutline, 
  IoFlash, 
  IoFilter, 
  IoEye 
} from 'react-icons/io5';

// Top NIFTY Indian Stocks list
const topStocks = [
  { symbol: "RELIANCE", name: "Reliance Industries", sector: "Energy", cap: "large", aiScore: 8.5 },
  { symbol: "TCS", name: "Tata Consultancy Services", sector: "IT", cap: "large", aiScore: 9.1 },
  { symbol: "HDFCBANK", name: "HDFC Bank", sector: "Financials", cap: "large", aiScore: 7.8 },
  { symbol: "ICICIBANK", name: "ICICI Bank", sector: "Financials", cap: "large", aiScore: 8.2 },
  { symbol: "INFY", name: "Infosys", sector: "IT", cap: "large", aiScore: 8.0 },
  { symbol: "ITC", name: "ITC", sector: "Consumer Staples", cap: "large", aiScore: 8.7 },
  { symbol: "SBIN", name: "State Bank of India", sector: "Financials", cap: "large", aiScore: 7.2 },
  { symbol: "BHARTIARTL", name: "Bharti Airtel", sector: "Communication Services", cap: "large", aiScore: 8.4 },
  { symbol: "LT", name: "Larsen & Toubro", sector: "Industrials", cap: "large", aiScore: 8.6 },
  { symbol: "TATAMOTORS", name: "Tata Motors", sector: "Consumer Discretionary", cap: "mid", aiScore: 7.5 },
  { symbol: "WIPRO", name: "Wipro", sector: "IT", cap: "mid", aiScore: 8.1 },
  { symbol: "COALINDIA", name: "Coal India", sector: "Energy", cap: "mid", aiScore: 6.9 },
  { symbol: "ZOMATO", name: "Zomato", sector: "Consumer Discretionary", cap: "mid", aiScore: 7.4 },
  { symbol: "HAL", name: "Hindustan Aeronautics", sector: "Industrials", cap: "mid", aiScore: 8.9 },
  { symbol: "SUZLON", name: "Suzlon Energy", sector: "Industrials", cap: "small", aiScore: 5.8 },
  { symbol: "YESBANK", name: "Yes Bank", sector: "Financials", cap: "small", aiScore: 4.8 },
  { symbol: "TATACHEM", name: "Tata Chemicals", sector: "Materials", cap: "small", aiScore: 7.0 },
  { symbol: "MRF", name: "MRF", sector: "Consumer Discretionary", cap: "mid", aiScore: 8.3 }
];

const Explore = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSector, setSelectedSector] = useState('all');
  const [selectedCap, setSelectedCap] = useState('all');
  const [maxPrice, setMaxPrice] = useState(100000);
  const [sortBy, setSortBy] = useState('default');
  const [isGridView, setIsGridView] = useState(true);
  const [marketData, setMarketData] = useState({});
  const [watchlistSymbols, setWatchlistSymbols] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Trade Modal States
  const [isTradeOpen, setIsTradeOpen] = useState(false);
  const [selectedTradeSymbol, setSelectedTradeSymbol] = useState('');
  const [selectedTradePrice, setSelectedTradePrice] = useState(0);

  const fetchExploreData = async () => {
    try {
      setIsLoading(true);
      // Fetch prices
      const symbols = topStocks.map(s => s.symbol).join(',');
      const priceRes = await axios.get(`http://localhost:8000/api/stocks/batch?tickers=${encodeURIComponent(symbols)}`);
      setMarketData(priceRes.data);

      // Fetch watchlist
      const watchlistRes = await axios.get(`${import.meta.env.VITE_API_URL}/api/watchlist`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const watchlisted = watchlistRes.data?.stocks?.map(s => s.symbol.replace('.NS', '')) || [];
      setWatchlistSymbols(watchlisted);
    } catch (error) {
      console.error("Failed to load market telemetry", error);
      toast.error("Telemetry fetch issues. Verify servers are active.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchExploreData();
  }, []);

  const handleWatchlistToggle = async (symbol) => {
    const isWatchlisted = watchlistSymbols.includes(symbol);
    const formattedSymbol = `${symbol}.NS`;
    try {
      if (isWatchlisted) {
        await axios.delete(`${import.meta.env.VITE_API_URL}/api/watchlist/${formattedSymbol}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setWatchlistSymbols(prev => prev.filter(s => s !== symbol));
        toast.info(`Removed ${symbol} from watchlist.`);
      } else {
        await axios.post(`${import.meta.env.VITE_API_URL}/api/watchlist`, {
          symbol: formattedSymbol
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setWatchlistSymbols(prev => [...prev, symbol]);
        toast.success(`Added ${symbol} to watchlist.`);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update watchlist.");
    }
  };

  const triggerQuickBuy = (symbol, price) => {
    setSelectedTradeSymbol(symbol);
    setSelectedTradePrice(price);
    setIsTradeOpen(true);
  };

  // Sectors list
  const sectors = useMemo(() => {
    const list = new Set(topStocks.map(s => s.sector));
    return ['all', ...Array.from(list)];
  }, []);

  // Filtered and Sorted Stocks
  const processedStocks = useMemo(() => {
    let result = topStocks.map(s => {
      const livePrice = marketData[s.symbol]?.currentPrice || 1000;
      const liveChange = marketData[s.symbol]?.percentChange || 0;
      // Large cap mock cap = 7 Lakh Cr, mid cap = 80k Cr, small cap = 15k Cr
      const capVal = s.cap === 'large' ? '₹7,50,000 Cr' : s.cap === 'mid' ? '₹95,000 Cr' : '₹12,500 Cr';
      return {
        ...s,
        currentPrice: livePrice,
        percentChange: liveChange,
        marketCapDisplay: capVal
      };
    });

    // Search filter
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      result = result.filter(s => s.symbol.toLowerCase().includes(q) || s.name.toLowerCase().includes(q));
    }

    // Sector filter
    if (selectedSector !== 'all') {
      result = result.filter(s => s.sector === selectedSector);
    }

    // Cap filter
    if (selectedCap !== 'all') {
      result = result.filter(s => s.cap === selectedCap);
    }

    // Price Filter
    result = result.filter(s => s.currentPrice <= maxPrice);

    // Sorting
    if (sortBy === 'gainers') {
      result.sort((a, b) => b.percentChange - a.percentChange);
    } else if (sortBy === 'losers') {
      result.sort((a, b) => a.percentChange - b.percentChange);
    } else if (sortBy === 'aiScore') {
      result.sort((a, b) => b.aiScore - a.aiScore);
    }

    return result;
  }, [marketData, searchTerm, selectedSector, selectedCap, maxPrice, sortBy]);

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
      <div>
        <h1 className="text-3xl font-black tracking-tight text-text-primary">Explore Stocks</h1>
        <p className="text-muted text-sm mt-1">Scan, bookmark and execute quick transactions on the Top Indian Equities.</p>
      </div>

      {/* Filter and Control Dashboard */}
      <div className="p-5 bg-card-bg/40 border border-border-color/30 rounded-custom space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Input 
            icon={IoSearch}
            placeholder="Search company symbol or name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Dropdown 
            options={sectors.map(sec => ({ value: sec, label: sec === 'all' ? 'All Sectors' : sec }))}
            value={selectedSector}
            onChange={setSelectedSector}
          />
          <Dropdown 
            options={[
              { value: 'all', label: 'All Caps' },
              { value: 'large', label: 'Large Cap (> ₹2L Cr)' },
              { value: 'mid', label: 'Mid Cap (₹50k - ₹2L Cr)' },
              { value: 'small', label: 'Small Cap (< ₹50k Cr)' },
            ]}
            value={selectedCap}
            onChange={setSelectedCap}
          />
          <Dropdown 
            options={[
              { value: 'default', label: 'Sort: Default' },
              { value: 'gainers', label: 'Sort: Top Gainers (▲)' },
              { value: 'losers', label: 'Sort: Top Losers (▼)' },
              { value: 'aiScore', label: 'Sort: Highest AI Score' },
            ]}
            value={sortBy}
            onChange={setSortBy}
          />
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center pt-2 gap-4">
          {/* Price Range Slider */}
          <div className="flex-1 flex items-center gap-3 max-w-md">
            <span className="text-xs font-semibold text-muted shrink-0">Max Price:</span>
            <input 
              type="range"
              min="10"
              max="100000"
              step="50"
              value={maxPrice}
              onChange={(e) => setMaxPrice(parseInt(e.target.value))}
              className="w-full accent-primary-accent"
            />
            <span className="text-xs font-mono font-bold text-text-primary shrink-0 min-w-[70px] text-right">
              {maxPrice >= 100000 ? 'Any' : formatCurrency(maxPrice)}
            </span>
          </div>

          {/* Grid/List toggles */}
          <div className="flex items-center justify-end gap-2 border border-border-color/30 p-1 bg-secondary-bg/50 rounded-lg shrink-0">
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
      </div>

      {/* Grid or List content */}
      {isLoading ? (
        <TableSkeleton rows={6} cols={4} />
      ) : processedStocks.length > 0 ? (
        isGridView ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {processedStocks.map((stock) => {
              const inWatchlist = watchlistSymbols.includes(stock.symbol);
              const isGainer = stock.percentChange >= 0;
              return (
                <div 
                  key={stock.symbol}
                  className="bg-card-bg border border-border-color/40 hover:border-primary-accent/40 rounded-custom p-5 flex flex-col justify-between group relative overflow-hidden transition-all duration-300 hover:-translate-y-0.5"
                >
                  {/* Decorative background glow */}
                  <div className="absolute top-0 right-0 w-20 h-20 bg-primary-accent/5 rounded-full blur-2xl group-hover:bg-primary-accent/10 transition-all duration-500"></div>
                  
                  <div>
                    {/* Header */}
                    <div className="flex justify-between items-start gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-secondary-bg border border-border-color/60 flex items-center justify-center font-black text-xs text-secondary-accent">
                          {stock.symbol.slice(0, 2)}
                        </div>
                        <div>
                          <h4 
                            onClick={() => navigate(`/stock/${stock.symbol}`)}
                            className="font-bold text-base text-text-primary hover:text-primary-accent transition-colors cursor-pointer tracking-tight"
                          >
                            {stock.symbol}
                          </h4>
                          <p className="text-[10px] text-muted font-medium truncate max-w-[120px] uppercase tracking-wider mt-0.5">
                            {stock.name}
                          </p>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => handleWatchlistToggle(stock.symbol)}
                        className="p-1.5 rounded-lg text-muted hover:text-warning hover:bg-secondary-bg transition-all cursor-pointer"
                        title={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
                      >
                        {inWatchlist ? <IoBookmark className="w-4 h-4 text-warning" /> : <IoBookmarkOutline className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* Price and Details */}
                    <div className="mt-5 flex justify-between items-end">
                      <div>
                        <p className="text-[10px] font-bold text-muted uppercase tracking-widest">Market Price</p>
                        <p className="font-mono font-bold text-base text-text-primary mt-0.5">{formatCurrency(stock.currentPrice)}</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded-md ${
                          isGainer ? 'bg-positive/10 text-positive' : 'bg-negative/10 text-negative'
                        }`}>
                          {isGainer ? '+' : ''}{stock.percentChange}%
                        </span>
                      </div>
                    </div>

                    {/* Metrics info */}
                    <div className="mt-5 pt-3.5 border-t border-border-color/20 flex justify-between text-[10px] font-bold text-muted uppercase tracking-wider">
                      <span>{stock.sector}</span>
                      <span>{stock.cap} cap</span>
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="mt-5 space-y-2">
                    <div className="flex justify-between items-center bg-secondary-bg/60 p-2 border border-border-color/30 rounded-lg">
                      <span className="text-[10px] font-bold text-muted uppercase tracking-wider">AI composite Score</span>
                      <Badge variant={stock.aiScore >= 8 ? 'success' : stock.aiScore >= 6 ? 'secondary' : 'warning'}>
                        {stock.aiScore}/10
                      </Badge>
                    </div>

                    <div className="flex gap-2 pt-1">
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
                        onClick={() => triggerQuickBuy(stock.symbol, stock.currentPrice)}
                        icon={IoFlash}
                      >
                        Buy
                      </Button>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        ) : (
          <Table headers={['Symbol', 'Company Name', 'Market Price', 'Change %', 'Sector', 'AI Score', 'Actions']}>
            {processedStocks.map((stock) => {
              const inWatchlist = watchlistSymbols.includes(stock.symbol);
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
                  <td className="px-6 py-4 font-medium text-xs text-muted max-w-[200px] truncate">{stock.name}</td>
                  <td className="px-6 py-4 font-mono text-xs font-bold text-text-primary">{formatCurrency(stock.currentPrice)}</td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold font-mono ${isGainer ? 'text-positive' : 'text-negative'}`}>
                      {isGainer ? '+' : ''}{stock.percentChange}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs font-medium text-text-secondary">{stock.sector}</td>
                  <td className="px-6 py-4">
                    <Badge variant={stock.aiScore >= 8 ? 'success' : stock.aiScore >= 6 ? 'secondary' : 'warning'}>
                      {stock.aiScore}/10
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <Button 
                        variant="secondary" 
                        size="sm" 
                        className="py-1"
                        onClick={() => handleWatchlistToggle(stock.symbol)}
                        icon={inWatchlist ? IoBookmark : IoBookmarkOutline}
                      >
                        {inWatchlist ? 'Saved' : 'Watch'}
                      </Button>
                      <Button 
                        variant="primary" 
                        size="sm" 
                        className="py-1"
                        onClick={() => triggerQuickBuy(stock.symbol, stock.currentPrice)}
                        icon={IoFlash}
                      >
                        Buy
                      </Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </Table>
        )
      ) : (
        <div className="p-12 border border-dashed border-border-color/30 rounded-custom text-center text-muted">
          No stocks match the search filters. Try loosening parameters.
        </div>
      )}

      {/* Buy/Sell Modal */}
      {isTradeOpen && (
        <BuySellModal 
          isOpen={isTradeOpen}
          onClose={() => setIsTradeOpen(false)}
          symbol={selectedTradeSymbol}
          companyName={topStocks.find(s => s.symbol === selectedTradeSymbol)?.name || `${selectedTradeSymbol} Ltd.`}
          currentPrice={selectedTradePrice}
          onSuccess={fetchExploreData}
        />
      )}

    </div>
  );
};

export default Explore;
