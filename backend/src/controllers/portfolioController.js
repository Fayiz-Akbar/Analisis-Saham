import * as healthScoreService from "../services/healthScoreService.js";
import * as portfolioService from "../services/portfolioService.js";
import { sendSuccess } from "../utils/response.js";
import {
  parseWithPortfolioSchema,
  portfolioHistoryQuerySchema,
} from "../validators/portfolioValidators.js";

export const getSummary = async (req, res, next) => {
  try {
    const data = await portfolioService.getPortfolioSummaryForUser(req.user.id);
    return sendSuccess(
      res,
      200,
      "Ringkasan portofolio virtual berhasil dimuat.",
      data
    );
  } catch (error) {
    return next(error);
  }
};

export const getHoldings = async (req, res, next) => {
  try {
    const data = await portfolioService.getPortfolioHoldingsForUser(req.user.id);
    return sendSuccess(
      res,
      200,
      "Daftar kepemilikan saham virtual berhasil dimuat.",
      data
    );
  } catch (error) {
    return next(error);
  }
};

export const getHistory = async (req, res, next) => {
  try {
    const query = parseWithPortfolioSchema(
      portfolioHistoryQuerySchema,
      req.query || {}
    );
    const data = await portfolioService.getPortfolioHistoryForUser(
      req.user.id,
      query
    );
    return sendSuccess(
      res,
      200,
      "Riwayat transaksi portofolio virtual berhasil dimuat.",
      data,
      { pagination: data.pagination }
    );
  } catch (error) {
    return next(error);
  }
};

export const getHealthScore = async (req, res, next) => {
  try {
    const data = await healthScoreService.getPortfolioHealthScoreForUser(req.user.id);
    return sendSuccess(
      res,
      200,
      "Evaluasi Portfolio Health Score (PHS) berhasil dimuat.",
      data
    );
  } catch (error) {
    return next(error);
  }
};

export const recordSnapshot = async (req, res, next) => {
  try {
    const data = await healthScoreService.recordPortfolioSnapshotForUser(req.user.id);
    return sendSuccess(
      res,
      201,
      "Snapshot nilai portofolio harian berhasil direkam.",
      data
    );
  } catch (error) {
    return next(error);
  }
};
