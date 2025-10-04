import { Request, Response, NextFunction } from 'express';
import { ApiResponse, StockPrice, HistoricalData, QueryParams } from '../types/financial';
import { asyncHandler, createError } from '../middleware/errorHandler';
import { stockService } from '../services/stockService';

export const stockController = {
  getStockPrice: asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { symbol } = req.params;

    if (!symbol) {
      throw createError('Stock symbol is required', 400);
    }

    const stockPrice = await stockService.getStockPrice(symbol.toUpperCase());

    const response: ApiResponse<StockPrice> = {
      success: true,
      data: stockPrice,
      message: `Stock price for ${symbol} retrieved successfully`,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  }),

  getHistoricalData: asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { symbol } = req.params;
    const { period = '1mo', interval = '1day' } = req.query as QueryParams;

    if (!symbol) {
      throw createError('Stock symbol is required', 400);
    }

    const historicalData = await stockService.getHistoricalData(
      symbol.toUpperCase(),
      period as string,
      interval as string
    );

    const response: ApiResponse<HistoricalData[]> = {
      success: true,
      data: historicalData,
      message: `Historical data for ${symbol} retrieved successfully`,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  }),

  searchStocks: asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { query, limit = 10 } = req.query;

    if (!query || typeof query !== 'string') {
      throw createError('Search query is required', 400);
    }

    const stocks = await stockService.searchStocks(query, parseInt(limit as string));

    const response: ApiResponse<any[]> = {
      success: true,
      data: stocks,
      message: `Found ${stocks.length} stocks matching "${query}"`,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  }),
};

