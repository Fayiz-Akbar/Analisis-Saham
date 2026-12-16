import * as watchlistService from "../services/watchlistService.js";
import { sendSuccess } from "../utils/response.js";
import {
  parseWithWatchlistSchema,
  watchlistAddBodySchema,
  watchlistSymbolParamSchema,
} from "../validators/watchlistValidators.js";

export const getWatchlist = async (req, res, next) => {
  try {
    const items = await watchlistService.getUserWatchlist(req.user.id);
    return sendSuccess(res, 200, "Daftar watchlist berhasil diambil.", items, {
      meta: { total_items: items.length },
    });
  } catch (error) {
    return next(error);
  }
};

export const addWatchlistStock = async (req, res, next) => {
  try {
    const { symbol } = parseWithWatchlistSchema(
      watchlistAddBodySchema,
      req.body || {}
    );
    const created = await watchlistService.addStockToWatchlist(
      req.user.id,
      symbol
    );
    return sendSuccess(
      res,
      201,
      `Emiten ${created.symbol} berhasil ditambahkan ke watchlist.`,
      created
    );
  } catch (error) {
    return next(error);
  }
};

export const removeWatchlistStock = async (req, res, next) => {
  try {
    const { symbol } = parseWithWatchlistSchema(
      watchlistSymbolParamSchema,
      req.params || {}
    );
    const result = await watchlistService.removeStockFromWatchlist(
      req.user.id,
      symbol
    );
    return sendSuccess(
      res,
      200,
      `Emiten ${result.symbol} berhasil dihapus dari watchlist.`,
      result
    );
  } catch (error) {
    return next(error);
  }
};
