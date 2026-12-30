/**
 * Unified Gemini LLM Gateway (Hybrid Hub-and-Spoke + Bulkhead Multi-Key Isolation)
 *
 * Satu titik integrasi resmi ke Google Gemini Generative Language API yang mendukung
 * pemisahan kredensial, kuota token, model, dan base URL per sub-sistem:
 * - AI_PROFILES.ASSISTANT (Sub-Sistem 1 - Fayiz): AI Financial Assistant, Macro AI, News Sentiment
 * - AI_PROFILES.LEARNING  (Sub-Sistem 2 - Firman): Investpedia Tutor, Quiz LLM Evaluator
 *
 * Prinsip keamanan:
 * - API key dikirim eksklusif melalui header `x-goog-api-key` (tidak pernah di URL query string).
 * - Custom Base URL (opsional untuk AI Gateway/Proxy) divalidasi ketat HTTPS-only & anti-SSRF (fail-closed).
 * - Timeout wajib menggunakan `AbortSignal.timeout`.
 */

export const AI_PROFILES = Object.freeze({
  ASSISTANT: "ASSISTANT",
  LEARNING: "LEARNING",
});

export const DEFAULT_GEMINI_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta";
export const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
export const FALLBACK_GEMINI_MODEL = "gemini-2.5-flash-lite";
export const DEFAULT_GEMINI_TIMEOUT_MS = 10_000;

const PRIVATE_OR_LOCAL_HOST_PATTERN =
  /^(localhost|127\.\d+\.\d+\.\d+|10\.\d+\.\d+\.\d+|192\.168\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+|169\.254\.\d+\.\d+|0\.0\.0\.0|\[?::1\]?|\[?fc[0-9a-f]{2}:|\[?fd[0-9a-f]{2}:|\[?fe80:)$/i;

const INTERNAL_SUFFIX_PATTERN = /\.(local|internal|localhost|lan)$/i;

const cleanEnvStr = (val) => String(val ?? "").trim();

/**
 * Validasi custom Base URL Gemini secara fail-closed (HTTPS only, tanpa kredensial URL,
 * dan memblokir alamat loopback/private/cloud-metadata untuk mencegah SSRF).
 * Mengembalikan null bila URL tidak valid atau tidak aman.
 */
export function sanitizeGeminiBaseUrl(rawUrl) {
  const trimmed = cleanEnvStr(rawUrl);
  if (!trimmed) return DEFAULT_GEMINI_BASE_URL;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    if (parsed.search || parsed.hash) return null;

    const hostname = parsed.hostname.toLowerCase();
    if (
      !hostname ||
      PRIVATE_OR_LOCAL_HOST_PATTERN.test(hostname) ||
      INTERNAL_SUFFIX_PATTERN.test(hostname)
    ) {
      return null;
    }

    return parsed.toString().replace(/\/+$/, "");
  } catch {
    return null;
  }
}

/**
 * Menyelesaikan konfigurasi Gemini per profil sub-sistem (Bulkhead Isolation).
 * Profil ASSISTANT tidak pernah membaca kunci LEARNING, dan sebaliknya.
 * Fallback ke GEMINI_API_KEY global hanya berlaku jika kunci spesifik sub-sistem kosong.
 */
export function resolveGeminiProfileConfig(
  profile = AI_PROFILES.ASSISTANT,
  env = process.env
) {
  const normalizedProfile =
    String(profile || "").trim().toUpperCase() === AI_PROFILES.LEARNING
      ? AI_PROFILES.LEARNING
      : AI_PROFILES.ASSISTANT;

  const isLearning = normalizedProfile === AI_PROFILES.LEARNING;

  const scopedKey = cleanEnvStr(
    isLearning ? env?.GEMINI_API_KEY_LEARNING : env?.GEMINI_API_KEY_ASSISTANT
  );
  const globalKey = cleanEnvStr(env?.GEMINI_API_KEY);
  const apiKey = scopedKey || globalKey;

  const keySource = scopedKey
    ? isLearning
      ? "SUBSYSTEM_LEARNING"
      : "SUBSYSTEM_ASSISTANT"
    : globalKey
      ? "GLOBAL_FALLBACK"
      : "NONE";

  const primaryModel =
    cleanEnvStr(
      isLearning ? env?.GEMINI_MODEL_LEARNING : env?.GEMINI_MODEL_ASSISTANT
    ) ||
    cleanEnvStr(env?.GEMINI_MODEL) ||
    DEFAULT_GEMINI_MODEL;

  const fallbackModel =
    cleanEnvStr(
      isLearning
        ? env?.GEMINI_MODEL_LEARNING_FALLBACK
        : env?.GEMINI_MODEL_ASSISTANT_FALLBACK
    ) ||
    cleanEnvStr(env?.GEMINI_MODEL_FALLBACK) ||
    FALLBACK_GEMINI_MODEL;

  const rawBaseUrl =
    cleanEnvStr(
      isLearning
        ? env?.GEMINI_API_BASE_URL_LEARNING
        : env?.GEMINI_API_BASE_URL_ASSISTANT
    ) || cleanEnvStr(env?.GEMINI_API_BASE_URL);

  const baseUrl = sanitizeGeminiBaseUrl(rawBaseUrl);

  return {
    profile: normalizedProfile,
    apiKey,
    keySource,
    primaryModel,
    fallbackModel,
    baseUrl,
    hasCustomBaseUrl: Boolean(rawBaseUrl),
  };
}

/**
 * Membangun endpoint REST Google Gemini `:generateContent` untuk model tertentu.
 */
export function buildGeminiEndpoint(baseUrl, model) {
  const cleanBase = String(baseUrl || DEFAULT_GEMINI_BASE_URL).replace(/\/+$/, "");
  return `${cleanBase}/models/${encodeURIComponent(model)}:generateContent`;
}

/**
 * Memanggil Google Gemini API melalui satu gateway terpusat dengan profil Bulkhead,
 * timeout terkendali, fallback model otomatis, dan zero raw error/secret leakage.
 */
export async function generateGeminiContent({
  profile = AI_PROFILES.ASSISTANT,
  systemInstruction = "",
  contents = null,
  userPrompt = "",
  generationConfig = {},
  timeoutMs = DEFAULT_GEMINI_TIMEOUT_MS,
  useFallbackModels = true,
  modelOverride = null,
  env = process.env,
  fetchImpl = fetch,
} = {}) {
  const startedAt = Date.now();
  const config = resolveGeminiProfileConfig(profile, env);

  if (!config.apiKey) {
    return {
      ok: false,
      text: null,
      modelUsed: null,
      profile: config.profile,
      keySource: config.keySource,
      status: "NO_API_KEY",
      httpStatus: null,
      latencyMs: Date.now() - startedAt,
      usageMetadata: null,
    };
  }

  if (!config.baseUrl) {
    return {
      ok: false,
      text: null,
      modelUsed: null,
      profile: config.profile,
      keySource: config.keySource,
      status: "INVALID_BASE_URL",
      httpStatus: null,
      latencyMs: Date.now() - startedAt,
      usageMetadata: null,
    };
  }

  const firstModel = cleanEnvStr(modelOverride) || config.primaryModel;
  const modelsToTry =
    useFallbackModels &&
    config.fallbackModel &&
    config.fallbackModel !== firstModel
      ? [firstModel, config.fallbackModel]
      : [firstModel];

  const safeTimeout = Math.min(
    Math.max(Number(timeoutMs) || DEFAULT_GEMINI_TIMEOUT_MS, 500),
    20_000
  );

  const normalizedContents =
    Array.isArray(contents) && contents.length > 0
      ? contents
      : [
          {
            role: "user",
            parts: [{ text: String(userPrompt || "") }],
          },
        ];

  const requestBody = {
    ...(systemInstruction
      ? {
          systemInstruction: {
            parts: [{ text: String(systemInstruction) }],
          },
        }
      : {}),
    contents: normalizedContents,
    generationConfig: {
      temperature: 0.2,
      ...generationConfig,
    },
  };

  let lastStatus = "NETWORK_ERROR";
  let lastHttpStatus = null;

  for (const model of modelsToTry) {
    try {
      const endpoint = buildGeminiEndpoint(config.baseUrl, model);
      const response = await fetchImpl(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": config.apiKey,
        },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(safeTimeout),
      });

      if (!response.ok) {
        lastStatus = "HTTP_ERROR";
        lastHttpStatus = response.status ?? null;
        continue;
      }

      const data = await response.json();
      const text =
        data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;

      if (text) {
        return {
          ok: true,
          text,
          modelUsed: model,
          profile: config.profile,
          keySource: config.keySource,
          status: "OK",
          httpStatus: response.status ?? 200,
          latencyMs: Date.now() - startedAt,
          usageMetadata: data?.usageMetadata || null,
        };
      }

      lastStatus = "EMPTY_RESPONSE";
      lastHttpStatus = response.status ?? 200;
    } catch (error) {
      const isTimeout =
        error?.name === "AbortError" || error?.name === "TimeoutError";
      lastStatus = isTimeout ? "TIMEOUT" : "NETWORK_ERROR";
      lastHttpStatus = null;
      if (isTimeout) {
        break;
      }
    }
  }

  return {
    ok: false,
    text: null,
    modelUsed: null,
    profile: config.profile,
    keySource: config.keySource,
    status: lastStatus,
    httpStatus: lastHttpStatus,
    latencyMs: Date.now() - startedAt,
    usageMetadata: null,
  };
}
