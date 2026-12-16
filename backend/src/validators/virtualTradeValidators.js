import { z } from "zod";
import { ValidationError } from "../utils/appError.js";

const TICKER_REGEX = /^[A-Z0-9]{2,10}$/;

const normalizedSymbolSchema = z
  .string({ required_error: "Kode saham (symbol) wajib diisi." })
  .trim()
  .toUpperCase()
  .regex(TICKER_REGEX, "Format kode saham BEI tidak valid (contoh: BBCA, BBRI, TLKM).");

export const quoteSymbolParamSchema = z.object({
  symbol: normalizedSymbolSchema,
});

export const executeVirtualTradeBodySchema = z.object({
  symbol: normalizedSymbolSchema,
  transactionType: z.preprocess(
    (val) => (typeof val === "string" ? val.trim().toUpperCase() : val),
    z.enum(["BUY", "SELL"], {
      errorMap: () => ({ message: "Tipe transaksi harus BUY atau SELL." }),
    })
  ),
  lots: z.preprocess(
    (val) => (typeof val === "string" && val.trim() !== "" ? Number(val) : val),
    z
      .number({
        required_error: "Jumlah lot wajib diisi.",
        invalid_type_error: "Jumlah lot harus berupa bilangan bulat.",
      })
      .int("Jumlah lot wajib berupa bilangan bulat penuh (1 lot = 100 lembar).")
      .min(1, "Minimal transaksi adalah 1 lot (100 lembar saham).")
      .max(100_000, "Maksimal transaksi per order adalah 100.000 lot.")
  ),
});

export const virtualTransactionsQuerySchema = z.object({
  symbol: z.preprocess(
    (val) => {
      if (val === undefined || val === null || String(val).trim() === "") return undefined;
      return String(val).trim().toUpperCase();
    },
    z.string().regex(TICKER_REGEX, "Filter kode saham tidak valid.").optional()
  ),
  page: z.preprocess(
    (val) => (val === undefined || val === null || val === "" ? 1 : Number(val)),
    z.number().int().min(1).max(1000)
  ),
  limit: z.preprocess(
    (val) => (val === undefined || val === null || val === "" ? 20 : Number(val)),
    z.number().int().min(1).max(50)
  ),
});

export const parseWithVirtualTradeSchema = (schema, payload) => {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));
    throw new ValidationError(
      details[0]?.message || "Data transaksi virtual tidak valid.",
      details
    );
  }
  return result.data;
};
