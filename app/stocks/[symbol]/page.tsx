'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Mock data for stock details
const mockStockData = {
  AAPL: {
    name: 'Apple Inc.',
    price: 178.72,
    change: 2.34,
    changePercent: 1.32,
    marketCap: '2.85T',
    volume: '59.7M',
    pe: 29.45,
    eps: 6.07,
    dividend: 0.92,
    high52: 198.23,
    low52: 124.17,
    description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide. The company offers iPhone, Mac, iPad, and wearables, home, and accessories.',
    ceo: 'Tim Cook',
    headquarters: 'Cupertino, California',
    industry: 'Consumer Electronics',
    founded: '1976',
    employees: '154,000',
    website: 'www.apple.com',
    chartData: [
      { date: '2023-01', price: 135.27 },
      { date: '2023-02', price: 147.92 },
      { date: '2023-03', price: 164.90 },
      { date: '2023-04', price: 169.68 },
      { date: '2023-05', price: 175.43 },
      { date: '2023-06', price: 193.97 },
      { date: '2023-07', price: 195.83 },
      { date: '2023-08', price: 187.87 },
      { date: '2023-09', price: 171.21 },
      { date: '2023-10', price: 170.77 },
      { date: '2023-11', price: 189.37 },
      { date: '2023-12', price: 193.58 },
      { date: '2024-01', price: 188.63 },
      { date: '2024-02', price: 178.72 },
    ],
    news: [
      { id: 1, title: 'Apple Reports Record Q1 Earnings', date: '2024-02-01', source: 'Financial Times' },
      { id: 2, title: 'Apple Unveils New iPhone Features', date: '2024-01-15', source: 'Tech Crunch' },
      { id: 3, title: 'Apple AI Strategy Revealed', date: '2024-01-05', source: 'Wall Street Journal' },
    ]
  },
  MSFT: {
    name: 'Microsoft Corporation',
    price: 337.22,
    change: 4.56,
    changePercent: 1.37,
    marketCap: '2.51T',
    volume: '23.5M',
    pe: 34.12,
    eps: 9.88,
    dividend: 2.72,
    high52: 366.78,
    low52: 245.61,
    description: 'Microsoft Corporation develops, licenses, and supports software, services, devices, and solutions worldwide. The company operates through three segments: Productivity and Business Processes, Intelligent Cloud, and More Personal Computing.',
    ceo: 'Satya Nadella',
    headquarters: 'Redmond, Washington',
    industry: 'Software—Infrastructure',
    founded: '1975',
    employees: '181,000',
    website: 'www.microsoft.com',
    chartData: [
      { date: '2023-01', price: 242.01 },
      { date: '2023-02', price: 249.22 },
      { date: '2023-03', price: 279.43 },
      { date: '2023-04', price: 288.45 },
      { date: '2023-05', price: 316.38 },
      { date: '2023-06', price: 335.05 },
      { date: '2023-07', price: 338.37 },
      { date: '2023-08', price: 322.98 },
      { date: '2023-09', price: 312.79 },
      { date: '2023-10', price: 329.81 },
      { date: '2023-11', price: 369.75 },
      { date: '2023-12', price: 376.04 },
      { date: '2024-01', price: 403.78 },
      { date: '2024-02', price: 337.22 },
    ],
    news: [
      { id: 1, title: 'Microsoft Cloud Revenue Soars', date: '2024-01-30', source: 'CNBC' },
      { id: 2, title: 'Microsoft Expands AI Capabilities', date: '2024-01-18', source: 'Bloomberg' },
      { id: 3, title: 'Microsoft Announces New Surface Devices', date: '2024-01-08', source: 'The Verge' },
    ]
  },
  // Add more stocks as needed
};

// Default stock data for unknown symbols
const defaultStockData = {
  name: 'Unknown Stock',
  price: 0,
  change: 0,
  changePercent: 0,
  marketCap: 'N/A',
  volume: 'N/A',
  pe: 0,
  eps: 0,
  dividend: 0,
  high52: 0,
  low52: 0,
  description: 'No information available for this stock.',
  ceo: 'N/A',
  headquarters: 'N/A',
  industry: 'N/A',
  founded: 'N/A',
  employees: 'N/A',
  website: 'N/A',
  chartData: [],
  news: []
};

export default function StockDetailsPage() {
  const params = useParams();
  const symbol = params.symbol as string;
  const [timeRange, setTimeRange] = useState('1Y');
  const [stockData, setStockData] = useState(mockStockData[symbol as keyof typeof mockStockData] || defaultStockData);
  const [isInWatchlist, setIsInWatchlist] = useState(false);

  // In a real app, this would fetch data from an API
  useEffect(() => {
    // Simulate API call
    setStockData(mockStockData[symbol as keyof typeof mockStockData] || defaultStockData);    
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

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Stock Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{stockData.name} ({symbol})</h1>
              <p className="text-gray-500 dark:text-gray-400">{stockData.industry}</p>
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
              <p className="text-2xl font-bold text-gray-900 dark:text-white">${stockData.price.toFixed(2)}</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
              <p className="text-sm text-gray-500 dark:text-gray-400">Change</p>
              <p className={`text-2xl font-bold ${stockData.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {stockData.change >= 0 ? '+' : ''}{stockData.change.toFixed(2)} ({stockData.changePercent.toFixed(2)}%)
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
              <p className="text-sm text-gray-500 dark:text-gray-400">Market Cap</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stockData.marketCap}</p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
              <p className="text-sm text-gray-500 dark:text-gray-400">Volume</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{stockData.volume}</p>
            </div>
          </div>
        </div>
        
        {/* Stock Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Price History</h2>
            <div className="flex space-x-2">
              <button 
                onClick={() => setTimeRange('1M')} 
                className={`px-3 py-1 rounded-md ${timeRange === '1M' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}
              >
                1M
              </button>
              <button 
                onClick={() => setTimeRange('3M')} 
                className={`px-3 py-1 rounded-md ${timeRange === '3M' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}
              >
                3M
              </button>
              <button 
                onClick={() => setTimeRange('6M')} 
                className={`px-3 py-1 rounded-md ${timeRange === '6M' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}
              >
                6M
              </button>
              <button 
                onClick={() => setTimeRange('1Y')} 
                className={`px-3 py-1 rounded-md ${timeRange === '1Y' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}
              >
                1Y
              </button>
            </div>
          </div>
          
          <div className="h-80">
            {stockData.chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={stockData.chartData}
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
                <p className="text-gray-900 dark:text-white font-medium">{stockData.pe.toFixed(2)}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-gray-500 dark:text-gray-400">EPS</p>
                <p className="text-gray-900 dark:text-white font-medium">${stockData.eps.toFixed(2)}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-gray-500 dark:text-gray-400">Dividend</p>
                <p className="text-gray-900 dark:text-white font-medium">${stockData.dividend.toFixed(2)}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-gray-500 dark:text-gray-400">52-Week High</p>
                <p className="text-gray-900 dark:text-white font-medium">${stockData.high52.toFixed(2)}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-gray-500 dark:text-gray-400">52-Week Low</p>
                <p className="text-gray-900 dark:text-white font-medium">${stockData.low52.toFixed(2)}</p>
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
                    <p className="text-sm text-gray-500 dark:text-gray-400">{item.date}</p>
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