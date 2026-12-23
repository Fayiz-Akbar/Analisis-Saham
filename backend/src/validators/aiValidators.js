import { z } from "zod";
import { ValidationError } from "../utils/appError.js";

const SAFE_SLUG_OR_ID_REGEX = /^[a-zA-Z0-9_-]{1,140}$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const TICKER_REGEX = /^[A-Z0-9]{2,10}$/;

const optionalTrimmedString = (maxLength) =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null) return undefined;
      const str = String(val).trim();
      return str === "" ? undefined : str;
    },
    z.string().max(maxLength).optional()
  );

const optionalSymbolsArray = z.preprocess((val) => {
  if (!val) return [];
  const rawList = Array.isArray(val) ? val : [val];
  const seen = new Set();
  const out = [];
  for (const item of rawList) {
    const cleaned = String(item ?? "")
      .trim()
      .toUpperCase()
      .replace(/\.JK$/i, "");
    if (cleaned && TICKER_REGEX.test(cleaned) && !seen.has(cleaned)) {
      seen.add(cleaned);
      out.push(cleaned);
      if (out.length >= 4) break;
    }
  }
  return out;
}, z.array(z.string().regex(TICKER_REGEX)).max(4).default([]));

export const knowledgeLessonParamSchema = z.object({
  lessonId: z
    .string({ required_error: "ID atau slug materi wajib diisi." })
    .trim()
    .min(1, "ID atau slug materi wajib diisi.")
    .max(140, "ID atau slug materi terlalu panjang.")
    .regex(SAFE_SLUG_OR_ID_REGEX, "Format ID atau slug materi tidak valid."),
});

export const knowledgeSearchQuerySchema = z.object({
  q: optionalTrimmedString(200),
  query: optionalTrimmedString(200),
  limit: z.preprocess(
    (val) => (val === undefined || val === null || val === "" ? 5 : Number(val)),
    z
      .number({ invalid_type_error: "Parameter limit harus berupa angka." })
      .int("Parameter limit harus berupa bilangan bulat.")
      .min(1, "Parameter limit minimal 1.")
      .max(20, "Parameter limit maksimal 20.")
  ),
});

const optionalInvestorProfile = z.preprocess((val) => {
  if (val === undefined || val === null || val === "") return undefined;
  const upper = String(val).trim().toUpperCase();
  if (["BEGINNER", "PEMULA"].includes(upper)) return "BEGINNER";
  if (["EXPERIENCED", "BERPENGALAMAN", "EXPERT", "MAHIR"].includes(upper)) {
    return "EXPERIENCED";
  }
  return upper;
}, z.enum(["BEGINNER", "EXPERIENCED"]).optional());

export const askTutorBodySchema = z
  .object({
    question: optionalTrimmedString(1000),
    prompt: optionalTrimmedString(1000),
    symbols: optionalSymbolsArray,
    symbol: optionalTrimmedString(16),
    focusMode: optionalTrimmedString(60),
    platform: optionalTrimmedString(60),
    responseStyle: optionalTrimmedString(40),
    model: optionalTrimmedString(40),
    investorProfile: optionalInvestorProfile,
    investor_profile: optionalInvestorProfile,
    lessonId: optionalTrimmedString(140),
    lesson_id: optionalTrimmedString(140),
    lessonSlug: optionalTrimmedString(140),
    module_slug: optionalTrimmedString(140),
    current_module_slug: optionalTrimmedString(140),
    courseSlug: optionalTrimmedString(140),
    moduleId: optionalTrimmedString(140),
    context_text: optionalTrimmedString(2000),
    contextText: optionalTrimmedString(2000),
    threadId: optionalTrimmedString(64),
    autoSaveThread: z.boolean().optional(),
  })
  .transform((body) => {
    const mergedSymbols = [...(body.symbols || [])];
    if (body.symbol) {
      const single = body.symbol.toUpperCase().replace(/\.JK$/i, "");
      if (TICKER_REGEX.test(single) && !mergedSymbols.includes(single)) {
        mergedSymbols.unshift(single);
      }
    }
    return {
      question: body.question || body.prompt || "",
      symbols: mergedSymbols.slice(0, 4),
      focusMode: body.focusMode || body.platform || null,
      responseStyle: body.responseStyle || body.model || null,
      investorProfile: body.investorProfile || body.investor_profile || null,
      lessonId: body.lessonId || body.lesson_id || null,
      lessonSlug:
        body.lessonSlug || body.current_module_slug || body.module_slug || null,
      courseSlug: body.courseSlug || null,
      moduleId: body.moduleId || null,
      contextText: body.context_text || body.contextText || null,
      threadId: body.threadId && UUID_REGEX.test(body.threadId) ? body.threadId : null,
      autoSaveThread: Boolean(body.autoSaveThread),
    };
  })
  .superRefine((data, ctx) => {
    if (!data.question || data.question.length < 3) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["question"],
        message: "Pertanyaan untuk AI Investment Tutor minimal 3 karakter.",
      });
    }
    if (data.question.length > 1000) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["question"],
        message: "Pertanyaan untuk AI Investment Tutor maksimal 1.000 karakter.",
      });
    }
    if (data.lessonId && !SAFE_SLUG_OR_ID_REGEX.test(data.lessonId)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["lessonId"],
        message: "Format lessonId tidak valid.",
      });
    }
    if (data.lessonSlug && !SAFE_SLUG_OR_ID_REGEX.test(data.lessonSlug)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["current_module_slug"],
        message: "Format slug modul atau materi tidak valid.",
      });
    }
  });

export const threadIdParamSchema = z.object({
  threadId: z
    .string({ required_error: "ID percakapan wajib diisi." })
    .trim()
    .regex(UUID_REGEX, "Format ID percakapan tidak valid."),
});

export const createThreadBodySchema = z.object({
  title: optionalTrimmedString(120),
  contextSymbols: optionalSymbolsArray,
});

export const updateThreadBodySchema = z.object({
  title: optionalTrimmedString(120),
  isPinned: z.boolean().optional(),
  contextSymbols: z.array(z.string().trim().min(2).max(16)).max(4).optional(),
});

export const parseWithAiSchema = (schema, payload) => {
  const result = schema.safeParse(payload);
  if (!result.success) {
    const details = result.error.issues.map((issue) => ({
      field: issue.path.join(".") || "body",
      message: issue.message,
    }));
    throw new ValidationError(
      details[0]?.message || "Data permintaan AI Tutor tidak valid.",
      details
    );
  }
  return result.data;
};
