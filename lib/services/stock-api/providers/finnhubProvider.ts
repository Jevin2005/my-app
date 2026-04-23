import { IStockProvider, StockDetails, StockQuote, StockProfile, HistoricalDataPoint, StockNews } from '../types';

export class FinnhubProvider implements IStockProvider {
  name = 'Finnhub';
  private client: any;

  constructor(apiKey: string) {
    // Finnhub client initialization with handling for different environments
    try {
      const finnhub = require('finnhub');
      const api_key = new finnhub.ApiClient();
      api_key.authentications['api_key'].apiKey = apiKey;
      this.client = new finnhub.DefaultApi(api_key);
    } catch (error) {
        console.warn('Finnhub provider initialization warning, trying fallback:', error);
        // Minimal fallback for client if constructor fails (should not happen in standard node env)
        this.client = {
            quote: (symbol: string, cb: Function) => cb(new Error('Finnhub client failed to init'), null, null),
            companyProfile2: (params: any, cb: Function) => cb(new Error('Finnhub client failed to init'), null, null),
            stockCandles: (symbol: string, res: string, from: any, to: any, cb: Function) => cb(new Error('Finnhub client failed to init'), null, null),
            companyNews: (symbol: string, from: string, to: string, cb: Function) => cb(new Error('Finnhub client failed to init'), null, null)
        };
      }
  }

  // Helper to wrap callback-based Finnhub API in Promise
  private promisify<T>(fn: Function, ...args: any[]): Promise<T> {
    return new Promise((resolve, reject) => {
      fn.bind(this.client)(...args, (error: any, data: any, response: any) => {
        if (error) {
          reject(error);
        } else {
          resolve(data);
        }
      });
    });
  }

  async getQuote(symbol: string): Promise<StockQuote> {
    const quote: any = await this.promisify(this.client.quote, symbol);
    
    // Check if quote is valid (Finnhub returns 0s for invalid symbols sometimes)
    if (quote.c === 0 && quote.d === 0 && quote.dp === 0) {
       throw new Error('Invalid quote data from Finnhub');
    }

    return {
      symbol,
      price: quote.c,
      change: quote.d,
      changePercent: quote.dp,
      volume: 0, // Finnhub basic quote doesn't return volume
      timestamp: new Date(quote.t * 1000),
      high: quote.h,
      low: quote.l,
      open: quote.o,
      prevClose: quote.pc
    };
  }

  async getProfile(symbol: string): Promise<StockProfile> {
    const profile: any = await this.promisify(this.client.companyProfile2, { symbol });
    
    if (!profile || Object.keys(profile).length === 0) {
        throw new Error('Profile not found');
    }

    return {
      symbol,
      name: profile.name,
      description: 'Finnhub does not provide detailed description in free tier',
      exchange: profile.exchange,
      currency: profile.currency,
      industry: profile.finnhubIndustry,
      website: profile.weburl,
      headquarters: profile.country,
      marketCap: profile.marketCapitalization,
      founded: 'N/A',
      logo: profile.logo
    } as any;
  }

  async getHistoricalData(symbol: string, range: string = '1Y'): Promise<HistoricalDataPoint[]> {
    const now = Math.floor(Date.now() / 1000);
    let from = now - 31536000; // 1 year ago

    switch(range) {
        case '1M': from = now - 2592000; break;
        case '3M': from = now - 7776000; break;
        case '6M': from = now - 15552000; break;
        case '1Y': from = now - 31536000; break;
        default: from = now - 31536000;
    }

    // Resolution: D for daily
    const candles: any = await this.promisify(this.client.stockCandles, symbol, 'D', from, now);

    if (candles.s !== 'ok') return [];

    return candles.t.map((timestamp: number, index: number) => ({
      date: new Date(timestamp * 1000).toISOString().split('T')[0],
      price: candles.c[index],
      volume: candles.v[index]
    })).reverse();
  }

  async getNews(symbol: string): Promise<StockNews[]> {
    const now = new Date().toISOString().split('T')[0];
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    
    const news: any[] = await this.promisify(this.client.companyNews, symbol, weekAgo, now);

    return news.slice(0, 5).map((item) => ({
      id: String(item.id),
      title: item.headline,
      url: item.url,
      source: item.source,
      publishedAt: new Date(item.datetime * 1000).toISOString(),
      summary: item.summary
    }));
  }

  async getStockDetails(symbol: string): Promise<StockDetails> {
      const [quote, profile, historicalData, news] = await Promise.all([
          this.getQuote(symbol),
          this.getProfile(symbol),
          this.getHistoricalData(symbol),
          this.getNews(symbol)
      ]);

      return {
          ...profile,
          symbol,
          quote,
          historicalData,
          news
      };
  }
}
