import { Router } from "express";
import { register, login, adminLogin, getProfile, updateProfile, changePassword } from "../controllers/authController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = Router();

// Public routes
router.post("/register", register);
router.post("/login", login);
router.post("/admin/login", adminLogin);

// Protected routes (requires Bearer JWT)
router.get("/me", authenticateToken, getProfile);
router.patch("/me", authenticateToken, updateProfile);
router.patch("/password", authenticateToken, changePassword);

export default router;
