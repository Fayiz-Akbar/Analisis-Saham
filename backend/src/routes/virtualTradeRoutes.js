import { Router } from "express";
import * as virtualTradeController from "../controllers/virtualTradeController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = Router();

// Seluruh endpoint transaksi virtual wajib terautentikasi (anti-IDOR berbasis req.user.id)
router.use(authenticateToken);

router.get("/balance", virtualTradeController.getBalance);
router.get("/quote/:symbol", virtualTradeController.getQuote);
router.post("/execute", virtualTradeController.executeTrade);
router.get("/transactions", virtualTradeController.getTransactions);

export default router;
