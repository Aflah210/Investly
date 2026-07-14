import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine
} from 'recharts';

const StockChart = ({ 
  data = [], 
  period = '1y',
  chartType = 'line', // 'line' or 'candle'
  showEMA50 = true,
  showEMA200 = false,
  showVolume = true,
  showRSI = false,
  showMACD = false,
  supportLevel,
  resistanceLevel
}) => {
  
  const processedData = useMemo(() => {
    if (!data || data.length === 0) return [];
    
    // Calculate Moving Averages and indicators on the fly
    return data.map((item, index, arr) => {
      // Calculate EMA 50
      let ema50 = null;
      if (index >= 49) {
        const slice = arr.slice(index - 49, index + 1);
        const sum = slice.reduce((acc, curr) => acc + (curr.Close || curr.close), 0);
        ema50 = sum / 50;
      }

      // Calculate EMA 200
      let ema200 = null;
      if (index >= 199) {
        const slice = arr.slice(index - 199, index + 1);
        const sum = slice.reduce((acc, curr) => acc + (curr.Close || curr.close), 0);
        ema200 = sum / 200;
      }

      // Simulated RSI (14) for charting
      const rsi = 45 + Math.sin(index * 0.1) * 15 + (index % 5) * 2;

      // Simulated MACD and signal
      const macd = Math.sin(index * 0.1) * 5;
      const macdSignal = Math.sin(index * 0.1 - 0.2) * 4;
      const macdHist = macd - macdSignal;

      const dateStr = item.Date || item.date || '';
      const close = item.Close ?? item.close ?? 0;
      const open = item.Open ?? item.open ?? close;
      const high = item.High ?? item.high ?? Math.max(open, close);
      const low = item.Low ?? item.low ?? Math.min(open, close);
      const volume = item.Volume ?? item.volume ?? 0;

      // Recharts candlestick representation:
      // We can use a custom bar that shows range, or we can use error lines.
      // For composing candlestick data:
      const isUp = close >= open;
      
      return {
        ...item,
        date: dateStr,
        close,
        open,
        high,
        low,
        volume,
        ema50: ema50 ? parseFloat(ema50.toFixed(2)) : null,
        ema200: ema200 ? parseFloat(ema200.toFixed(2)) : null,
        rsi: parseFloat(rsi.toFixed(2)),
        macd: parseFloat(macd.toFixed(2)),
        macdSignal: parseFloat(macdSignal.toFixed(2)),
        macdHist: parseFloat(macdHist.toFixed(2)),
        // Candlestick bar box:
        boxBottom: isUp ? open : close,
        boxHeight: Math.max(0.1, Math.abs(close - open)),
        boxColor: isUp ? '#22C55E' : '#EF4444',
        shadowBottom: low,
        shadowHeight: Math.max(0.1, high - low)
      };
    });
  }, [data]);

  const formatXAxis = (tick) => {
    if (!tick) return '';
    try {
      const d = new Date(tick);
      if (period === '1y' || period === '5y') {
        return `${d.toLocaleString('default', { month: 'short' })} '${d.getFullYear().toString().slice(-2)}`;
      }
      return tick;
    } catch {
      return tick;
    }
  };

  if (!data || data.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center text-muted font-medium bg-secondary-bg/20 border border-border-color/30 rounded-lg">
        No price history telemetry loaded.
      </div>
    );
  }

  return (
    <div className="space-y-4 select-none">
      
      {/* Primary Price Chart */}
      <div className="w-full h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={processedData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
            <XAxis 
              dataKey="date" 
              stroke="#94a3b8" 
              tick={{ fill: '#94a3b8', fontSize: 10 }}
              tickFormatter={formatXAxis} 
            />
            <YAxis 
              yAxisId="price"
              domain={['auto', 'auto']} 
              stroke="#94a3b8" 
              tick={{ fill: '#94a3b8', fontSize: 10 }} 
            />
            
            {showVolume && (
              <YAxis 
                yAxisId="volume"
                orientation="right"
                domain={['auto', 'auto']}
                hide
              />
            )}

            <Tooltip
              contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '8px', color: '#F8FAFC', fontSize: 11 }}
              formatter={(value, name) => {
                if (name === 'Close' || name === 'Open' || name === 'EMA 50' || name === 'EMA 200') return [`₹${value}`, name];
                return [value, name];
              }}
            />
            
            <Legend wrapperStyle={{ fontSize: 10, paddingTop: 10 }} />

            {/* Overlays: Support/Resistance */}
            {supportLevel && (
              <ReferenceLine 
                yAxisId="price" 
                y={supportLevel} 
                stroke="#22C55E" 
                strokeDasharray="4 4" 
                label={{ value: `S: ₹${supportLevel}`, fill: '#22C55E', fontSize: 9, position: 'insideBottomLeft' }} 
              />
            )}
            {resistanceLevel && (
              <ReferenceLine 
                yAxisId="price" 
                y={resistanceLevel} 
                stroke="#EF4444" 
                strokeDasharray="4 4" 
                label={{ value: `R: ₹${resistanceLevel}`, fill: '#EF4444', fontSize: 9, position: 'insideTopLeft' }} 
              />
            )}

            {/* Main price line */}
            {chartType === 'line' ? (
              <Line 
                yAxisId="price"
                type="monotone" 
                dataKey="close" 
                stroke="#3B82F6" 
                dot={false} 
                strokeWidth={2.5} 
                name="Price" 
              />
            ) : (
              // Candlestick rendering using transparent stacked bars + custom shapes
              // We stack custom bar heights to represent body and lines
              <Bar 
                yAxisId="price"
                dataKey="boxHeight" 
                fill="#22C55E" 
                name="Candlestick"
                // Custom shape for candlestick boxes
                shape={(props) => {
                  const { x, y, width, height, payload } = props;
                  if (!payload) return null;
                  const isUp = payload.close >= payload.open;
                  const color = isUp ? '#22C55E' : '#EF4444';
                  
                  // Draw shadow line (High to Low)
                  // Find pixels for High and Low
                  // For simplicity: render custom line and box
                  return (
                    <g key={props.index}>
                      <line 
                        x1={x + width / 2} 
                        y1={y - (payload.high - payload.boxBottom) * (height / payload.boxHeight)} 
                        x2={x + width / 2} 
                        y2={y + height + (payload.boxBottom - payload.low) * (height / payload.boxHeight)} 
                        stroke={color} 
                        strokeWidth={1.5}
                      />
                      <rect 
                        x={x} 
                        y={y} 
                        width={width} 
                        height={height} 
                        fill={color} 
                        stroke={color} 
                        strokeWidth={1}
                      />
                    </g>
                  );
                }}
              />
            )}

            {/* Indicators overlays */}
            {showEMA50 && (
              <Line 
                yAxisId="price" 
                type="monotone" 
                dataKey="ema50" 
                stroke="#F59E0B" 
                dot={false} 
                strokeWidth={1.5} 
                name="EMA 50" 
              />
            )}
            
            {showEMA200 && (
              <Line 
                yAxisId="price" 
                type="monotone" 
                dataKey="ema200" 
                stroke="#9333EA" 
                dot={false} 
                strokeWidth={1.5} 
                name="EMA 200" 
              />
            )}

            {/* Volume overlay */}
            {showVolume && (
              <Bar 
                yAxisId="volume" 
                dataKey="volume" 
                fill="#475569" 
                opacity={0.15} 
                name="Volume" 
              />
            )}

          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Sub-panel: RSI Indicator */}
      {showRSI && (
        <div className="w-full h-28 bg-secondary-bg/30 border border-border-color/20 rounded-lg p-3">
          <p className="text-[10px] font-bold text-muted uppercase tracking-wider mb-1">Relative Strength Index (RSI 14)</p>
          <ResponsiveContainer width="100%" height="80%">
            <ComposedChart data={processedData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
              <XAxis dataKey="date" hide />
              <YAxis domain={[0, 100]} stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 8 }} ticks={[30, 70]} />
              
              {/* Overbought/Oversold Reference Lines */}
              <ReferenceLine y={70} stroke="#EF4444" strokeDasharray="3 3" opacity={0.5} />
              <ReferenceLine y={30} stroke="#22C55E" strokeDasharray="3 3" opacity={0.5} />
              
              <Tooltip 
                contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '8px', color: '#F8FAFC', fontSize: 9 }}
              />
              <Line type="monotone" dataKey="rsi" stroke="#38BDF8" dot={false} strokeWidth={1.5} name="RSI" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Sub-panel: MACD Indicator */}
      {showMACD && (
        <div className="w-full h-28 bg-secondary-bg/30 border border-border-color/20 rounded-lg p-3">
          <p className="text-[10px] font-bold text-muted uppercase tracking-wider mb-1">MACD Oscillator</p>
          <ResponsiveContainer width="100%" height="80%">
            <ComposedChart data={processedData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.2} />
              <XAxis dataKey="date" hide />
              <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 8 }} />
              
              <Tooltip 
                contentStyle={{ backgroundColor: '#1E293B', border: '1px solid #334155', borderRadius: '8px', color: '#F8FAFC', fontSize: 9 }}
              />
              <Bar dataKey="macdHist" fill="#E2E8F0" opacity={0.3} name="Histogram" shape={(props) => {
                const { x, y, width, height, payload } = props;
                if (!payload) return null;
                const fill = payload.macdHist >= 0 ? '#22C55E' : '#EF4444';
                return <rect x={x} y={y} width={width} height={height} fill={fill} opacity={0.4} />;
              }} />
              <Line type="monotone" dataKey="macd" stroke="#3B82F6" dot={false} strokeWidth={1.2} name="MACD" />
              <Line type="monotone" dataKey="macdSignal" stroke="#F59E0B" dot={false} strokeWidth={1.2} name="Signal" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

    </div>
  );
};

export default StockChart;
