import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const location = useLocation();
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: '📊' },
    { name: 'Watchlist', path: '/watchlist', icon: '⭐' },
    { name: 'Stock Analysis', path: '/stock/RELIANCE.NS', icon: '🔍' },
  ];

  return (
    <aside className="w-64 bg-dark-card border-r border-gray-800 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-gray-800">
        <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
          <span className="text-3xl">▲</span> ArthAI
        </h2>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path || (item.path.startsWith('/stock') && location.pathname.startsWith('/stock'));
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                isActive 
                  ? 'bg-primary bg-opacity-10 text-primary border border-primary border-opacity-20' 
                  : 'text-text-muted hover:bg-gray-800 hover:text-white'
              }`}
            >
              <span>{item.icon}</span>
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-6 border-t border-gray-800">
        <Link to="/login" className="flex items-center gap-3 text-text-muted hover:text-red-400 transition-colors">
          <span>🚪</span> Logout
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
