import React from 'react';

const StockCard = ({ stock }) => {
  return (
    <div className="stock-card glass-panel hover-lift">
      <div className="stock-card-header">
        <h4>{stock.name}</h4>
        <span className="stock-card-ticker">{stock.ticker}</span>
      </div>
      <div>
        <div className="stock-price">₹{stock.price}</div>
        <div className={`stock-change ${stock.isPositive ? 'positive' : 'negative'}`}>
          {stock.isPositive ? '▲' : '▼'} {stock.change}
        </div>
      </div>
    </div>
  );
};

export default StockCard;
