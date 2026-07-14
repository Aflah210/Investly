import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { 
  IoSearch, 
  IoNotifications, 
  IoPerson, 
  IoSparkles,
  IoSettings,
  IoWallet,
  IoLogOut,
  IoChevronDown,
  IoCloudDone,
  IoClose
} from 'react-icons/io5';
import { logout } from '../store/authSlice';
import { toast } from './ui/Toast';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Input from './ui/Input';
import { TOP_STOCKS } from '../constants/stocks';

const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  
  const [search, setSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showQuickAISearch, setShowQuickAISearch] = useState(false);
  const [aiQuery, setAiQuery] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState('');

  // Suggestions states
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const searchContainerRef = useRef(null);

  useEffect(() => {
    if (!search.trim()) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const query = search.trim().toUpperCase();
    const matches = TOP_STOCKS.filter(stock => 
      stock.symbol.includes(query) || 
      stock.name.toUpperCase().includes(query)
    ).slice(0, 5);

    const exactMatchExists = TOP_STOCKS.some(stock => stock.symbol === query);
    if (query && !exactMatchExists) {
      matches.push({
        symbol: query,
        name: `Search "${query}" on NSE`,
        sector: 'Global Search',
        isCustomSearch: true
      });
    }

    setSuggestions(matches);
    setShowSuggestions(true);
    setActiveIndex(0);
  }, [search]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleSelectSuggestion = (stock) => {
    const symbol = stock.symbol.toUpperCase();
    navigate(`/stock/${symbol}`);
    setSearch('');
    setShowSuggestions(false);
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(prevIndex => (prevIndex + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(prevIndex => (prevIndex - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0 && activeIndex < suggestions.length) {
        e.preventDefault();
        handleSelectSuggestion(suggestions[activeIndex]);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (search.trim()) {
      const ticker = search.toUpperCase().replace(/\s+/g, '');
      const formatted = ticker.endsWith('.NS') ? ticker : `${ticker}.NS`;
      navigate(`/stock/${formatted.replace('.NS', '')}`);
      setSearch('');
      setShowSuggestions(false);
    }
  };

  const handleQuickAISubmit = async (e) => {
    e.preventDefault();
    if (!aiQuery.trim()) return;
    setAiLoading(true);
    setAiResponse('');
    try {
      // Simulate quick AI stock search / query
      setTimeout(() => {
        const query = aiQuery.toUpperCase();
        if (query.includes('RELIANCE') || query.includes('RL')) {
          setAiResponse("Reliance Industries (RELIANCE.NS) is currently trading around ₹2,450. Tech indicators show a solid Bullish crossover, with a composite AI Score of 8.2/10. Accumulation is recommended in the ₹2,400-2,420 range.");
        } else if (query.includes('TCS') || query.includes('IT')) {
          setAiResponse("TCS (TCS.NS) exhibits strong cash flow metrics (ROE: 29.1%). Fundamental health is excellent (Score: 9.2/10). Current consolidation provides a historically favorable entry point.");
        } else {
          setAiResponse(`Search results for "${aiQuery}": Our neural model indicates standard market growth pattern. Composite technical status: Neutral. Check dedicated Explore module for a deeper, automated scans of equivalent sectors.`);
        }
        setAiLoading(false);
      }, 1200);
    } catch (err) {
      setAiResponse("Failed to query model at this time. Verify connections and retry.");
      setAiLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    dispatch(logout());
    toast.success("Logged out successfully.");
    navigate('/login');
  };

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val || 0);
  };

  const notificationList = [
    { id: 1, text: "AI Analysis ready for WIPRO. Buy Signal detected.", time: "10m ago", read: false },
    { id: 2, text: "Virtual Order execution: Successfully bought 10 shares of RELIANCE.", time: "2h ago", read: true },
    { id: 3, text: "Nifty 50 touched intraday high of 22,380 today.", time: "4h ago", read: true },
  ];

  return (
    <header className="h-20 border-b border-border-color/40 bg-secondary-bg/85 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6 md:px-8 select-none">
      
      {/* Search Bar */}
      <div ref={searchContainerRef} className="flex-1 max-w-md hidden sm:block relative">
        <form onSubmit={handleSearchSubmit} className="relative group">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-primary-accent transition-colors">
            <IoSearch className="w-4 h-4" />
          </span>
          <input 
            type="text" 
            placeholder="Search symbol (e.g. INFY, SBIN)..." 
            className="w-full bg-primary-bg/70 border border-border-color/50 rounded-lg py-2 pl-10 pr-4 text-sm text-text-primary focus:outline-none focus:border-primary-accent focus:ring-1 focus:ring-primary-accent transition-all placeholder:text-muted/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onFocus={() => { if (search.trim()) setShowSuggestions(true); }}
            onKeyDown={handleKeyDown}
          />
        </form>

        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 mt-1.5 bg-card-bg border border-border-color/60 rounded-custom shadow-2xl overflow-hidden z-50 backdrop-blur-md bg-opacity-95">
            <div className="py-1 divide-y divide-border-color/10 max-h-60 overflow-y-auto">
              {suggestions.map((stock, index) => {
                const isActive = index === activeIndex;
                return (
                  <div
                    key={stock.symbol + '-' + index}
                    onClick={() => handleSelectSuggestion(stock)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={`px-4 py-2.5 flex items-center justify-between text-xs transition-all cursor-pointer ${
                      isActive 
                        ? 'bg-secondary-bg text-primary-accent border-l-2 border-primary-accent' 
                        : 'text-text-secondary hover:bg-secondary-bg/50 hover:text-text-primary'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className={`font-bold uppercase ${isActive ? 'text-primary-accent' : 'text-text-primary'}`}>
                        {stock.symbol}
                      </span>
                      <span className="text-[10px] text-muted truncate max-w-[180px]">
                        - {stock.name}
                      </span>
                    </div>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                      stock.isCustomSearch 
                        ? 'bg-primary-accent/15 text-primary-accent' 
                        : 'bg-secondary-bg text-muted border border-border-color/30'
                    }`}>
                      {stock.sector || 'NSE'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-4 ml-auto sm:ml-0">
        
        {/* Market Status Ticker */}
        <div className="hidden lg:flex items-center gap-2 px-3.5 py-1.5 bg-primary-bg border border-border-color/50 rounded-lg text-xs font-semibold">
          <span className="w-1.5 h-1.5 bg-positive rounded-full animate-ping"></span>
          <span className="text-muted uppercase">NSE India</span>
          <span className="text-positive text-glow-positive">+0.45%</span>
        </div>

        {/* Quick AI Search Trigger */}
        <button 
          onClick={() => setShowQuickAISearch(true)}
          className="p-2.5 bg-card-bg/40 border border-border-color/60 hover:border-primary-accent/40 rounded-lg text-muted hover:text-primary-accent transition-all flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider cursor-pointer"
          title="Quick AI Agent"
        >
          <IoSparkles className="w-4 h-4 text-secondary-accent animate-pulse" />
          <span className="hidden md:inline">Quick AI Search</span>
        </button>

        {/* Notifications Tray */}
        <div className="relative">
          <button 
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="p-2.5 bg-card-bg/40 border border-border-color/60 hover:border-border-color rounded-lg text-muted hover:text-text-primary transition-all relative cursor-pointer"
          >
            <IoNotifications className="w-4.5 h-4.5" />
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-negative rounded-full border border-secondary-bg animate-pulse"></span>
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-card-bg border border-border-color rounded-custom shadow-2xl overflow-hidden z-40 animate-slide-in">
              <div className="px-4 py-3 bg-secondary-bg border-b border-border-color/40 flex justify-between items-center">
                <span className="font-semibold text-xs tracking-wider uppercase text-text-primary">Notifications</span>
                <span className="text-[10px] text-primary-accent font-bold cursor-pointer hover:underline">Mark read</span>
              </div>
              <div className="divide-y divide-border-color/20 max-h-72 overflow-y-auto">
                {notificationList.map((notif) => (
                  <div key={notif.id} className={`p-4 hover:bg-secondary-bg/50 transition-colors ${!notif.read ? 'bg-primary-bg/20' : ''}`}>
                    <p className="text-xs text-text-secondary leading-relaxed">{notif.text}</p>
                    <span className="text-[10px] text-muted font-medium mt-1 block">{notif.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Menu */}
        <div className="relative">
          <button 
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 p-1.5 bg-card-bg/40 border border-border-color/60 hover:border-border-color rounded-lg text-muted hover:text-text-primary transition-all cursor-pointer"
          >
            <div className="w-7.5 h-7.5 rounded-lg bg-gradient-to-br from-primary-accent to-secondary-accent flex items-center justify-center text-white font-bold text-xs">
              {user?.name ? user.name.slice(0, 2).toUpperCase() : 'AH'}
            </div>
            <IoChevronDown className="w-3.5 h-3.5 text-muted" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-3 w-64 bg-card-bg border border-border-color rounded-custom shadow-2xl overflow-hidden z-40 animate-slide-in">
              <div className="p-4 bg-secondary-bg border-b border-border-color/40">
                <p className="font-bold text-sm text-text-primary">{user?.name || 'Aflah Haami'}</p>
                <p className="text-xs text-muted font-medium truncate">{user?.email || 'aflah@investly.in'}</p>
              </div>
              <div className="p-3 border-b border-border-color/30 space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold text-muted">
                  <span>VIRTUAL CASH</span>
                  <IoCloudDone className="text-positive" />
                </div>
                <div className="text-lg font-black text-glow-positive text-positive font-mono">
                  {formatCurrency(user?.virtualBalance)}
                </div>
              </div>
              <div className="p-2 space-y-0.5">
                <button 
                  onClick={() => { navigate('/settings'); setShowProfileMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-secondary-bg rounded-lg transition-colors text-left"
                >
                  <IoSettings className="w-4.5 h-4.5" />
                  Settings
                </button>
                <button 
                  onClick={() => { navigate('/portfolio'); setShowProfileMenu(false); }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-text-secondary hover:text-text-primary hover:bg-secondary-bg rounded-lg transition-colors text-left"
                >
                  <IoWallet className="w-4.5 h-4.5" />
                  Portfolio Asset Overview
                </button>
                <button 
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-negative hover:bg-negative/10 rounded-lg transition-colors text-left"
                >
                  <IoLogOut className="w-4.5 h-4.5" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Quick AI Search Modal */}
      <Modal
        isOpen={showQuickAISearch}
        onClose={() => {
          setShowQuickAISearch(false);
          setAiQuery('');
          setAiResponse('');
        }}
        title="Quick AI Agent Stock Query"
        size="md"
      >
        <form onSubmit={handleQuickAISubmit} className="space-y-4">
          <Input 
            icon={IoSparkles}
            placeholder="Ask AI (e.g. Analysis on TCS, or Reliance stock outlook)..."
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            disabled={aiLoading}
            label="Search query"
          />
          <div className="flex justify-end gap-2.5">
            <Button 
              variant="secondary"
              onClick={() => {
                setShowQuickAISearch(false);
                setAiQuery('');
                setAiResponse('');
              }}
              disabled={aiLoading}
            >
              Close
            </Button>
            <Button 
              type="submit"
              isLoading={aiLoading}
            >
              Analyze
            </Button>
          </div>
        </form>
        {aiResponse && (
          <div className="mt-5 p-4 bg-secondary-bg border border-border-color/50 rounded-lg animate-slide-in">
            <div className="flex items-center gap-1.5 text-xs font-bold text-secondary-accent uppercase tracking-wider mb-2">
              <IoSparkles className="w-3.5 h-3.5" />
              AI Summary Insight
            </div>
            <p className="text-xs text-text-secondary leading-relaxed whitespace-pre-line">{aiResponse}</p>
          </div>
        )}
      </Modal>

    </header>
  );
};

export default Header;
