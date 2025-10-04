import { Request, Response, NextFunction } from 'express';
import { ApiResponse, MarketData } from '../types/financial';
import { asyncHandler, createError } from '../middleware/errorHandler';
import { marketService } from '../services/marketService';

export const marketController = {
  getMarketStatus: asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { market } = req.params;

    if (!market) {
      throw createError('Market identifier is required', 400);
    }

    const marketStatus = await marketService.getMarketStatus(market);

    const response: ApiResponse<MarketData> = {
      success: true,
      data: marketStatus,
      message: `Market status for ${market} retrieved successfully`,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  }),

  getMarketIndices: asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { market } = req.params;

    if (!market) {
      throw createError('Market identifier is required', 400);
    }

    const indices = await marketService.getMarketIndices(market);

    const response: ApiResponse<any[]> = {
      success: true,
      data: indices,
      message: `Market indices for ${market} retrieved successfully`,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  }),

  getMarketOverview: asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const overview = await marketService.getMarketOverview();

    const response: ApiResponse<any> = {
      success: true,
      data: overview,
      message: 'Market overview retrieved successfully',
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  }),
};

