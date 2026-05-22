import React from 'react';

const Header = () => {
  return (
    <header className="header-container">
      <div className="header-search">
        {/* Simple search icon implementation without external libraries for now */}
        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-tertiary)' }}>
          🔍
        </span>
        <input type="text" placeholder="Search stocks, indices, or news..." />
      </div>
      
      <div className="header-actions">
        <button className="icon-btn" style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>
          🔔
        </button>
        <div className="user-profile">
          AH
        </div>
      </div>
    </header>
  );
};

export default Header;
