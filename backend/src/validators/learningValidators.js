import { z } from "zod";

export const LEARNING_LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];
export const LESSON_PROGRESS_STATUSES = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"];
export const QUIZ_OPTION_KEYS = ["A", "B", "C", "D"];
const SAFE_ID_OR_SLUG_REGEX = /^[a-zA-Z0-9-]+$/;

export const uuidIdParamSchema = z.object({
  id: z.string().uuid("Format ID tidak valid (UUID)"),
});

export const idOrSlugParamSchema = z.object({
  idOrSlug: z
    .string()
    .trim()
    .min(1, "Parameter idOrSlug wajib diisi")
    .max(200, "Parameter idOrSlug maksimal 200 karakter")
    .regex(SAFE_ID_OR_SLUG_REGEX, "Format ID atau slug tidak valid"),
});

export const courseIdParamSchema = z.object({
  courseId: z
    .string()
    .trim()
    .min(1, "Parameter courseId wajib diisi")
    .max(200, "Parameter courseId maksimal 200 karakter")
    .regex(SAFE_ID_OR_SLUG_REGEX, "Format courseId tidak valid"),
});

export const catalogQuerySchema = z.object({
  level: z.enum(LEARNING_LEVELS).optional(),
  search: z.string().trim().max(120, "Kata kunci pencarian maksimal 120 karakter").optional(),
  page: z.coerce.number().int().min(1).max(1000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const lessonProgressBodySchema = z
  .object({
    status: z.enum(LESSON_PROGRESS_STATUSES).optional(),
    completed: z.boolean().optional(),
    progressPercent: z.coerce.number().min(0).max(100).optional(),
  })
  .transform((val) => {
    let status = val.status;
    if (!status) {
      if (val.completed === true) status = "COMPLETED";
      else if (val.completed === false) status = "IN_PROGRESS";
      else status = "COMPLETED";
    }

    const defaultPercent =
      status === "COMPLETED" ? 100 : status === "NOT_STARTED" ? 0 : 50;
    const progressPercent =
      status === "COMPLETED"
        ? 100
        : status === "NOT_STARTED"
          ? 0
          : Math.round(val.progressPercent ?? defaultPercent);

    return { status, progressPercent };
  });

export const moduleProgressBodySchema = z
  .object({
    completed: z.boolean().optional(),
    status: z.enum(LESSON_PROGRESS_STATUSES).optional(),
  })
  .transform((val) => {
    if (typeof val.completed === "boolean") {
      return { completed: val.completed };
    }
    if (val.status) {
      return { completed: val.status === "COMPLETED" };
    }
    return { completed: true };
  });

export const notesQuerySchema = z.object({
  lessonId: z.string().uuid("Format lessonId tidak valid (UUID)").optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export const createNoteBodySchema = z.object({
  lessonId: z.string().uuid("Format lessonId tidak valid (UUID)"),
  title: z.string().trim().max(200, "Judul catatan maksimal 200 karakter").optional(),
  content: z
    .string({ required_error: "Isi catatan belajar wajib diisi" })
    .trim()
    .min(1, "Isi catatan belajar tidak boleh kosong")
    .max(10000, "Isi catatan belajar maksimal 10.000 karakter"),
});

export const updateNoteBodySchema = z
  .object({
    title: z.string().trim().max(200, "Judul catatan maksimal 200 karakter").optional(),
    content: z
      .string()
      .trim()
      .min(1, "Isi catatan belajar tidak boleh kosong")
      .max(10000, "Isi catatan belajar maksimal 10.000 karakter")
      .optional(),
  })
  .refine((data) => data.title !== undefined || data.content !== undefined, {
    message: "Minimal satu kolom (title atau content) wajib diisi untuk diperbarui",
  });

export const quizQuerySchema = z.object({
  shuffle: z
    .preprocess(
      (v) => (v === undefined ? true : v === "false" || v === false ? false : true),
      z.boolean()
    )
    .default(true),
});

export const quizAttemptsQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(20).default(10),
});

export const submitQuizBodySchema = z.object({
  answers: z
    .array(
      z
        .object({
          questionId: z.string().uuid("Format questionId tidak valid (UUID)").optional(),
          question_id: z.string().uuid("Format question_id tidak valid (UUID)").optional(),
          selectedKey: z.enum(QUIZ_OPTION_KEYS).optional(),
          selectedOption: z.enum(QUIZ_OPTION_KEYS).optional(),
          selected_key: z.enum(QUIZ_OPTION_KEYS).optional(),
        })
        .refine(
          (item) => Boolean(item.questionId || item.question_id),
          "Setiap jawaban harus menyertakan questionId"
        )
        .refine(
          (item) => Boolean(item.selectedKey || item.selectedOption || item.selected_key),
          "Setiap butir soal wajib memiliki pilihan jawaban (A, B, C, atau D)"
        )
        .transform((item) => ({
          questionId: item.questionId || item.question_id,
          selectedKey: item.selectedKey || item.selectedOption || item.selected_key,
        }))
    )
    .min(1, "Minimal satu jawaban kuis wajib dikirimkan")
    .max(100, "Maksimal 100 jawaban dalam satu pengiriman kuis"),
});
