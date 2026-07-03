import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  fetchPortfolioStart, 
  fetchPortfolioSuccess, 
  fetchPortfolioFailure,
  fetchTransactionsSuccess
} from '../store/portfolioSlice';
import { updateVirtualBalance } from '../store/authSlice';
import { toast } from '../components/ui/Toast';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import { CardSkeleton } from '../components/ui/Loader';
import BuySellModal from '../components/BuySellModal';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  CartesianGrid
} from 'recharts';
import { 
  IoTrendingUp, 
  IoTrendingDown, 
  IoSparkles, 
  IoReceipt, 
  IoWallet, 
  IoFlash, 
  IoRefresh,
  IoArrowForward,
  IoBookmark
} from 'react-icons/io5';

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { holdings } = useSelector((state) => state.portfolio);
  
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [marketData, setMarketData] = useState({});
  const [resetLoading, setResetLoading] = useState(false);
  const [isTradeOpen, setIsTradeOpen] = useState(false);
  const [selectedTradeSymbol, setSelectedTradeSymbol] = useState('RELIANCE');
  const [selectedTradePrice, setSelectedTradePrice] = useState(2450);

  // Simulated Index Data
  const indexData = {
    nifty: { name: "NIFTY 50", value: "22,350.70", change: "+110.20", percentChange: "+0.49%", isPositive: true },
    sensex: { name: "SENSEX", value: "73,628.60", change: "+385.10", percentChange: "+0.53%", isPositive: true }
  };

  // Sparkline SVG lines
  const sparklineUp = "M 0 35 Q 20 20 40 40 T 80 15 T 120 5";
  const sparklineDown = "M 0 10 Q 20 30 40 15 T 80 35 T 120 45";

  // Recharts Chart Data (Growth Timeline)
  const performanceData = [
    { name: 'Jan', value: 1000000 },
    { name: 'Feb', value: 1024500 },
    { name: 'Mar', value: 1058000 },
    { name: 'Apr', value: 1032000 },
    { name: 'May', value: 1084200 },
    { name: 'Jun', value: 1145000 },
    { name: 'Jul', value: 1245000 },
  ];

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      // Fetch portfolio holdings
      dispatch(fetchPortfolioStart());
      const portfolioRes = await axios.get(`${import.meta.env.VITE_API_URL}/api/portfolio`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const fetchedHoldings = portfolioRes.data?.holdings || [];
      dispatch(fetchPortfolioSuccess(fetchedHoldings));

      // Fetch transaction history
      const transactionRes = await axios.get(`${import.meta.env.VITE_API_URL}/api/trade/history`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const fetchedTransactions = transactionRes.data || [];
      setTransactions(fetchedTransactions.slice(0, 3)); // show top 3 recent
      dispatch(fetchTransactionsSuccess(fetchedTransactions));

      // Fetch active stock prices (Reliance, TCS, HDFCBANK) for watchlist preview
      const stockRes = await axios.get(`http://localhost:8000/api/stocks/batch?tickers=RELIANCE,TCS,HDFCBANK,INFY,TATAMOTORS`);
      setMarketData(stockRes.data);
    } catch (error) {
      console.error('Error loading dashboard data', error);
      dispatch(fetchPortfolioFailure(error.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  // Calculate portfolio values
  const virtualBalance = user?.virtualBalance || 0;
  
  const totalHoldingsValue = holdings.reduce((sum, holding) => {
    const currentPrice = marketData[holding.symbol.replace('.NS', '')]?.currentPrice || holding.averageBuyPrice;
    return sum + (currentPrice * holding.quantity);
  }, 0);

  const totalCapital = virtualBalance + totalHoldingsValue;
  const initialCapital = 1000000;
  const overallPnL = totalCapital - initialCapital;
  const overallPnLPercent = ((overallPnL / initialCapital) * 100).toFixed(2);
  const isPositiveReturn = overallPnL >= 0;

  const handleResetSimulator = async () => {
    if (!window.confirm("Are you sure you want to reset your virtual balance to ₹10 Lakhs and wipe transactions?")) return;
    setResetLoading(true);
    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/reset-balance`, {}, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      
      // Wipe portfolio entries on the backend directly (by selling or resetting portfolio)
      // For simulator simplicity, we reset balance and notify. We can also reload.
      dispatch(updateVirtualBalance(res.data.virtualBalance));
      toast.success("Successfully reset virtual trading balance.");
      await fetchDashboardData();
    } catch (err) {
      console.error(err);
      toast.error("Failed to reset simulator.");
    } finally {
      setResetLoading(false);
    }
  };

  const openQuickTrade = (symbol) => {
    const cleanSym = symbol.replace('.NS', '');
    const price = marketData[cleanSym]?.currentPrice || 1500;
    setSelectedTradeSymbol(cleanSym);
    setSelectedTradePrice(price);
    setIsTradeOpen(true);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(value);
  };

  if (loading) {
    return (
      <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-border-color/20 rounded animate-pulse" />
            <div className="h-4 w-64 bg-border-color/20 rounded animate-pulse" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto select-none">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border-color/25 pb-6">
        <div>
          <h1 className="text-3xl font-black text-text-primary tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-muted text-sm mt-1">
            Real-time analytics and neural telemetry updates.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={handleResetSimulator}
            isLoading={resetLoading}
            icon={IoRefresh}
          >
            Reset Simulator
          </Button>
          <Button 
            variant="primary" 
            size="sm" 
            onClick={() => openQuickTrade('RELIANCE')}
            icon={IoFlash}
          >
            Quick Trade
          </Button>
        </div>
      </div>

      {/* Row 1 Grid: Portfolio Summary, Market Overview, Watchlist Preview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Portfolio Summary Card */}
        <Card 
          title="Portfolio Summary" 
          subtitle="Net Asset Telemetry"
          icon={IoWallet}
        >
          <div className="space-y-4">
            <div>
              <p className="text-xs text-muted font-semibold uppercase tracking-wider">Total Value</p>
              <h2 className="text-3xl font-bold font-mono text-text-primary mt-1">
                {formatCurrency(totalCapital)}
              </h2>
              <div className="flex items-center gap-1.5 mt-1">
                {isPositiveReturn ? (
                  <IoTrendingUp className="text-positive w-4 h-4" />
                ) : (
                  <IoTrendingDown className="text-negative w-4 h-4" />
                )}
                <span className={`text-xs font-bold ${isPositiveReturn ? 'text-positive' : 'text-negative'}`}>
                  {isPositiveReturn ? '+' : ''}{formatCurrency(overallPnL)} ({overallPnLPercent}%)
                </span>
              </div>
            </div>
            <div className="border-t border-border-color/30 pt-3 flex justify-between text-xs font-semibold text-muted">
              <span>Virtual Cash Available:</span>
              <span className="font-mono text-text-primary">{formatCurrency(virtualBalance)}</span>
            </div>
            <div className="flex gap-2.5 pt-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={() => navigate('/portfolio')}>
                View Holdings
              </Button>
              <Button variant="secondary" size="sm" className="flex-1" onClick={() => navigate('/transactions')}>
                View Ledger
              </Button>
            </div>
          </div>
        </Card>

        {/* Market Overview Card */}
        <Card 
          title="Market Overview" 
          subtitle="Indices Stream"
          icon={IoTrendingUp}
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted font-semibold uppercase tracking-wider">{indexData.nifty.name}</p>
                <h4 className="text-xl font-bold font-mono text-text-primary mt-0.5">{indexData.nifty.value}</h4>
                <span className="text-xs text-positive font-bold">{indexData.nifty.change} ({indexData.nifty.percentChange})</span>
              </div>
              <svg className="w-24 h-12 stroke-positive fill-none" strokeWidth="2.5">
                <path d={sparklineUp} />
              </svg>
            </div>
            <div className="border-t border-border-color/30 pt-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted font-semibold uppercase tracking-wider">{indexData.sensex.name}</p>
                <h4 className="text-xl font-bold font-mono text-text-primary mt-0.5">{indexData.sensex.value}</h4>
                <span className="text-xs text-positive font-bold">{indexData.sensex.change} ({indexData.sensex.percentChange})</span>
              </div>
              <svg className="w-24 h-12 stroke-positive fill-none" strokeWidth="2.5">
                <path d={sparklineUp} />
              </svg>
            </div>
          </div>
        </Card>

        {/* Watchlist Preview Card */}
        <Card 
          title="Watchlist Preview" 
          subtitle="Bookmarked equities"
          icon={IoBookmark}
          action={
            <Link to="/watchlist" className="text-xs font-semibold text-primary-accent hover:underline flex items-center gap-0.5">
              Edit <IoArrowForward className="w-3.5 h-3.5" />
            </Link>
          }
        >
          <div className="space-y-3">
            {['RELIANCE', 'TCS', 'HDFCBANK'].map((sym) => {
              const info = marketData[sym];
              const isGainer = info ? info.change >= 0 : true;
              return (
                <div 
                  key={sym} 
                  className="flex items-center justify-between p-2 hover:bg-secondary-bg/50 rounded-lg cursor-pointer transition-colors border border-transparent hover:border-border-color/30"
                  onClick={() => navigate(`/stock/${sym}`)}
                >
                  <div>
                    <p className="text-xs font-bold text-text-primary">{sym}</p>
                    <p className="text-[10px] text-muted font-medium">Live Feed</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold font-mono text-text-primary">
                      {info ? `₹${info.currentPrice}` : '...'}
                    </p>
                    <span className={`text-[10px] font-bold ${isGainer ? 'text-positive' : 'text-negative'}`}>
                      {info ? `${isGainer ? '+' : ''}${info.percentChange}%` : '...'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Row 2 Grid: Top Movers, AI Insights, Performance Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Top Movers Card */}
        <Card 
          title="Top Movers" 
          subtitle="NSE Daily Gainers/Losers"
          className="lg:col-span-1"
        >
          <div className="space-y-5">
            <div>
              <p className="text-[10px] font-bold text-positive uppercase tracking-wider mb-2.5">Top Gainers</p>
              <div className="space-y-2">
                <div 
                  onClick={() => openQuickTrade('INFY')}
                  className="flex items-center justify-between p-2 bg-positive/5 border border-positive/10 rounded-lg hover:border-positive/30 cursor-pointer transition-all"
                >
                  <span className="text-xs font-bold text-text-primary">INFY</span>
                  <div className="flex items-center gap-1">
                    <IoTrendingUp className="text-positive w-3.5 h-3.5" />
                    <span className="text-xs font-bold text-positive">+3.1%</span>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <p className="text-[10px] font-bold text-negative uppercase tracking-wider mb-2.5">Top Losers</p>
              <div className="space-y-2">
                <div 
                  onClick={() => openQuickTrade('TATAMOTORS')}
                  className="flex items-center justify-between p-2 bg-negative/5 border border-negative/10 rounded-lg hover:border-negative/30 cursor-pointer transition-all"
                >
                  <span className="text-xs font-bold text-text-primary">TATAMOTORS</span>
                  <div className="flex items-center gap-1">
                    <IoTrendingDown className="text-negative w-3.5 h-3.5" />
                    <span className="text-xs font-bold text-negative">-1.5%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* AI Insights Card */}
        <Card 
          title="AI Insights" 
          subtitle="Agentic Scans"
          icon={IoSparkles}
          action={
            <Link to="/ai-advisor" className="text-xs font-semibold text-secondary-accent hover:underline flex items-center gap-0.5">
              Consult Advisor <IoArrowForward className="w-3.5 h-3.5" />
            </Link>
          }
        >
          <div className="space-y-4">
            <div className="p-3 bg-secondary-bg/60 border-l-2 border-primary-accent rounded-r-lg space-y-1">
              <Badge variant="primary">BUY SIGNAL</Badge>
              <p className="text-xs font-bold text-text-primary mt-1.5">AI Buy Signal for WIPRO</p>
              <p className="text-[11px] text-muted leading-relaxed font-medium">
                Deep neural analytics indicate accumulation index crossover on WIPRO.NS. Long-term valuation score is at 8.1/10.
              </p>
            </div>
            <div className="p-3 bg-secondary-bg/60 border-l-2 border-warning rounded-r-lg space-y-1">
              <Badge variant="warning">EXPOSURE ALERT</Badge>
              <p className="text-xs font-bold text-text-primary mt-1.5">Concentration Risk Identified</p>
              <p className="text-[11px] text-muted leading-relaxed font-medium">
                IT sector holdings exceed 45% of total capital. Portfolio diversification rating is low. Recommend re-allocating.
              </p>
            </div>
          </div>
        </Card>

        {/* Performance Chart Card */}
        <Card 
          title="Performance Chart" 
          subtitle="Portfolio Value Timeline"
          className="lg:col-span-1"
        >
          <div className="w-full h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                <XAxis dataKey="name" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '8px', color: '#F8FAFC', fontSize: 11 }}
                  formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Portfolio Value']}
                />
                <Area type="monotone" dataKey="value" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorVal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Recent Ledger Entries (Transactions) */}
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-text-primary tracking-tight">Recent Ledger Entries</h3>
          <Link to="/transactions" className="text-xs font-semibold text-primary-accent hover:underline flex items-center gap-0.5">
            Full Ledger <IoArrowForward className="w-3.5 h-3.5" />
          </Link>
        </div>
        
        {transactions.length > 0 ? (
          <Table headers={['Symbol', 'Action', 'Shares', 'Price', 'Net Total', 'Date']}>
            {transactions.map((tx) => {
              const isBuy = tx.type === 'BUY';
              return (
                <tr key={tx._id} className="hover:bg-secondary-bg/30 transition-colors">
                  <td className="px-6 py-3.5 font-bold text-text-primary">{tx.symbol.replace('.NS', '')}</td>
                  <td className="px-6 py-3.5">
                    <Badge variant={isBuy ? 'success' : 'danger'}>
                      {tx.type}
                    </Badge>
                  </td>
                  <td className="px-6 py-3.5 font-mono text-xs">{tx.quantity}</td>
                  <td className="px-6 py-3.5 font-mono text-xs">{formatCurrency(tx.price)}</td>
                  <td className="px-6 py-3.5 font-mono text-xs font-bold text-text-primary">
                    {formatCurrency(tx.totalAmount)}
                  </td>
                  <td className="px-6 py-3.5 text-xs text-muted">
                    {new Date(tx.createdAt).toLocaleDateString('en-IN', {
                      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
                    })}
                  </td>
                </tr>
              );
            })}
          </Table>
        ) : (
          <div className="p-8 border border-border-color/30 rounded-custom bg-card-bg/10 text-center text-muted text-xs font-medium">
            No transaction records found. Start buying shares in explore section to view transactions logs.
          </div>
        )}
      </div>

      {/* Buy/Sell Modal */}
      {isTradeOpen && (
        <BuySellModal 
          isOpen={isTradeOpen}
          onClose={() => setIsTradeOpen(false)}
          symbol={selectedTradeSymbol}
          companyName={selectedTradeSymbol === 'RELIANCE' ? 'Reliance Industries' : `${selectedTradeSymbol} Ltd.`}
          currentPrice={selectedTradePrice}
          onSuccess={fetchDashboardData}
        />
      )}

    </div>
  );
};

export default Dashboard;
