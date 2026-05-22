import React from 'react';
import './Dashboard.css';
import StockCard from './StockCard';

const Dashboard = () => {
  const trendingStocks = [
    { ticker: 'RELIANCE', name: 'Reliance Industries', price: '2,950.40', change: '+1.2%', isPositive: true },
    { ticker: 'TCS', name: 'Tata Consultancy', price: '4,120.15', change: '-0.5%', isPositive: false },
    { ticker: 'HDFCBANK', name: 'HDFC Bank', price: '1,530.80', change: '+2.4%', isPositive: true },
    { ticker: 'INFY', name: 'Infosys', price: '1,640.25', change: '+0.8%', isPositive: true }
  ];

  return (
    <div className="dashboard animate-fade-in">
      <header className="dashboard-header">
        <div>
          <h1>Market Overview</h1>
          <p className="subtitle">Welcome back! Here's what's happening today.</p>
        </div>
        <button className="primary-btn hover-lift">Generate AI Report</button>
      </header>

      <section className="trending-section">
        <h3 className="section-title">Trending Stocks</h3>
        <div className="stock-grid">
          {trendingStocks.map((stock) => (
            <StockCard key={stock.ticker} stock={stock} />
          ))}
        </div>
      </section>

      <div className="dashboard-main-grid">
        <section className="chart-section glass-panel">
          <div className="panel-header">
            <h3>Market Performance (NIFTY 50)</h3>
            <div className="time-filters">
              <button className="active">1D</button>
              <button>1W</button>
              <button>1M</button>
              <button>1Y</button>
            </div>
          </div>
          <div className="chart-placeholder">
            {/* Chart will go here, currently a styled placeholder */}
            <div className="mock-chart-line"></div>
          </div>
        </section>

        <section className="ai-insights-section glass-panel">
          <div className="panel-header">
            <h3>AI Insights</h3>
            <span className="badge">Premium</span>
          </div>
          <div className="insight-content">
            <div className="insight-item">
              <div className="insight-icon">🧠</div>
              <div>
                <h4>Bullish divergence in Banking Sector</h4>
                <p>Our models indicate strong accumulation in top-tier private banks over the last 48 hours.</p>
              </div>
            </div>
            <div className="insight-item">
              <div className="insight-icon">⚠️</div>
              <div>
                <h4>IT Sector Resistance</h4>
                <p>Major IT stocks are approaching multi-year resistance levels. Proceed with caution.</p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
