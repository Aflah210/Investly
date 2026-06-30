import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  const navItems = [
    { name: 'System Overview', path: '/dashboard' },
    { name: 'Market Intelligence', path: '/explore' },
    { name: 'Tracked Assets', path: '/watchlist' },
  ];

  return (
    <aside className="w-72 bg-dark-card/50 backdrop-blur-xl border-r border-white/5 flex flex-col h-screen sticky top-0">
      <div className="p-8 border-b border-white/5">
        <h2 className="text-3xl font-black flex items-center gap-2 tracking-tighter">
          <div className="w-3 h-3 bg-primary rounded-full shadow-[0_0_10px_rgba(0,229,255,0.8)] animate-pulse"></div>
          <span className="text-white">Invest</span><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">ly</span>
        </h2>
      </div>
      <nav className="flex-1 py-8 px-4 space-y-2">
        <p className="px-4 text-xs font-bold text-text-muted/50 uppercase tracking-[0.2em] mb-4">Modules</p>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path.startsWith('/stock') && location.pathname.startsWith('/stock'));
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center px-4 py-3 font-medium transition-all duration-300 relative group ${
                isActive 
                  ? 'text-white' 
                  : 'text-text-muted hover:text-white'
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full shadow-[0_0_10px_rgba(0,229,255,0.8)]"></div>
              )}
              {isActive && (
                <div className="absolute inset-0 bg-gradient-to-r from-primary/10 to-transparent opacity-50 pointer-events-none rounded-lg"></div>
              )}
              <span className={`uppercase tracking-widest text-xs font-bold relative z-10 ${isActive ? 'text-primary' : 'group-hover:text-primary transition-colors'}`}>{item.name}</span>
            </Link>
          );
        })}
      </nav>
      <div className="p-8 border-t border-white/5">
        <Link to="/login" className="flex items-center text-text-muted hover:text-red-400 transition-colors uppercase tracking-widest text-xs font-bold">
          Terminate Session
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
