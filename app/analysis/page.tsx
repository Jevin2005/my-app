'use client';

import { useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Mock data for analysis
const mockComparisonData = [
  { name: 'Jan', AAPL: 135.27, MSFT: 242.01, GOOGL: 91.12 },
  { name: 'Feb', AAPL: 147.92, MSFT: 249.22, GOOGL: 94.57 },
  { name: 'Mar', AAPL: 164.90, MSFT: 279.43, GOOGL: 104.22 },
  { name: 'Apr', AAPL: 169.68, MSFT: 288.45, GOOGL: 108.37 },
  { name: 'May', AAPL: 175.43, MSFT: 316.38, GOOGL: 124.61 },
  { name: 'Jun', AAPL: 193.97, MSFT: 335.05, GOOGL: 119.70 },
  { name: 'Jul', AAPL: 195.83, MSFT: 338.37, GOOGL: 129.66 },
  { name: 'Aug', AAPL: 187.87, MSFT: 322.98, GOOGL: 137.65 },
  { name: 'Sep', AAPL: 171.21, MSFT: 312.79, GOOGL: 123.40 },
  { name: 'Oct', AAPL: 170.77, MSFT: 329.81, GOOGL: 128.45 },
  { name: 'Nov', AAPL: 189.37, MSFT: 369.75, GOOGL: 134.99 },
  { name: 'Dec', AAPL: 193.58, MSFT: 376.04, GOOGL: 142.65 },
];

const mockSectorData = [
  { name: 'Technology', value: 28.5 },
  { name: 'Healthcare', value: 15.2 },
  { name: 'Financials', value: 13.7 },
  { name: 'Consumer Discretionary', value: 11.8 },
  { name: 'Communication Services', value: 9.4 },
  { name: 'Industrials', value: 8.3 },
  { name: 'Consumer Staples', value: 6.5 },
  { name: 'Energy', value: 3.7 },
  { name: 'Utilities', value: 2.5 },
  { name: 'Real Estate', value: 2.4 },
  { name: 'Materials', value: 2.1 },
];

const mockPerformanceData = [
  { name: '1D', AAPL: 1.2, MSFT: 0.8, GOOGL: -0.5, SP500: 0.3 },
  { name: '1W', AAPL: 2.5, MSFT: 1.7, GOOGL: -1.2, SP500: 0.9 },
  { name: '1M', AAPL: 5.8, MSFT: 4.2, GOOGL: 3.1, SP500: 2.7 },
  { name: '3M', AAPL: 8.3, MSFT: 7.5, GOOGL: 6.2, SP500: 5.1 },
  { name: '6M', AAPL: 12.7, MSFT: 15.3, GOOGL: 9.8, SP500: 8.4 },
  { name: 'YTD', AAPL: 18.5, MSFT: 22.7, GOOGL: 14.3, SP500: 12.9 },
  { name: '1Y', AAPL: 24.3, MSFT: 28.6, GOOGL: 19.7, SP500: 16.8 },
];

export default function AnalysisPage() {
  const [selectedStocks, setSelectedStocks] = useState(['AAPL', 'MSFT', 'GOOGL']);
  const [analysisType, setAnalysisType] = useState('comparison');
  const [timeRange, setTimeRange] = useState('1Y');
  const [stockInput, setStockInput] = useState('');

  const handleAddStock = () => {
    if (stockInput && !selectedStocks.includes(stockInput)) {
      setSelectedStocks([...selectedStocks, stockInput.toUpperCase()]);
      setStockInput('');
    }
  };

  const handleRemoveStock = (stock: string) => {
    setSelectedStocks(selectedStocks.filter(s => s !== stock));
  };

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Stock Analysis Tools</h1>
        
        {/* Analysis Type Selector */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="mb-4 md:mb-0">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Analysis Type</h2>
              <div className="mt-2 flex space-x-2">
                <button
                  onClick={() => setAnalysisType('comparison')}
                  className={`px-4 py-2 rounded-md ${
                    analysisType === 'comparison' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  Price Comparison
                </button>
                <button
                  onClick={() => setAnalysisType('performance')}
                  className={`px-4 py-2 rounded-md ${
                    analysisType === 'performance' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  Performance
                </button>
                <button
                  onClick={() => setAnalysisType('sector')}
                  className={`px-4 py-2 rounded-md ${
                    analysisType === 'sector' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  }`}
                >
                  Sector Analysis
                </button>
              </div>
            </div>
            
            {analysisType !== 'sector' && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Time Range</h2>
                <div className="mt-2 flex space-x-2">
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
            )}
          </div>
          
          {analysisType !== 'sector' && (
            <div className="mt-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Selected Stocks</h2>
              <div className="flex flex-wrap gap-2 mb-4">
                {selectedStocks.map(stock => (
                  <div key={stock} className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-3 py-1 rounded-full flex items-center">
                    <span>{stock}</span>
                    <button 
                      onClick={() => handleRemoveStock(stock)}
                      className="ml-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                    >
                      &times;
                    </button>
                  </div>
                ))}
              </div>
              
              <div className="flex">
                <input
                  type="text"
                  value={stockInput}
                  onChange={(e) => setStockInput(e.target.value.toUpperCase())}
                  placeholder="Add stock symbol (e.g., AMZN)"
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-l-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm dark:bg-gray-700 dark:text-white"
                />
                <button
                  onClick={handleAddStock}
                  className="px-4 py-2 bg-blue-600 text-white rounded-r-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Add
                </button>
              </div>
            </div>
          )}
        </div>
        
        {/* Analysis Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            {analysisType === 'comparison' && 'Stock Price Comparison'}
            {analysisType === 'performance' && 'Performance Comparison'}
            {analysisType === 'sector' && 'S&P 500 Sector Breakdown'}
          </h2>
          
          <div className="h-96">
            {analysisType === 'comparison' && (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={mockComparisonData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F9FAFB' }} 
                    labelStyle={{ color: '#F9FAFB' }}
                  />
                  <Legend />
                  {selectedStocks.includes('AAPL') && (
                    <Line type="monotone" dataKey="AAPL" stroke="#3B82F6" strokeWidth={2} dot={{ r: 3 }} />
                  )}
                  {selectedStocks.includes('MSFT') && (
                    <Line type="monotone" dataKey="MSFT" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} />
                  )}
                  {selectedStocks.includes('GOOGL') && (
                    <Line type="monotone" dataKey="GOOGL" stroke="#F59E0B" strokeWidth={2} dot={{ r: 3 }} />
                  )}
                </LineChart>
              </ResponsiveContainer>
            )}
            
            {analysisType === 'performance' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={mockPerformanceData}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F9FAFB' }} 
                    labelStyle={{ color: '#F9FAFB' }}
                  />
                  <Legend />
                  {selectedStocks.includes('AAPL') && (
                    <Bar dataKey="AAPL" fill="#3B82F6" />
                  )}
                  {selectedStocks.includes('MSFT') && (
                    <Bar dataKey="MSFT" fill="#10B981" />
                  )}
                  {selectedStocks.includes('GOOGL') && (
                    <Bar dataKey="GOOGL" fill="#F59E0B" />
                  )}
                  <Bar dataKey="SP500" fill="#6B7280" />
                </BarChart>
              </ResponsiveContainer>
            )}
            
            {analysisType === 'sector' && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={mockSectorData}
                  layout="vertical"
                  margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis type="number" stroke="#9CA3AF" />
                  <YAxis dataKey="name" type="category" stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', borderColor: '#374151', color: '#F9FAFB' }} 
                    labelStyle={{ color: '#F9FAFB' }}
                    formatter={(value) => [`${value}%`, 'Weight']}
                  />
                  <Legend />
                  <Bar dataKey="value" fill="#3B82F6" name="Weight %" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
          
          {/* Analysis Insights */}
          <div className="mt-8 border-t border-gray-200 dark:border-gray-700 pt-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Analysis Insights</h3>
            
            {analysisType === 'comparison' && (
              <div className="space-y-4">
                <p className="text-gray-700 dark:text-gray-300">
                  The chart above shows the price movement of selected stocks over the past year. Key observations:
                </p>
                <ul className="list-disc pl-5 text-gray-700 dark:text-gray-300 space-y-2">
                  <li>Microsoft (MSFT) has shown the strongest growth trajectory, with a 55% increase over the period.</li>
                  <li>Apple (AAPL) demonstrated more volatility with significant price fluctuations in mid-year.</li>
                  <li>Alphabet (GOOGL) had a slower start but has been steadily increasing in the latter half of the year.</li>
                </ul>
              </div>
            )}
            
            {analysisType === 'performance' && (
              <div className="space-y-4">
                <p className="text-gray-700 dark:text-gray-300">
                  The performance comparison shows how each stock has performed relative to the S&P 500 index across different time periods:
                </p>
                <ul className="list-disc pl-5 text-gray-700 dark:text-gray-300 space-y-2">
                  <li>Microsoft has consistently outperformed the S&P 500 across all time periods.</li>
                  <li>Apple has shown strong performance, particularly in the 6-month and 1-year timeframes.</li>
                  <li>Alphabet has underperformed in short-term metrics but shows competitive returns in longer timeframes.</li>
                </ul>
              </div>
            )}
            
            {analysisType === 'sector' && (
              <div className="space-y-4">
                <p className="text-gray-700 dark:text-gray-300">
                  The S&P 500 sector breakdown shows the current weight of each sector in the index:
                </p>
                <ul className="list-disc pl-5 text-gray-700 dark:text-gray-300 space-y-2">
                  <li>Technology remains the dominant sector, comprising over 28% of the index.</li>
                  <li>The top three sectors (Technology, Healthcare, and Financials) make up more than 57% of the index.</li>
                  <li>Materials, Real Estate, and Utilities have the smallest representation, each under 3%.</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}