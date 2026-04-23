import { IStockProvider, StockDetails, StockQuote, HistoricalDataPoint, StockProfile, StockNews } from './types';
import { MockProvider } from './providers/mockProvider';
import { AlphaVantageProvider } from './providers/alphaVantageProvider';
import { FinnhubProvider } from './providers/finnhubProvider';
import logger from '@/lib/logger';

export class StockDataService {
  private finnhub: FinnhubProvider | null = null;
  private alphaVantage: AlphaVantageProvider | null = null;
  private mock: MockProvider;
  
  // Simple in-memory cache
  private cache: Map<string, { data: any; timestamp: number }> = new Map();
  private CACHE_TTL = 60 * 1000; // 1 minute default cache
  private QUOTE_CACHE_TTL = 10 * 1000; // 10 seconds for quotes

  constructor() {
    const alphaVantageKey = process.env.ALPHA_VANTAGE_API_KEY;
    const finnhubKey = process.env.FINNHUB_API_KEY;

    if (finnhubKey) {
      this.finnhub = new FinnhubProvider(finnhubKey);
    }
    
    if (alphaVantageKey) {
      this.alphaVantage = new AlphaVantageProvider(alphaVantageKey);
    }

    this.mock = new MockProvider();
    
    logger.info(`Stock Service Initialized. Finnhub: ${!!this.finnhub}, AlphaVantage: ${!!this.alphaVantage}`);
  }

  private getCached<T>(key: string, ttl: number = this.CACHE_TTL): T | null {
    const cached = this.cache.get(key);
    if (cached && Date.now() - cached.timestamp < ttl) {
      return cached.data as T;
    }
    return null;
  }

  private setCache<T>(key: string, data: T): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  // Strategy: Try Finnhub -> AlphaVantage -> Mock
  async getQuote(symbol: string): Promise<StockQuote> {
    const cacheKey = `quote-${symbol}`;
    const cached = this.getCached<StockQuote>(cacheKey, this.QUOTE_CACHE_TTL);
    if (cached) return cached;

    let data: StockQuote | null = null;
    let source = 'Mock';

    try {
      if (this.finnhub) {
        data = await this.finnhub.getQuote(symbol);
        source = 'Finnhub';
      }
    } catch (err) {
      logger.error(`Finnhub quote failed for ${symbol}`, err);
    }

    if (!data && this.alphaVantage) {
      try {
        data = await this.alphaVantage.getQuote(symbol);
        source = 'AlphaVantage';
      } catch (err) {
        logger.error(`AlphaVantage quote failed for ${symbol}`, err);
      }
    }

    if (!data) {
      data = await this.mock.getQuote(symbol);
    }

    // Add source info if possible (though type doesn't have it, we can trust the return)
    this.setCache(cacheKey, data);
    return data;
  }

  // Strategy: AlphaVantage (better details) -> Finnhub -> Mock
  async getProfile(symbol: string): Promise<StockProfile> {
    const cacheKey = `profile-${symbol}`;
    const cached = this.getCached<StockProfile>(cacheKey);
    if (cached) return cached;

    let data: StockProfile | null = null;

    try {
        if (this.alphaVantage) {
            data = await this.alphaVantage.getProfile(symbol);
        }
    } catch (err) {
        logger.error(`AlphaVantage profile failed for ${symbol}`, err);
    }

    if (!data && this.finnhub) {
        try {
            data = await this.finnhub.getProfile(symbol);
        } catch (err) {
            logger.error(`Finnhub profile failed for ${symbol}`, err);
        }
    }

    if (!data) {
        data = await this.mock.getProfile(symbol);
    }

    this.setCache(cacheKey, data);
    return data;
  }

  // Strategy: AlphaVantage (better history) -> Finnhub -> Mock
  async getHistoricalData(symbol: string, range: string = '1Y'): Promise<HistoricalDataPoint[]> {
    const cacheKey = `history-${symbol}-${range}`;
    const cached = this.getCached<HistoricalDataPoint[]>(cacheKey, 5 * 60 * 1000); // 5 min cache for history
    if (cached) return cached;

    let data: HistoricalDataPoint[] | null = null;

    try {
        if (this.alphaVantage) {
            data = await this.alphaVantage.getHistoricalData(symbol, range);
        }
    } catch (err) {
        logger.error(`AlphaVantage history failed for ${symbol}`, err);
    }

    if ((!data || data.length === 0) && this.finnhub) {
        try {
            data = await this.finnhub.getHistoricalData(symbol, range);
        } catch (err) {
            logger.error(`Finnhub history failed for ${symbol}`, err);
        }
    }

    if (!data || data.length === 0) {
        data = await this.mock.getHistoricalData(symbol, range);
    }

    this.setCache(cacheKey, data);
    return data;
  }

  async getNews(symbol: string): Promise<StockNews[]> {
      const cacheKey = `news-${symbol}`;
      const cached = this.getCached<StockNews[]>(cacheKey, 15 * 60 * 1000);
      if (cached) return cached;

      let data: StockNews[] = [];

      if (this.finnhub) {
          try {
              data = await this.finnhub.getNews(symbol);
          } catch (err) {
              logger.error(`Finnhub news failed for ${symbol}`, err);
          }
      }

      if (data.length === 0) {
          data = await this.mock.getNews(symbol);
      }

      this.setCache(cacheKey, data);
      return data;
  }

  async getStockDetails(symbol: string): Promise<StockDetails> {
    const [quote, profile, history, news] = await Promise.all([
      this.getQuote(symbol),
      this.getProfile(symbol),
      this.getHistoricalData(symbol),
      this.getNews(symbol)
    ]);

    return {
      ...profile,
      symbol,
      quote,
      historicalData: history,
      news
    };
  }
}

export const stockService = new StockDataService();
