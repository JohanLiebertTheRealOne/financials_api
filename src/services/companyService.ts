import { CompanyFinancials } from '../types/financial';
import { logger } from '../utils/logger';
import { alphaVantageService } from './alphaVantageService';

export class CompanyService {
  async getCompanyFinancials(symbol: string): Promise<CompanyFinancials> {
    logger.info(`Fetching company financials for symbol: ${symbol}`);
    
    try {
      return await alphaVantageService.getCompanyOverview(symbol);
    } catch (error) {
      logger.error(`Failed to fetch company financials for ${symbol}: ${error}`);
      // Fallback to mock data if API fails
      return {
        symbol,
        companyName: this.getCompanyName(symbol),
        sector: 'Technology',
        industry: 'Software',
        marketCap: 2500000000,
        peRatio: 25.5,
        eps: 5.89,
        dividendYield: 0.02,
        beta: 1.15,
        revenue: 1500000000,
        netIncome: 300000000,
        totalDebt: 500000000,
        cash: 800000000,
        lastUpdated: new Date().toISOString(),
      };
    }
  }

  async getCompanyProfile(symbol: string): Promise<any> {
    logger.info(`Fetching company profile for symbol: ${symbol}`);
    
    // TODO: Replace with actual API call to financial data provider
    // This is a mock implementation
    return {
      symbol,
      companyName: this.getCompanyName(symbol),
      description: 'A leading technology company specializing in innovative software solutions.',
      website: 'https://example.com',
      employees: 50000,
      founded: 1990,
      headquarters: {
        address: '123 Tech Street',
        city: 'San Francisco',
        state: 'CA',
        country: 'USA',
      },
      executives: [
        {
          name: 'John Doe',
          title: 'CEO',
        },
        {
          name: 'Jane Smith',
          title: 'CFO',
        },
      ],
      lastUpdated: new Date().toISOString(),
    };
  }

  async searchCompanies(query: string, limit: number): Promise<any[]> {
    logger.info(`Searching companies with query: ${query}, limit: ${limit}`);
    
    try {
      const results = await alphaVantageService.searchStocks(query);
      return results.slice(0, limit);
    } catch (error) {
      logger.error(`Failed to search companies: ${error}`);
      // Fallback to mock data if API fails
      const mockCompanies = [
        {
          symbol: 'AAPL',
          name: 'Apple Inc.',
          sector: 'Technology',
          industry: 'Consumer Electronics',
          marketCap: 3000000000000,
        },
        {
          symbol: 'MSFT',
          name: 'Microsoft Corporation',
          sector: 'Technology',
          industry: 'Software',
          marketCap: 2800000000000,
        },
        {
          symbol: 'GOOGL',
          name: 'Alphabet Inc.',
          sector: 'Technology',
          industry: 'Internet Services',
          marketCap: 1800000000000,
        },
        {
          symbol: 'AMZN',
          name: 'Amazon.com Inc.',
          sector: 'Consumer Discretionary',
          industry: 'E-commerce',
          marketCap: 1600000000000,
        },
        {
          symbol: 'TSLA',
          name: 'Tesla Inc.',
          sector: 'Consumer Discretionary',
          industry: 'Electric Vehicles',
          marketCap: 800000000000,
        },
      ];

      return mockCompanies
        .filter(company => 
          company.name.toLowerCase().includes(query.toLowerCase()) ||
          company.symbol.toLowerCase().includes(query.toLowerCase())
        )
        .slice(0, limit);
    }
  }

  private getCompanyName(symbol: string): string {
    const companyNames: { [key: string]: string } = {
      'AAPL': 'Apple Inc.',
      'MSFT': 'Microsoft Corporation',
      'GOOGL': 'Alphabet Inc.',
      'AMZN': 'Amazon.com Inc.',
      'TSLA': 'Tesla Inc.',
    };
    
    return companyNames[symbol] || `${symbol} Corporation`;
  }
}

export const companyService = new CompanyService();

