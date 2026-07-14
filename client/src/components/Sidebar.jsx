import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import { toast } from './ui/Toast';
import { 
  IoGrid, 
  IoTrendingUp, 
  IoSearch, 
  IoWallet, 
  IoReceipt, 
  IoBookmark, 
  IoDocumentText, 
  IoNewspaper, 
  IoSparkles, 
  IoSettings, 
  IoLogOut, 
  IoChevronBack, 
  IoChevronForward,
  IoMenu
} from 'react-icons/io5';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: IoGrid },
    { name: 'Explore Stocks', path: '/explore', icon: IoSearch },
    { name: 'Portfolio', path: '/portfolio', icon: IoWallet },
    { name: 'Transactions', path: '/transactions', icon: IoReceipt },
    { name: 'Watchlist', path: '/watchlist', icon: IoBookmark, badge: true },
    { name: 'AI Reports', path: '/ai-reports', icon: IoDocumentText },
    { name: 'Market News', path: '/market-news', icon: IoNewspaper },
    { name: 'AI Advisor', path: '/ai-advisor', icon: IoSparkles },
    { name: 'Settings', path: '/settings', icon: IoSettings },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    dispatch(logout());
    toast.success("Terminated virtual trading session successfully.");
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-secondary-bg border-r border-border-color/40 select-none">
      {/* Header Logo */}
      <div className={`p-6 border-b border-border-color/30 flex items-center justify-between ${isCollapsed ? 'justify-center' : ''}`}>
        {!isCollapsed && (
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary-accent flex items-center justify-center shadow-lg shadow-primary-accent/20">
              <IoTrendingUp className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold tracking-tight text-text-primary">
              Invest<span className="text-secondary-accent">ly</span>
            </span>
          </Link>
        )}
        {isCollapsed && (
          <Link to="/dashboard" className="w-8 h-8 rounded-lg bg-primary-accent flex items-center justify-center shadow-lg shadow-primary-accent/20">
            <IoTrendingUp className="w-5 h-5 text-white" />
          </Link>
        )}
        
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)} 
          className="hidden md:flex p-1.5 rounded-lg text-muted hover:text-text-primary hover:bg-card-bg transition-colors"
        >
          {isCollapsed ? <IoChevronForward className="w-4 h-4" /> : <IoChevronBack className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-3 space-y-1.5 overflow-y-auto">
        {!isCollapsed && (
          <p className="px-3 text-[10px] font-bold text-muted/65 uppercase tracking-widest mb-3">
            Menu Navigation
          </p>
        )}
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path.split('/')[1]));
          
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group relative ${
                isActive 
                  ? 'bg-card-bg text-text-primary border-l-2 border-primary-accent' 
                  : 'text-text-secondary hover:text-text-primary hover:bg-card-bg/40'
              }`}
              title={isCollapsed ? item.name : ''}
            >
              <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-primary-accent' : 'text-muted group-hover:text-text-primary transition-colors'}`} />
              
              {!isCollapsed && <span className="flex-1 tracking-wide">{item.name}</span>}
              
              {!isCollapsed && item.badge && (
                <span className="w-2 h-2 bg-positive rounded-full animate-pulse shadow-md shadow-positive/45"></span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border-color/30">
        <button
          onClick={handleLogout}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-negative hover:bg-negative/10 transition-colors ${
            isCollapsed ? 'justify-center' : ''
          }`}
          title={isCollapsed ? 'Logout' : ''}
        >
          <IoLogOut className="w-5 h-5 shrink-0" />
          {!isCollapsed && <span className="tracking-wide">Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Toggle Button */}
      <div className="md:hidden fixed bottom-6 right-6 z-40">
        <button 
          onClick={() => setMobileOpen(!mobileOpen)}
          className="w-12 h-12 bg-primary-accent text-white rounded-full flex items-center justify-center shadow-xl shadow-primary-accent/30 border border-white/10"
        >
          <IoMenu className="w-6 h-6" />
        </button>
      </div>

      {/* Desktop Sidebar Container */}
      <aside className={`hidden md:block h-screen sticky top-0 shrink-0 transition-all duration-300 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}>
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div 
          onClick={() => setMobileOpen(false)}
          className="md:hidden fixed inset-0 bg-primary-bg/80 backdrop-blur-sm z-30 transition-opacity"
        />
      )}

      {/* Mobile Drawer Navigation */}
      <aside className={`md:hidden fixed inset-y-0 left-0 w-64 z-30 transition-transform duration-300 transform ${
        mobileOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <SidebarContent />
      </aside>
    </>
  );
};

export default Sidebar;
