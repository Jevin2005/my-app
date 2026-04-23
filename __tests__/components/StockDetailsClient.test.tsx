import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import StockDetailsClient from '@/components/stock/StockDetailsClient';
import { StockDetails } from '@/lib/services/stock-api/types';

// Mock the dependencies
jest.mock('@/app/actions/stock', () => ({
  getStockDetails: jest.fn(),
}));

jest.mock('@/hooks/useStockWebSocket', () => ({
  useStockWebSocket: jest.fn(),
}));

// Mock Recharts to avoid rendering issues in tests
jest.mock('recharts', () => {
  const OriginalModule = jest.requireActual('recharts');
  return {
    ...OriginalModule,
    ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
      <div style={{ width: '100%', height: '300px' }}>{children}</div>
    ),
  };
});

// Import mocked functions to setup return values
import { getStockDetails } from '@/app/actions/stock';
import { useStockWebSocket } from '@/hooks/useStockWebSocket';

describe('StockDetailsClient', () => {
  const mockSymbol = 'AAPL';
  
  const mockStockData: StockDetails = {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    description: 'Technology company',
    ceo: 'Tim Cook',
    headquarters: 'Cupertino, CA',
    founded: '1976',
    employees: '147000',
    website: 'https://apple.com',
    industry: 'Technology',
    peRatio: 30.5,
    dividendYield: 0.5,
    marketCap: '2.5T',
    quote: {
      price: 150.00,
      change: 1.50,
      changePercent: 1.0,
      high: 155.00,
      low: 148.00,
      open: 149.00,
      prevClose: 148.50,
      volume: 50000000,
      timestamp: Date.now(),
    },
    historicalData: [
      { date: '2023-01-01', price: 140 },
      { date: '2023-01-02', price: 142 },
    ],
    news: [
      {
        id: '1',
        headline: 'Apple releases new iPhone',
        title: 'Apple releases new iPhone',
        summary: 'New features include...',
        url: 'https://apple.com/news',
        source: 'Apple News',
        datetime: Date.now(),
        publishedAt: '2023-01-01',
        image: '',
      },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Default mock implementation
    (useStockWebSocket as jest.Mock).mockReturnValue({
      price: null,
      lastUpdated: null,
      isConnected: false,
    });
    
    (getStockDetails as jest.Mock).mockResolvedValue({
      success: true,
      data: mockStockData,
    });
  });

  it('renders loading state when no initial data is provided', () => {
    // Override getStockDetails to not resolve immediately or just rely on initial state
    render(<StockDetailsClient symbol={mockSymbol} initialData={null} />);
    
    expect(screen.getByRole('status', { hidden: true })).toBeInTheDocument(); // Looking for spinner usually represented
    // Or check for the class name since role might not be explicitly set in the component
    const spinner = document.querySelector('.animate-spin');
    expect(spinner).toBeInTheDocument();
  });

  it('renders stock data correctly when initialData is provided', () => {
    render(<StockDetailsClient symbol={mockSymbol} initialData={mockStockData} />);
    
    expect(screen.getByText('Apple Inc. (AAPL)')).toBeInTheDocument();
    expect(screen.getByText('$150.00')).toBeInTheDocument();
    expect(screen.getByText('Tim Cook')).toBeInTheDocument();
  });

  it('updates price when WebSocket receives new data', () => {
    // Setup initial render
    const { rerender } = render(<StockDetailsClient symbol={mockSymbol} initialData={mockStockData} />);
    
    // Verify initial price
    expect(screen.getByText('$150.00')).toBeInTheDocument();
    
    // Update mock to simulate WebSocket message
    (useStockWebSocket as jest.Mock).mockReturnValue({
      price: 159.99, // Unique value
      lastUpdated: new Date(),
      isConnected: true,
    });
    
    // Re-render to trigger useEffect
    rerender(<StockDetailsClient symbol={mockSymbol} initialData={mockStockData} />);
    
    // Check if price updated
    expect(screen.getByText('$159.99')).toBeInTheDocument();
    // Check if "Live Real-time Data" indicator is shown
    expect(screen.getByText('Live Real-time Data')).toBeInTheDocument();
  });

  it('handles watchlist toggle', () => {
    render(<StockDetailsClient symbol={mockSymbol} initialData={mockStockData} />);
    
    const button = screen.getByText('Add to Watchlist');
    fireEvent.click(button);
    
    expect(screen.getByText('Remove from Watchlist')).toBeInTheDocument();
    expect(localStorage.getItem(`watchlist-${mockSymbol}`)).toBe('true');
    
    fireEvent.click(screen.getByText('Remove from Watchlist'));
    expect(screen.getByText('Add to Watchlist')).toBeInTheDocument();
    expect(localStorage.getItem(`watchlist-${mockSymbol}`)).toBeNull();
  });

  it('shows error state when data fetch fails', async () => {
    (getStockDetails as jest.Mock).mockResolvedValue({
      success: false,
      error: 'API Error',
    });

    render(<StockDetailsClient symbol={mockSymbol} initialData={null} />);
    
    await waitFor(() => {
      expect(screen.getByText('Error')).toBeInTheDocument();
      expect(screen.getByText('API Error')).toBeInTheDocument();
    });
  });
});
