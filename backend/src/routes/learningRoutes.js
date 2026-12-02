import { Router } from "express";
import * as learningController from "../controllers/learningController.js";
import {
  authenticateToken,
  optionalAuthenticateToken,
} from "../middleware/authMiddleware.js";

const router = Router();

// Katalog kurikulum terstruktur (Courses -> Modules -> Lessons)
router.get("/", optionalAuthenticateToken, learningController.getCatalog);
router.get("/courses", optionalAuthenticateToken, learningController.getCatalog);
router.get(
  "/courses/:courseId/lessons",
  optionalAuthenticateToken,
  learningController.getCourseLessons
);

// Katalog & progres modul 3 tingkat (KF-02, KF-03)
router.get("/modules", optionalAuthenticateToken, learningController.getModules);
router.post(
  "/modules/:id/progress",
  authenticateToken,
  learningController.updateModuleProgress
);
router.get(
  "/modules/:id/quiz",
  optionalAuthenticateToken,
  learningController.getModuleQuiz
);
router.post(
  "/modules/:id/quiz/submit",
  optionalAuthenticateToken,
  learningController.submitModuleQuiz
);
router.get(
  "/modules/:idOrSlug",
  optionalAuthenticateToken,
  learningController.getModuleDetail
);

// Reader artikel/lesson & pelacakan progres per materi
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

// Catatan belajar pengguna (Study Notes - private per userId)
router.get("/notes", authenticateToken, learningController.getNotes);
router.post("/notes", authenticateToken, learningController.createNote);
router.put("/notes/:id", authenticateToken, learningController.updateNote);
router.delete("/notes/:id", authenticateToken, learningController.deleteNote);

export default router;
