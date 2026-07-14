import React from 'react';
import { BrowserRouter as Router, Routes, Route, Outlet } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Explore from './pages/Explore';
import StockDetails from './pages/StockDetails';
import Watchlist from './pages/Watchlist';
import Portfolio from './pages/Portfolio';
import Transactions from './pages/Transactions';
import MarketNews from './pages/MarketNews';
import AIPortfolioAdvisor from './pages/AIPortfolioAdvisor';
import Settings from './pages/Settings';
import AIReports from './pages/AIReports';
import Login from './pages/Login';
import Signup from './pages/Signup';
import { ToastContainer } from './components/ui/Toast';
import './App.css';

// Layout component for pages with sidebar/header
const MainLayout = () => {
  return (
    <div className="app-container flex min-h-screen bg-primary-bg overflow-x-hidden">
      <Sidebar />
      <div className="main-content flex-1 flex flex-col min-w-0">
        <Header />
        <main className="content-area flex-1 overflow-y-auto p-2 sm:p-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-primary-bg text-text-primary">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected Routes (Dashboard Layout) */}
          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/stock/:symbol" element={<StockDetails />} />
            <Route path="/watchlist" element={<Watchlist />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/market-news" element={<MarketNews />} />
            <Route path="/ai-advisor" element={<AIPortfolioAdvisor />} />
            <Route path="/ai-reports" element={<AIReports />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Routes>
        
        {/* Global Toast Alerts */}
        <ToastContainer />
      </div>
    </Router>
  );
}

export default App;
