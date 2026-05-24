import React from 'react';

const Dashboard = () => {
  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <div className="mb-10">
        <h1 className="text-4xl md:text-5xl font-black mb-2 tracking-tight text-white">System <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">Overview</span></h1>
        <p className="text-text-muted text-lg font-light tracking-wide">Real-time analysis and portfolio tracking active.</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="backdrop-blur-md bg-white/[0.02] p-8 rounded-2xl border border-white/10 relative overflow-hidden group hover:border-primary/50 transition-colors duration-500">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-primary/20 transition-all duration-500"></div>
          <h3 className="text-text-muted text-xs uppercase tracking-widest font-bold mb-4 relative z-10">Total Capital</h3>
          <p className="text-5xl font-black text-white relative z-10 font-mono tracking-tighter">₹0.00</p>
          <div className="mt-6 h-1 w-full bg-white/5 rounded-full overflow-hidden relative z-10">
            <div className="h-full bg-primary w-0"></div>
          </div>
        </div>
        
        <div className="backdrop-blur-md bg-white/[0.02] p-8 rounded-2xl border border-white/10 relative overflow-hidden group hover:border-secondary/50 transition-colors duration-500">
          <div className="absolute top-0 right-0 w-32 h-32 bg-secondary/10 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-secondary/20 transition-all duration-500"></div>
          <h3 className="text-text-muted text-xs uppercase tracking-widest font-bold mb-4 relative z-10">Net Yield</h3>
          <p className="text-5xl font-black text-primary relative z-10 font-mono tracking-tighter">+0.00%</p>
          <div className="mt-6 flex gap-1 relative z-10">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="flex-1 h-1 bg-white/10 rounded-full"></div>
            ))}
          </div>
        </div>
        
        <div className="backdrop-blur-md bg-white/[0.02] p-8 rounded-2xl border border-white/10 relative overflow-hidden group hover:border-white/30 transition-colors duration-500">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10 group-hover:bg-white/10 transition-all duration-500"></div>
          <h3 className="text-text-muted text-xs uppercase tracking-widest font-bold mb-4 relative z-10">Tracked Assets</h3>
          <p className="text-5xl font-black text-white relative z-10 font-mono tracking-tighter">0</p>
          <p className="mt-6 text-sm text-text-muted relative z-10">Awaiting user configuration</p>
        </div>
      </div>
      
      <div className="mt-10 backdrop-blur-md bg-white/[0.02] border border-white/10 rounded-2xl p-8 min-h-[300px] flex items-center justify-center">
        <div className="text-center">
          <div className="w-3 h-3 bg-primary rounded-full animate-pulse mx-auto mb-4 shadow-[0_0_15px_rgba(0,229,255,0.8)]"></div>
          <p className="text-text-muted uppercase tracking-widest text-xs font-bold">Scanning Markets</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
