import { z } from "zod";

export const VALID_MARKET_PERIODS = ["1d", "1w", "1m", "3m", "6m", "1y"];
export const VALID_DOMESTIC_INDICES = ["IHSG", "IDX80", "^JKSE", "IDX80.JK"];

export const marketSentimentQuerySchema = z.object({
  period: z
    .string()
    .trim()
    .toLowerCase()
    .refine((v) => VALID_MARKET_PERIODS.includes(v), {
      message: "Periode grafik tidak valid (gunakan 1d, 1w, 1m, 3m, 6m, atau 1y).",
    })
    .optional()
    .default("1m"),
  index: z
    .string()
    .trim()
    .toUpperCase()
    .refine((v) => VALID_DOMESTIC_INDICES.includes(v), {
      message: "Simbol indeks domestik tidak valid (gunakan IHSG atau IDX80).",
    })
    .optional()
    .default("IDX80"),
  refresh: z.enum(["true", "false", "1", "0"]).optional(),
});

export const aiMarketAnalysisBodySchema = z.object({
  query: z
    .string({ invalid_type_error: "Fokus pertanyaan harus berupa teks." })
    .trim()
    .max(300, "Fokus pertanyaan maksimal 300 karakter.")
    .optional(),
  focus: z
    .string({ invalid_type_error: "Fokus analisis harus berupa teks." })
    .trim()
    .max(300, "Fokus analisis maksimal 300 karakter.")
    .optional(),
});
