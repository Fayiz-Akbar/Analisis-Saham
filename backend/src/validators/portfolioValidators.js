import { z } from "zod";
import { ValidationError } from "../utils/appError.js";

const TICKER_REGEX = /^[A-Z0-9]{2,10}$/;

export const portfolioHistoryQuerySchema = z.object({
  type: z.preprocess(
    (val) => {
      if (val === undefined || val === null || String(val).trim() === "") return "ALL";
      return String(val).trim().toUpperCase();
    },
    z.enum(["ALL", "BUY", "SELL"], {
      errorMap: () => ({ message: "Filter tipe transaksi harus ALL, BUY, atau SELL." }),
    })
  ),
  symbol: z.preprocess(
    (val) => {
      if (val === undefined || val === null || String(val).trim() === "") return undefined;
      return String(val).trim().toUpperCase();
    },
    z.string().regex(TICKER_REGEX, "Format kode saham tidak valid.").optional()
  ),
  page: z.preprocess(
    (val) => (val === undefined || val === null || val === "" ? 1 : Number(val)),
    z.number().int().min(1).max(1000)
  ),
  limit: z.preprocess(
    (val) => (val === undefined || val === null || val === "" ? 15 : Number(val)),
    z.number().int().min(1).max(50)
  ),
});

export const parseWithPortfolioSchema = (schema, payload) => {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join(".") || "query",
      message: issue.message,
    }));
    throw new ValidationError(
      details[0]?.message || "Parameter permintaan portofolio tidak valid.",
      details
    );
  }
  return result.data;
};
