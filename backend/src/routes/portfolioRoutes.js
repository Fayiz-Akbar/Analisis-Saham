import { Router } from "express";
import * as portfolioController from "../controllers/portfolioController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = Router();

router.use(authenticateToken);

router.get("/summary", portfolioController.getSummary);
router.get("/holdings", portfolioController.getHoldings);
router.get("/history", portfolioController.getHistory);

export default router;
