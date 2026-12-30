import { Router } from "express";
import * as learningController from "../controllers/learningController.js";
import {
  authenticateToken,
  optionalAuthenticateToken,
} from "../middleware/authMiddleware.js";

const router = Router();

// Katalog kurikulum publik 3 level (hanya metadata daftar modul, tanpa isi materi)
router.get("/", optionalAuthenticateToken, learningController.getCatalog);
router.get("/courses", optionalAuthenticateToken, learningController.getCatalog);
router.get(
  "/courses/:courseId/lessons",
  optionalAuthenticateToken,
  learningController.getCourseLessons
);
router.get("/modules", optionalAuthenticateToken, learningController.getModules);

// Akses isi materi, progres sesi belajar, kuis, dan catatan belajar WAJIB login
router.post(
  "/modules/:id/progress",
  authenticateToken,
  learningController.updateModuleProgress
);
router.get(
  "/modules/:id/quiz",
  authenticateToken,
  learningController.getModuleQuiz
);
router.post(
  "/modules/:id/quiz/submit",
  authenticateToken,
  learningController.submitModuleQuiz
);
router.get(
  "/modules/:id/quiz/attempts",
  authenticateToken,
  learningController.getModuleQuizAttempts
);
router.get(
  "/modules/:idOrSlug",
  authenticateToken,
  learningController.getModuleDetail
);

router.get(
  "/lessons/:idOrSlug",
  optionalAuthenticateToken,
  learningController.getLessonDetail
);
router.get(
  "/lessons/:idOrSlug/content",
  optionalAuthenticateToken,
  learningController.getLessonDetail
);
router.post(
  "/lessons/:id/progress",
  authenticateToken,
  learningController.updateLessonProgress
);

router.get("/notes", authenticateToken, learningController.getNotes);
router.post("/notes", authenticateToken, learningController.createNote);
router.put("/notes/:id", authenticateToken, learningController.updateNote);
router.delete("/notes/:id", authenticateToken, learningController.deleteNote);

export default router;
