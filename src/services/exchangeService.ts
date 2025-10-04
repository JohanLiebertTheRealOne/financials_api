import { ExchangeRate } from '../types/financial';
import { logger } from '../utils/logger';
import { alphaVantageService } from './alphaVantageService';

export class ExchangeService {
  async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<ExchangeRate> {
    logger.info(`Fetching exchange rate from ${fromCurrency} to ${toCurrency}`);
    
    try {
      return await alphaVantageService.getExchangeRate(fromCurrency, toCurrency);
    } catch (error) {
      logger.error(`Failed to fetch exchange rate: ${error}`);
      // Fallback to mock data if API fails
      const mockRates: { [key: string]: number } = {
        'USD_EUR': 0.85,
        'USD_GBP': 0.73,
        'USD_JPY': 110.25,
        'USD_CAD': 1.25,
        'USD_AUD': 1.35,
        'EUR_USD': 1.18,
        'GBP_USD': 1.37,
        'JPY_USD': 0.0091,
        'CAD_USD': 0.80,
        'AUD_USD': 0.74,
      };

      const rateKey = `${fromCurrency}_${toCurrency}`;
      const rate = mockRates[rateKey] || 1.0;

      return {
        fromCurrency,
        toCurrency,
        rate,
        timestamp: new Date().toISOString(),
        source: 'mock (API unavailable)',
      };
    }
  }

  async getLatestRates(baseCurrency: string): Promise<ExchangeRate[]> {
    logger.info(`Fetching latest exchange rates with base: ${baseCurrency}`);
    
    try {
      return await alphaVantageService.getLatestExchangeRates(baseCurrency);
    } catch (error) {
      logger.error(`Failed to fetch latest rates: ${error}`);
      // Fallback to mock data if API fails
      const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'];
      const rates: ExchangeRate[] = [];

      for (const currency of currencies) {
        if (currency !== baseCurrency) {
          const rate = await this.getExchangeRate(baseCurrency, currency);
          rates.push(rate);
        }
      }

      return rates;
    }
  }

  async getExchangeHistory(
    fromCurrency: string,
    toCurrency: string,
    days: number
  ): Promise<ExchangeRate[]> {
    logger.info(`Fetching exchange rate history from ${fromCurrency} to ${toCurrency} for ${days} days`);
    
    try {
      return await alphaVantageService.getExchangeHistory(fromCurrency, toCurrency, days);
    } catch (error) {
      logger.error(`Failed to fetch exchange history: ${error}`);
      // Fallback to mock data if API fails
      const history: ExchangeRate[] = [];
      
      for (let i = 0; i < days; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        const baseRate = await this.getExchangeRate(fromCurrency, toCurrency);
        const variation = (Math.random() - 0.5) * 0.02; // ±1% variation
        
        history.push({
          fromCurrency,
          toCurrency,
          rate: baseRate.rate + variation,
          timestamp: date.toISOString(),
          source: 'mock (API unavailable)',
        });
      }
      
      return history.reverse();
    }
  }
}

export const exchangeService = new ExchangeService();

