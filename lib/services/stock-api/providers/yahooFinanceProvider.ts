import yahooFinance from 'yahoo-finance2';
import { IStockProvider, StockDetails, StockQuote, StockProfile, HistoricalDataPoint, StockNews } from '../types';

export class YahooFinanceProvider implements IStockProvider {
  name = 'Yahoo Finance';

  async getQuote(symbol: string): Promise<StockQuote> {
    const quote: any = await yahooFinance.quote(symbol);

    return {
      symbol: quote.symbol,
      price: quote.regularMarketPrice || 0,
      change: quote.regularMarketChange || 0,
      changePercent: quote.regularMarketChangePercent || 0,
      volume: quote.regularMarketVolume || 0,
      timestamp: quote.regularMarketTime || new Date(),
      high: quote.regularMarketDayHigh,
      low: quote.regularMarketDayLow,
      open: quote.regularMarketOpen,
      prevClose: quote.regularMarketPreviousClose,
    };
  }

  async getProfile(symbol: string): Promise<StockProfile> {
    // Yahoo Finance 'quoteSummary' with 'assetProfile' module provides this info
    const result: any = await yahooFinance.quoteSummary(symbol, { modules: ['assetProfile', 'price'] });
    const profile = result.assetProfile;
    const price = result.price;

    return {
      symbol: symbol,
      name: price?.longName || symbol,
      description: profile?.longBusinessSummary,
      exchange: price?.exchangeName,
      currency: price?.currency,
      sector: profile?.sector,
      industry: profile?.industry,
      employees: profile?.fullTimeEmployees,
      website: profile?.website,
      ceo: profile?.companyOfficers?.[0]?.name, // Best guess for CEO
      headquarters: `${profile?.city}, ${profile?.state}, ${profile?.country}`,
      marketCap: price?.marketCap,
      peRatio: 0, // Need 'summaryDetail' module for this usually, or calculate
      dividendYield: 0, // Need 'summaryDetail'
      founded: 'N/A',
    };
  }

  async getHistoricalData(symbol: string, range: string = '1Y'): Promise<HistoricalDataPoint[]> {
    // Map range to period1/period2
    const now = new Date();
    let period1 = new Date();
    
    switch(range) {
        case '1M': period1.setMonth(now.getMonth() - 1); break;
        case '3M': period1.setMonth(now.getMonth() - 3); break;
        case '6M': period1.setMonth(now.getMonth() - 6); break;
        case '1Y': period1.setFullYear(now.getFullYear() - 1); break;
        default: period1.setFullYear(now.getFullYear() - 1);
    }

    const result: any[] = await yahooFinance.historical(symbol, {
      period1: period1.toISOString().split('T')[0], // YYYY-MM-DD
      period2: now.toISOString().split('T')[0],
      interval: '1d'
    });

    return result.map(item => ({
      date: item.date.toISOString().split('T')[0],
      price: item.close,
      volume: item.volume
    }));
  }

  async getNews(symbol: string): Promise<StockNews[]> {
    const result: any = await yahooFinance.search(symbol, { newsCount: 5 });
    
    return result.news.map((item: any) => ({
      id: item.uuid,
      title: item.title,
      url: item.link,
      source: item.publisher,
      publishedAt: new Date(item.providerPublishTime * 1000).toISOString(),
      summary: '' // Yahoo search news doesn't always give summary in this call
    }));
  }

  async getStockDetails(symbol: string): Promise<StockDetails> {
    // Optimize by fetching in parallel
    const [quote, profile, history, news] = await Promise.all([
      this.getQuote(symbol),
      this.getProfile(symbol),
      this.getHistoricalData(symbol),
      this.getNews(symbol)
    ]);

    return {
      ...profile,
      quote,
      historicalData: history,
      news
    };
  }
}
