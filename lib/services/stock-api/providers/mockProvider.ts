import { IStockProvider, StockDetails, StockQuote, StockProfile, HistoricalDataPoint, StockNews } from '../types';

export class MockProvider implements IStockProvider {
  name = 'Mock Provider';

  private mockData: Record<string, any> = {
    AAPL: {
      name: 'Apple Inc.',
      price: 178.72,
      change: 2.34,
      changePercent: 1.32,
      marketCap: '2.85T',
      volume: 59700000,
      pe: 29.45,
      eps: 6.07,
      dividend: 0.92,
      high52: 198.23,
      low52: 124.17,
      description: 'Apple Inc. designs, manufactures, and markets smartphones, personal computers, tablets, wearables, and accessories worldwide.',
      ceo: 'Tim Cook',
      headquarters: 'Cupertino, California',
      industry: 'Consumer Electronics',
      founded: '1976',
      employees: '154,000',
      website: 'www.apple.com',
      chartData: [
        { date: '2023-01', price: 135.27 },
        { date: '2023-02', price: 147.92 },
        { date: '2023-03', price: 164.90 },
        { date: '2023-04', price: 169.68 },
        { date: '2023-05', price: 175.43 },
        { date: '2023-06', price: 193.97 },
        { date: '2023-07', price: 195.83 },
        { date: '2023-08', price: 187.87 },
        { date: '2023-09', price: 171.21 },
        { date: '2023-10', price: 170.77 },
        { date: '2023-11', price: 189.37 },
        { date: '2023-12', price: 193.58 },
        { date: '2024-01', price: 188.63 },
        { date: '2024-02', price: 178.72 },
      ],
      news: [
        { id: '1', title: 'Apple Reports Record Q1 Earnings', date: '2024-02-01', source: 'Financial Times' },
        { id: '2', title: 'Apple Unveils New iPhone Features', date: '2024-01-15', source: 'Tech Crunch' },
        { id: '3', title: 'Apple AI Strategy Revealed', date: '2024-01-05', source: 'Wall Street Journal' },
      ]
    },
    MSFT: {
      name: 'Microsoft Corporation',
      price: 337.22,
      change: 4.56,
      changePercent: 1.37,
      marketCap: '2.51T',
      volume: 23500000,
      pe: 34.12,
      eps: 9.88,
      dividend: 2.72,
      high52: 366.78,
      low52: 245.61,
      description: 'Microsoft Corporation develops, licenses, and supports software, services, devices, and solutions worldwide.',
      ceo: 'Satya Nadella',
      headquarters: 'Redmond, Washington',
      industry: 'Software—Infrastructure',
      founded: '1975',
      employees: '181,000',
      website: 'www.microsoft.com',
      chartData: [
        { date: '2023-01', price: 242.01 },
        { date: '2023-02', price: 249.22 },
        { date: '2023-03', price: 279.43 },
        { date: '2023-04', price: 288.45 },
        { date: '2023-05', price: 316.38 },
        { date: '2023-06', price: 335.05 },
        { date: '2023-07', price: 338.37 },
        { date: '2023-08', price: 322.98 },
        { date: '2023-09', price: 312.79 },
        { date: '2023-10', price: 329.81 },
        { date: '2023-11', price: 369.75 },
        { date: '2023-12', price: 376.04 },
        { date: '2024-01', price: 403.78 },
        { date: '2024-02', price: 337.22 },
      ],
      news: [
        { id: '1', title: 'Microsoft Cloud Revenue Soars', date: '2024-01-30', source: 'CNBC' },
        { id: '2', title: 'Microsoft Expands AI Capabilities', date: '2024-01-18', source: 'Bloomberg' },
        { id: '3', title: 'Microsoft Announces New Surface Devices', date: '2024-01-08', source: 'The Verge' },
      ]
    }
  };

  private defaultStock = {
    name: 'Unknown Stock',
    price: 100.00,
    change: 0,
    changePercent: 0,
    marketCap: 'N/A',
    volume: 0,
    description: 'Mock data for unknown stock.',
    chartData: [],
    news: []
  };

  async getQuote(symbol: string): Promise<StockQuote> {
    const data = this.mockData[symbol] || this.defaultStock;
    return {
      symbol,
      price: data.price,
      change: data.change,
      changePercent: data.changePercent,
      volume: typeof data.volume === 'string' ? 0 : data.volume, // Simplified parsing
      timestamp: new Date(),
      high: data.high52,
      low: data.low52,
      open: data.price, // Mock open
      prevClose: data.price - data.change, // Mock prevClose
    };
  }

  async getProfile(symbol: string): Promise<StockProfile> {
    const data = this.mockData[symbol] || this.defaultStock;
    return {
      symbol,
      name: data.name,
      description: data.description,
      industry: data.industry,
      sector: 'Technology', // Mock
      employees: data.employees,
      website: data.website,
      ceo: data.ceo,
      headquarters: data.headquarters,
      marketCap: data.marketCap,
      peRatio: data.pe,
      dividendYield: data.dividend,
      founded: data.founded,
    };
  }

  async getHistoricalData(symbol: string, range: string = '1Y'): Promise<HistoricalDataPoint[]> {
    const data = this.mockData[symbol] || this.defaultStock;
    return data.chartData || [];
  }

  async getNews(symbol: string): Promise<StockNews[]> {
    const data = this.mockData[symbol] || this.defaultStock;
    return (data.news || []).map((n: any) => ({
      id: String(n.id),
      title: n.title,
      source: n.source,
      publishedAt: n.date,
      summary: n.title // Reuse title as summary
    }));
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
      quote,
      historicalData: history,
      news
    };
  }
}
