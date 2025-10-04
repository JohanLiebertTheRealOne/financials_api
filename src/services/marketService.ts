import { MarketData } from '../types/financial';
import { logger } from '../utils/logger';
import { alphaVantageService } from './alphaVantageService';

export class MarketService {
  async getMarketStatus(market: string): Promise<MarketData> {
    logger.info(`Fetching market status for: ${market}`);
    
    try {
      return await alphaVantageService.getMarketStatus(market);
    } catch (error) {
      logger.error(`Failed to fetch market status for ${market}: ${error}`);
      // Fallback to mock data if API fails
      return {
        market,
        status: 'open',
        lastUpdate: new Date().toISOString(),
        indices: [
          {
            symbol: 'SPX',
            value: 4500.25,
            change: 15.75,
            changePercent: 0.35,
          },
          {
            symbol: 'DJI',
            value: 35000.50,
            change: 125.30,
            changePercent: 0.36,
          },
          {
            symbol: 'IXIC',
            value: 14500.75,
            change: 85.25,
            changePercent: 0.59,
          },
        ],
      };
    }
  }

  async getMarketIndices(market: string): Promise<any[]> {
    logger.info(`Fetching market indices for: ${market}`);
    
    try {
      return await alphaVantageService.getMarketIndices(market);
    } catch (error) {
      logger.error(`Failed to fetch market indices for ${market}: ${error}`);
      // Fallback to mock data if API fails
      return [
        {
          symbol: 'SPX',
          name: 'S&P 500',
          value: 4500.25,
          change: 15.75,
          changePercent: 0.35,
        },
        {
          symbol: 'DJI',
          name: 'Dow Jones Industrial Average',
          value: 35000.50,
          change: 125.30,
          changePercent: 0.36,
        },
        {
          symbol: 'IXIC',
          name: 'NASDAQ Composite',
          value: 14500.75,
          change: 85.25,
          changePercent: 0.59,
        },
      ];
    }
  }

  async getMarketOverview(): Promise<any> {
    logger.info('Fetching market overview');
    
    try {
      return await alphaVantageService.getMarketOverview();
    } catch (error) {
      logger.error(`Failed to fetch market overview: ${error}`);
      // Fallback to mock data if API fails
      return {
        globalMarkets: [
          {
            market: 'US',
            status: 'open',
            indices: ['SPX', 'DJI', 'IXIC'],
          },
          {
            market: 'EU',
            status: 'closed',
            indices: ['FTSE', 'DAX', 'CAC'],
          },
          {
            market: 'ASIA',
            status: 'closed',
            indices: ['NIKKEI', 'HANG_SENG', 'SSE'],
          },
        ],
        lastUpdate: new Date().toISOString(),
      };
    }
  }
}

export const marketService = new MarketService();

