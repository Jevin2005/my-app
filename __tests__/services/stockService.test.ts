import { StockDataService } from '@/lib/services/stock-api/index';
import { FinnhubProvider } from '@/lib/services/stock-api/providers/finnhubProvider';
import { AlphaVantageProvider } from '@/lib/services/stock-api/providers/alphaVantageProvider';
import { MockProvider } from '@/lib/services/stock-api/providers/mockProvider';

// Mock the providers
jest.mock('@/lib/services/stock-api/providers/finnhubProvider');
jest.mock('@/lib/services/stock-api/providers/alphaVantageProvider');
jest.mock('@/lib/services/stock-api/providers/mockProvider');
jest.mock('@/lib/logger', () => ({
  info: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
}));

describe('StockDataService', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...originalEnv };
    // Setup default mock implementation for MockProvider
    (MockProvider.prototype.getQuote as jest.Mock).mockResolvedValue({
      price: 150, change: 0, changePercent: 0, volume: 0, high: 0, low: 0, open: 0, previousClose: 0
    });
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('should initialize providers when keys are present', () => {
    process.env.FINNHUB_API_KEY = 'test-finnhub';
    process.env.ALPHA_VANTAGE_API_KEY = 'test-alpha';

    new StockDataService();

    expect(FinnhubProvider).toHaveBeenCalledWith('test-finnhub');
    expect(AlphaVantageProvider).toHaveBeenCalledWith('test-alpha');
  });

  it('should prioritize Finnhub for getQuote', async () => {
    process.env.FINNHUB_API_KEY = 'test-finnhub';
    process.env.ALPHA_VANTAGE_API_KEY = 'test-alpha';

    const mockQuote = { price: 100, change: 5, changePercent: 5, volume: 1000, high: 105, low: 95, open: 95, previousClose: 95 };
    (FinnhubProvider.prototype.getQuote as jest.Mock).mockResolvedValue(mockQuote);

    const service = new StockDataService();
    const result = await service.getQuote('AAPL');

    expect(FinnhubProvider.prototype.getQuote).toHaveBeenCalledWith('AAPL');
    expect(AlphaVantageProvider.prototype.getQuote).not.toHaveBeenCalled();
    expect(result).toEqual(mockQuote);
  });

  it('should fallback to AlphaVantage for getQuote if Finnhub fails', async () => {
    process.env.FINNHUB_API_KEY = 'test-finnhub';
    process.env.ALPHA_VANTAGE_API_KEY = 'test-alpha';

    (FinnhubProvider.prototype.getQuote as jest.Mock).mockRejectedValue(new Error('API Error'));
    const mockQuote = { price: 101, change: 6, changePercent: 6, volume: 1000, high: 106, low: 96, open: 96, previousClose: 96 };
    (AlphaVantageProvider.prototype.getQuote as jest.Mock).mockResolvedValue(mockQuote);

    const service = new StockDataService();
    const result = await service.getQuote('AAPL');

    expect(FinnhubProvider.prototype.getQuote).toHaveBeenCalledWith('AAPL');
    expect(AlphaVantageProvider.prototype.getQuote).toHaveBeenCalledWith('AAPL');
    expect(result).toEqual(mockQuote);
  });

  it('should prioritize AlphaVantage for getProfile', async () => {
    process.env.FINNHUB_API_KEY = 'test-finnhub';
    process.env.ALPHA_VANTAGE_API_KEY = 'test-alpha';

    const mockProfile = { name: 'Apple Inc', symbol: 'AAPL', industry: 'Tech', description: 'Tech giant', ceo: 'Tim Cook', headquarters: 'Cupertino', founded: '1976' };
    (AlphaVantageProvider.prototype.getProfile as jest.Mock).mockResolvedValue(mockProfile);

    const service = new StockDataService();
    const result = await service.getProfile('AAPL');

    expect(AlphaVantageProvider.prototype.getProfile).toHaveBeenCalledWith('AAPL');
    expect(FinnhubProvider.prototype.getProfile).not.toHaveBeenCalled();
    expect(result).toEqual(mockProfile);
  });

  it('should fallback to Finnhub for getProfile if AlphaVantage fails', async () => {
    process.env.FINNHUB_API_KEY = 'test-finnhub';
    process.env.ALPHA_VANTAGE_API_KEY = 'test-alpha';

    (AlphaVantageProvider.prototype.getProfile as jest.Mock).mockRejectedValue(new Error('API Error'));
    const mockProfile = { name: 'Apple Inc', symbol: 'AAPL', industry: 'Tech', description: 'Tech giant', ceo: 'Tim Cook', headquarters: 'Cupertino', founded: '1976' };
    (FinnhubProvider.prototype.getProfile as jest.Mock).mockResolvedValue(mockProfile);

    const service = new StockDataService();
    const result = await service.getProfile('AAPL');

    expect(AlphaVantageProvider.prototype.getProfile).toHaveBeenCalledWith('AAPL');
    expect(FinnhubProvider.prototype.getProfile).toHaveBeenCalledWith('AAPL');
    expect(result).toEqual(mockProfile);
  });
});
