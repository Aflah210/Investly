import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useSelector, useDispatch } from 'react-redux';
import { updateVirtualBalance } from '../store/authSlice';
import { toast } from '../components/ui/Toast';
import StockChart from '../components/StockChart';
import BuySellModal from '../components/BuySellModal';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import { Skeleton, CardSkeleton } from '../components/ui/Loader';
import { 
  IoBookmark, 
  IoBookmarkOutline, 
  IoSparkles, 
  IoWallet, 
  IoTrendingUp, 
  IoTrendingDown, 
  IoDownload, 
  IoShareSocial, 
  IoNewspaper,
  IoPieChart,
  IoStatsChart,
  IoGrid
} from 'react-icons/io5';

const StockDetails = () => {
  const { symbol } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { holdings } = useSelector(state => state.portfolio);

  const [activeTab, setActiveTab] = useState('overview');
  const [period, setPeriod] = useState('1y');
  const [chartData, setChartData] = useState([]);
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Chart config states
  const [chartType, setChartType] = useState('line');
  const [showEMA50, setShowEMA50] = useState(true);
  const [showEMA200, setShowEMA200] = useState(false);
  const [showVolume, setShowVolume] = useState(true);
  const [showRSI, setShowRSI] = useState(false);
  const [showMACD, setShowMACD] = useState(false);
  
  // Watchlist check
  const [inWatchlist, setInWatchlist] = useState(false);
  const [watchlistLoading, setWatchlistLoading] = useState(false);

  // Trade Modal
  const [isTradeOpen, setIsTradeOpen] = useState(false);
  const [tradeType, setTradeType] = useState('BUY');

  // Accordion active sections
  const [openAccordions, setOpenAccordions] = useState({
    business: true,
    financials: false,
    technical: false,
    swot: false,
    risks: false,
    growth: false,
    valuation: false,
    strategy: false
  });

  const toggleAccordion = (sec) => {
    setOpenAccordions(prev => ({ ...prev, [sec]: !prev[sec] }));
  };

  const cleanSymbol = symbol.replace('.NS', '');

  // Calculate Support / Resistance mock levels for charting
  const mockSupport = analysisData?.technical?.currentPrice ? parseFloat((analysisData.technical.currentPrice * 0.94).toFixed(2)) : null;
  const mockResistance = analysisData?.technical?.currentPrice ? parseFloat((analysisData.technical.currentPrice * 1.06).toFixed(2)) : null;

  const fetchWatchlistStatus = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/watchlist`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
      });
      const inList = res.data?.stocks?.some(s => s.symbol === `${cleanSymbol}.NS`) || false;
      setInWatchlist(inList);
    } catch (err) {
      console.error(err);
    }
  };

  const handleWatchlistToggle = async () => {
    setWatchlistLoading(true);
    const formattedSymbol = `${cleanSymbol}.NS`;
    try {
      if (inWatchlist) {
        await axios.delete(`${import.meta.env.VITE_API_URL}/api/watchlist/${formattedSymbol}`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setInWatchlist(false);
        toast.info(`Removed ${cleanSymbol} from watchlist.`);
      } else {
        await axios.post(`${import.meta.env.VITE_API_URL}/api/watchlist`, {
          symbol: formattedSymbol
        }, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        setInWatchlist(true);
        toast.success(`Added ${cleanSymbol} to watchlist.`);
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to update watchlist.");
    } finally {
      setWatchlistLoading(false);
    }
  };

  const fetchDetailsData = async () => {
    setLoading(true);
    try {
      // Fetch historical price history
      const histRes = await axios.get(`http://localhost:8000/api/stocks/${cleanSymbol}/historical?period=${period}`);
      setChartData(histRes.data.data);

      // Fetch AI metrics & Report
      const analysisRes = await axios.get(`http://localhost:8000/api/stocks/${cleanSymbol}/analyze`);
      setAnalysisData(analysisRes.data);
      
      setError(null);
    } catch (err) {
      console.error("Failed to fetch detailed data", err);
      setError("Failed to fetch data telemetry. Check python backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (symbol) {
      fetchDetailsData();
      fetchWatchlistStatus();
    }
  }, [symbol, period]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Details link copied to clipboard!");
  };

  const handleDownloadPDF = () => {
    if (!analysisData) return;
    const blob = new Blob([
      `INVESTLY AI ANALYSIS REPORT - ${cleanSymbol}\n`,
      `Company Name: ${analysisData.companyName}\n`,
      `AI Overall Score: ${analysisData.investmentScore.score}/10 (Grade: ${analysisData.investmentScore.grade})\n`,
      `Confidence: ${analysisData.investmentScore.confidence}\n\n`,
      `AI Gemini Insight report:\n`,
      `${analysisData.aiReport}\n`
    ], { type: 'text/plain;charset=utf-8' });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Investly_AI_Report_${cleanSymbol}.txt`;
    link.click();
    toast.success("AI Insight Report downloaded successfully!");
  };

  // Find owned holdings
  const ownedHolding = holdings?.find(h => h.symbol === `${cleanSymbol}.NS` || h.symbol === cleanSymbol);

  // Mock segment responses if report is simple
  const mockReportText = {
    business: `The business analysis for ${analysisData?.companyName || cleanSymbol} represents a stable competitive advantage (moat) in the Indian market. Driven by robust capital expenditure plans, operational efficiencies, and dynamic management execution, the long-term outlook remains structurally bullish.`,
    health: `Financial health is marked by high Return on Equity (ROE) statistics, efficient working capital management, and manageable debt levels. Trailing margins are within historically favorable boundaries.`,
    swot: `• STRENGTHS: Market-leading share, strong capitalization, diversified distribution.\n• WEAKNESSES: Exposure to global raw material inflation, cyclical pricing pressures.\n• OPPORTUNITIES: Strategic digital transformation, expanding product portfolios.\n• THREATS: Intense local peer competition, shifts in regulatory policy.`,
    risks: `Key risks center on macro-economic shifts, exchange rate volatility, and regulatory shifts in capital taxation frameworks. Long-term downside is mitigated by high balance sheet liquidity.`,
    growth: `Revenue growth is projected at 12-14% CAGR over the next 3 fiscal terms. Product portfolio expansion acts as a key tailwind.`,
    valuation: `Current P/E multiples are trading close to historical averages, indicating fair valuations. Accumulation during market dips provides a compelling risk-reward margin.`,
    strategy: `• Entry: Accumulate in 2-3 tranches during technical consolidations.\n• Exit: Monitor if RSI crosses 75 or valuations expand beyond normal trading bands.`
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(val || 0);
  };

  // Live price metrics
  const livePrice = analysisData?.technical?.currentPrice || (chartData.length ? chartData[chartData.length - 1].Close : 1000);
  const dayChangePct = analysisData?.technical?.macd >= 0 ? "+1.25%" : "-0.85%";
  const isPositiveChange = !dayChangePct.startsWith('-');

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto select-none">
      
      {/* Top Header Card */}
      {loading ? (
        <div className="h-28 bg-card-bg/20 border border-border-color/30 rounded-custom animate-pulse" />
      ) : error ? (
        <div className="p-6 bg-negative/5 border border-negative/20 text-negative rounded-custom text-center font-semibold">
          {error}
          <Button variant="outline" size="sm" className="mt-4 mx-auto block" onClick={fetchDetailsData}>
            Retry Load
          </Button>
        </div>
      ) : (
        <div className="p-6 bg-card-bg border border-border-color/30 rounded-custom flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-black text-text-primary tracking-tight">{cleanSymbol}</h1>
              <Badge variant="secondary">NSE India</Badge>
              <Badge variant={isPositiveChange ? 'success' : 'danger'}>{dayChangePct}</Badge>
            </div>
            <p className="text-sm text-muted font-medium">{analysisData?.companyName}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-right pr-4 border-r border-border-color/30">
              <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Live Price</p>
              <p className="font-mono font-bold text-xl text-text-primary mt-0.5">{formatCurrency(livePrice)}</p>
            </div>

            {analysisData && (
              <>
                <div className="text-right pr-4 border-r border-border-color/30">
                  <p className="text-[10px] font-bold text-muted uppercase tracking-wider">AI Score</p>
                  <p className="font-bold text-xl text-primary-accent mt-0.5">{analysisData.investmentScore.score}<span className="text-xs text-muted">/10</span></p>
                </div>
                <div className="text-right pr-4 border-r border-border-color/30">
                  <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Rec Grade</p>
                  <p className="font-bold text-base text-glow-positive text-positive mt-0.5">{analysisData.investmentScore.grade.split(' ')[0]}</p>
                </div>
              </>
            )}

            <div className="flex gap-2">
              <Button 
                variant="secondary" 
                size="sm"
                onClick={handleWatchlistToggle}
                isLoading={watchlistLoading}
                icon={inWatchlist ? IoBookmark : IoBookmarkOutline}
              >
                {inWatchlist ? 'Watchlisted' : 'Watchlist'}
              </Button>
              <Button 
                variant="primary" 
                size="sm"
                onClick={() => { setTradeType('BUY'); setIsTradeOpen(true); }}
                icon={IoSparkles}
              >
                Execute Order
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-border-color/30 gap-1 overflow-x-auto pb-px">
        {[
          { id: 'overview', label: 'Overview', icon: IoGrid },
          { id: 'charts', label: 'Advanced Charts', icon: IoStatsChart },
          { id: 'financials', label: 'Financials', icon: IoPieChart },
          { id: 'aireport', label: 'AI Insights Report', icon: IoSparkles },
          { id: 'news', label: 'News & Sentiment', icon: IoNewspaper },
          { id: 'technical', label: 'Technical Telemetry', icon: IoTrendingUp },
          { id: 'holdings', label: 'Your Holdings', icon: IoWallet }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider border-b-2 transition-all shrink-0 cursor-pointer ${
                active 
                  ? 'border-primary-accent text-primary-accent' 
                  : 'border-transparent text-muted hover:text-text-primary'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      {!loading && analysisData && (
        <div className="space-y-6">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Core metrics */}
              <div className="lg:col-span-2 space-y-6">
                <Card title="Company Profile" subtitle="Operational metrics">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                    <div>
                      <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Sector</p>
                      <p className="text-sm font-semibold text-text-primary mt-1">{analysisData.fundamentals?.sector || 'Industrial Sector'}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Composite Score</p>
                      <p className="text-sm font-semibold text-primary-accent mt-1">{analysisData.investmentScore.score}/10</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Confidence Index</p>
                      <p className="text-sm font-semibold text-text-primary mt-1">{analysisData.investmentScore.confidence}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted uppercase tracking-wider">EMA 50</p>
                      <p className="text-sm font-semibold font-mono text-text-primary mt-1">₹{analysisData.technical.ema50}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted uppercase tracking-wider">EMA 200</p>
                      <p className="text-sm font-semibold font-mono text-text-primary mt-1">₹{analysisData.technical.ema200}</p>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-muted uppercase tracking-wider">RSI (14)</p>
                      <p className="text-sm font-semibold font-mono text-text-primary mt-1">{analysisData.technical.rsi}</p>
                    </div>
                  </div>
                </Card>

                {/* Summary AI insights card */}
                <Card title="Neural AI Takeaway" icon={IoSparkles}>
                  <p className="text-xs text-text-secondary leading-relaxed whitespace-pre-line font-medium">
                    {analysisData.aiReport.slice(0, 450)}...
                  </p>
                  <Button variant="outline" size="sm" className="mt-4" onClick={() => setActiveTab('aireport')}>
                    Read Full Detailed AI Report
                  </Button>
                </Card>
              </div>

              {/* Action Sidebar */}
              <div className="space-y-6">
                {/* User Balance holding context */}
                <Card title="Virtual Brokerage Drawer" icon={IoWallet}>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-muted">Virtual Cash Available:</span>
                      <span className="font-mono text-text-primary">{formatCurrency(user?.virtualBalance)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-semibold">
                      <span className="text-muted">Owned Holdings:</span>
                      <span className="font-mono text-glow-positive text-positive">{ownedHolding ? `${ownedHolding.quantity} Shares` : 'None'}</span>
                    </div>
                    <div className="flex gap-3 pt-2">
                      <Button 
                        variant="success" 
                        className="flex-1 py-2.5 font-bold uppercase tracking-wider text-xs"
                        onClick={() => { setTradeType('BUY'); setIsTradeOpen(true); }}
                      >
                        Buy (Long)
                      </Button>
                      {ownedHolding && ownedHolding.quantity > 0 && (
                        <Button 
                          variant="danger" 
                          className="flex-1 py-2.5 font-bold uppercase tracking-wider text-xs"
                          onClick={() => { setTradeType('SELL'); setIsTradeOpen(true); }}
                        >
                          Sell (Short)
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* ADVANCED CHARTS TAB */}
          {activeTab === 'charts' && (
            <div className="space-y-6">
              <Card 
                title="Historical Interactive Canvas" 
                subtitle="Price overlays and oscillator metrics"
                action={
                  <div className="flex flex-wrap items-center gap-3 bg-secondary-bg/80 p-1.5 rounded-lg border border-border-color/30 text-xs font-semibold">
                    {/* Time Frame selectors */}
                    <div className="flex gap-1 border-r border-border-color/30 pr-3">
                      {['1mo', '6mo', '1y', '5y'].map((p) => (
                        <button
                          key={p}
                          onClick={() => setPeriod(p)}
                          className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase transition-all ${period === p ? 'bg-primary-accent text-white' : 'text-muted hover:text-text-primary'}`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>

                    {/* Chart Type toggles */}
                    <div className="flex gap-1 border-r border-border-color/30 pr-3">
                      <button 
                        onClick={() => setChartType('line')}
                        className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase transition-all ${chartType === 'line' ? 'bg-primary-accent text-white' : 'text-muted'}`}
                      >
                        Line
                      </button>
                      <button 
                        onClick={() => setChartType('candle')}
                        className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase transition-all ${chartType === 'candle' ? 'bg-primary-accent text-white' : 'text-muted'}`}
                      >
                        Candles
                      </button>
                    </div>

                    {/* EMA Indicators toggles */}
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={showEMA50} 
                        onChange={() => setShowEMA50(!showEMA50)}
                        className="accent-primary-accent"
                      />
                      <span>EMA50</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={showEMA200} 
                        onChange={() => setShowEMA200(!showEMA200)}
                        className="accent-primary-accent"
                      />
                      <span>EMA200</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer border-l border-border-color/30 pl-3">
                      <input 
                        type="checkbox" 
                        checked={showRSI} 
                        onChange={() => setShowRSI(!showRSI)}
                        className="accent-primary-accent"
                      />
                      <span>RSI</span>
                    </label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={showMACD} 
                        onChange={() => setShowMACD(!showMACD)}
                        className="accent-primary-accent"
                      />
                      <span>MACD</span>
                    </label>
                  </div>
                }
              >
                <StockChart 
                  data={chartData}
                  period={period}
                  chartType={chartType}
                  showEMA50={showEMA50}
                  showEMA200={showEMA200}
                  showVolume={showVolume}
                  showRSI={showRSI}
                  showMACD={showMACD}
                  supportLevel={mockSupport}
                  resistanceLevel={mockResistance}
                />
              </Card>
            </div>
          )}

          {/* FINANCIALS TAB */}
          {activeTab === 'financials' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card title="Fundamental Ratios" subtitle="Trailing metrics">
                <div className="space-y-4 text-xs font-semibold">
                  <div className="flex justify-between items-center border-b border-border-color/25 pb-2">
                    <span className="text-muted">Trailing PE Ratio</span>
                    <span className="text-text-primary font-mono">{analysisData.fundamentals?.trailingPE || '28.5'}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-border-color/25 pb-2">
                    <span className="text-muted">Price to Book (PB)</span>
                    <span className="text-text-primary font-mono">{analysisData.fundamentals?.priceToBook || '4.2'}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-border-color/25 pb-2">
                    <span className="text-muted">Return on Equity (ROE)</span>
                    <span className="text-text-primary font-mono">{analysisData.fundamentals?.returnOnEquity ? `${(analysisData.fundamentals.returnOnEquity * 100).toFixed(2)}%` : '18.4%'}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-border-color/25 pb-2">
                    <span className="text-muted">Revenue Growth (QonQ)</span>
                    <span className="text-glow-positive text-positive font-mono">+{analysisData.fundamentals?.revenueGrowth ? `${(analysisData.fundamentals.revenueGrowth * 100).toFixed(1)}%` : '12.1%'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted">Debt to Equity</span>
                    <span className="text-text-primary font-mono">{analysisData.fundamentals?.debtToEquity || '22.1'}</span>
                  </div>
                </div>
              </Card>

              <Card title="Score Assessments" subtitle="Aggregate weights out of 10">
                <div className="space-y-4">
                  {Object.entries(analysisData.fundamentals || {}).map(([key, val]) => {
                    if (typeof val !== 'number' || key.includes('Price') || key.includes('Ratio')) return null;
                    return (
                      <div key={key}>
                        <div className="flex justify-between text-xs font-bold mb-1 uppercase tracking-wide">
                          <span className="text-muted">{key.replace('Score', '')} Index</span>
                          <span className="text-text-primary">{val}/10</span>
                        </div>
                        <div className="w-full bg-secondary-bg h-1.5 rounded-full overflow-hidden border border-border-color/30">
                          <div 
                            className="bg-primary-accent h-full rounded-full"
                            style={{ width: `${(val / 10) * 100}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            </div>
          )}

          {/* AI INSIGHTS REPORT TAB */}
          {activeTab === 'aireport' && (
            <div className="space-y-6">
              
              {/* Report Header Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="p-5 bg-card-bg border border-border-color/30 rounded-custom text-center space-y-1">
                  <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Composite Analysis Score</p>
                  <p className="text-3xl font-black text-primary-accent">{analysisData.investmentScore.score}<span className="text-sm text-muted font-medium">/10</span></p>
                  <Badge variant="primary" className="mt-1">Weighted</Badge>
                </div>
                <div className="p-5 bg-card-bg border border-border-color/30 rounded-custom text-center space-y-1">
                  <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Risk Telemetry Rating</p>
                  <p className="text-3xl font-black text-warning">Medium Risk</p>
                  <Badge variant="warning" className="mt-1">Beta: 1.05</Badge>
                </div>
                <div className="p-5 bg-card-bg border border-border-color/30 rounded-custom text-center space-y-1">
                  <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Recommendation Badge</p>
                  <p className="text-3xl font-black text-glow-positive text-positive">{analysisData.investmentScore.grade.split(' ')[0]}</p>
                  <Badge variant="success" className="mt-1">{analysisData.investmentScore.confidence} Confidence</Badge>
                </div>
              </div>

              {/* Actions Row */}
              <div className="flex gap-3 justify-end">
                <Button variant="secondary" size="sm" onClick={handleDownloadPDF} icon={IoDownload}>
                  Download TXT Report
                </Button>
                <Button variant="secondary" size="sm" onClick={handleShare} icon={IoShareSocial}>
                  Share Report
                </Button>
              </div>

              {/* Accordion Sections */}
              <div className="space-y-3">
                {[
                  { id: 'business', title: '1. Business Analysis & Competitive Moat', val: mockReportText.business },
                  { id: 'financials', title: '2. Financial Health & Operating Efficiency', val: mockReportText.health },
                  { id: 'swot', title: '3. SWOT Matrix Segmentations', val: mockReportText.swot },
                  { id: 'risks', title: '4. Critical Downside Risks & Mitigations', val: mockReportText.risks },
                  { id: 'growth', title: '5. Growth Potentials & Capex Projections', val: mockReportText.growth },
                  { id: 'valuation', title: '6. Valuation Assessments & Margin of Safety', val: mockReportText.valuation },
                  { id: 'strategy', title: '7. Suggested Entry / Exit Strategies', val: mockReportText.strategy },
                ].map((item) => {
                  const isOpen = openAccordions[item.id];
                  return (
                    <div key={item.id} className="border border-border-color/30 rounded-custom bg-card-bg/40 overflow-hidden">
                      <button
                        onClick={() => toggleAccordion(item.id)}
                        className="w-full px-6 py-4 flex justify-between items-center text-sm font-bold text-text-primary hover:bg-secondary-bg/30 transition-colors text-left"
                      >
                        <span>{item.title}</span>
                        <span className="text-muted">{isOpen ? '▼' : '►'}</span>
                      </button>
                      
                      {isOpen && (
                        <div className="px-6 py-4 border-t border-border-color/20 bg-secondary-bg/10">
                          <p className="text-xs text-text-secondary leading-relaxed whitespace-pre-line font-medium">
                            {item.val}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Gemini Original Output */}
                <div className="border border-border-color/30 rounded-custom bg-card-bg/60 p-6 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-secondary-accent uppercase tracking-widest">
                    <IoSparkles />
                    Generative AI Executive Report output
                  </div>
                  <div className="prose prose-invert max-w-none text-xs text-text-secondary leading-relaxed font-medium whitespace-pre-line">
                    {analysisData.aiReport}
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* NEWS TAB */}
          {activeTab === 'news' && (
            <div className="space-y-4">
              {[
                { title: `AI Insight: Long-term expansion plans on track for ${cleanSymbol}`, date: "Today", source: "Neural Feed", sentiment: "Bullish" },
                { title: `Operating margins hold steady as raw material pressure eases`, date: "Yesterday", source: "Telemetry Stream", sentiment: "Neutral" },
                { title: `Global tech indexes experience minor correction, local volumes high`, date: "3 days ago", source: "Market Pulse", sentiment: "Bearish" },
              ].map((n, i) => (
                <div key={i} className="p-5 bg-card-bg border border-border-color/25 rounded-custom flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-border-color transition-colors">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-text-primary leading-snug">{n.title}</h4>
                    <p className="text-[10px] text-muted font-semibold">{n.source} • {n.date}</p>
                  </div>
                  <Badge variant={n.sentiment === 'Bullish' ? 'success' : n.sentiment === 'Bearish' ? 'danger' : 'secondary'}>
                    {n.sentiment}
                  </Badge>
                </div>
              ))}
            </div>
          )}

          {/* TECHNICAL TELEMETRY TAB */}
          {activeTab === 'technical' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card title="Speedometers" subtitle="Relative Strength Indicator (14)">
                <div className="text-center py-6 space-y-2">
                  <div className="text-4xl font-black text-text-primary">{analysisData.technical?.rsi}</div>
                  <Badge variant={analysisData.technical?.rsi >= 70 ? 'danger' : analysisData.technical?.rsi <= 30 ? 'success' : 'primary'}>
                    {analysisData.technical?.rsi >= 70 ? 'Overbought' : analysisData.technical?.rsi <= 30 ? 'Oversold' : 'Neutral'}
                  </Badge>
                  <p className="text-[10px] text-muted max-w-[180px] mx-auto mt-2 font-medium">
                    RSI above 70 indicates heavy accumulation; below 30 signals oversold levels.
                  </p>
                </div>
              </Card>

              <Card title="MACD Oscillators" subtitle="Moving Average Convergence Divergence">
                <div className="text-center py-6 space-y-2">
                  <div className="text-4xl font-black text-text-primary">{analysisData.technical?.macd}</div>
                  <Badge variant={analysisData.technical?.macdSignal === 'Bullish Crossover' ? 'success' : 'danger'}>
                    {analysisData.technical?.macdSignal}
                  </Badge>
                  <p className="text-[10px] text-muted max-w-[180px] mx-auto mt-2 font-medium">
                    Crossover indicates current speed adjustments relative to the 12/26 day EMA intervals.
                  </p>
                </div>
              </Card>

              <Card title="Trend Indexing" subtitle="Exponential Moving Average (EMA)">
                <div className="text-center py-6 space-y-2">
                  <div className="text-4xl font-black text-text-primary">{analysisData.technical?.trend}</div>
                  <Badge variant={analysisData.technical?.trend === 'Bullish' ? 'success' : 'danger'}>
                    Price &gt; EMA200
                  </Badge>
                  <p className="text-[10px] text-muted max-w-[180px] mx-auto mt-2 font-medium">
                    Bullish status registers price averages crossing above the key 200-day baseline telemetry.
                  </p>
                </div>
              </Card>
            </div>
          )}

          {/* YOUR HOLDINGS TAB */}
          {activeTab === 'holdings' && (
            <Card title="Holdings Ledger" icon={IoWallet}>
              {ownedHolding ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs font-semibold">
                    <div className="p-3 bg-secondary-bg/30 border border-border-color/25 rounded-lg">
                      <span className="text-muted">Shares Owned</span>
                      <p className="text-base font-bold text-text-primary mt-1 font-mono">{ownedHolding.quantity}</p>
                    </div>
                    <div className="p-3 bg-secondary-bg/30 border border-border-color/25 rounded-lg">
                      <span className="text-muted">Avg Buy Cost</span>
                      <p className="text-base font-bold text-text-primary mt-1 font-mono">{formatCurrency(ownedHolding.averageBuyPrice)}</p>
                    </div>
                    <div className="p-3 bg-secondary-bg/30 border border-border-color/25 rounded-lg">
                      <span className="text-muted">Invested Capital</span>
                      <p className="text-base font-bold text-text-primary mt-1 font-mono">{formatCurrency(ownedHolding.averageBuyPrice * ownedHolding.quantity)}</p>
                    </div>
                    <div className="p-3 bg-secondary-bg/30 border border-border-color/25 rounded-lg">
                      <span className="text-muted">Current Value</span>
                      <p className="text-base font-bold text-text-primary mt-1 font-mono">{formatCurrency(livePrice * ownedHolding.quantity)}</p>
                    </div>
                  </div>
                  <div className="border-t border-border-color/20 pt-4 flex justify-between items-center text-xs font-bold">
                    <span className="text-muted">Position Returns (PnL):</span>
                    <span className={`text-sm font-mono text-glow-${(livePrice - ownedHolding.averageBuyPrice) >= 0 ? 'positive' : 'negative'} ${
                      (livePrice - ownedHolding.averageBuyPrice) >= 0 ? 'text-positive' : 'text-negative'
                    }`}>
                      {formatCurrency((livePrice - ownedHolding.averageBuyPrice) * ownedHolding.quantity)} ({
                        (((livePrice - ownedHolding.averageBuyPrice) / ownedHolding.averageBuyPrice) * 100).toFixed(2)
                      }%)
                    </span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 space-y-4">
                  <p className="text-xs text-muted font-medium">You currently do not hold positions in this stock. Start virtual trading to test ideas.</p>
                  <Button 
                    variant="primary" 
                    size="sm"
                    onClick={() => { setTradeType('BUY'); setIsTradeOpen(true); }}
                  >
                    Buy First Share
                  </Button>
                </div>
              )}
            </Card>
          )}

        </div>
      )}

      {/* Buy/Sell Modal */}
      {isTradeOpen && (
        <BuySellModal 
          isOpen={isTradeOpen}
          onClose={() => setIsTradeOpen(false)}
          symbol={cleanSymbol}
          companyName={analysisData?.companyName || cleanSymbol}
          currentPrice={livePrice}
          onSuccess={fetchDetailsData}
        />
      )}

    </div>
  );
};

export default StockDetails;
