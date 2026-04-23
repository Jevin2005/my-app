'use client';

import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { StockDetails } from '@/lib/services/stock-api/types';
import { getStockDetails } from '@/app/actions/stock';
import { useStockWebSocket } from '@/hooks/useStockWebSocket';

interface StockDetailsClientProps {
  symbol: string;
  initialData: StockDetails | null;
}

export default function StockDetailsClient({ symbol, initialData }: StockDetailsClientProps) {
  const [timeRange, setTimeRange] = useState('1Y');
  const [stockData, setStockData] = useState<StockDetails | null>(initialData);
  const [isLoading, setIsLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);
  const [isInWatchlist, setIsInWatchlist] = useState(false);

  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  
  // WebSocket integration
  const { price: livePrice, lastUpdated: liveLastUpdated, isConnected } = useStockWebSocket(symbol);

  // Update stockData when live data comes in
  useEffect(() => {
    if (livePrice !== null && stockData) {
      setStockData(prev => {
        if (!prev) return null;
        // Calculate new change
        const previousClose = prev.quote.prevClose || prev.quote.open || livePrice; // Fallback
        const change = livePrice - previousClose;
        const changePercent = previousClose !== 0 ? (change / previousClose) * 100 : 0;

        return {
          ...prev,
          quote: {
            ...prev.quote,
            price: livePrice,
            change: change,
            changePercent: changePercent,
          }
        };
      });
      if (liveLastUpdated) {
        setLastUpdated(liveLastUpdated);
      }
    }
  }, [livePrice, liveLastUpdated]);

  useEffect(() => {
    // If we didn't get initial data, try fetching client-side
    if (!stockData && !error) {
      const fetchData = async () => {
        setIsLoading(true);
        const result = await getStockDetails(symbol);
        if (result.success && result.data) {
          setStockData(result.data);
          setLastUpdated(new Date());
        } else {
          setError(result.error || 'Failed to fetch data');
        }
        setIsLoading(false);
      };
      fetchData();
    }
  }, [symbol, stockData, error]);

  // Polling for real-time updates (every 10 seconds to match cache TTL)
  // Disable polling if WebSocket is connected to save API calls
  useEffect(() => {
    if (isConnected) return;

    const intervalId = setInterval(async () => {
      const result = await getStockDetails(symbol);
      if (result.success && result.data) {
        setStockData(result.data);
        setLastUpdated(new Date());
      }
    }, 10000);

    return () => clearInterval(intervalId);
  }, [symbol, isConnected]);

  useEffect(() => {
    // Check if stock is in watchlist (would use real auth/DB in production)
    setIsInWatchlist(localStorage.getItem(`watchlist-${symbol}`) === 'true');
  }, [symbol]);

  const toggleWatchlist = () => {
    if (isInWatchlist) {
      localStorage.removeItem(`watchlist-${symbol}`);
    } else {
      localStorage.setItem(`watchlist-${symbol}`, 'true');
    }
    setIsInWatchlist(!isInWatchlist);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div role="status" className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !stockData) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-700 dark:text-gray-300">{error || 'Stock data not found'}</p>
          <button 
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Stock Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{stockData.name} ({stockData.symbol})</h1>
              <p className="text-gray-500 dark:text-gray-400">{stockData.industry}</p>
              <p className="text-xs text-gray-400 mt-1 flex items-center">
                <span className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></span>
                {isConnected ? 'Live Real-time Data' : `Last updated: ${lastUpdated.toLocaleTimeString()}`}
              </p>
            </div>
            <div className="mt-4 md:mt-0">
              <button
                onClick={toggleWatchlist}
                className={`px-4 py-2 rounded-md ${
                  isInWatchlist 
                    ? 'bg-red-600 hover:bg-red-700 text-white' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {isInWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
              </button>
            </div>
          </div>
          
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
              <p className="text-sm text-gray-500 dark:text-gray-400">Current Price</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">${stockData.quote.price.toFixed(2)}</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
              <p className="text-sm text-gray-500 dark:text-gray-400">Change</p>
              <p className={`text-2xl font-bold ${stockData.quote.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {stockData.quote.change >= 0 ? '+' : ''}{stockData.quote.change.toFixed(2)} ({stockData.quote.changePercent.toFixed(2)}%)
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
              <p className="text-sm text-gray-500 dark:text-gray-400">Market Cap</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stockData.marketCap}</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
              <p className="text-sm text-gray-500 dark:text-gray-400">Volume</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stockData.quote.volume.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        {/* Stock Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Price History</h2>
            <div className="flex space-x-2">
              {['1M', '3M', '6M', '1Y'].map((range) => (
                <button 
                  key={range}
                  onClick={() => setTimeRange(range)} 
                  className={`px-3 py-1 rounded-md ${timeRange === range ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}
                >
                  {range}
                </button>
              ))}
            </div>
          </div>
          
          <div className="h-80">
            {stockData.historicalData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={stockData.historicalData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="date" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F9FAFB' }} 
                    labelStyle={{ color: '#F9FAFB' }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#3B82F6" 
                    activeDot={{ r: 8 }} 
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-gray-500 dark:text-gray-400">No chart data available</p>
              </div>
            )}
          </div>
        </div>
        
        {/* Company Info and Fundamentals */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Company Profile */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 lg:col-span-2">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Company Profile</h2>
            <p className="text-gray-700 dark:text-gray-300 mb-4">{stockData.description}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">CEO</p>
                <p className="text-gray-900 dark:text-white">{stockData.ceo}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Headquarters</p>
                <p className="text-gray-900 dark:text-white">{stockData.headquarters}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Founded</p>
                <p className="text-gray-900 dark:text-white">{stockData.founded}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Employees</p>
                <p className="text-gray-900 dark:text-white">{stockData.employees}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Website</p>
                <p className="text-blue-600 dark:text-blue-400">{stockData.website}</p>
              </div>
            </div>
          </div>
          
          {/* Fundamentals */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Fundamentals</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between">
                <p className="text-gray-500 dark:text-gray-400">P/E Ratio</p>
                <p className="text-gray-900 dark:text-white font-medium">{stockData.peRatio?.toFixed(2) || 'N/A'}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-gray-500 dark:text-gray-400">Dividend</p>
                <p className="text-gray-900 dark:text-white font-medium">${stockData.dividendYield?.toFixed(2) || '0.00'}</p>
              </div>
               <div className="flex justify-between">
                <p className="text-gray-500 dark:text-gray-400">52-Week High</p>
                <p className="text-gray-900 dark:text-white font-medium">${stockData.quote.high?.toFixed(2) || 'N/A'}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-gray-500 dark:text-gray-400">52-Week Low</p>
                <p className="text-gray-900 dark:text-white font-medium">${stockData.quote.low?.toFixed(2) || 'N/A'}</p>
              </div>
            </div>
          </div>
        </div>
        
        {/* News */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Recent News</h2>
          
          {stockData.news.length > 0 ? (
            <div className="space-y-4">
              {stockData.news.map((item) => (
                <div key={item.id} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-0">
                  <h3 className="text-lg font-medium text-gray-900 dark:text-white">{item.title}</h3>
                  <div className="flex justify-between mt-2">
                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.publishedAt}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.source}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400">No recent news available</p>
          )}
        </div>
      </div>
    </div>
  );
}
