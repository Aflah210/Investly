import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
      <h1 className="text-5xl font-bold mb-6 text-primary">Welcome to ArthAI</h1>
      <p className="text-xl mb-8 text-text-muted">Your AI-Powered Long-Term Indian Stock Analysis Platform</p>
      <div className="flex gap-4">
        <Link to="/signup" className="px-6 py-3 bg-primary text-white rounded-lg font-semibold hover:bg-opacity-90 transition-all">Get Started</Link>
        <Link to="/login" className="px-6 py-3 border border-primary text-primary rounded-lg font-semibold hover:bg-primary hover:text-white transition-all">Login</Link>
      </div>
    </div>
  );
};

export default Home;
