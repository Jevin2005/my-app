import { YahooFinanceProvider } from '../../lib/services/stock-api/providers/yahooFinanceProvider';
import yahooFinance from 'yahoo-finance2';

// Mock the yahoo-finance2 library
jest.mock('yahoo-finance2', () => ({
  quote: jest.fn(),
  quoteSummary: jest.fn(),
  historical: jest.fn(),
  search: jest.fn(),
}));

describe('YahooFinanceProvider Data Transformation', () => {
  let provider: YahooFinanceProvider;

  beforeEach(() => {
    provider = new YahooFinanceProvider();
    jest.clearAllMocks();
  });

  test('getQuote transforms API response correctly', async () => {
    const mockQuoteResponse = {
      symbol: 'AAPL',
      regularMarketPrice: 150.00,
      regularMarketChange: 2.50,
      regularMarketChangePercent: 1.67,
      regularMarketVolume: 1000000,
      regularMarketTime: new Date('2023-01-01T00:00:00Z'),
      regularMarketDayHigh: 155.00,
      regularMarketDayLow: 148.00,
      regularMarketOpen: 149.00,
      regularMarketPreviousClose: 147.50,
    };

    (yahooFinance.quote as jest.Mock).mockResolvedValue(mockQuoteResponse);

    const result = await provider.getQuote('AAPL');

    expect(result.symbol).toBe('AAPL');
    expect(result.price).toBe(150.00);
    expect(result.change).toBe(2.50);
    expect(result.timestamp).toEqual(mockQuoteResponse.regularMarketTime);
  });

  test('getHistoricalData transforms API response correctly', async () => {
    const mockHistoricalResponse = [
      {
        date: new Date('2023-01-01T00:00:00Z'),
        close: 150.00,
        volume: 1000000,
      },
      {
        date: new Date('2023-01-02T00:00:00Z'),
        close: 152.00,
        volume: 1200000,
      },
    ];

    (yahooFinance.historical as jest.Mock).mockResolvedValue(mockHistoricalResponse);

    const result = await provider.getHistoricalData('AAPL');

    expect(result).toHaveLength(2);
    expect(result[0].date).toBe('2023-01-01');
    expect(result[0].price).toBe(150.00);
    expect(result[0].volume).toBe(1000000);
  });
});
