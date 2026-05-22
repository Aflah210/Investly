import React from 'react';
import { useParams } from 'react-router-dom';

const StockDetails = () => {
  const { symbol } = useParams();

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-2">{symbol}</h1>
      <p className="text-text-muted mb-6">Stock Analysis & Reports</p>
      
      <div className="bg-dark-card p-6 rounded-xl border border-gray-800 min-h-[400px] flex items-center justify-center">
        <p className="text-text-muted">Chart placeholder</p>
      </div>
    </div>
  );
};

export default StockDetails;
