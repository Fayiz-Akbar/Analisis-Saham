import { Router } from "express";
import { getLatestNews } from "../controllers/newsController.js";

const router = Router();

const publicCache = (maxAgeSec, swrSec = maxAgeSec * 2) => (_req, res, next) => {
  res.set(
    "Cache-Control",
    `public, max-age=${maxAgeSec}, stale-while-revalidate=${swrSec}`
  );
  next();
};

// GET /api/news/latest
router.get("/latest", publicCache(180, 360), getLatestNews);

// GET /api/news
router.get("/", publicCache(180, 360), getLatestNews);

export default router;
