import { Router } from "express";
import * as simulationController from "../controllers/simulationController.js";
import { optionalAuthenticateToken } from "../middleware/authMiddleware.js";

const router = Router();

router.post(
  "/historical",
  optionalAuthenticateToken,
  simulationController.postHistoricalSimulation
);
router.post(
  "/dca",
  optionalAuthenticateToken,
  simulationController.postDcaSimulation
);

export default router;
