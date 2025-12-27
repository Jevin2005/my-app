import { IStockProvider, StockDetails, StockQuote } from './types';
import { MockProvider } from './providers/mockProvider';
import { AlphaVantageProvider } from './providers/alphaVantageProvider';
import { YahooFinanceProvider } from './providers/yahooFinanceProvider';
import { FinnhubProvider } from './providers/finnhubProvider';

class StockDataService {
  private provider: IStockProvider;
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private CACHE_TTL = 60 * 1000; // 1 minute cache

  constructor() {
    const providerType = process.env.STOCK_DATA_PROVIDER || 'mock';
    const alphaVantageKey = process.env.ALPHA_VANTAGE_API_KEY;
    const finnhubKey = process.env.FINNHUB_API_KEY;

    if (providerType === 'alpha-vantage' && alphaVantageKey) {
      this.provider = new AlphaVantageProvider(alphaVantageKey);
    } else if (providerType === 'yahoo') {
      this.provider = new YahooFinanceProvider();
    } else if (providerType === 'finnhub' && finnhubKey) {
      this.provider = new FinnhubProvider(finnhubKey);
    } else {
      if (providerType !== 'mock') {
        console.warn(`Provider ${providerType} not configured or missing keys. Falling back to mock.`);
      }
      this.provider = new MockProvider();
    }
    console.log(`Using Stock Provider: ${this.provider.name}`);
  }

  private getCached<T>(key: string): T | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return cached.data as T;
    }
    return null;
  }

  private setCache<T>(key: string, data: T): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  async getQuote(symbol: string): Promise<StockQuote> {
    const cacheKey = `quote-${symbol}`;
    const cached = this.getCached<StockQuote>(cacheKey);
    if (cached) return cached;

    const data = await this.provider.getQuote(symbol);
    this.setCache(cacheKey, data);
    return data;
  }

  async getStockDetails(symbol: string): Promise<StockDetails> {
    const cacheKey = `details-${symbol}`;
    const cached = this.getCached<StockDetails>(cacheKey);
    if (cached) return cached;

    const data = await this.provider.getStockDetails(symbol);
    this.setCache(cacheKey, data);
    return data;
  }
}

export const stockService = new StockDataService();
