import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import StockChart from '../components/StockChart';

const StockDetails = () => {
  const { symbol } = useParams();
  const [period, setPeriod] = useState('1y');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHistoricalData = async () => {
      setLoading(true);
      try {
        // Assuming AI service runs on port 8000
        const res = await axios.get(`http://localhost:8000/api/stocks/${symbol}/historical?period=${period}`);
        setData(res.data.data);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch historical data", err);
        setError("Could not load chart data. Ensure AI service is running.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistoricalData();
  }, [symbol, period]);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">{symbol}</h1>
        <div className="flex gap-2">
          {['1mo', '6mo', '1y', '5y'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${period === p ? 'bg-primary text-white' : 'bg-dark-card border border-gray-700 hover:bg-gray-800'}`}
            >
              {p.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      
      <div className="bg-dark-card p-6 rounded-xl border border-gray-800 min-h-[400px]">
        {loading ? (
          <div className="flex h-96 items-center justify-center text-text-muted">Loading chart...</div>
        ) : error ? (
          <div className="flex h-96 items-center justify-center text-red-500">{error}</div>
        ) : (
          <StockChart data={data} period={period} />
        )}
      </div>
    </div>
  );
};

export default StockDetails;
