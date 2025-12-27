import { MockProvider } from '../../lib/services/stock-api/providers/mockProvider';
import { StockDataService } from '../../lib/services/stock-api'; // Assuming you might want to test service layer too

describe('MockProvider Data Transformation', () => {
  let provider: MockProvider;

  beforeEach(() => {
    provider = new MockProvider();
  });

  test('getQuote transforms data correctly', async () => {
    const symbol = 'AAPL';
    const quote = await provider.getQuote(symbol);

    expect(quote).toBeDefined();
    expect(quote.symbol).toBe(symbol);
    expect(typeof quote.price).toBe('number');
    expect(typeof quote.change).toBe('number');
    expect(typeof quote.changePercent).toBe('number');
    expect(quote.timestamp).toBeInstanceOf(Date);
  });

  test('getQuote handles unknown symbol with default data', async () => {
    const symbol = 'UNKNOWN';
    const quote = await provider.getQuote(symbol);

    expect(quote.symbol).toBe(symbol);
    expect(quote.price).toBe(100.00); // Default price from mock
  });

  test('getProfile transforms data correctly', async () => {
    const symbol = 'MSFT';
    const profile = await provider.getProfile(symbol);

    expect(profile.symbol).toBe(symbol);
    expect(profile.name).toBe('Microsoft Corporation');
    expect(profile.sector).toBe('Technology');
  });

  test('getHistoricalData returns array of points', async () => {
    const symbol = 'AAPL';
    const history = await provider.getHistoricalData(symbol);

    expect(Array.isArray(history)).toBe(true);
    expect(history.length).toBeGreaterThan(0);
    expect(history[0]).toHaveProperty('date');
    expect(history[0]).toHaveProperty('price');
  });

  test('getNews returns standardized news items', async () => {
    const symbol = 'AAPL';
    const news = await provider.getNews(symbol);

    expect(Array.isArray(news)).toBe(true);
    if (news.length > 0) {
      expect(news[0]).toHaveProperty('id');
      expect(news[0]).toHaveProperty('title');
      expect(news[0]).toHaveProperty('source');
      expect(news[0]).toHaveProperty('publishedAt');
    }
  });
});
