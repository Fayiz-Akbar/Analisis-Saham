import * as virtualTradeService from "../services/virtualTradeService.js";
import { sendSuccess } from "../utils/response.js";
import {
  executeVirtualTradeBodySchema,
  parseWithVirtualTradeSchema,
  quoteSymbolParamSchema,
  virtualTransactionsQuerySchema,
} from "../validators/virtualTradeValidators.js";

/**
 * GET /api/virtual-trade/balance
 */
export const getBalance = async (req, res, next) => {
  try {
    const data = await virtualTradeService.getVirtualBalanceForUser(req.user.id);
    return sendSuccess(
      res,
      200,
      "Saldo modal virtual dan posisi kepemilikan berhasil dimuat.",
      data
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/virtual-trade/quote/:symbol
 */
export const getQuote = async (req, res, next) => {
  try {
    const { symbol } = parseWithVirtualTradeSchema(
      quoteSymbolParamSchema,
      req.params || {}
    );
    const data = await virtualTradeService.getVirtualTradeQuoteForUser(
      req.user.id,
      symbol
    );
    return sendSuccess(
      res,
      200,
      `Harga acuan transaksi virtual untuk ${symbol} berhasil dimuat.`,
      data
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/virtual-trade/execute
 */
export const executeTrade = async (req, res, next) => {
  try {
    const payload = parseWithVirtualTradeSchema(
      executeVirtualTradeBodySchema,
      req.body || {}
    );
    const data = await virtualTradeService.executeVirtualTradeForUser(
      req.user.id,
      payload
    );
    const verb = payload.transactionType === "BUY" ? "Pembelian" : "Penjualan";
    return sendSuccess(
      res,
      201,
      `${verb} virtual ${payload.lots} lot saham ${payload.symbol} berhasil dieksekusi.`,
      data
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/virtual-trade/transactions
 */
export const getTransactions = async (req, res, next) => {
  try {
    const query = parseWithVirtualTradeSchema(
      virtualTransactionsQuerySchema,
      req.query || {}
    );
    const data = await virtualTradeService.getVirtualTransactionsForUser(
      req.user.id,
      query
    );
    return sendSuccess(
      res,
      200,
      "Riwayat transaksi virtual berhasil dimuat.",
      data,
      { pagination: data.pagination }
    );
  } catch (error) {
    return next(error);
  }
};
