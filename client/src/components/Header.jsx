import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Header = () => {
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      const ticker = search.toUpperCase().endsWith('.NS') ? search.toUpperCase() : `${search.toUpperCase()}.NS`;
      navigate(`/stock/${ticker}`);
      setSearch('');
    }
  };

  return (
    <header className="h-20 border-b border-gray-800 bg-dark-card bg-opacity-80 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between px-8">
      <div className="flex-1 max-w-xl">
        <form onSubmit={handleSearch} className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          <input 
            type="text" 
            placeholder="Search stocks (e.g. RELIANCE, TCS)..." 
            className="w-full bg-dark border border-gray-700 rounded-full py-2.5 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </form>
      </div>
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold cursor-pointer hover:opacity-90 transition-opacity">
          AH
        </div>
      </div>
    </header>
  );
};

export default Header;
