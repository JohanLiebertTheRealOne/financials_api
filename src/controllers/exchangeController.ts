import { Request, Response, NextFunction } from 'express';
import { ApiResponse, ExchangeRate } from '../types/financial';
import { asyncHandler, createError } from '../middleware/errorHandler';
import { exchangeService } from '../services/exchangeService';

export const exchangeController = {
  getExchangeRate: asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { from, to } = req.params;

    if (!from || !to) {
      throw createError('Both from and to currencies are required', 400);
    }

    const exchangeRate = await exchangeService.getExchangeRate(
      from.toUpperCase(),
      to.toUpperCase()
    );

    const response: ApiResponse<ExchangeRate> = {
      success: true,
      data: exchangeRate,
      message: `Exchange rate from ${from} to ${to} retrieved successfully`,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  }),

  getLatestRates: asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { base = 'USD' } = req.query;

    const rates = await exchangeService.getLatestRates(base as string);

    const response: ApiResponse<ExchangeRate[]> = {
      success: true,
      data: rates,
      message: `Latest exchange rates with base ${base} retrieved successfully`,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  }),

  getExchangeHistory: asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { from, to } = req.params;
    const { days = 30 } = req.query;

    if (!from || !to) {
      throw createError('Both from and to currencies are required', 400);
    }

    const history = await exchangeService.getExchangeHistory(
      from.toUpperCase(),
      to.toUpperCase(),
      parseInt(days as string)
    );

    const response: ApiResponse<ExchangeRate[]> = {
      success: true,
      data: history,
      message: `Exchange rate history from ${from} to ${to} retrieved successfully`,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  }),
};

