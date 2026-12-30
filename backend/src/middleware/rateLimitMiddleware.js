import { sendError } from "../utils/response.js";

/**
 * Lightweight fixed-window rate limiter untuk melindungi endpoint mahal (AI Tutor / LLM).
 * Mengembalikan HTTP 429 dengan amplop error standar Investpedia dan header Retry-After.
 */
export const createRateLimiter = ({
  windowMs = 60_000,
  maxRequests = 20,
  keyGenerator = (req) => req.user?.id || req.ip || "anonymous",
  message = "Terlalu banyak permintaan ke AI Investment Tutor. Tunggu sebentar sebelum mencoba lagi.",
} = {}) => {
  const buckets = new Map();
  let lastCleanupAt = Date.now();

  const cleanupExpired = (now) => {
    if (now - lastCleanupAt < windowMs) return;
    lastCleanupAt = now;
    for (const [key, entry] of buckets.entries()) {
      if (now >= entry.resetAt) {
        buckets.delete(key);
      }
    }
  };

  return (req, res, next) => {
    const now = Date.now();
    cleanupExpired(now);

    const key = String(keyGenerator(req) || "anonymous");
    let entry = buckets.get(key);

    if (!entry || now >= entry.resetAt) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(key, entry);
    }

    entry.count += 1;
    const remaining = Math.max(0, maxRequests - entry.count);
    const retryAfterSeconds = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

    if (typeof res.setHeader === "function") {
      res.setHeader("X-RateLimit-Limit", String(maxRequests));
      res.setHeader("X-RateLimit-Remaining", String(remaining));
    }

    if (entry.count > maxRequests) {
      if (typeof res.setHeader === "function") {
        res.setHeader("Retry-After", String(retryAfterSeconds));
      }
      return sendError(res, 429, message, {
        code: "RATE_LIMIT_EXCEEDED",
        details: { retryAfterSeconds },
      });
    }

    return next();
  };
};

export const aiTutorRateLimiter = createRateLimiter({
  windowMs: Number(process.env.AI_TUTOR_RATE_LIMIT_WINDOW_MS) || 60_000,
  maxRequests: Number(process.env.AI_TUTOR_RATE_LIMIT_MAX) || 20,
  message:
    "Terlalu banyak permintaan ke Investpedia Tutor. Tunggu sebentar sebelum mencoba lagi.",
});

export const aiAssistantRateLimiter = createRateLimiter({
  windowMs: Number(process.env.AI_ASSISTANT_RATE_LIMIT_WINDOW_MS) || 60_000,
  maxRequests: Number(process.env.AI_ASSISTANT_RATE_LIMIT_MAX) || 15,
  message:
    "Terlalu banyak permintaan ke AI Financial Assistant. Tunggu sebentar sebelum mencoba lagi.",
});
