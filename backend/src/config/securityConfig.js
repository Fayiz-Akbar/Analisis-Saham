/**
 * Centralized Security & Runtime URL Configuration
 * Enforces fail-closed JWT_SECRET validation in production and removes hardcoded localhost URLs.
 */

export const DEV_FALLBACK_JWT_SECRET =
  "dev_secret_fayiz_investment_analyzer_2026_skripsi";
export const MIN_PROD_JWT_SECRET_LENGTH = 32;
export const JWT_SIGN_ALGORITHM = "HS256";

const WEAK_PLACEHOLDER_SECRETS = new Set([
  "secret",
  "jwt_secret",
  "changeme",
  "change_me",
  "password",
  "supersecret",
  "your-secret-key",
]);

const normalizeHttpUrl = (raw) => {
  if (typeof raw !== "string") return "";
  const trimmed = raw.trim();
  if (!trimmed) return "";
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return "";
    }
    return trimmed.replace(/\/+$/, "");
  } catch {
    return "";
  }
};

export const getJwtSecret = (env = process.env) => {
  const isProd = env.NODE_ENV === "production";
  const secret = typeof env.JWT_SECRET === "string" ? env.JWT_SECRET.trim() : "";

  if (isProd) {
    if (!secret) {
      throw new Error(
        "FATAL: JWT_SECRET wajib dikonfigurasi pada environment production."
      );
    }
    if (
      secret === DEV_FALLBACK_JWT_SECRET ||
      WEAK_PLACEHOLDER_SECRETS.has(secret.toLowerCase())
    ) {
      throw new Error(
        "FATAL: JWT_SECRET tidak boleh menggunakan nilai default/fallback pada environment production."
      );
    }
    if (secret.length < MIN_PROD_JWT_SECRET_LENGTH) {
      throw new Error(
        `FATAL: JWT_SECRET minimal ${MIN_PROD_JWT_SECRET_LENGTH} karakter pada environment production.`
      );
    }
    return secret;
  }

  return secret || DEV_FALLBACK_JWT_SECRET;
};

export const validateProductionSecurityConfig = (env = process.env) => {
  getJwtSecret(env);
};

export const resolveFrontendUrl = (env = process.env) => {
  const configured = normalizeHttpUrl(env.FRONTEND_URL);
  if (configured) return configured;
  return env.NODE_ENV === "production" ? "" : "http://localhost:5173";
};

export const resolveApiOrigin = (req = null, env = process.env) => {
  const configured = normalizeHttpUrl(env.PUBLIC_API_URL);
  if (configured) return configured;

  const host = typeof req?.get === "function" ? req.get("host") : "";
  if (host) {
    const proto = req.protocol || "http";
    return normalizeHttpUrl(`${proto}://${host}`);
  }

  return env.NODE_ENV === "production"
    ? ""
    : `http://localhost:${env.PORT || 5000}`;
};
