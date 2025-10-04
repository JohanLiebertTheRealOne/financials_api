# Environment Setup for Financial API

## Create .env file

Create a `.env` file in the project root with the following content:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# API Keys
ALPHA_VANTAGE_API_KEY=your_alpha_vantage_api_key_here

# CORS Configuration
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Logging
LOG_LEVEL=info
```

## Get Alpha Vantage API Key

1. Go to: https://www.alphavantage.co/support/#api-key
2. Fill out the form (it's free)
3. Copy your API key
4. Replace `your_alpha_vantage_api_key_here` in the `.env` file with your actual key

## Free Tier Limits

- **5 requests per minute**
- **500 requests per day**
- Perfect for development and testing

## API Features with Alpha Vantage

With a valid API key, you'll get:

- ✅ **Real-time stock prices**
- ✅ **Historical stock data**
- ✅ **Company financials and overview**
- ✅ **Exchange rates (forex)**
- ✅ **Exchange rate history**
- ✅ **Market status and indices**
- ✅ **Rate limiting protection**

## Without API Key

The API still works but falls back to mock data for stock and company information. Exchange rates will still work via the free exchangerate-api.com service.

## Testing

After setting up your API key, restart the server and test:

```bash
# Health check
curl http://localhost:3000/health

# Stock price (real data with API key)
curl http://localhost:3000/api/v1/stocks/AAPL/price

# Exchange rate (always real data)
curl http://localhost:3000/api/v1/exchange-rates/USD/EUR

# Company financials (real data with API key)
curl http://localhost:3000/api/v1/companies/AAPL/financials
```
