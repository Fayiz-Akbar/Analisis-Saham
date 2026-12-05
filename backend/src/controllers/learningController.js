import { ensureCmsHierarchyInitialized } from "../services/cmsLearningService.js";
import * as quizEvaluationService from "../services/quizEvaluationService.js";
import * as userLearningService from "../services/userLearningService.js";
import { NotFoundError, ValidationError, formatZodIssues } from "../utils/appError.js";
import { sendSuccess } from "../utils/response.js";
import {
  catalogQuerySchema,
  courseIdParamSchema,
  createNoteBodySchema,
  idOrSlugParamSchema,
  lessonProgressBodySchema,
  moduleProgressBodySchema,
  notesQuerySchema,
  quizAttemptsQuerySchema,
  quizQuerySchema,
  submitQuizBodySchema,
  updateNoteBodySchema,
  uuidIdParamSchema,
} from "../validators/learningValidators.js";

const parseWithSchema = (schema, data) => {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new ValidationError("Validasi permintaan gagal.", formatZodIssues(result.error));
  }
  return result.data;
};

export const getCatalog = async (req, res, next) => {
  try {
    await ensureCmsHierarchyInitialized();
    const query = parseWithSchema(catalogQuerySchema, req.query || {});
    const data = await userLearningService.getPublicLearningCatalog(
      req.user?.id || null,
      { level: query.level, search: query.search }
    );
    return sendSuccess(res, 200, "Katalog materi pembelajaran berhasil dimuat.", data);
  } catch (error) {
    return next(error);
  }
};

export const getCourseLessons = async (req, res, next) => {
  try {
    await ensureCmsHierarchyInitialized();
    const { courseId } = parseWithSchema(courseIdParamSchema, req.params);
    const catalog = await userLearningService.getPublicLearningCatalog(req.user?.id || null);
    const course = catalog.courses.find(
      (c) => c.id === courseId || c.slug === courseId
    );
    if (!course) {
      throw new NotFoundError("Course tidak ditemukan.");
    }
    const lessons = course.modules.flatMap((m) => m.lessons);
    return sendSuccess(res, 200, "Daftar materi pada course berhasil dimuat.", {
      course,
      lessons,
    });
  } catch (error) {
    return next(error);
  }
};

export const getModules = async (req, res, next) => {
  try {
    await ensureCmsHierarchyInitialized();
    const query = parseWithSchema(catalogQuerySchema, req.query || {});
    const result = await userLearningService.getPublishedModulesCatalog(
      req.user?.id || null,
      query
    );
    return sendSuccess(
      res,
      200,
      "Katalog modul kurikulum 3 level berhasil dimuat.",
      {
        modules: result.modules,
        levelsSummary: result.levelsSummary,
        overallProgress: result.overallProgress,
      },
      { pagination: result.pagination }
    );
  } catch (error) {
    return next(error);
  }
};

export const getModuleDetail = async (req, res, next) => {
  try {
    await ensureCmsHierarchyInitialized();
    const { idOrSlug } = parseWithSchema(idOrSlugParamSchema, req.params);
    const data = await userLearningService.getPublicModuleDetail(
      idOrSlug,
      req.user?.id || null
    );
    return sendSuccess(res, 200, "Detail modul pembelajaran berhasil dimuat.", data);
  } catch (error) {
    return next(error);
  }
};

export const getLessonDetail = async (req, res, next) => {
  try {
    await ensureCmsHierarchyInitialized();
    const { idOrSlug } = parseWithSchema(idOrSlugParamSchema, req.params);
    const data = await userLearningService.getPublicLessonDetail(
      idOrSlug,
      req.user?.id || null
    );
    return sendSuccess(res, 200, "Detail materi pembelajaran berhasil dimuat.", data);
  } catch (error) {
    return next(error);
  }
};

export const updateLessonProgress = async (req, res, next) => {
  try {
    const { id } = parseWithSchema(uuidIdParamSchema, req.params);
    const body = parseWithSchema(lessonProgressBodySchema, req.body || {});
    const result = await userLearningService.updateUserLessonProgress(
      req.user.id,
      id,
      body
    );
    return sendSuccess(res, 200, "Progres pembelajaran berhasil diperbarui.", result);
  } catch (error) {
    return next(error);
  }
};

export const updateModuleProgress = async (req, res, next) => {
  try {
    const { id } = parseWithSchema(uuidIdParamSchema, req.params);
    const body = parseWithSchema(moduleProgressBodySchema, req.body || {});
    const result = await userLearningService.updateUserModuleProgress(
      req.user.id,
      id,
      body
    );
    return sendSuccess(res, 200, "Progres modul pembelajaran berhasil diperbarui.", result);
  } catch (error) {
    return next(error);
  }
};

export const getNotes = async (req, res, next) => {
  try {
    const query = parseWithSchema(notesQuerySchema, req.query || {});
    const notes = await userLearningService.getUserLearningNotes(req.user.id, query);
    return sendSuccess(res, 200, "Daftar catatan belajar berhasil dimuat.", { notes });
  } catch (error) {
    return next(error);
  }
};

export const createNote = async (req, res, next) => {
  try {
    const body = parseWithSchema(createNoteBodySchema, req.body || {});
    const note = await userLearningService.createUserLearningNote(req.user.id, body);
    return sendSuccess(res, 201, "Catatan belajar berhasil disimpan.", { note });
  } catch (error) {
    return next(error);
  }
};

export const updateNote = async (req, res, next) => {
  try {
    const { id } = parseWithSchema(uuidIdParamSchema, req.params);
    const body = parseWithSchema(updateNoteBodySchema, req.body || {});
    const note = await userLearningService.updateUserLearningNote(req.user.id, id, body);
    return sendSuccess(res, 200, "Catatan belajar berhasil diperbarui.", { note });
  } catch (error) {
    return next(error);
  }
};

export const deleteNote = async (req, res, next) => {
  try {
    const { id } = parseWithSchema(uuidIdParamSchema, req.params);
    const deleted = await userLearningService.deleteUserLearningNote(req.user.id, id);
    return sendSuccess(res, 200, "Catatan belajar berhasil dihapus.", { deleted });
  } catch (error) {
    return next(error);
  }
};

export const getModuleQuiz = async (req, res, next) => {
  try {
    const { id } = parseWithSchema(uuidIdParamSchema, req.params);
    const { shuffle } = parseWithSchema(quizQuerySchema, req.query || {});
    const data = await quizEvaluationService.getModuleQuizForUser(
      id,
      req.user?.id || null,
      { shuffle }
    );
    return sendSuccess(res, 200, "Instrumen kuis evaluasi berhasil dimuat.", data);
  } catch (error) {
    return next(error);
  }
};

export const submitModuleQuiz = async (req, res, next) => {
  try {
    const { id } = parseWithSchema(uuidIdParamSchema, req.params);
    const { answers } = parseWithSchema(submitQuizBodySchema, req.body || {});
    const data = await quizEvaluationService.submitModuleQuizForUser(
      req.user?.id || null,
      id,
      answers
    );
    return sendSuccess(res, 200, "Evaluasi kuis berhasil diproses.", data);
  } catch (error) {
    return next(error);
  }
};

export const getModuleQuizAttempts = async (req, res, next) => {
  try {
    const { id } = parseWithSchema(uuidIdParamSchema, req.params);
    const { limit } = parseWithSchema(quizAttemptsQuerySchema, req.query || {});
    const data = await quizEvaluationService.getModuleQuizAttemptsForUser(
      req.user.id,
      id,
      { limit }
    );
    return sendSuccess(res, 200, "Riwayat percobaan kuis berhasil dimuat.", data);
  } catch (error) {
    return next(error);
  }
};
