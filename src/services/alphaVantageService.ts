import axios, { AxiosResponse } from 'axios';
import { StockPrice, HistoricalData, CompanyFinancials, ExchangeRate, MarketData } from '../types/financial';
import { logger } from '../utils/logger';
import { apiConfig } from '../config/apiConfig';

export class AlphaVantageService {
  private baseUrl: string;
  private apiKey: string;
  private rateLimitDelay: number;
  private lastRequestTime: number = 0;

  constructor() {
    this.baseUrl = apiConfig.alphaVantage.baseUrl;
    this.apiKey = process.env.ALPHA_VANTAGE_API_KEY || apiConfig.alphaVantage.apiKey;
    this.rateLimitDelay = 60000 / apiConfig.alphaVantage.rateLimit.requestsPerMinute; // Delay between requests
  }

  private async makeRequest(params: Record<string, string>): Promise<any> {
    try {
      // Rate limiting
      const now = Date.now();
      const timeSinceLastRequest = now - this.lastRequestTime;
      if (timeSinceLastRequest < this.rateLimitDelay) {
        await this.delay(this.rateLimitDelay - timeSinceLastRequest);
      }
      this.lastRequestTime = Date.now();

      const queryParams = {
        ...params,
        apikey: this.apiKey,
      };

      logger.info(`Making Alpha Vantage API request: ${JSON.stringify(params)}`);
      
      const response: AxiosResponse = await axios.get(this.baseUrl, {
        params: queryParams,
        timeout: 15000,
      });

      if (response.data['Error Message']) {
        throw new Error(`Alpha Vantage API Error: ${response.data['Error Message']}`);
      }

      if (response.data['Note']) {
        throw new Error(`Alpha Vantage API Rate Limit: ${response.data['Note']}`);
      }

      if (response.data['Information']) {
        throw new Error(`Alpha Vantage API Info: ${response.data['Information']}`);
      }

      return response.data;
    } catch (error) {
      logger.error(`Alpha Vantage API request failed: ${error}`);
      throw error;
    }
  }

  async getStockPrice(symbol: string): Promise<StockPrice> {
    const data = await this.makeRequest({
      function: 'GLOBAL_QUOTE',
      symbol: symbol,
    });

    const quote = data['Global Quote'];
    if (!quote) {
      throw new Error(`No data found for symbol: ${symbol}`);
    }

    return {
      symbol: quote['01. symbol'],
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['09. change']),
      changePercent: parseFloat(quote['10. change percent'].replace('%', '')),
      volume: parseInt(quote['06. volume']),
      marketCap: undefined, // Not available in this endpoint
      timestamp: new Date().toISOString(),
      currency: 'USD',
    };
  }

  async getHistoricalData(
    symbol: string,
    period: string = '1mo',
    interval: string = '1day'
  ): Promise<HistoricalData[]> {
    // Map period to Alpha Vantage outputsize
    const outputSize = period === '1d' || period === '5d' ? 'compact' : 'full';
    
    // Map interval to Alpha Vantage interval
    const alphaInterval = this.mapInterval(interval);

    const data = await this.makeRequest({
      function: 'TIME_SERIES_DAILY',
      symbol: symbol,
      outputsize: outputSize,
    });

    const timeSeries = data[`Time Series (Daily)`];
    if (!timeSeries) {
      throw new Error(`No historical data found for symbol: ${symbol}`);
    }

    const historicalData: HistoricalData[] = [];
    const dates = Object.keys(timeSeries).sort();

    // Filter dates based on period
    const filteredDates = this.filterDatesByPeriod(dates, period);

    for (const date of filteredDates) {
      const dayData = timeSeries[date];
      historicalData.push({
        symbol,
        date,
        open: parseFloat(dayData['1. open']),
        high: parseFloat(dayData['2. high']),
        low: parseFloat(dayData['3. low']),
        close: parseFloat(dayData['4. close']),
        volume: parseInt(dayData['5. volume']),
        adjustedClose: parseFloat(dayData['4. close']), // Alpha Vantage doesn't provide adjusted close in this endpoint
      });
    }

    return historicalData.reverse(); // Return chronological order
  }

  async getCompanyOverview(symbol: string): Promise<CompanyFinancials> {
    const data = await this.makeRequest({
      function: 'OVERVIEW',
      symbol: symbol,
    });

    if (!data.Symbol) {
      throw new Error(`No company data found for symbol: ${symbol}`);
    }

    return {
      symbol: data.Symbol,
      companyName: data.Name,
      sector: data.Sector,
      industry: data.Industry,
      marketCap: parseFloat(data.MarketCapitalization) || 0,
      peRatio: parseFloat(data.PERatio) || undefined,
      eps: parseFloat(data.EPS) || undefined,
      dividendYield: parseFloat(data.DividendYield) || undefined,
      beta: parseFloat(data.Beta) || undefined,
      revenue: parseFloat(data.RevenueTTM) || undefined,
      netIncome: parseFloat(data.ProfitMargin) ? parseFloat(data.RevenueTTM) * parseFloat(data.ProfitMargin) / 100 : undefined,
      totalDebt: parseFloat(data.TotalDebt) || undefined,
      cash: parseFloat(data.CashAndCashEquivalents) || undefined,
      lastUpdated: new Date().toISOString(),
    };
  }

  async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<ExchangeRate> {
    const data = await this.makeRequest({
      function: 'CURRENCY_EXCHANGE_RATE',
      from_currency: fromCurrency,
      to_currency: toCurrency,
    });

    const exchangeRate = data['Realtime Currency Exchange Rate'];
    if (!exchangeRate) {
      throw new Error(`Exchange rate not found for ${fromCurrency} to ${toCurrency}`);
    }

    return {
      fromCurrency: exchangeRate['1. From_Currency Code'],
      toCurrency: exchangeRate['2. To_Currency Code'],
      rate: parseFloat(exchangeRate['5. Exchange Rate']),
      timestamp: exchangeRate['6. Last Refreshed'],
      source: 'Alpha Vantage',
    };
  }

  async getLatestExchangeRates(baseCurrency: string): Promise<ExchangeRate[]> {
    const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY'];
    const rates: ExchangeRate[] = [];

    for (const currency of currencies) {
      if (currency !== baseCurrency) {
        try {
          const rate = await this.getExchangeRate(baseCurrency, currency);
          rates.push(rate);
        } catch (error) {
          logger.warn(`Failed to get exchange rate for ${baseCurrency}/${currency}: ${error}`);
        }
      }
    }

    return rates;
  }

  async getExchangeHistory(
    fromCurrency: string,
    toCurrency: string,
    days: number
  ): Promise<ExchangeRate[]> {
    const data = await this.makeRequest({
      function: 'FX_DAILY',
      from_symbol: fromCurrency,
      to_symbol: toCurrency,
      outputsize: days > 100 ? 'full' : 'compact',
    });

    const timeSeries = data[`Time Series (FX)`];
    if (!timeSeries) {
      throw new Error(`Exchange history not found for ${fromCurrency} to ${toCurrency}`);
    }

    const history: ExchangeRate[] = [];
    const dates = Object.keys(timeSeries).sort();

    // Filter dates based on requested days
    const filteredDates = dates.slice(-days);

    for (const date of filteredDates) {
      const dayData = timeSeries[date];
      history.push({
        fromCurrency,
        toCurrency,
        rate: parseFloat(dayData['4. close']),
        timestamp: date,
        source: 'Alpha Vantage',
      });
    }

    return history.reverse(); // Return chronological order
  }

  async getMarketStatus(market: string): Promise<MarketData> {
    // Alpha Vantage doesn't have market status, so we'll simulate based on time
    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay(); // 0 = Sunday, 6 = Saturday

    let status: 'open' | 'closed' | 'pre-market' | 'after-hours' = 'closed';
    
    // US market hours (9:30 AM - 4:00 PM ET, Monday-Friday)
    if (day >= 1 && day <= 5) {
      if (hour >= 9 && hour < 16) {
        status = 'open';
      } else if (hour >= 4 && hour < 9) {
        status = 'pre-market';
      } else if (hour >= 16 && hour < 20) {
        status = 'after-hours';
      }
    }

    // Get major indices data
    const indices = await this.getMarketIndices(market);

    return {
      market,
      status,
      lastUpdate: new Date().toISOString(),
      indices,
    };
  }

  async getMarketIndices(market: string): Promise<any[]> {
    const indexSymbols = ['SPY', 'QQQ', 'IWM', 'DIA']; // S&P 500, NASDAQ, Russell 2000, Dow Jones
    const indices: any[] = [];

    for (const symbol of indexSymbols) {
      try {
        const stockPrice = await this.getStockPrice(symbol);
        indices.push({
          symbol,
          value: stockPrice.price,
          change: stockPrice.change,
          changePercent: stockPrice.changePercent,
        });
      } catch (error) {
        logger.warn(`Failed to get index data for ${symbol}: ${error}`);
      }
    }

    return indices;
  }

  async getMarketOverview(): Promise<any> {
    const markets = ['US', 'EU', 'ASIA'];
    const overview: any = {
      globalMarkets: [],
      lastUpdate: new Date().toISOString(),
    };

    for (const market of markets) {
      try {
        const marketStatus = await this.getMarketStatus(market);
        overview.globalMarkets.push({
          market,
          status: marketStatus.status,
          indices: marketStatus.indices.map(idx => idx.symbol),
        });
      } catch (error) {
        logger.warn(`Failed to get market overview for ${market}: ${error}`);
        overview.globalMarkets.push({
          market,
          status: 'unknown',
          indices: [],
        });
      }
    }

    return overview;
  }

  async searchStocks(keywords: string): Promise<any[]> {
    // Alpha Vantage doesn't have a search endpoint, so we'll use a predefined list
    // In a real implementation, you might use another service like Yahoo Finance or IEX
    const predefinedStocks = [
      { symbol: 'AAPL', name: 'Apple Inc.', exchange: 'NASDAQ', type: 'Common Stock' },
      { symbol: 'MSFT', name: 'Microsoft Corporation', exchange: 'NASDAQ', type: 'Common Stock' },
      { symbol: 'GOOGL', name: 'Alphabet Inc.', exchange: 'NASDAQ', type: 'Common Stock' },
      { symbol: 'AMZN', name: 'Amazon.com Inc.', exchange: 'NASDAQ', type: 'Common Stock' },
      { symbol: 'TSLA', name: 'Tesla Inc.', exchange: 'NASDAQ', type: 'Common Stock' },
      { symbol: 'META', name: 'Meta Platforms Inc.', exchange: 'NASDAQ', type: 'Common Stock' },
      { symbol: 'NVDA', name: 'NVIDIA Corporation', exchange: 'NASDAQ', type: 'Common Stock' },
      { symbol: 'NFLX', name: 'Netflix Inc.', exchange: 'NASDAQ', type: 'Common Stock' },
      { symbol: 'BRK.A', name: 'Berkshire Hathaway Inc.', exchange: 'NYSE', type: 'Common Stock' },
      { symbol: 'JPM', name: 'JPMorgan Chase & Co.', exchange: 'NYSE', type: 'Common Stock' },
    ];

    return predefinedStocks.filter(stock => 
      stock.name.toLowerCase().includes(keywords.toLowerCase()) ||
      stock.symbol.toLowerCase().includes(keywords.toLowerCase())
    );
  }

  private mapInterval(interval: string): string {
    const intervalMap: { [key: string]: string } = {
      '1min': '1min',
      '5min': '5min',
      '15min': '15min',
      '30min': '30min',
      '1hour': '60min',
      '1day': 'daily',
    };
    return intervalMap[interval] || 'daily';
  }

  private filterDatesByPeriod(dates: string[], period: string): string[] {
    const now = new Date();
    let daysBack: number;

    switch (period) {
      case '1d':
        daysBack = 1;
        break;
      case '5d':
        daysBack = 5;
        break;
      case '1mo':
        daysBack = 30;
        break;
      case '3mo':
        daysBack = 90;
        break;
      case '6mo':
        daysBack = 180;
        break;
      case '1y':
        daysBack = 365;
        break;
      case '2y':
        daysBack = 730;
        break;
      case '5y':
        daysBack = 1825;
        break;
      case '10y':
        daysBack = 3650;
        break;
      case 'ytd':
        const startOfYear = new Date(now.getFullYear(), 0, 1);
        daysBack = Math.ceil((now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24));
        break;
      case 'max':
        return dates;
      default:
        daysBack = 30;
    }

    const cutoffDate = new Date(now.getTime() - daysBack * 24 * 60 * 60 * 1000);
    return dates.filter(date => new Date(date) >= cutoffDate);
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

export const alphaVantageService = new AlphaVantageService();
