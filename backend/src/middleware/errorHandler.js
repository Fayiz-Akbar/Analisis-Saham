import { AppError } from "../utils/appError.js";
import { sendError } from "../utils/response.js";

export const notFoundHandler = (req, res) => {
  return sendError(res, 404, "Endpoint API tidak ditemukan.", {
    code: "NOT_FOUND",
    path: req.originalUrl,
  });
};

export const globalErrorHandler = (err, _req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, {
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (typeof err?.message === "string" && err.message.includes("CORS")) {
    return sendError(res, 403, err.message, {
      code: "CORS_FORBIDDEN",
    });
  }

  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return sendError(res, 400, "Format JSON pada body permintaan tidak valid.", {
      code: "INVALID_JSON",
    });
  }

  console.error("[Unhandled API Error]:", err);
  return sendError(res, 500, "Terjadi kesalahan internal pada server.", {
    code: "INTERNAL_SERVER_ERROR",
  });
};
