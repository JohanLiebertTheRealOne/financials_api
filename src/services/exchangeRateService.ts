import axios, { AxiosResponse } from 'axios';
import { ExchangeRate } from '../types/financial';
import { logger } from '../utils/logger';

export class ExchangeRateService {
  private baseUrl: string = 'https://api.exchangerate-api.com/v4/latest';

  async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<ExchangeRate> {
    try {
      logger.info(`Fetching exchange rate from ${fromCurrency} to ${toCurrency}`);
      
      const response: AxiosResponse = await axios.get(`${this.baseUrl}/${fromCurrency}`, {
        timeout: 10000,
      });

      const rate = response.data.rates[toCurrency];
      if (!rate) {
        throw new Error(`Exchange rate not found for ${fromCurrency} to ${toCurrency}`);
      }

      return {
        fromCurrency,
        toCurrency,
        rate,
        timestamp: new Date().toISOString(),
        source: 'exchangerate-api.com',
      };
    } catch (error) {
      logger.error(`Exchange rate API request failed: ${error}`);
      // Fallback to mock data if API fails
      return this.getMockExchangeRate(fromCurrency, toCurrency);
    }
  }

  async getLatestRates(baseCurrency: string): Promise<ExchangeRate[]> {
    try {
      logger.info(`Fetching latest exchange rates with base: ${baseCurrency}`);
      
      const response: AxiosResponse = await axios.get(`${this.baseUrl}/${baseCurrency}`, {
        timeout: 10000,
      });

      const rates: ExchangeRate[] = [];
      const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY'];

      for (const currency of currencies) {
        if (currency !== baseCurrency && response.data.rates[currency]) {
          rates.push({
            fromCurrency: baseCurrency,
            toCurrency: currency,
            rate: response.data.rates[currency],
            timestamp: new Date().toISOString(),
            source: 'exchangerate-api.com',
          });
        }
      }

      return rates;
    } catch (error) {
      logger.error(`Latest rates API request failed: ${error}`);
      // Fallback to mock data if API fails
      return this.getMockLatestRates(baseCurrency);
    }
  }

  async getExchangeHistory(
    fromCurrency: string,
    toCurrency: string,
    days: number
  ): Promise<ExchangeRate[]> {
    try {
      logger.info(`Fetching exchange rate history from ${fromCurrency} to ${toCurrency} for ${days} days`);
      
      // For simplicity, we'll generate historical data based on current rate with some variation
      // In a real implementation, you might use a service that provides historical data
      const currentRate = await this.getExchangeRate(fromCurrency, toCurrency);
      const history: ExchangeRate[] = [];
      
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        // Add some random variation to simulate historical data
        const variation = (Math.random() - 0.5) * 0.02; // ±1% variation
        const historicalRate = currentRate.rate + variation;
        
        history.push({
          fromCurrency,
          toCurrency,
          rate: Math.max(0.001, historicalRate), // Ensure rate is positive
          timestamp: date.toISOString(),
          source: 'exchangerate-api.com (simulated)',
        });
      }
      
      return history;
    } catch (error) {
      logger.error(`Exchange history API request failed: ${error}`);
      // Fallback to mock data if API fails
      return this.getMockExchangeHistory(fromCurrency, toCurrency, days);
    }
  }

  private getMockExchangeRate(fromCurrency: string, toCurrency: string): ExchangeRate {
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

  private getMockLatestRates(baseCurrency: string): ExchangeRate[] {
    const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD'];
    const rates: ExchangeRate[] = [];

    for (const currency of currencies) {
      if (currency !== baseCurrency) {
        const rate = this.getMockExchangeRate(baseCurrency, currency);
        rates.push(rate);
      }
    }

    return rates;
  }

  private getMockExchangeHistory(
    fromCurrency: string,
    toCurrency: string,
    days: number
  ): ExchangeRate[] {
    const baseRate = this.getMockExchangeRate(fromCurrency, toCurrency);
    const history: ExchangeRate[] = [];
    
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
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

export const exchangeRateService = new ExchangeRateService();
