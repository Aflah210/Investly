import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Input from '../components/ui/Input';
import { Spinner, Skeleton } from '../components/ui/Loader';
import { TOP_STOCKS } from '../constants/stocks';
import { 
  IoDocumentText, 
  IoSearch, 
  IoSparkles, 
  IoDownload, 
  IoTrendingUp, 
  IoStatsChart,
  IoAlertCircle
} from 'react-icons/io5';

const AIReports = () => {
  const [selectedStock, setSelectedStock] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [reportData, setReportData] = useState(null);
  
  // Filter stocks list
  const filteredStocks = TOP_STOCKS.filter(stock => 
    stock.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
    stock.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const fetchReport = async (symbol) => {
    setLoading(true);
    setReportData(null);
    try {
      const res = await axios.get(`http://localhost:8000/api/stocks/${symbol}/analyze`);
      setReportData(res.data);
    } catch (err) {
      console.error(err);
      // Fallback inside frontend if both endpoints failed
      setReportData({
        symbol: symbol,
        companyName: `${symbol} Limited`,
        fundamentals: { strengthScore: 7.0, valuationScore: 5.0, growthScore: 6.5, riskScore: 5.5 },
        technical: { rsi: 50.0, ema50: 100.0, ema200: 95.0, macd: 0.0, trend: 'Hold', currentPrice: 100.0, taScore: 6.0 },
        investmentScore: { score: 6.0, grade: 'Hold', confidence: 'Medium' },
        aiReport: 'Failed to fetch AI report. Check Python backend service connection.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectStock = (stock) => {
    setSelectedStock(stock);
    fetchReport(stock.symbol);
  };

  const handleDownload = () => {
    if (!reportData) return;
    const element = document.createElement("a");
    const file = new Blob([
      `AI INVESTMENT REPORT: ${reportData.companyName} (${reportData.symbol})\n`,
      `Generated at: ${new Date().toLocaleString()}\n`,
      `==================================================\n\n`,
      `OVERALL RATING: ${reportData.investmentScore.score}/10 - ${reportData.investmentScore.grade}\n`,
      `Confidence: ${reportData.investmentScore.confidence}\n\n`,
      `FUNDAMENTALS MATRIX:\n`,
      `- Financial Strength Score: ${reportData.fundamentals.strengthScore}/10\n`,
      `- Growth Telemetry Score: ${reportData.fundamentals.growthScore}/10\n`,
      `- Valuation Score: ${reportData.fundamentals.valuationScore}/10\n`,
      `- Risk Telemetry Rating: ${reportData.fundamentals.riskScore}/10\n\n`,
      `TECHNICAL INDICATORS:\n`,
      `- Current Market Price: INR ${reportData.technical.currentPrice}\n`,
      `- Technical Rating Score: ${reportData.technical.taScore}/10\n`,
      `- Trend Profile: ${reportData.technical.trend}\n`,
      `- RSI (14-period): ${reportData.technical.rsi}\n`,
      `- Exponential Moving Averages: EMA50: ${reportData.technical.ema50} | EMA200: ${reportData.technical.ema200}\n\n`,
      `GEMINI AI CORE INSIGHT ANALYSIS:\n`,
      `${reportData.aiReport}\n`
    ], { type: 'text/plain;charset=utf-8' });
    
    element.href = URL.createObjectURL(file);
    element.download = `AI_Report_${reportData.symbol}_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-text-primary tracking-tight flex items-center gap-2">
          <IoDocumentText className="text-primary-accent w-6 h-6" /> AI Investment Reports
        </h1>
        <p className="text-sm text-muted mt-1">
          Deep fundamental, technical, and Gemini AI insights for leading Indian equities.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column: Stocks Selection List */}
        <div className="lg:col-span-1 space-y-4">
          <Card className="p-4 space-y-4">
            <div className="relative">
              <IoSearch className="absolute left-3 top-3.5 text-muted w-4 h-4" />
              <input
                type="text"
                placeholder="Search symbol or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-main-bg border border-border-color/30 rounded-lg py-2.5 pl-10 pr-4 text-sm text-text-primary placeholder-muted focus:outline-none focus:border-primary-accent transition-colors"
              />
            </div>
            
            <div className="space-y-2 max-h-[calc(100vh-270px)] overflow-y-auto pr-1">
              {filteredStocks.map((stock) => {
                const isActive = selectedStock?.symbol === stock.symbol;
                return (
                  <button
                    key={stock.symbol}
                    onClick={() => handleSelectStock(stock)}
                    className={`w-full text-left p-3.5 rounded-lg border transition-all flex justify-between items-center ${
                      isActive 
                        ? 'bg-primary-accent/10 border-primary-accent' 
                        : 'bg-main-bg/30 border-border-color/30 hover:bg-card-bg'
                    }`}
                  >
                    <div>
                      <p className="font-black text-sm text-text-primary tracking-tight">{stock.symbol}</p>
                      <p className="text-xs text-muted mt-0.5 line-clamp-1">{stock.name}</p>
                    </div>
                    <Badge variant={isActive ? 'primary' : 'secondary'}>{stock.sector}</Badge>
                  </button>
                );
              })}
              {filteredStocks.length === 0 && (
                <div className="text-center py-8 text-sm text-muted">
                  No stocks match your query.
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Right Column: AI Report Reader */}
        <div className="lg:col-span-2">
          {!selectedStock ? (
            <Card className="flex flex-col items-center justify-center text-center py-20 px-6 space-y-4 border-dashed border-2 border-border-color/30">
              <div className="w-14 h-14 rounded-full bg-primary-accent/10 flex items-center justify-center text-primary-accent shadow-inner">
                <IoSparkles className="w-7 h-7" />
              </div>
              <div className="space-y-1.5 max-w-sm">
                <h3 className="font-bold text-text-primary text-base">Select a Stock</h3>
                <p className="text-xs text-muted leading-relaxed">
                  Choose a company from the left panel to fetch its real-time prices, run technical algorithms, and compile a Gemini AI report.
                </p>
              </div>
            </Card>
          ) : loading ? (
            <Card className="p-6 space-y-6">
              <div className="flex justify-between items-start">
                <div className="space-y-2 flex-1">
                  <Skeleton className="h-6 w-1/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
                <Skeleton className="h-8 w-20 rounded-lg" />
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <Skeleton className="h-20 rounded-lg" />
                <Skeleton className="h-20 rounded-lg" />
                <Skeleton className="h-20 rounded-lg" />
              </div>
              
              <div className="space-y-3 pt-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-11/12" />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-4 w-5/6" />
              </div>
            </Card>
          ) : reportData ? (
            <Card className="p-6 space-y-6">
              {/* Header */}
              <div className="flex flex-wrap justify-between items-start gap-4 pb-4 border-b border-border-color/30">
                <div>
                  <h2 className="text-xl font-black tracking-tight text-text-primary">
                    {reportData.companyName}
                  </h2>
                  <p className="text-xs text-muted flex items-center gap-1.5 mt-1 font-mono">
                    NSE: {reportData.symbol} • INR {reportData.technical.currentPrice}
                  </p>
                </div>
                <Button variant="secondary" size="sm" onClick={handleDownload} icon={IoDownload}>
                  Download Report (.txt)
                </Button>
              </div>

              {/* Recommendation Blocks */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="p-4 bg-main-bg border border-border-color/30 rounded-lg text-center space-y-1.5">
                  <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Composite score</p>
                  <p className="text-3xl font-black text-primary-accent">{reportData.investmentScore.score}<span className="text-xs text-muted font-medium">/10</span></p>
                  <Badge variant="primary" className="mt-0.5">Weighted</Badge>
                </div>
                <div className="p-4 bg-main-bg border border-border-color/30 rounded-lg text-center space-y-1.5">
                  <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Technical profile</p>
                  <p className="text-xl font-black text-text-primary capitalize mt-1.5 flex items-center justify-center gap-1">
                    <IoTrendingUp className="text-positive w-5 h-5" /> {reportData.technical.trend}
                  </p>
                  <Badge variant="secondary" className="mt-0.5">RSI: {reportData.technical.rsi}</Badge>
                </div>
                <div className="p-4 bg-main-bg border border-border-color/30 rounded-lg text-center space-y-1.5">
                  <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Rating status</p>
                  <p className="text-glow-positive text-xl mt-1.5 font-black text-positive uppercase tracking-tight">
                    {reportData.investmentScore.grade.split(' ')[0]}
                  </p>
                  <Badge variant="success" className="mt-0.5">{reportData.investmentScore.confidence} confidence</Badge>
                </div>
              </div>

              {/* Fundamentals & Technicals breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-main-bg border border-border-color/30 rounded-lg space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                    <IoStatsChart className="w-4 h-4 text-primary-accent" /> Fundamentals matrix
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-muted">Financial Strength</p>
                      <p className="font-bold mt-0.5">{reportData.fundamentals.strengthScore}/10</p>
                    </div>
                    <div>
                      <p className="text-muted">Valuation Score</p>
                      <p className="font-bold mt-0.5">{reportData.fundamentals.valuationScore}/10</p>
                    </div>
                    <div>
                      <p className="text-muted">Growth Rating</p>
                      <p className="font-bold mt-0.5">{reportData.fundamentals.growthScore}/10</p>
                    </div>
                    <div>
                      <p className="text-muted">Risk Profile</p>
                      <p className="font-bold mt-0.5">{reportData.fundamentals.riskScore}/10</p>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 bg-main-bg border border-border-color/30 rounded-lg space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted flex items-center gap-1.5">
                    <IoAlertCircle className="w-4 h-4 text-primary-accent" /> Technical telemetries
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="text-muted">MACD Indicator</p>
                      <p className="font-bold mt-0.5">{reportData.technical.macd}</p>
                    </div>
                    <div>
                      <p className="text-muted">MACD Signal</p>
                      <p className="font-bold mt-0.5 truncate">{reportData.technical.macdSignal}</p>
                    </div>
                    <div>
                      <p className="text-muted">Moving Average 50</p>
                      <p className="font-bold mt-0.5">₹{reportData.technical.ema50}</p>
                    </div>
                    <div>
                      <p className="text-muted">Moving Average 200</p>
                      <p className="font-bold mt-0.5">₹{reportData.technical.ema200}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Analysis Text */}
              <div className="space-y-3 pt-4 border-t border-border-color/30">
                <h3 className="font-black text-text-primary text-sm uppercase tracking-wide flex items-center gap-1.5">
                  <IoSparkles className="text-primary-accent w-4 h-4 animate-pulse" /> Gemini AI Deep Analysis
                </h3>
                <div className="bg-main-bg border border-border-color/20 rounded-lg p-5 text-sm text-text-muted leading-relaxed whitespace-pre-line shadow-inner max-h-[300px] overflow-y-auto">
                  {reportData.aiReport}
                </div>
              </div>
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default AIReports;
