import { z } from "zod";
import { ValidationError } from "../utils/appError.js";

const TICKER_REGEX = /^[A-Z0-9]{2,10}$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const normalizedSymbol = z
  .string({ required_error: "Kode saham (symbol) wajib diisi." })
  .trim()
  .toUpperCase()
  .regex(TICKER_REGEX, "Format kode saham BEI tidak valid (contoh: BBCA, BBRI, TLKM).");

export const historicalSimBodySchema = z
  .object({
    symbol: normalizedSymbol,
    initial_capital: z.union([z.number(), z.string()]).optional(),
    initialCapital: z.union([z.number(), z.string()]).optional(),
    start_date: z.string().optional(),
    startDate: z.string().optional(),
    end_date: z.string().optional(),
    endDate: z.string().optional(),
  })
  .transform((body) => ({
    symbol: body.symbol,
    initialCapital: Number(body.initial_capital ?? body.initialCapital),
    startDate: String(body.start_date ?? body.startDate ?? "").trim(),
    endDate: String(body.end_date ?? body.endDate ?? "").trim(),
  }))
  .superRefine((data, ctx) => {
    if (!Number.isFinite(data.initialCapital) || data.initialCapital < 100_000) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["initial_capital"],
        message: "Modal awal simulasi minimal Rp 100.000.",
      });
    }
    if (!ISO_DATE_REGEX.test(data.startDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["start_date"],
        message: "Format start_date harus YYYY-MM-DD.",
      });
    }
    if (!ISO_DATE_REGEX.test(data.endDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end_date"],
        message: "Format end_date harus YYYY-MM-DD.",
      });
    }
    if (
      ISO_DATE_REGEX.test(data.startDate) &&
      ISO_DATE_REGEX.test(data.endDate) &&
      data.startDate >= data.endDate
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["end_date"],
        message: "Tanggal akhir harus lebih besar daripada tanggal mulai.",
      });
    }
  });

export const dcaSimBodySchema = z
  .object({
    symbol: normalizedSymbol,
    monthly_amount: z.union([z.number(), z.string()]).optional(),
    monthlyAmount: z.union([z.number(), z.string()]).optional(),
    period_months: z.union([z.number(), z.string()]).optional(),
    periodMonths: z.union([z.number(), z.string()]).optional(),
    execution_day: z.union([z.number(), z.string()]).optional(),
    executionDay: z.union([z.number(), z.string()]).optional(),
  })
  .transform((body) => ({
    symbol: body.symbol,
    monthlyAmount: Number(body.monthly_amount ?? body.monthlyAmount),
    periodMonths: Number(body.period_months ?? body.periodMonths ?? 12),
    executionDay: Number(body.execution_day ?? body.executionDay ?? 1),
  }))
  .superRefine((data, ctx) => {
    if (!Number.isFinite(data.monthlyAmount) || data.monthlyAmount < 50_000) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["monthly_amount"],
        message: "Budget bulanan DCA minimal Rp 50.000.",
      });
    }
    if (
      !Number.isInteger(data.periodMonths) ||
      data.periodMonths < 2 ||
      data.periodMonths > 60
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["period_months"],
        message: "Durasi simulasi harus antara 2 hingga 60 bulan.",
      });
    }
    if (
      !Number.isInteger(data.executionDay) ||
      data.executionDay < 1 ||
      data.executionDay > 28
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["execution_day"],
        message: "Tanggal eksekusi bulanan harus antara tanggal 1 sampai 28.",
      });
    }
  });

export const parseWithSimulationSchema = (schema, payload) => {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));
    throw new ValidationError(
      details[0]?.message || "Parameter simulasi tidak valid.",
      details
    );
  }
  return result.data;
};
