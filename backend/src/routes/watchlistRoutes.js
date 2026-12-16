import { Router } from "express";
import * as watchlistController from "../controllers/watchlistController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateToken);

router.get("/", watchlistController.getWatchlist);
router.post("/", watchlistController.addWatchlistStock);
router.delete("/:symbol", watchlistController.removeWatchlistStock);

export default router;
