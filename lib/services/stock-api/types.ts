export interface StockQuote {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  high?: number;
  low?: number;
  open?: number;
  prevClose?: number;
  timestamp: Date;
}

export interface StockProfile {
  symbol: string;
  name: string;
  description?: string;
  exchange?: string;
  currency?: string;
  sector?: string;
  industry?: string;
  employees?: string | number;
  website?: string;
  ceo?: string;
  headquarters?: string;
  marketCap?: number | string;
  peRatio?: number;
  dividendYield?: number;
  founded?: string;
}

export interface HistoricalDataPoint {
  date: string;
  price: number;
  volume?: number;
}

export interface StockNews {
  id: string;
  title: string;
  url?: string;
  source: string;
  publishedAt: string;
  summary?: string;
}

export interface StockDetails extends StockProfile {
  quote: StockQuote;
  historicalData: HistoricalDataPoint[];
  news: StockNews[];
}

export interface IStockProvider {
  name: string;
  getQuote(symbol: string): Promise<StockQuote>;
  getProfile(symbol: string): Promise<StockProfile>;
  getHistoricalData(symbol: string, range?: string): Promise<HistoricalDataPoint[]>;
  getNews(symbol: string): Promise<StockNews[]>;
  getStockDetails(symbol: string): Promise<StockDetails>;
}
