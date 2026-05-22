import React from 'react';

const Watchlist = () => {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Your Watchlist</h1>
      <div className="bg-dark-card rounded-xl border border-gray-800 p-8 text-center">
        <p className="text-text-muted">Your watchlist is currently empty. Start analyzing stocks to add them here.</p>
      </div>
    </div>
  );
};

export default Watchlist;
