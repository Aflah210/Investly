import React, { useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Legend
} from 'recharts';

const StockChart = ({ data, period }) => {
  // Calculate Moving Average (50-day) on the fly for visualization
  const processedData = useMemo(() => {
    if (!data || data.length === 0) return [];
    
    return data.map((item, index, arr) => {
      let ma50 = null;
      if (index >= 49) {
        const slice = arr.slice(index - 49, index + 1);
        const sum = slice.reduce((acc, curr) => acc + curr.Close, 0);
        ma50 = sum / 50;
      }
      return { ...item, ma50 };
    });
  }, [data]);

  if (!data || data.length === 0) {
    return <div className="text-center text-text-muted py-20">No chart data available</div>;
  }

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={processedData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis 
            dataKey="Date" 
            stroke="#94a3b8" 
            tick={{ fill: '#94a3b8' }} 
            tickFormatter={(tick) => {
               // Show less ticks for longer periods
               if (period === '1y' || period === '5y') {
                  const d = new Date(tick);
                  return `${d.toLocaleString('default', { month: 'short' })} '${d.getFullYear().toString().slice(-2)}`;
               }
               return tick;
            }}
          />
          <YAxis yAxisId="left" domain={['auto', 'auto']} stroke="#94a3b8" tick={{ fill: '#94a3b8' }} />
          <YAxis yAxisId="right" orientation="right" domain={['auto', 'auto']} stroke="#94a3b8" hide />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f8fafc' }}
            itemStyle={{ color: '#f8fafc' }}
          />
          <Legend />
          <Line yAxisId="left" type="monotone" dataKey="Close" stroke="#3b82f6" dot={false} strokeWidth={2} name="Price" />
          <Line yAxisId="left" type="monotone" dataKey="ma50" stroke="#10b981" dot={false} strokeWidth={2} name="50 DMA" />
          <Bar yAxisId="right" dataKey="Volume" fill="#475569" opacity={0.5} name="Volume" />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default StockChart;
