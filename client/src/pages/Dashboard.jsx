import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import axios from 'axios';
import { fetchPortfolioStart, fetchPortfolioSuccess, fetchPortfolioFailure } from '../store/portfolioSlice';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { holdings } = useSelector((state) => state.portfolio);
  const [totalHoldingsValue, setTotalHoldingsValue] = useState(0);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        dispatch(fetchPortfolioStart());
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/api/portfolio`, {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
        });
        const fetchedHoldings = res.data?.holdings || [];
        dispatch(fetchPortfolioSuccess(fetchedHoldings));
        
        // Calculate basic invested value for now (since we aren't fetching live prices for all holdings constantly yet)
        const investedValue = fetchedHoldings.reduce((sum, h) => sum + (h.averageBuyPrice * h.quantity), 0);
        setTotalHoldingsValue(investedValue);
      } catch (error) {
        console.error('Error fetching portfolio', error);
        dispatch(fetchPortfolioFailure(error.message));
      }
    };
    
    if (user) {
      fetchPortfolio();
    }
  }, [user, dispatch]);

  const virtualBalance = user?.virtualBalance || 0;
  const totalCapital = virtualBalance + totalHoldingsValue;

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2
    }).format(value);
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight text-white">System <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Overview</span></h1>
        <p className="text-text-muted text-lg font-light tracking-wide">Real-time analysis and portfolio tracking active.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="backdrop-blur-md bg-white/[0.02] p-8 rounded-2xl border border-white/10 relative overflow-hidden group hover:border-primary/50 transition-colors duration-500">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-primary/20 transition-all duration-500"></div>
          <h3 className="text-text-muted text-xs uppercase tracking-widest font-bold mb-4 relative z-10">Total Capital</h3>
          <p className="text-4xl md:text-5xl font-black text-white relative z-10 font-mono tracking-tighter">
            {formatCurrency(totalCapital)}
          </p>
          <p className="mt-2 text-sm text-text-muted relative z-10">Cash: {formatCurrency(virtualBalance)}</p>
        </div>
        
        <div className="backdrop-blur-md bg-white/[0.02] p-8 rounded-2xl border border-white/10 relative overflow-hidden group hover:border-secondary/50 transition-colors duration-500">
          <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-secondary/20 transition-all duration-500"></div>
          <h3 className="text-text-muted text-xs uppercase tracking-widest font-bold mb-4 relative z-10">Holdings Value</h3>
          <p className="text-4xl md:text-5xl font-black text-primary relative z-10 font-mono tracking-tighter">
            {formatCurrency(totalHoldingsValue)}
          </p>
          <div className="mt-6 flex gap-1 relative z-10">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="flex-1 h-1 bg-white/10 rounded-full"></div>
            ))}
          </div>
        </div>
        
        <div className="backdrop-blur-md bg-white/[0.02] p-8 rounded-2xl border border-white/10 relative overflow-hidden group hover:border-white/30 transition-colors duration-500">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-white/10 transition-all duration-500"></div>
          <h3 className="text-text-muted text-xs uppercase tracking-widest font-bold mb-4 relative z-10">Tracked Assets</h3>
          <p className="text-4xl md:text-5xl font-black text-white relative z-10 font-mono tracking-tighter">{holdings.length}</p>
          <p className="mt-6 text-sm text-text-muted relative z-10">Active positions in portfolio</p>
        </div>
      </div>
      
      {/* Portfolio Table - New addition */}
      <div className="mt-10 backdrop-blur-md bg-white/[0.02] border border-white/10 rounded-2xl p-8">
        <h3 className="text-xl font-bold text-white mb-6">Current Holdings</h3>
        {holdings.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-text-muted">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="pb-3 font-medium">Symbol</th>
                  <th className="pb-3 font-medium">Quantity</th>
                  <th className="pb-3 font-medium">Avg Buy Price</th>
                  <th className="pb-3 font-medium">Invested Value</th>
                </tr>
              </thead>
              <tbody>
                {holdings.map((holding) => (
                  <tr key={holding.symbol} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="py-4 font-bold text-white">{holding.symbol}</td>
                    <td className="py-4">{holding.quantity}</td>
                    <td className="py-4">{formatCurrency(holding.averageBuyPrice)}</td>
                    <td className="py-4">{formatCurrency(holding.averageBuyPrice * holding.quantity)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-10">
            <div className="w-3 h-3 bg-primary rounded-full animate-pulse mx-auto mb-4 shadow-[0_0_15px_rgba(0,229,255,0.8)]"></div>
            <p className="text-text-muted uppercase tracking-widest text-xs font-bold">No Active Positions</p>
            <p className="text-sm mt-2 font-light">Explore stocks to start your virtual investing journey.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
