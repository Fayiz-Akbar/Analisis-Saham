import * as aiTutorService from "../services/aiTutorService.js";
import * as aiFinancialAssistantService from "../services/aiFinancialAssistantService.js";
import * as aiChatThreadService from "../services/aiChatThreadService.js";
import { sendSuccess } from "../utils/response.js";
import {
  askTutorBodySchema,
  createThreadBodySchema,
  knowledgeLessonParamSchema,
  knowledgeSearchQuerySchema,
  parseWithAiSchema,
  threadIdParamSchema,
  updateThreadBodySchema,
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
 * AI Financial Assistant berbasis 4 Pilar Context Data Bucket (wajib JWT)
 * Mendukung penyimpanan otomatis ke riwayat thread PostgreSQL (threadId / autoSaveThread)
 */
export const askFinancialAssistant = async (req, res, next) => {
  try {
    const payload = parseWithAiSchema(askTutorBodySchema, req.body || {});
    const resolvedInvestorProfile =
      payload.investorProfile || req.user?.investorProfile || "BEGINNER";
    const data = await aiFinancialAssistantService.askAiFinancialAssistant({
      ...payload,
      userId: req.user.id,
      investorProfile: resolvedInvestorProfile,
    });

    let thread = null;
    if (payload.threadId || payload.autoSaveThread) {
      const pillars = Array.isArray(data?.context?.activePillars)
        ? data.context.activePillars.map((p) => ({ heading: p }))
        : [];
      const stocksAnalyzed = Array.isArray(data?.context?.stocksAnalyzed)
        ? data.context.stocksAnalyzed
        : [];
      const assistantMessage = {
        id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: "assistant",
        text: data?.answer || "",
        sources: pillars,
        stocksAnalyzed,
        disclaimer: data?.disclaimer || null,
        source: data?.source || null,
        model: data?.model || null,
        guardrailTriggered: Boolean(data?.guardrailTriggered),
        trace: Array.isArray(data?.trace) ? data.trace : [],
        widgets: Array.isArray(data?.widgets) ? data.widgets : [],
        createdAt: new Date().toISOString(),
      };
      thread = await aiChatThreadService.appendExchangeToThread(req.user.id, {
        threadId: payload.threadId,
        question: payload.question,
        contextSymbols: payload.symbols,
        resolvedSymbols: stocksAnalyzed.map((s) => s.symbol).filter(Boolean),
        assistantMessage,
      });
    }

    return sendSuccess(
      res,
      200,
      "Respons AI Financial Assistant berhasil disusun.",
      thread ? { ...data, thread } : data
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/ai/assistant/threads
 */
export const listAssistantThreads = async (req, res, next) => {
  try {
    const threads = await aiChatThreadService.listUserThreads(req.user.id);
    return sendSuccess(
      res,
      200,
      "Riwayat percakapan AI Financial Assistant berhasil dimuat.",
      { threads }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/ai/assistant/threads
 */
export const createAssistantThread = async (req, res, next) => {
  try {
    const payload = parseWithAiSchema(createThreadBodySchema, req.body || {});
    const thread = await aiChatThreadService.createUserThread(req.user.id, payload);
    return sendSuccess(
      res,
      201,
      "Percakapan baru berhasil dibuat.",
      { thread }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/ai/assistant/threads/:threadId
 */
export const updateAssistantThread = async (req, res, next) => {
  try {
    const { threadId } = parseWithAiSchema(threadIdParamSchema, req.params || {});
    const payload = parseWithAiSchema(updateThreadBodySchema, req.body || {});
    const thread = await aiChatThreadService.updateUserThread(
      req.user.id,
      threadId,
      payload
    );
    return sendSuccess(
      res,
      200,
      "Percakapan berhasil diperbarui.",
      { thread }
    );
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/ai/assistant/threads/:threadId
 */
export const deleteAssistantThread = async (req, res, next) => {
  try {
    const { threadId } = parseWithAiSchema(threadIdParamSchema, req.params || {});
    const result = await aiChatThreadService.deleteUserThread(req.user.id, threadId);
    return sendSuccess(
      res,
      200,
      "Percakapan berhasil dihapus.",
      result
    );
  } catch (error) {
    return next(error);
  }
};
