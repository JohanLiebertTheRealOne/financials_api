// Financial data type definitions

export interface StockPrice {
  symbol: string;
  price: number;
  change: number;
  changePercent: number;
  volume: number;
  marketCap?: number;
  timestamp: string;
  currency: string;
}

export interface HistoricalData {
  symbol: string;
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  adjustedClose?: number;
}

export interface CompanyFinancials {
  symbol: string;
  companyName: string;
  sector: string;
  industry: string;
  marketCap: number;
  peRatio?: number;
  eps?: number;
  dividendYield?: number;
  beta?: number;
  revenue?: number;
  netIncome?: number;
  totalDebt?: number;
  cash?: number;
  lastUpdated: string;
}

export interface ExchangeRate {
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  timestamp: string;
  source: string;
}

export interface MarketData {
  market: string;
  status: 'open' | 'closed' | 'pre-market' | 'after-hours';
  lastUpdate: string;
  indices: {
    symbol: string;
    value: number;
    change: number;
    changePercent: number;
  }[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface QueryParams {
  symbol?: string;
  from?: string;
  to?: string;
  limit?: number;
  page?: number;
  interval?: '1min' | '5min' | '15min' | '30min' | '1hour' | '1day';
  period?: '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '2y' | '5y' | '10y' | 'ytd' | 'max';
}

