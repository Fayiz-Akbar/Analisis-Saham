import {
  aiMarketAnalysisBodySchema,
  marketSentimentQuerySchema,
} from "../validators/marketSentimentValidators.js";
import {
  analyzeMacroMarketSentiment,
  getMarketSentimentDashboard,
} from "../services/marketSentimentService.js";
import { AppError } from "../utils/appError.js";
import { sendError, sendSuccess } from "../utils/response.js";

/**
 * GET /api/stocks/market-sentiment
 * Data makroekonomi IHSG/IDX80, bursa global, komoditas strategis, rotasi sektor, top movers & berita kredibel.
 */
export const getMarketSentiment = async (req, res) => {
  const parsed = marketSentimentQuerySchema.safeParse(req.query || {});
  if (!parsed.success) {
    return sendError(
      res,
      400,
      parsed.error.issues[0]?.message || "Parameter permintaan Market & Sentiment tidak valid.",
      { code: "VALIDATION_ERROR" }
    );
  }

  try {
    const { period, index, refresh } = parsed.data;
    const forceRefresh = refresh === "true" || refresh === "1";
    const data = await getMarketSentimentDashboard({ period, index, forceRefresh });

    res.set("Cache-Control", "public, max-age=45, stale-while-revalidate=180");
    return sendSuccess(res, 200, "Data sentimen dan pasar berhasil diambil.", data);
  } catch (error) {
    if (error instanceof AppError) {
      return sendError(res, error.statusCode, error.message, {
        code: error.code,
        ...(error.details ? { details: error.details } : {}),
      });
    }
    console.error("[MarketSentimentController.getMarketSentiment]:", error);
    return sendError(res, 500, "Gagal memuat ringkasan pasar dan sentimen saat ini.");
  }
};

/**
 * POST /api/ai/market-analysis
 * Sintesis sentimen makroekonomi harian berbasis konteks aktual (Gemini + fallback deterministik).
 */
export const postAiMarketAnalysis = async (req, res) => {
  const parsed = aiMarketAnalysisBodySchema.safeParse(req.body || {});
  if (!parsed.success) {
    return sendError(
      res,
      400,
      parsed.error.issues[0]?.message || "Input fokus analisis pasar tidak valid.",
      { code: "VALIDATION_ERROR" }
    );
  }

  try {
    const focus = parsed.data.focus || parsed.data.query || "";
    const result = await analyzeMacroMarketSentiment({ focus });
    return sendSuccess(res, 200, "Sintesis sentimen pasar berhasil disusun.", result);
  } catch (error) {
    if (error instanceof AppError) {
      return sendError(res, error.statusCode, error.message, {
        code: error.code,
        ...(error.details ? { details: error.details } : {}),
      });
    }
    console.error("[MarketSentimentController.postAiMarketAnalysis]:", error);
    return sendError(res, 500, "Gagal menyusun analisis sentimen pasar saat ini.");
  }
};
