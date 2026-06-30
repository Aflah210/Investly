import React from 'react';
import { Link } from 'react-router-dom';

const Home = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center relative overflow-hidden">
      {/* Decorative ambient elements */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-secondary/20 rounded-full blur-[120px] -z-10 mix-blend-screen pointer-events-none"></div>
      
      <div className="backdrop-blur-xl bg-white/[0.02] border border-white/5 rounded-3xl p-12 md:p-24 shadow-2xl max-w-4xl w-full z-10 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.05] to-transparent rounded-3xl pointer-events-none"></div>
        
        <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter">
          <span className="text-white">Invest</span>
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">ly</span>
        </h1>
        
        <p className="text-xl md:text-2xl mb-12 text-text-muted max-w-2xl mx-auto leading-relaxed font-light">
          Advanced autonomous long-term stock analysis. Powered by deep quantitative models and generative intelligence.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
          <Link 
            to="/signup" 
            className="group relative px-8 py-4 bg-primary/10 text-primary rounded-full font-bold uppercase tracking-widest text-sm overflow-hidden border border-primary/30 hover:border-primary transition-all duration-300 hover:shadow-[0_0_30px_rgba(0,229,255,0.3)] hover:-translate-y-1"
          >
            <span className="relative z-10">Initialize Session</span>
            <div className="absolute inset-0 bg-primary/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out"></div>
          </Link>
          
          <Link 
            to="/login" 
            className="px-8 py-4 text-text-muted hover:text-white rounded-full font-bold uppercase tracking-widest text-sm transition-all duration-300 hover:bg-white/5 border border-transparent hover:border-white/10"
          >
            Authenticate
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
