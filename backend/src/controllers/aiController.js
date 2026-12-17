import * as aiTutorService from "../services/aiTutorService.js";
import * as aiFinancialAssistantService from "../services/aiFinancialAssistantService.js";
import { sendSuccess } from "../utils/response.js";
import {
  askTutorBodySchema,
  knowledgeLessonParamSchema,
  knowledgeSearchQuerySchema,
  parseWithAiSchema,
} from "../validators/aiValidators.js";

/**
 * GET /api/ai/knowledge/lessons/:lessonId
 */
export const getLessonKnowledge = async (req, res, next) => {
  try {
    const { lessonId } = parseWithAiSchema(knowledgeLessonParamSchema, req.params || {});
    const data = await aiTutorService.getLlmLessonKnowledge(lessonId);
    return sendSuccess(
      res,
      200,
      "Konteks pengetahuan materi terstruktur berhasil dimuat untuk LLM.",
      data
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/ai/knowledge/search?q={query}&limit={n}
 */
export const searchKnowledge = async (req, res, next) => {
  try {
    const { q, query, limit } = parseWithAiSchema(
      knowledgeSearchQuerySchema,
      req.query || {}
    );
    const data = await aiTutorService.searchLlmKnowledgeChunks(q || query || "", limit);
    return sendSuccess(
      res,
      200,
      "Hasil pencarian chunk pengetahuan LLM berhasil dimuat.",
      data
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/ai/tutor
 */
export const askTutor = async (req, res, next) => {
  try {
    const payload = parseWithAiSchema(askTutorBodySchema, req.body || {});
    const data = await aiTutorService.askAiInvestmentTutor({
      ...payload,
      userId: req.user?.id || null,
      investorProfile: req.user?.investorProfile || "BEGINNER",
    });
    return sendSuccess(
      res,
      200,
      "Respons AI Investment Tutor berhasil disusun.",
      data
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/ai/assistant
 * AI Financial Assistant berbasis 4 Pilar Context Data Bucket (Berita, Fundamental, Dinamika Harga, Pasar)
 */
export const askFinancialAssistant = async (req, res, next) => {
  try {
    const payload = parseWithAiSchema(askTutorBodySchema, req.body || {});
    const resolvedInvestorProfile =
      payload.investorProfile || req.user?.investorProfile || "BEGINNER";
    const data = await aiFinancialAssistantService.askAiFinancialAssistant({
      ...payload,
      userId: req.user?.id || null,
      investorProfile: resolvedInvestorProfile,
    });
    return sendSuccess(
      res,
      200,
      "Respons AI Financial Assistant berhasil disusun.",
      data
    );
  } catch (error) {
    return next(error);
  }
};
