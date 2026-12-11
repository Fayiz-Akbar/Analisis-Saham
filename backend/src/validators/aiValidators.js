import { z } from "zod";
import { ValidationError } from "../utils/appError.js";

const SAFE_SLUG_OR_ID_REGEX = /^[a-zA-Z0-9_-]{1,140}$/;

const optionalTrimmedString = (maxLength) =>
  z.preprocess(
    (val) => {
      if (val === undefined || val === null) return undefined;
      const str = String(val).trim();
      return str === "" ? undefined : str;
    },
    z.string().max(maxLength).optional()
  );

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

export const askTutorBodySchema = z
  .object({
    question: optionalTrimmedString(1000),
    prompt: optionalTrimmedString(1000),
    lessonId: optionalTrimmedString(140),
    lesson_id: optionalTrimmedString(140),
    lessonSlug: optionalTrimmedString(140),
    module_slug: optionalTrimmedString(140),
    current_module_slug: optionalTrimmedString(140),
    courseSlug: optionalTrimmedString(140),
    moduleId: optionalTrimmedString(140),
    context_text: optionalTrimmedString(2000),
    contextText: optionalTrimmedString(2000),
  })
  .transform((body) => ({
    question: body.question || body.prompt || "",
    lessonId: body.lessonId || body.lesson_id || null,
    lessonSlug:
      body.lessonSlug || body.current_module_slug || body.module_slug || null,
    courseSlug: body.courseSlug || null,
    moduleId: body.moduleId || null,
    contextText: body.context_text || body.contextText || null,
  }))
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
