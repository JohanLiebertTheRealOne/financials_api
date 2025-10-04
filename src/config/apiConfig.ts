export const apiConfig = {
  alphaVantage: {
    baseUrl: 'https://www.alphavantage.co/query',
    apiKey: process.env.ALPHA_VANTAGE_API_KEY || 'demo',
    rateLimit: {
      requestsPerMinute: 5, // Free tier limit
      requestsPerDay: 500, // Free tier limit
    },
  },
  exchangeRates: {
    baseUrl: 'https://api.exchangerate-api.com/v4/latest',
    fallbackUrl: 'https://api.fixer.io/latest',
  },
  marketData: {
    baseUrl: 'https://query1.finance.yahoo.com/v8/finance/chart',
    fallbackUrl: 'https://api.polygon.io/v2',
  },
};

export const symbols = {
  majorIndices: ['SPY', 'QQQ', 'IWM', 'DIA'], // S&P 500, NASDAQ, Russell 2000, Dow Jones
  popularStocks: ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA', 'NFLX'],
  currencies: ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY'],
};

export const cacheConfig = {
  stockPrices: 300, // 5 minutes
  historicalData: 3600, // 1 hour
  exchangeRates: 3600, // 1 hour
  marketData: 300, // 5 minutes
  companyData: 86400, // 24 hours
};
