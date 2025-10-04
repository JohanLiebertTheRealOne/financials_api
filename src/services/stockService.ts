import { StockPrice, HistoricalData } from '../types/financial';
import { logger } from '../utils/logger';
import { alphaVantageService } from './alphaVantageService';

export class StockService {
  async getStockPrice(symbol: string): Promise<StockPrice> {
    logger.info(`Fetching stock price for symbol: ${symbol}`);
    
    try {
      return await alphaVantageService.getStockPrice(symbol);
    } catch (error) {
      logger.error(`Failed to fetch stock price for ${symbol}: ${error}`);
      // Fallback to mock data if API fails
      return {
        symbol,
        price: 150.25,
        change: 2.15,
        changePercent: 1.45,
        volume: 1250000,
        marketCap: 2500000000,
        timestamp: new Date().toISOString(),
        currency: 'USD',
      };
    }
  }

  async getHistoricalData(
    symbol: string,
    period: string,
    interval: string
  ): Promise<HistoricalData[]> {
    logger.info(`Fetching historical data for ${symbol}, period: ${period}, interval: ${interval}`);
    
    try {
      return await alphaVantageService.getHistoricalData(symbol, period, interval);
    } catch (error) {
      logger.error(`Failed to fetch historical data for ${symbol}: ${error}`);
      // Fallback to mock data if API fails
      const mockData: HistoricalData[] = [];
      const days = period === '1d' ? 1 : period === '5d' ? 5 : 30;
      
      for (let i = 0; i < days; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        mockData.push({
          symbol,
          date: date.toISOString().split('T')[0],
          open: 150 + Math.random() * 10,
          high: 155 + Math.random() * 10,
          low: 145 + Math.random() * 10,
          close: 150 + Math.random() * 10,
          volume: Math.floor(Math.random() * 1000000),
        });
      }
      
      return mockData.reverse();
    }
  }

  async searchStocks(query: string, limit: number): Promise<any[]> {
    logger.info(`Searching stocks with query: ${query}, limit: ${limit}`);
    
    try {
      const results = await alphaVantageService.searchStocks(query);
      return results.slice(0, limit);
    } catch (error) {
      logger.error(`Failed to search stocks: ${error}`);
      // Fallback to mock data if API fails
      return [
        {
          symbol: 'AAPL',
          name: 'Apple Inc.',
          exchange: 'NASDAQ',
          type: 'Common Stock',
        },
        {
          symbol: 'MSFT',
          name: 'Microsoft Corporation',
          exchange: 'NASDAQ',
          type: 'Common Stock',
        },
        {
          symbol: 'GOOGL',
          name: 'Alphabet Inc.',
          exchange: 'NASDAQ',
          type: 'Common Stock',
        },
      ].slice(0, limit);
    }
  }
}

export const stockService = new StockService();

