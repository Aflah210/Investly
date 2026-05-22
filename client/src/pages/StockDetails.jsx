import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import StockChart from '../components/StockChart';

const StockDetails = () => {
  const { symbol } = useParams();
  const [period, setPeriod] = useState('1y');
  const [chartData, setChartData] = useState([]);
  const [analysisData, setAnalysisData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch chart data
        const histRes = await axios.get(`http://localhost:8000/api/stocks/${symbol}/historical?period=${period}`);
        setChartData(histRes.data.data);
        
        // Fetch AI Analysis & Scores (Only fetch once per symbol, not on period change)
        const analysisRes = await axios.get(`http://localhost:8000/api/stocks/${symbol}/analyze`);
        setAnalysisData(analysisRes.data);
        
        setError(null);
      } catch (err) {
        console.error("Failed to fetch data", err);
        setError("Could not load stock data. Ensure AI service is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [symbol, period]);

  return (
    <div className="p-8">
      <div className="flex justify-between items-start mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-1">{symbol}</h1>
          <p className="text-text-muted text-lg">{analysisData ? analysisData.companyName : 'Loading...'}</p>
        </div>
        
        {analysisData && (
          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-sm text-text-muted mb-1">Investment Score</p>
              <div className="text-3xl font-bold text-primary">{analysisData.investmentScore.score}<span className="text-xl text-gray-500">/10</span></div>
            </div>
            <div className="bg-dark px-6 py-3 rounded-xl border border-gray-800">
              <p className="text-sm text-text-muted mb-1">Grade</p>
              <p className="font-semibold text-lg text-white">{analysisData.investmentScore.grade}</p>
            </div>
            <button className="bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-opacity-90 transition-all flex items-center gap-2">
              ⭐ Add to Watchlist
            </button>
          </div>
        )}
      </div>
      
      {loading && !chartData.length ? (
        <div className="flex h-96 items-center justify-center text-text-muted bg-dark-card rounded-2xl border border-gray-800">Loading analysis...</div>
      ) : error ? (
        <div className="flex h-96 items-center justify-center text-red-500 bg-dark-card rounded-2xl border border-gray-800">{error}</div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          
          {/* Main Chart Column */}
          <div className="xl:col-span-2 space-y-8">
            <div className="bg-dark-card p-6 rounded-2xl border border-gray-800 shadow-lg">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Price Action</h2>
                <div className="flex gap-2 bg-dark p-1 rounded-lg">
                  {['1mo', '6mo', '1y', '5y'].map((p) => (
                    <button
                      key={p}
                      onClick={() => setPeriod(p)}
                      className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${period === p ? 'bg-primary text-white shadow-sm' : 'text-text-muted hover:text-white'}`}
                    >
                      {p.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
              <StockChart data={chartData} period={period} />
            </div>

            {/* AI Report Card */}
            {analysisData && (
              <div className="bg-dark-card p-8 rounded-2xl border border-gray-800 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-secondary"></div>
                <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
                  <span>✨</span> AI Investment Report
                </h2>
                <div className="prose prose-invert max-w-none text-gray-300 leading-relaxed whitespace-pre-line">
                  {analysisData.aiReport}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar Column */}
          {analysisData && (
            <div className="space-y-8">
              {/* Technical Overview */}
              <div className="bg-dark-card p-6 rounded-2xl border border-gray-800 shadow-lg">
                <h3 className="text-xl font-bold mb-6 border-b border-gray-800 pb-4">Technical Overview</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted">Trend</span>
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${analysisData.technical.trend === 'Bullish' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {analysisData.technical.trend}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted">RSI (14)</span>
                    <span className="font-semibold">{analysisData.technical.rsi}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted">MACD Signal</span>
                    <span className="font-semibold">{analysisData.technical.macdSignal}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-text-muted">Accumulation Zone</span>
                    <span className="font-semibold">{analysisData.technical.accumulationZone ? 'Yes ✅' : 'No ❌'}</span>
                  </div>
                </div>
              </div>

              {/* Fundamental Scores */}
              <div className="bg-dark-card p-6 rounded-2xl border border-gray-800 shadow-lg">
                <h3 className="text-xl font-bold mb-6 border-b border-gray-800 pb-4">Fundamental Scores</h3>
                <div className="space-y-6">
                  {Object.entries(analysisData.fundamentals).map(([key, value]) => (
                    <div key={key}>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-text-muted capitalize">{key.replace('Score', '')}</span>
                        <span className="text-sm font-bold">{value}/10</span>
                      </div>
                      <div className="w-full bg-dark rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ width: `${(value / 10) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default StockDetails;
