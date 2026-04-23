import axios from 'axios';
import { IStockProvider, StockDetails, StockQuote, StockProfile, HistoricalDataPoint, StockNews } from '../types';

export class AlphaVantageProvider implements IStockProvider {
  name = 'Alpha Vantage';
  private apiKey: string;
  private baseUrl = 'https://www.alphavantage.co/query';

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  private async fetchWithRetry(params: Record<string, string>, retries = 3): Promise<any> {
    const searchParams = new URLSearchParams({
      ...params,
      apikey: this.apiKey,
    });

    for (let i = 0; i < retries; i++) {
      try {
        const response = await axios.get(`${this.baseUrl}?${searchParams.toString()}`);
        
        // Alpha Vantage specific error handling
        if (response.data['Error Message']) {
          throw new Error(response.data['Error Message']);
        }
        if (response.data['Note']) {
           // API limit reached
           throw new Error('API limit reached: ' + response.data['Note']);
        }
        if (response.data['Information']) {
           // Rate limit or other info
           throw new Error('API Info: ' + response.data['Information']);
        }

        return response.data;
      } catch (error) {
        if (i === retries - 1) throw error;
        // Wait before retry (exponential backoff)
        await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
      }
    }
  }

  async getQuote(symbol: string): Promise<StockQuote> {
    const data = await this.fetchWithRetry({
      function: 'GLOBAL_QUOTE',
      symbol: symbol,
    });

    const quote = data['Global Quote'];
    if (!quote || Object.keys(quote).length === 0) throw new Error('Quote not found');

    return {
      symbol: quote['01. symbol'],
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
      volume: parseInt(quote['06. volume']),
      timestamp: new Date(), // Alpha Vantage date is just "latest trading day" (YYYY-MM-DD), so we use current time for "fetch time"
      high: parseFloat(quote['03. high']),
      low: parseFloat(quote['04. low']),
      open: parseFloat(quote['02. open']),
      prevClose: parseFloat(quote['08. previous close']),
    };
  }

  async getProfile(symbol: string): Promise<StockProfile> {
    const data = await this.fetchWithRetry({
      function: 'OVERVIEW',
      symbol: symbol,
    });

    if (Object.keys(data).length === 0) throw new Error('Profile not found');

    return {
      symbol: data.Symbol,
      name: data.Name,
      description: data.Description,
      exchange: data.Exchange,
      currency: data.Currency,
      sector: data.Sector,
      industry: data.Industry,
      employees: data.FullTimeEmployees,
      website: 'N/A', // Not always provided
      ceo: 'N/A', // Not always provided
      headquarters: data.Address,
      marketCap: parseFloat(data.MarketCapitalization),
      peRatio: parseFloat(data.PERatio),
      dividendYield: parseFloat(data.DividendYield),
      founded: 'N/A',
    };
  }

  async getHistoricalData(symbol: string, range: string = '1Y'): Promise<HistoricalDataPoint[]> {
    // Ideally map range to outputsize/interval
    // For free tier, we are limited. TIME_SERIES_DAILY is standard.
    const data = await this.fetchWithRetry({
      function: 'TIME_SERIES_DAILY',
      symbol: symbol,
      outputsize: 'compact', // 'full' for up to 20 years, 'compact' for 100 data points (approx 5 months)
    });

    const timeSeries = data['Time Series (Daily)'];
    if (!timeSeries) return [];

    return Object.entries(timeSeries).map(([date, values]: [string, any]) => ({
      date: date,
      price: parseFloat(values['4. close']),
      volume: parseInt(values['5. volume'])
    })).reverse();
  }

  async getNews(symbol: string): Promise<StockNews[]> {
      const data = await this.fetchWithRetry({
          function: 'NEWS_SENTIMENT',
          tickers: symbol,
          limit: '5'
      });

      if (!data.feed) return [];

      return data.feed.map((item: any) => ({
          id: item.url, // Use URL as ID
          title: item.title,
          url: item.url,
          source: item.source,
          publishedAt: this.parseAlphaVantageDate(item.time_published),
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

  private parseAlphaVantageDate(dateString: string): string {
      // Format: "20230101T123000"
      if (!dateString || dateString.length < 15) return new Date().toISOString();
      const year = dateString.substring(0, 4);
      const month = dateString.substring(4, 6);
      const day = dateString.substring(6, 8);
      const hour = dateString.substring(9, 11);
      const minute = dateString.substring(11, 13);
      const second = dateString.substring(13, 15);
      return `${year}-${month}-${day}T${hour}:${minute}:${second}Z`;
  }
}
