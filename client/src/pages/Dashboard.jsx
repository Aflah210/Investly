import React from 'react';

const Dashboard = () => {
  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-dark-card p-6 rounded-xl border border-gray-800">
          <h3 className="text-text-muted text-sm font-medium mb-2">Portfolio Value</h3>
          <p className="text-3xl font-bold">₹0.00</p>
        </div>
        <div className="bg-dark-card p-6 rounded-xl border border-gray-800">
          <h3 className="text-text-muted text-sm font-medium mb-2">Total Returns</h3>
          <p className="text-3xl font-bold text-primary">+0.00%</p>
        </div>
        <div className="bg-dark-card p-6 rounded-xl border border-gray-800">
          <h3 className="text-text-muted text-sm font-medium mb-2">Watchlist Items</h3>
          <p className="text-3xl font-bold">0</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
