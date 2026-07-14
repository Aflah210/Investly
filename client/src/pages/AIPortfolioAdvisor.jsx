import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { 
  IoSparkles, 
  IoShieldCheckmark, 
  IoAlertCircle, 
  IoTrendingUp, 
  IoPieChart 
} from 'react-icons/io5';

// Sector lookup matching Explore/Portfolio page
const symbolToSector = {
  RELIANCE: 'Energy',
  TCS: 'IT',
  HDFCBANK: 'Financials',
  ICICIBANK: 'Financials',
  INFY: 'IT',
  ITC: 'Consumer Staples',
  SBIN: 'Financials',
  BHARTIARTL: 'Communication Services',
  LT: 'Industrials',
  TATAMOTORS: 'Consumer Discretionary',
  WIPRO: 'IT',
  COALINDIA: 'Energy',
  ZOMATO: 'Consumer Discretionary',
  HAL: 'Industrials',
  SUZLON: 'Industrials',
  YESBANK: 'Financials',
  TATACHEM: 'Materials',
  MRF: 'Consumer Discretionary'
};

const AIPortfolioAdvisor = () => {
  const navigate = useNavigate();
  const { holdings } = useSelector(state => state.portfolio);
  const { user } = useSelector(state => state.auth);

  // Compute stats
  const sectorWeights = useMemo(() => {
    if (holdings.length === 0) return [];
    
    const sectors = {};
    let totalInvested = 0;

    holdings.forEach(h => {
      const cleanSym = h.symbol.replace('.NS', '');
      const value = h.averageBuyPrice * h.quantity;
      const sector = symbolToSector[cleanSym] || 'General';
      sectors[sector] = (sectors[sector] || 0) + value;
      totalInvested += value;
    });

    return Object.entries(sectors).map(([name, val], idx) => ({
      name,
      value: totalInvested > 0 ? parseFloat(((val / totalInvested) * 100).toFixed(1)) : 0
    }));
  }, [holdings]);

  // Advisor logic based on holdings
  const advisorStats = useMemo(() => {
    if (holdings.length === 0) {
      return {
        healthScore: 0,
        riskScore: 'Low',
        diversification: 'Not invested',
        strengths: [],
        weaknesses: [],
        actionPlan: []
      };
    }

    const uniqueSectors = new Set(sectorWeights.map(s => s.name));
    const sectorCount = uniqueSectors.size;
    const hasITConcentration = sectorWeights.some(s => s.name === 'IT' && s.value > 40);
    const hasFinancialConcentration = sectorWeights.some(s => s.name === 'Financials' && s.value > 40);
    
    let healthScore = 8.5;
    let riskScore = 'Medium';
    let diversification = 'Healthy';
    const strengths = [];
    const weaknesses = [];
    const actionPlan = [];

    // Strengths
    if (sectorCount >= 3) {
      strengths.push("Excellent sector distribution across more than 3 indices.");
      healthScore += 0.5;
    } else {
      weaknesses.push("Narrow index exposure. Sector concentration risk detected.");
      healthScore -= 1.5;
      diversification = 'Concentrated';
    }

    if (holdings.length >= 5) {
      strengths.push("Diversified across multiple large-cap blue-chip equities.");
      healthScore += 0.5;
    }

    // Weaknesses & Risks
    if (hasITConcentration) {
      weaknesses.push("Portfolio exhibits high correlation to global software demand cycle (IT weighting > 40%).");
      riskScore = 'High';
      healthScore -= 1.0;
    }
    if (hasFinancialConcentration) {
      weaknesses.push("Financial services sector weighting exceeds recommended safety threshold (40%).");
      riskScore = 'High';
      healthScore -= 1.0;
    }

    // Default Fallbacks
    if (strengths.length === 0) {
      strengths.push("Holding key market capitalization equities.");
    }
    if (weaknesses.length === 0) {
      strengths.push("Balanced capital allocation; no critical concentration warnings active.");
      diversification = 'Excellent';
    }

    // Action plan
    if (sectorCount < 3) {
      actionPlan.push("Deploy next cash tranches to alternative sectors like Energy or Industrials.");
    }
    if (hasITConcentration || hasFinancialConcentration) {
      actionPlan.push("Trim high-weighting IT/Financials positions slightly to unlock liquidity.");
    }
    actionPlan.push("Build a recurring monthly allocation model into index heavyweights.");

    healthScore = Math.max(1, Math.min(10, healthScore));

    return {
      healthScore: parseFloat(healthScore.toFixed(1)),
      riskScore,
      diversification,
      strengths,
      weaknesses,
      actionPlan
    };
  }, [holdings, sectorWeights]);

  const COLORS = ['#3B82F6', '#38BDF8', '#22C55E', '#F59E0B', '#9333EA'];

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto select-none">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-black text-text-primary tracking-tight">AI Portfolio Advisor</h1>
        <p className="text-muted text-sm mt-1">Autonomous neural assessment of portfolio health and index weights.</p>
      </div>

      {holdings.length === 0 ? (
        <EmptyState 
          title="AI Advisor requires active holdings"
          description="It looks like you do not own any stocks. Buy virtual shares in explore panel to generate your first AI Advisory scan."
          icon={IoSparkles}
          actionLabel="Go to Explore"
          onActionClick={() => navigate('/explore')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
          
          {/* Left panel: Advisor stats */}
          <div className="lg:col-span-1 space-y-6">
            
            {/* Core scores */}
            <Card title="Neural Health Scan" subtitle="Overview metrics">
              <div className="space-y-6 py-2">
                <div className="text-center space-y-1">
                  <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Composite Health Rating</p>
                  <h2 className="text-5xl font-black text-primary-accent">{advisorStats.healthScore}<span className="text-xs text-muted">/10</span></h2>
                  <Badge variant={advisorStats.healthScore >= 8 ? 'success' : advisorStats.healthScore >= 6 ? 'secondary' : 'warning'} className="mt-1">
                    {advisorStats.healthScore >= 8 ? 'Strong Health' : advisorStats.healthScore >= 6 ? 'Moderate Health' : 'Risk Warning'}
                  </Badge>
                </div>

                <div className="border-t border-border-color/30 pt-4 grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-[9px] font-bold text-muted uppercase tracking-wider">Risk Level</p>
                    <p className="font-bold text-base text-text-primary mt-0.5">{advisorStats.riskScore}</p>
                  </div>
                  <div>
                    <p className="text-[9px] font-bold text-muted uppercase tracking-wider">Diversification</p>
                    <p className="font-bold text-base text-text-primary mt-0.5">{advisorStats.diversification}</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Sector Exposure list chart */}
            <Card title="Sector Allocations" subtitle="Percentage weightings">
              <div className="w-full h-48 mt-2">
                {sectorWeights.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={sectorWeights} layout="vertical" margin={{ left: -10, right: 10, top: 0, bottom: 0 }}>
                      <XAxis type="number" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 8 }} />
                      <YAxis dataKey="name" type="category" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 8 }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '8px', color: '#F8FAFC', fontSize: 9 }}
                        formatter={(value) => [`${value}%`, 'Weight']}
                      />
                      <Bar dataKey="value" fill="#3B82F6" radius={[0, 4, 4, 0]}>
                        {sectorWeights.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-10 text-xs text-muted">No sectors to plot.</div>
                )}
              </div>
            </Card>

          </div>

          {/* Right panel: Details audit action plan */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Strengths and Weaknesses */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card title="Portfolio Strengths" icon={IoShieldCheckmark} className="border-t-2 border-t-positive">
                <ul className="space-y-3">
                  {advisorStats.strengths.map((str, idx) => (
                    <li key={idx} className="flex gap-2.5 items-start text-xs font-semibold text-text-secondary leading-relaxed">
                      <span className="text-positive mt-0.5">✔</span>
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card title="Vulnerabilities & Risks" icon={IoAlertCircle} className="border-t-2 border-t-negative">
                <ul className="space-y-3">
                  {advisorStats.weaknesses.map((weak, idx) => (
                    <li key={idx} className="flex gap-2.5 items-start text-xs font-semibold text-text-secondary leading-relaxed">
                      <span className="text-negative mt-0.5">✘</span>
                      <span>{weak}</span>
                    </li>
                  ))}
                  {advisorStats.weaknesses.length === 0 && (
                    <li className="flex gap-2.5 items-start text-xs font-semibold text-muted">
                      <span className="text-positive mt-0.5">✔</span>
                      <span>No concentrated risk signals active.</span>
                    </li>
                  )}
                </ul>
              </Card>
            </div>

            {/* Action Plan */}
            <Card title="Actionable Advisor Re-allocation Plan" icon={IoTrendingUp}>
              <div className="space-y-4">
                {advisorStats.actionPlan.map((plan, idx) => (
                  <div key={idx} className="flex gap-4 items-start p-3 bg-secondary-bg/30 border border-border-color/20 rounded-lg">
                    <div className="w-6 h-6 bg-primary-accent/10 border border-primary-accent/30 rounded-full flex items-center justify-center text-xs font-bold text-primary-accent shrink-0 font-mono">
                      {idx + 1}
                    </div>
                    <p className="text-xs font-semibold text-text-secondary leading-relaxed mt-0.5">
                      {plan}
                    </p>
                  </div>
                ))}
                
                <div className="pt-2">
                  <Button variant="primary" size="sm" onClick={() => navigate('/explore')}>
                    Explore Recommended Assets
                  </Button>
                </div>
              </div>
            </Card>

          </div>

        </div>
      )}

    </div>
  );
};

export default AIPortfolioAdvisor;
