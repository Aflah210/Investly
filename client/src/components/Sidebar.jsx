import React from 'react';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">▲</div>
        <h2>ArthAI</h2>
      </div>
      
      <nav className="sidebar-nav">
        <ul>
          <li className="active"><a href="#">Dashboard</a></li>
          <li><a href="#">Watchlist</a></li>
          <li><a href="#">AI Reports</a></li>
          <li><a href="#">Market</a></li>
          <li><a href="#">Settings</a></li>
        </ul>
      </nav>
      
      <div className="sidebar-footer">
        <div className="status-indicator">
          <span className="dot online"></span>
          <span>System Online</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
