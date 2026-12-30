import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as aiController from "../controllers/aiController.js";
import { postAiMarketAnalysis } from "../controllers/marketSentimentController.js";
import {
  authenticateToken,
  optionalAuthenticateToken,
} from "../middleware/authMiddleware.js";
import {
  aiAssistantRateLimiter,
  aiTutorRateLimiter,
} from "../middleware/rateLimitMiddleware.js";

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
 * POST /api/ai/assistant
 * AI Financial Assistant berbasis 4 Pilar Context Data Bucket (wajib autentikasi JWT)
 */
router.post(
  "/assistant",
  authenticateToken,
  aiAssistantRateLimiter,
  aiController.askFinancialAssistant
);

/**
 * CRUD Riwayat Percakapan AI Financial Assistant per Akun (PostgreSQL, wajib JWT)
 */
router.get(
  "/assistant/threads",
  authenticateToken,
  aiController.listAssistantThreads
);
router.post(
  "/assistant/threads",
  authenticateToken,
  aiController.createAssistantThread
);
router.patch(
  "/assistant/threads/:threadId",
  authenticateToken,
  aiController.updateAssistantThread
);
router.delete(
  "/assistant/threads/:threadId",
  authenticateToken,
  aiController.deleteAssistantThread
);

/**
 * POST /api/ai/market-analysis
 * Sintesis Sentimen Makroekonomi Pasar Harian (IHSG, Bursa Global, Komoditas & Berita)
 */
router.post("/market-analysis", aiMacroRateLimiter, optionalAuthenticateToken, postAiMarketAnalysis);

export default router;
