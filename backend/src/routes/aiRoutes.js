import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as cmsLearningService from "../services/cmsLearningService.js";
import { postAiMarketAnalysis } from "../controllers/marketSentimentController.js";
import { optionalAuthenticateToken } from "../middleware/authMiddleware.js";
import { aiTutorRateLimiter } from "../middleware/rateLimitMiddleware.js";

const router = Router();

const aiMacroRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 15,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Batas permintaan sintesis AI tercapai. Silakan coba kembali beberapa menit lagi.",
  },
});

const handleAiError = (res, error, fallback) => {
  if (error instanceof AppError) {
    return sendError(res, error.statusCode, error.message, {
      code: error.code,
      ...(error.details ? { details: error.details } : {}),
    });
  }
  console.error("[AiRoutes Error]:", error);
  return sendError(res, 500, fallback);
};

/**
 * GET /api/ai/knowledge/lessons/:lessonId
 * Mengambil representasi materi terstruktur, plainTextContent, dan RAG chunks (PUBLISHED only)
 */
router.get(
  "/knowledge/lessons/:lessonId",
  optionalAuthenticateToken,
  aiController.getLessonKnowledge
);

/**
 * GET /api/ai/knowledge/search?q={query}&limit={n}
 * Pencarian chunk pengetahuan berbasis heading/section untuk RAG & AI Tutor
 */
router.get(
  "/knowledge/search",
  optionalAuthenticateToken,
  aiController.searchKnowledge
);

/**
 * POST /api/ai/tutor
 * Tanya-Jawab Kontekstual 5 Tahap dengan AI Investment Tutor + Guardrail Non-Finansial + Rate Limiter
 */
router.post(
  "/tutor",
  optionalAuthenticateToken,
  aiTutorRateLimiter,
  aiController.askTutor
);

/**
 * POST /api/ai/market-analysis
 * Sintesis Sentimen Makroekonomi Pasar Harian (IHSG, Bursa Global, Komoditas & Berita)
 */
router.post("/market-analysis", aiMacroRateLimiter, optionalAuthenticateToken, postAiMarketAnalysis);

export default router;
