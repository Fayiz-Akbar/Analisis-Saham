import jwt from "jsonwebtoken";
import prisma from "../lib/prisma.js";
import { sendError } from "../utils/response.js";
import { getJwtSecret, JWT_SIGN_ALGORITHM } from "../config/securityConfig.js";

export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendError(res, 401, "Akses ditolak. Token otorisasi tidak ditemukan.");
    }

    const token = authHeader.split(" ")[1];
    const secret = getJwtSecret();

    const decoded = jwt.verify(token, secret, { algorithms: [JWT_SIGN_ALGORITHM] });

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        investorProfile: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return sendError(res, 401, "Sesi pengguna tidak valid atau akun tidak ditemukan.");
    }

    req.user = user;
    next();
  } catch (error) {
    if (error?.message?.startsWith("FATAL:")) {
      return next(error);
    }
    if (error.name === "TokenExpiredError") {
      return sendError(res, 401, "Masa berlaku token otorisasi telah berakhir. Silakan login kembali.");
    }
    return sendError(res, 401, "Token otorisasi tidak valid.");
  }
};

/**
 * Middleware Autentikasi Opsional (untuk endpoint katalog pembelajaran publik
 * yang menyertakan progres personal apabila pengguna sedang login).
 */
export const optionalAuthenticateToken = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      req.user = null;
      return next();
    }

    const token = authHeader.split(" ")[1];
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret, { algorithms: [JWT_SIGN_ALGORITHM] });

    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        investorProfile: true,
      },
    });

    req.user = user || null;
    return next();
  } catch {
    req.user = null;
    return next();
  }
};

/**
 * Middleware Otorisasi Role Administrator (RBAC - KF-01, KNF-01)
 * Wajib dipasang SETELAH authenticateToken.
 */
export const verifyAdmin = (req, res, next) => {
  if (!req.user) {
    return sendError(res, 401, "Akses ditolak. Silakan login terlebih dahulu.", { code: "UNAUTHORIZED" });
  }

  if (req.user.role !== "ADMIN") {
    return sendError(res, 403, "Akses ditolak. Halaman ini khusus untuk Administrator.", { code: "FORBIDDEN" });
  }

  next();
};
