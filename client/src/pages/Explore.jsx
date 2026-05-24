import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

// Hardcoded Top NIFTY Indian Stocks
const topStocks = [
  { symbol: "RELIANCE", name: "Reliance Industries", sector: "Energy" },
  { symbol: "TCS", name: "Tata Consultancy Services", sector: "IT" },
  { symbol: "HDFCBANK", name: "HDFC Bank", sector: "Financials" },
  { symbol: "ICICIBANK", name: "ICICI Bank", sector: "Financials" },
  { symbol: "INFY", name: "Infosys", sector: "IT" },
  { symbol: "ITC", name: "ITC", sector: "Consumer Staples" },
  { symbol: "SBIN", name: "State Bank of India", sector: "Financials" },
  { symbol: "BHARTIARTL", name: "Bharti Airtel", sector: "Communication Services" },
  { symbol: "HINDUNILVR", name: "Hindustan Unilever", sector: "Consumer Staples" },
  { symbol: "LT", name: "Larsen & Toubro", sector: "Industrials" },
  { symbol: "BAJFINANCE", name: "Bajaj Finance", sector: "Financials" },
  { symbol: "HCLTECH", name: "HCL Technologies", sector: "IT" },
  { symbol: "MARUTI", name: "Maruti Suzuki", sector: "Consumer Discretionary" },
  { symbol: "SUNPHARMA", name: "Sun Pharmaceutical", sector: "Health Care" },
  { symbol: "TATAMOTORS", name: "Tata Motors", sector: "Consumer Discretionary" },
  { symbol: "KOTAKBANK", name: "Kotak Mahindra Bank", sector: "Financials" },
  { symbol: "M&M", name: "Mahindra & Mahindra", sector: "Consumer Discretionary" },
  { symbol: "ASIANPAINT", name: "Asian Paints", sector: "Materials" },
  { symbol: "TITAN", name: "Titan Company", sector: "Consumer Discretionary" },
  { symbol: "AXISBANK", name: "Axis Bank", sector: "Financials" },
  { symbol: "TATASTEEL", name: "Tata Steel", sector: "Materials" },
  { symbol: "NTPC", name: "NTPC", sector: "Utilities" },
  { symbol: "POWERGRID", name: "Power Grid Corp", sector: "Utilities" },
  { symbol: "ONGC", name: "ONGC", sector: "Energy" },
  { symbol: "WIPRO", name: "Wipro", sector: "IT" },
  { symbol: "COALINDIA", name: "Coal India", sector: "Energy" },
  { symbol: "BAJAJFINSV", name: "Bajaj Finserv", sector: "Financials" },
  { symbol: "ADANIENT", name: "Adani Enterprises", sector: "Industrials" },
  { symbol: "ADANIPORTS", name: "Adani Ports", sector: "Industrials" },
  { symbol: "ULTRACEMCO", name: "UltraTech Cement", sector: "Materials" },
  { symbol: "TECHM", name: "Tech Mahindra", sector: "IT" },
  { symbol: "GRASIM", name: "Grasim Industries", sector: "Materials" },
  { symbol: "HINDALCO", name: "Hindalco Industries", sector: "Materials" },
  { symbol: "JSWSTEEL", name: "JSW Steel", sector: "Materials" },
  { symbol: "INDUSINDBK", name: "IndusInd Bank", sector: "Financials" },
  { symbol: "DRREDDY", name: "Dr. Reddy's Labs", sector: "Health Care" },
  { symbol: "CIPLA", name: "Cipla", sector: "Health Care" },
  { symbol: "BRITANNIA", name: "Britannia Industries", sector: "Consumer Staples" },
  { symbol: "NESTLEIND", name: "Nestle India", sector: "Consumer Staples" },
  { symbol: "DIVISLAB", name: "Divi's Laboratories", sector: "Health Care" },
  { symbol: "TATACONSUM", name: "Tata Consumer Products", sector: "Consumer Staples" },
  { symbol: "APOLLOHOSP", name: "Apollo Hospitals", sector: "Health Care" },
  { symbol: "HEROMOTOCO", name: "Hero MotoCorp", sector: "Consumer Discretionary" },
  { symbol: "EICHERMOT", name: "Eicher Motors", sector: "Consumer Discretionary" },
  { symbol: "UPL", name: "UPL", sector: "Materials" },
  { symbol: "BPCL", name: "Bharat Petroleum", sector: "Energy" },
  { symbol: "BAJAJ-AUTO", name: "Bajaj Auto", sector: "Consumer Discretionary" },
  { symbol: "SBILIFE", name: "SBI Life Insurance", sector: "Financials" },
  { symbol: "HDFCLIFE", name: "HDFC Life Insurance", sector: "Financials" },
  { symbol: "LTIM", name: "LTIMindtree", sector: "IT" },
  // Adding Nifty Next 50 prominent stocks
  { symbol: "ZOMATO", name: "Zomato", sector: "Consumer Discretionary" },
  { symbol: "JIOFIN", name: "Jio Financial Services", sector: "Financials" },
  { symbol: "HAL", name: "Hindustan Aeronautics", sector: "Industrials" },
  { symbol: "IRFC", name: "Indian Railway Finance", sector: "Financials" },
  { symbol: "TVSMOTOR", name: "TVS Motor", sector: "Consumer Discretionary" },
  { symbol: "CHOLAFIN", name: "Cholamandalam Investment", sector: "Financials" },
  { symbol: "PIDILITIND", name: "Pidilite Industries", sector: "Materials" },
  { symbol: "TRENT", name: "Trent", sector: "Consumer Discretionary" },
  { symbol: "GODREJCP", name: "Godrej Consumer", sector: "Consumer Staples" },
  { symbol: "VEDL", name: "Vedanta", sector: "Materials" },
  { symbol: "AMBUJACEM", name: "Ambuja Cements", sector: "Materials" },
  { symbol: "HAVELLS", name: "Havells India", sector: "Industrials" },
  { symbol: "INDIGO", name: "InterGlobe Aviation", sector: "Industrials" },
  { symbol: "SRF", name: "SRF", sector: "Materials" },
  { symbol: "DLF", name: "DLF", sector: "Real Estate" },
  { symbol: "DABUR", name: "Dabur India", sector: "Consumer Staples" },
  { symbol: "ICICIPRULI", name: "ICICI Prudential", sector: "Financials" },
  { symbol: "MCDOWELL-N", name: "United Spirits", sector: "Consumer Staples" },
  { symbol: "SIEMENS", name: "Siemens", sector: "Industrials" },
  { symbol: "BOSCHLTD", name: "Bosch", sector: "Consumer Discretionary" },
  { symbol: "COLPAL", name: "Colgate-Palmolive", sector: "Consumer Staples" },
  { symbol: "PNB", name: "Punjab National Bank", sector: "Financials" },
  { symbol: "BANKBARODA", name: "Bank of Baroda", sector: "Financials" },
  { symbol: "IOC", name: "Indian Oil Corp", sector: "Energy" },
  { symbol: "GAIL", name: "GAIL India", sector: "Energy" },
  { symbol: "NAUKRI", name: "Info Edge", sector: "Communication Services" },
  { symbol: "MUTHOOTFIN", name: "Muthoot Finance", sector: "Financials" },
  { symbol: "AWL", name: "Adani Wilmar", sector: "Consumer Staples" },
  { symbol: "ATGL", name: "Adani Total Gas", sector: "Utilities" },
  { symbol: "ADANIENSOL", name: "Adani Energy Solutions", sector: "Utilities" },
  { symbol: "ADANIGREEN", name: "Adani Green Energy", sector: "Utilities" },
  { symbol: "DMART", name: "Avenue Supermarts", sector: "Consumer Discretionary" },
  { symbol: "LICI", name: "Life Insurance Corp", sector: "Financials" },
  { symbol: "NYKAA", name: "FSN E-Commerce", sector: "Consumer Discretionary" },
  { symbol: "PAYTM", name: "One97 Communications", sector: "Financials" },
  { symbol: "POLICYBZR", name: "PB Fintech", sector: "Financials" },
  { symbol: "ZENTEC", name: "Zen Technologies", sector: "Industrials" },
  { symbol: "SUZLON", name: "Suzlon Energy", sector: "Industrials" },
  { symbol: "IREDA", name: "IREDA", sector: "Financials" },
  { symbol: "RVNL", name: "Rail Vikas Nigam", sector: "Industrials" },
  { symbol: "BHEL", name: "BHEL", sector: "Industrials" },
  { symbol: "BEL", name: "Bharat Electronics", sector: "Industrials" },
  { symbol: "IDEA", name: "Vodafone Idea", sector: "Communication Services" },
  { symbol: "YESBANK", name: "Yes Bank", sector: "Financials" },
  { symbol: "IDFCFIRSTB", name: "IDFC First Bank", sector: "Financials" },
  { symbol: "TATACHEM", name: "Tata Chemicals", sector: "Materials" },
  { symbol: "TATAELXSI", name: "Tata Elxsi", power: "IT" },
  { symbol: "TATACOMM", name: "Tata Communications", sector: "Communication Services" },
  { symbol: "TATAINVEST", name: "Tata Investment", sector: "Financials" },
  { symbol: "MRF", name: "MRF", sector: "Consumer Discretionary" }
];

const Explore = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [marketData, setMarketData] = useState({});
  const [isLoadingPrices, setIsLoadingPrices] = useState(true);
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const symbols = topStocks.map(s => s.symbol).join(',');
        const response = await axios.get(`http://localhost:8000/api/stocks/batch?tickers=${encodeURIComponent(symbols)}`);
        setMarketData(response.data);
      } catch (error) {
        console.error("Failed to fetch batch prices", error);
      } finally {
        setIsLoadingPrices(false);
      }
    };
    fetchPrices();
  }, []);

  const filteredStocks = topStocks.filter(stock => 
    stock.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    stock.symbol.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedStocks = [...filteredStocks].sort((a, b) => {
    if (sortBy === 'gainers') {
      const aChange = marketData[a.symbol]?.percentChange ?? -9999;
      const bChange = marketData[b.symbol]?.percentChange ?? -9999;
      return bChange - aChange;
    } else if (sortBy === 'losers') {
      const aChange = marketData[a.symbol]?.percentChange ?? 9999;
      const bChange = marketData[b.symbol]?.percentChange ?? 9999;
      return aChange - bChange;
    }
    return 0;
  });

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-10 gap-6">
        <div>
          <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight text-white">Market <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Intelligence</span></h1>
          <p className="text-text-muted text-lg font-light tracking-wide">Real-time telemetry on the Top 100 Indian equities.</p>
        </div>
        <div className="flex gap-4 w-full md:w-auto">
          <select 
            className="backdrop-blur-md bg-white/[0.02] border border-white/10 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-primary transition-colors cursor-pointer text-sm font-medium tracking-wide"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default" className="bg-dark">Default Order</option>
            <option value="gainers" className="bg-dark">Top Gainers (▲)</option>
            <option value="losers" className="bg-dark">Top Losers (▼)</option>
          </select>
          <div className="relative flex-1 md:w-72">
            <div className="absolute left-4 top-4 w-2 h-2 bg-primary rounded-full shadow-[0_0_8px_rgba(0,229,255,0.8)] animate-pulse"></div>
            <input 
              type="text" 
              placeholder="Query Symbol or Name..." 
              className="w-full backdrop-blur-md bg-white/[0.02] border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white focus:outline-none focus:border-primary transition-colors text-sm tracking-wide"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {sortedStocks.map((stock) => (
          <Link 
            key={stock.symbol} 
            to={`/stock/${stock.symbol}`}
            className="backdrop-blur-md bg-white/[0.02] border border-white/10 rounded-2xl p-6 hover:border-primary/50 transition-all duration-300 group relative overflow-hidden flex flex-col h-full"
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl -mr-8 -mt-8 group-hover:bg-primary/20 transition-all duration-500"></div>
            
            <div className="flex justify-between items-stretch mb-6 gap-2 relative z-10 flex-1">
              <div className="flex-1 min-w-0">
                <h3 className="text-xl font-black text-white group-hover:text-primary transition-colors tracking-tighter">{stock.symbol}</h3>
                <p className="text-text-muted text-xs tracking-widest uppercase mt-1 leading-relaxed pr-2">{stock.name}</p>
              </div>
              <div className="text-right shrink-0 flex flex-col">
                {isLoadingPrices ? (
                  <div className="animate-pulse flex flex-col items-end gap-2 h-full">
                    <div className="h-6 w-16 bg-white/10 rounded"></div>
                    <div className="h-4 w-12 bg-white/10 rounded mt-auto"></div>
                  </div>
                ) : marketData[stock.symbol] ? (
                  <>
                    <p className="text-lg font-bold text-white font-mono tracking-tighter">₹{marketData[stock.symbol].currentPrice}</p>
                    <p className={`text-xs font-bold tracking-widest mt-auto pt-2 ${marketData[stock.symbol].change >= 0 ? 'text-green-400 drop-shadow-[0_0_5px_rgba(74,222,128,0.5)]' : 'text-red-400 drop-shadow-[0_0_5px_rgba(248,113,113,0.5)]'}`}>
                      {marketData[stock.symbol].change >= 0 ? '▲ +' : '▼ '}{marketData[stock.symbol].change} ({marketData[stock.symbol].percentChange}%)
                    </p>
                  </>
                ) : (
                  <div className="w-2 h-2 bg-text-muted rounded-full animate-pulse mt-3"></div>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2 mt-auto relative z-10 pt-2 border-t border-white/5">
              <span className="text-[10px] font-bold tracking-widest uppercase bg-white/5 border border-white/10 text-white/70 px-2 py-1 rounded">
                {stock.sector || "General"}
              </span>
              <span className="text-[10px] font-bold tracking-widest uppercase bg-primary/10 border border-primary/20 text-primary px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                Execute Scan
              </span>
            </div>
          </Link>
        ))}
      </div>

      {filteredStocks.length === 0 && (
        <div className="text-center py-20">
          <p className="text-text-muted text-lg">No stocks found matching "{searchTerm}"</p>
        </div>
      )}
    </div>
  );
};

export default Explore;
