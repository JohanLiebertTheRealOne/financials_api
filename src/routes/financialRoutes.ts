import { Router } from 'express';
import { stockController } from '../controllers/stockController';
import { marketController } from '../controllers/marketController';
import { exchangeController } from '../controllers/exchangeController';
import { companyController } from '../controllers/companyController';

const router = Router();

// Stock price routes
router.get('/stocks/:symbol/price', stockController.getStockPrice);
router.get('/stocks/:symbol/history', stockController.getHistoricalData);
router.get('/stocks/search', stockController.searchStocks);

// Market data routes
router.get('/markets/:market/status', marketController.getMarketStatus);
router.get('/markets/:market/indices', marketController.getMarketIndices);
router.get('/markets/overview', marketController.getMarketOverview);

// Exchange rate routes
router.get('/exchange-rates/:from/:to', exchangeController.getExchangeRate);
router.get('/exchange-rates/latest', exchangeController.getLatestRates);
router.get('/exchange-rates/history/:from/:to', exchangeController.getExchangeHistory);

// Company financials routes
router.get('/companies/:symbol/financials', companyController.getCompanyFinancials);
router.get('/companies/:symbol/profile', companyController.getCompanyProfile);
router.get('/companies/search', companyController.searchCompanies);

export { router as financialRoutes };

