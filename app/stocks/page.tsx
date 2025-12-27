'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

// Mock stock data
const mockStocks = [
  { id: 1, symbol: 'AAPL', name: 'Apple Inc.', price: 178.72, change: 2.34, changePercent: 1.32, marketCap: '2.85T', volume: '59.7M' },
  { id: 2, symbol: 'MSFT', name: 'Microsoft Corporation', price: 337.22, change: 4.56, changePercent: 1.37, marketCap: '2.51T', volume: '23.5M' },
  { id: 3, symbol: 'GOOGL', name: 'Alphabet Inc.', price: 131.86, change: -1.23, changePercent: -0.92, marketCap: '1.67T', volume: '25.2M' },
  { id: 4, symbol: 'AMZN', name: 'Amazon.com Inc.', price: 178.15, change: 3.21, changePercent: 1.83, marketCap: '1.84T', volume: '32.8M' },
  { id: 5, symbol: 'TSLA', name: 'Tesla, Inc.', price: 215.49, change: -4.32, changePercent: -1.97, marketCap: '685.2B', volume: '108.5M' },
  { id: 6, symbol: 'META', name: 'Meta Platforms, Inc.', price: 474.32, change: 8.76, changePercent: 1.88, marketCap: '1.21T', volume: '18.3M' },
  { id: 7, symbol: 'NVDA', name: 'NVIDIA Corporation', price: 875.28, change: 15.43, changePercent: 1.79, marketCap: '2.16T', volume: '42.1M' },
  { id: 8, symbol: 'BRK.A', name: 'Berkshire Hathaway Inc.', price: 624587.00, change: -1254.00, changePercent: -0.20, marketCap: '896.4B', volume: '1.2K' },
  { id: 9, symbol: 'JPM', name: 'JPMorgan Chase & Co.', price: 198.43, change: 2.87, changePercent: 1.47, marketCap: '571.2B', volume: '8.7M' },
  { id: 10, symbol: 'V', name: 'Visa Inc.', price: 275.64, change: -1.23, changePercent: -0.44, marketCap: '562.8B', volume: '6.2M' },
  { id: 11, symbol: 'JNJ', name: 'Johnson & Johnson', price: 152.78, change: 0.87, changePercent: 0.57, marketCap: '368.5B', volume: '7.1M' },
  { id: 12, symbol: 'WMT', name: 'Walmart Inc.', price: 67.32, change: 1.21, changePercent: 1.83, marketCap: '542.1B', volume: '15.3M' },
  { id: 13, symbol: 'PG', name: 'Procter & Gamble Co.', price: 162.45, change: 0.32, changePercent: 0.20, marketCap: '382.7B', volume: '5.8M' },
  { id: 14, symbol: 'MA', name: 'Mastercard Inc.', price: 457.32, change: 5.67, changePercent: 1.26, marketCap: '427.9B', volume: '2.3M' },
  { id: 15, symbol: 'DIS', name: 'Walt Disney Co.', price: 112.73, change: -0.54, changePercent: -0.48, marketCap: '206.3B', volume: '11.2M' },
];

export default function StocksPage() {
  const [stocks, setStocks] = useState(mockStocks);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'marketCap', direction: 'desc' });
  const [filter, setFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const stocksPerPage = 10;

  // Filter and sort stocks
  useEffect(() => {
    let filteredStocks = [...mockStocks];
    
    // Apply search filter
    if (searchQuery) {
      filteredStocks = filteredStocks.filter(stock => 
        stock.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || 
        stock.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Apply category filter
    if (filter === 'gainers') {
      filteredStocks = filteredStocks.filter(stock => stock.changePercent > 0);
    } else if (filter === 'losers') {
      filteredStocks = filteredStocks.filter(stock => stock.changePercent < 0);
    }
    
    // Apply sorting
    filteredStocks.sort((a, b) => {
      const key = sortConfig.key as keyof typeof a;
      if (a[key] < b[key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[key] > b[key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
    
    setStocks(filteredStocks);
  }, [searchQuery, sortConfig, filter]);

  // Request sort
  const requestSort = (key: string) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Get current stocks for pagination
  const indexOfLastStock = currentPage * stocksPerPage;
  const indexOfFirstStock = indexOfLastStock - stocksPerPage;
  const currentStocks = stocks.slice(indexOfFirstStock, indexOfLastStock);
  const totalPages = Math.ceil(stocks.length / stocksPerPage);

  // Change page
  const paginate = (pageNumber: number) => setCurrentPage(pageNumber);

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Stock Listings</h1>
        
        {/* Search and Filter Controls */}
        <div className="mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="w-full md:w-1/3">
            <input
              type="text"
              placeholder="Search stocks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:border-gray-700 dark:text-white"
            />
          </div>
          
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-md ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}
            >
              All Stocks
            </button>
            <button
              onClick={() => setFilter('gainers')}
              className={`px-4 py-2 rounded-md ${filter === 'gainers' ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}
            >
              Top Gainers
            </button>
            <button
              onClick={() => setFilter('losers')}
              className={`px-4 py-2 rounded-md ${filter === 'losers' ? 'bg-red-600 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300'}`}
            >
              Top Losers
            </button>
          </div>
        </div>
        
        {/* Stocks Table */}
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th 
                    scope="col" 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort('symbol')}
                  >
                    Symbol
                    {sortConfig.key === 'symbol' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </th>
                  <th 
                    scope="col" 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort('name')}
                  >
                    Company
                    {sortConfig.key === 'name' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </th>
                  <th 
                    scope="col" 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort('price')}
                  >
                    Price
                    {sortConfig.key === 'price' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </th>
                  <th 
                    scope="col" 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort('changePercent')}
                  >
                    Change
                    {sortConfig.key === 'changePercent' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </th>
                  <th 
                    scope="col" 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort('marketCap')}
                  >
                    Market Cap
                    {sortConfig.key === 'marketCap' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </th>
                  <th 
                    scope="col" 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider cursor-pointer"
                    onClick={() => requestSort('volume')}
                  >
                    Volume
                    {sortConfig.key === 'volume' && (
                      <span className="ml-1">{sortConfig.direction === 'asc' ? '↑' : '↓'}</span>
                    )}
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {currentStocks.map((stock) => (
                  <tr key={stock.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {stock.symbol}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {stock.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      ${stock.price.toFixed(2)}
                    </td>
                    <td className={`px-6 py-4 whitespace-nowrap text-sm ${stock.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {stock.change >= 0 ? '+' : ''}{stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {stock.marketCap}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-300">
                      {stock.volume}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <Link href={`/stocks/${stock.symbol}`} className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300">
                        View Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600">
              <nav className="flex justify-between items-center">
                <button
                  onClick={() => paginate(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className={`px-3 py-1 rounded-md ${currentPage === 1 ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                >
                  Previous
                </button>
                
                <div className="flex space-x-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    // Show pages around current page
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={i}
                        onClick={() => paginate(pageNum)}
                        className={`px-3 py-1 rounded-md ${currentPage === pageNum ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-200'}`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => paginate(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className={`px-3 py-1 rounded-md ${currentPage === totalPages ? 'bg-gray-300 cursor-not-allowed' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                >
                  Next
                </button>
              </nav>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}