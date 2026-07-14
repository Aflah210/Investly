import React, { useState, useEffect, useMemo } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  fetchPortfolioStart, 
  fetchPortfolioSuccess, 
  fetchPortfolioFailure 
} from '../store/portfolioSlice';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Loader';
import BuySellModal from '../components/BuySellModal';
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { 
  IoWallet, 
  IoTrendingUp, 
  IoTrendingDown, 
  IoPieChart, 
  IoStatsChart,
  IoFlash,
  IoEye
} from 'react-icons/io5';

// Symbol-to-sector lookup helper
const symbolToSector = {
  RELIANCE: 'Energy',
  TCS: 'IT',
  HDFCBANK: 'Financials',
  ICICIBANK: 'Financials',
  INFY: 'IT',
  ITC: 'Consumer Staples',
  SBIN: 'Financials',
  BHARTIARTL: 'Communication Services',
  LT: 'Industrials',
  TATAMOTORS: 'Consumer Discretionary',
  WIPRO: 'IT',
  COALINDIA: 'Energy',
  ZOMATO: 'Consumer Discretionary',
  HAL: 'Industrials',
  SUZLON: 'Industrials',
  YESBANK: 'Financials',
  TATACHEM: 'Materials',
  MRF: 'Consumer Discretionary'
};

const Portfolio = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { holdings } = useSelector(state => state.portfolio);
  
  const [loading, setLoading] = useState(true);
  const [marketData, setMarketData] = useState({});
  const [isTradeOpen, setIsTradeOpen] = useState(false);
  const [selectedTradeSymbol, setSelectedTradeSymbol] = useState('');
  const [selectedTradePrice, setSelectedTradePrice] = useState(0);

  const fetchPortfolioData = async () => {
    try {
      setLoading(true);
      dispatch(fetchPortfolioStart());
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/portfolio`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const fetchedHoldings = res.data?.holdings || [];
      dispatch(fetchPortfolioSuccess(fetchedHoldings));

      if (fetchedHoldings.length > 0) {
        const symbols = fetchedHoldings.map(h => h.symbol.replace('.NS', '')).join(',');
        const priceRes = await axios.get(`http://localhost:8000/api/stocks/batch?tickers=${encodeURIComponent(symbols)}`);
        setMarketData(priceRes.data);
      }
    } catch (err) {
      console.error(err);
      dispatch(fetchPortfolioFailure(err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchPortfolioData();
    }
  }, [user]);

  const virtualBalance = user?.virtualBalance || 0;

  // Compute overall holdings values
  const computedHoldings = useMemo(() => {
    return holdings.map(h => {
      const cleanSym = h.symbol.replace('.NS', '');
      const currentPrice = marketData[cleanSym]?.currentPrice || h.averageBuyPrice;
      const percentChange = marketData[cleanSym]?.percentChange || 0;
      
      const invested = h.averageBuyPrice * h.quantity;
      const currentVal = currentPrice * h.quantity;
      const pnl = currentVal - invested;
      const pnlPercent = invested > 0 ? (pnl / invested) * 100 : 0;
      const sector = symbolToSector[cleanSym] || 'General';

      return {
        ...h,
        symbol: cleanSym,
        currentPrice,
        invested,
        currentVal,
        pnl,
        pnlPercent,
        sector
      };
    });
  }, [holdings, marketData]);

  const totalInvested = computedHoldings.reduce((sum, h) => sum + h.invested, 0);
  const totalCurrentValue = computedHoldings.reduce((sum, h) => sum + h.currentVal, 0);
  const totalPnL = totalCurrentValue - totalInvested;
  const totalPnLPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;
  
  const totalPortfolioValue = totalCurrentValue + virtualBalance;

  // Sector allocation data
  const sectorAllocation = useMemo(() => {
    const sectors = {};
    computedHoldings.forEach(h => {
      sectors[h.sector] = (sectors[h.sector] || 0) + h.currentVal;
    });

    return Object.entries(sectors).map(([name, value]) => ({
      name,
      value
    }));
  }, [computedHoldings]);

  // Recharts color scheme for pie chart slices
  const COLORS = ['#3B82F6', '#38BDF8', '#22C55E', '#F59E0B', '#9333EA', '#EF4444', '#EC4899'];

  // Portfolio growth mock data
  const timelineData = [
    { name: 'W1', value: 1000000 },
    { name: 'W2', value: 1012000 },
    { name: 'W3', value: 998000 },
    { name: 'W4', value: 1025000 },
    { name: 'W5', value: totalPortfolioValue }
  ];

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val);
  };

  const triggerTrade = (symbol, price) => {
    setSelectedTradeSymbol(symbol);
    setSelectedTradePrice(price);
    setIsTradeOpen(true);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-primary-bg">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto select-none">
      
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-black text-text-primary tracking-tight">Portfolio</h1>
        <p className="text-muted text-sm mt-1">View allocations, sector diversification and returns ledger.</p>
      </div>

      {computedHoldings.length === 0 ? (
        <EmptyState 
          title="Your portfolio is currently empty"
          description="It looks like you haven't bought any virtual stock shares yet. Explore available Indian stocks to start virtual investing."
          icon={IoWallet}
          actionLabel="Explore Stocks"
          onActionClick={() => navigate('/explore')}
        />
      ) : (
        <>
          {/* Portfolio Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-card-bg border border-border-color/30 rounded-custom p-5 space-y-1">
              <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Total Portfolio Value</p>
              <h3 className="text-2xl font-bold font-mono text-text-primary mt-0.5">{formatCurrency(totalPortfolioValue)}</h3>
              <span className="text-[10px] text-muted font-semibold">Includes ₹{virtualBalance.toLocaleString('en-IN')} cash</span>
            </div>

            <div className="bg-card-bg border border-border-color/30 rounded-custom p-5 space-y-1">
              <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Invested Capital</p>
              <h3 className="text-2xl font-bold font-mono text-text-primary mt-0.5">{formatCurrency(totalInvested)}</h3>
              <span className="text-[10px] text-muted font-semibold">Cost value of positions</span>
            </div>

            <div className="bg-card-bg border border-border-color/30 rounded-custom p-5 space-y-1">
              <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Net Position Value</p>
              <h3 className="text-2xl font-bold font-mono text-text-primary mt-0.5">{formatCurrency(totalCurrentValue)}</h3>
              <span className="text-[10px] text-muted font-semibold">Current valuation</span>
            </div>

            <div className="bg-card-bg border border-border-color/30 rounded-custom p-5 space-y-1">
              <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Overall Return PnL</p>
              <h3 className={`text-2xl font-bold font-mono mt-0.5 ${totalPnL >= 0 ? 'text-positive text-glow-positive' : 'text-negative text-glow-negative'}`}>
                {totalPnL >= 0 ? '+' : ''}{formatCurrency(totalPnL)}
              </h3>
              <span className={`text-[10px] font-bold ${totalPnL >= 0 ? 'text-positive' : 'text-negative'}`}>
                {totalPnL >= 0 ? '+' : ''}{totalPnLPercent.toFixed(2)}% ROI
              </span>
            </div>
          </div>

          {/* Allocation Analysis Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Sector allocation */}
            <Card title="Sector Exposure" subtitle="Asset diversification metrics" className="lg:col-span-1">
              <div className="w-full h-56 flex flex-col justify-center items-center">
                {sectorAllocation.length > 0 ? (
                  <ResponsiveContainer width="100%" height="80%">
                    <PieChart>
                      <Pie
                        data={sectorAllocation}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {sectorAllocation.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '8px', color: '#F8FAFC', fontSize: 10 }}
                        formatter={(value) => [formatCurrency(value), 'Value']}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-xs text-muted">No sectors loaded.</p>
                )}
                {/* Sector Legend */}
                <div className="flex flex-wrap gap-2.5 justify-center mt-2.5 text-[10px] font-bold text-muted uppercase">
                  {sectorAllocation.map((item, idx) => (
                    <div key={item.name} className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></span>
                      <span>{item.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Card>

            {/* Growth timeline */}
            <Card title="Profit Timeline" subtitle="Historical portfolio performance" className="lg:col-span-2">
              <div className="w-full h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={timelineData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22C55E" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#22C55E" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
                    <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 9 }} />
                    <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 9 }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '8px', color: '#F8FAFC', fontSize: 10 }}
                      formatter={(value) => [formatCurrency(value), 'Portfolio Value']}
                    />
                    <Area type="monotone" dataKey="value" stroke="#22C55E" strokeWidth={2} fillOpacity={1} fill="url(#colorVal)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>

          </div>

          {/* Holdings detailed grid */}
          <div className="space-y-4">
            <h3 className="text-lg font-bold text-text-primary tracking-tight">Active Holdings Ledger</h3>
            <Table headers={['Symbol', 'Sector', 'Shares Owned', 'Avg Buy Cost', 'Current Price', 'Invested Value', 'Current Value', 'PnL Net', 'Action']}>
              {computedHoldings.map((holding) => {
                const isProfit = holding.pnl >= 0;
                return (
                  <tr key={holding.symbol} className="hover:bg-secondary-bg/30 transition-colors">
                    <td className="px-6 py-4">
                      <span 
                        onClick={() => navigate(`/stock/${holding.symbol}`)}
                        className="font-bold text-text-primary hover:text-primary-accent cursor-pointer"
                      >
                        {holding.symbol}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="muted">{holding.sector}</Badge>
                    </td>
                    <td className="px-6 py-4 font-mono text-xs text-text-primary">{holding.quantity}</td>
                    <td className="px-6 py-4 font-mono text-xs">{formatCurrency(holding.averageBuyPrice)}</td>
                    <td className="px-6 py-4 font-mono text-xs">{formatCurrency(holding.currentPrice)}</td>
                    <td className="px-6 py-4 font-mono text-xs">{formatCurrency(holding.invested)}</td>
                    <td className="px-6 py-4 font-mono text-xs text-text-primary font-semibold">{formatCurrency(holding.currentVal)}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-bold font-mono ${isProfit ? 'text-positive' : 'text-negative'}`}>
                        {isProfit ? '+' : ''}{formatCurrency(holding.pnl)} ({isProfit ? '+' : ''}{holding.pnlPercent.toFixed(2)}%)
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          className="py-1"
                          onClick={() => triggerTrade(holding.symbol, holding.currentPrice)}
                          icon={IoFlash}
                        >
                          Trade
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </Table>
          </div>
        </>
      )}

      {/* Buy/Sell Modal */}
      {isTradeOpen && (
        <BuySellModal 
          isOpen={isTradeOpen}
          onClose={() => setIsTradeOpen(false)}
          symbol={selectedTradeSymbol}
          companyName={`${selectedTradeSymbol} Ltd.`}
          currentPrice={selectedTradePrice}
          onSuccess={fetchPortfolioData}
        />
      )}

    </div>
  );
};

export default Portfolio;
