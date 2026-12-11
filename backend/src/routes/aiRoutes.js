import { Router } from "express";
import * as aiController from "../controllers/aiController.js";
import { optionalAuthenticateToken } from "../middleware/authMiddleware.js";
import { aiTutorRateLimiter } from "../middleware/rateLimitMiddleware.js";

const router = Router();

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

export default router;
