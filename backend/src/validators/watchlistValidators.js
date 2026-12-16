import { z } from "zod";
import { ValidationError } from "../utils/appError.js";

const TICKER_REGEX = /^[A-Z0-9]{2,10}$/;

const normalizeTicker = (val) =>
  String(val ?? "")
    .trim()
    .toUpperCase()
    .replace(/\.JK$/i, "");

export const watchlistAddBodySchema = z.object({
  symbol: z.preprocess(
    normalizeTicker,
    z
      .string()
      .regex(
        TICKER_REGEX,
        "Format kode saham (symbol) tidak valid. Gunakan 2-10 huruf atau angka (misal: BBCA)."
      )
  ),
});

export const watchlistSymbolParamSchema = z.object({
  symbol: z.preprocess(
    normalizeTicker,
    z
      .string()
      .regex(
        TICKER_REGEX,
        "Format parameter kode saham (symbol) tidak valid."
      )
  ),
});

export const parseWithWatchlistSchema = (schema, payload) => {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join(".") || "symbol",
      message: issue.message,
    }));
    throw new ValidationError(
      details[0]?.message || "Parameter permintaan watchlist tidak valid.",
      details
    );
  }
  return result.data;
};
