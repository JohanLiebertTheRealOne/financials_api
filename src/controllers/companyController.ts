import { Request, Response, NextFunction } from 'express';
import { ApiResponse, CompanyFinancials } from '../types/financial';
import { asyncHandler, createError } from '../middleware/errorHandler';
import { companyService } from '../services/companyService';

export const companyController = {
  getCompanyFinancials: asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { symbol } = req.params;

    if (!symbol) {
      throw createError('Company symbol is required', 400);
    }

    const financials = await companyService.getCompanyFinancials(symbol.toUpperCase());

    const response: ApiResponse<CompanyFinancials> = {
      success: true,
      data: financials,
      message: `Company financials for ${symbol} retrieved successfully`,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  }),

  getCompanyProfile: asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { symbol } = req.params;

    if (!symbol) {
      throw createError('Company symbol is required', 400);
    }

    const profile = await companyService.getCompanyProfile(symbol.toUpperCase());

    const response: ApiResponse<any> = {
      success: true,
      data: profile,
      message: `Company profile for ${symbol} retrieved successfully`,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  }),

  searchCompanies: asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { query, limit = 10 } = req.query;

    if (!query || typeof query !== 'string') {
      throw createError('Search query is required', 400);
    }

    const companies = await companyService.searchCompanies(query, parseInt(limit as string));

    const response: ApiResponse<any[]> = {
      success: true,
      data: companies,
      message: `Found ${companies.length} companies matching "${query}"`,
      timestamp: new Date().toISOString(),
    };

    res.json(response);
  }),
};

