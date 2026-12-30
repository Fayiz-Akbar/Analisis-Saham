import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AI_PROFILES,
  DEFAULT_GEMINI_BASE_URL,
  DEFAULT_GEMINI_MODEL,
  FALLBACK_GEMINI_MODEL,
  generateGeminiContent,
  resolveGeminiProfileConfig,
  sanitizeGeminiBaseUrl,
} from "./geminiClient.js";

describe("geminiClient — Hybrid Hub-and-Spoke & Bulkhead Multi-Key Isolation", () => {
  it("isolates ASSISTANT (Fayiz) and LEARNING (Firman) API keys and models strictly", () => {
    const env = {
      GEMINI_API_KEY_ASSISTANT: "fayiz-secret-key",
      GEMINI_MODEL_ASSISTANT: "gemini-2.5-flash",
      GEMINI_API_KEY_LEARNING: "firman-secret-key",
      GEMINI_MODEL_LEARNING: "gemini-2.5-flash-lite",
      GEMINI_MODEL_LEARNING_FALLBACK: "gemini-2.5-flash",
    };

    const assistantCfg = resolveGeminiProfileConfig(AI_PROFILES.ASSISTANT, env);
    const learningCfg = resolveGeminiProfileConfig(AI_PROFILES.LEARNING, env);

    assert.equal(assistantCfg.apiKey, "fayiz-secret-key");
    assert.equal(assistantCfg.keySource, "SUBSYSTEM_ASSISTANT");
    assert.equal(assistantCfg.primaryModel, "gemini-2.5-flash");

    assert.equal(learningCfg.apiKey, "firman-secret-key");
    assert.equal(learningCfg.keySource, "SUBSYSTEM_LEARNING");
    assert.equal(learningCfg.primaryModel, "gemini-2.5-flash-lite");
    assert.equal(learningCfg.fallbackModel, "gemini-2.5-flash");
  });

  it("never cross-contaminates keys between subsystems when only one subsystem key is set", () => {
    const onlyFayizEnv = { GEMINI_API_KEY_ASSISTANT: "fayiz-only-key" };
    const learningCfg = resolveGeminiProfileConfig(AI_PROFILES.LEARNING, onlyFayizEnv);
    assert.equal(learningCfg.apiKey, "");
    assert.equal(learningCfg.keySource, "NONE");

    const onlyFirmanEnv = { GEMINI_API_KEY_LEARNING: "firman-only-key" };
    const assistantCfg = resolveGeminiProfileConfig(AI_PROFILES.ASSISTANT, onlyFirmanEnv);
    assert.equal(assistantCfg.apiKey, "");
    assert.equal(assistantCfg.keySource, "NONE");
  });

  it("falls back to global GEMINI_API_KEY and GEMINI_MODEL when subsystem keys are unset", () => {
    const env = {
      GEMINI_API_KEY: "global-fallback-key",
      GEMINI_MODEL: "gemini-2.5-flash",
    };

    const learningCfg = resolveGeminiProfileConfig(AI_PROFILES.LEARNING, env);
    assert.equal(learningCfg.apiKey, "global-fallback-key");
    assert.equal(learningCfg.keySource, "GLOBAL_FALLBACK");
    assert.equal(learningCfg.primaryModel, "gemini-2.5-flash");
    assert.equal(learningCfg.fallbackModel, FALLBACK_GEMINI_MODEL);
    assert.equal(learningCfg.baseUrl, DEFAULT_GEMINI_BASE_URL);
  });

  it("validates custom Gemini base URLs strictly (HTTPS-only, anti-SSRF fail-closed)", () => {
    assert.equal(
      sanitizeGeminiBaseUrl("https://gateway.ai.cloudflare.com/v1/acc/gw/google-ai-studio/v1beta/"),
      "https://gateway.ai.cloudflare.com/v1/acc/gw/google-ai-studio/v1beta"
    );
    assert.equal(sanitizeGeminiBaseUrl("http://generativelanguage.googleapis.com/v1beta"), null);
    assert.equal(sanitizeGeminiBaseUrl("https://localhost:8080/v1beta"), null);
    assert.equal(sanitizeGeminiBaseUrl("https://169.254.169.254/latest/meta-data"), null);
    assert.equal(sanitizeGeminiBaseUrl("https://127.0.0.1/v1beta"), null);
    assert.equal(sanitizeGeminiBaseUrl("https://user:pass@generativelanguage.googleapis.com/v1beta"), null);
  });

  it("retries fallback model automatically and sends API key exclusively via x-goog-api-key header", async () => {
    const calledUrls = [];
    const calledHeaders = [];

    const mockFetch = async (url, init) => {
      calledUrls.push(url);
      calledHeaders.push(init.headers);
      if (calledUrls.length === 1) {
        return { ok: false, status: 429 };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          candidates: [{ content: { parts: [{ text: "Jawaban fallback model berhasil." }] } }],
        }),
      };
    };

    const res = await generateGeminiContent({
      profile: AI_PROFILES.LEARNING,
      systemInstruction: "Anda adalah tutor.",
      userPrompt: "Apa itu lot?",
      env: {
        GEMINI_API_KEY_LEARNING: "firman-key-123",
        GEMINI_MODEL_LEARNING: DEFAULT_GEMINI_MODEL,
        GEMINI_MODEL_LEARNING_FALLBACK: FALLBACK_GEMINI_MODEL,
      },
      fetchImpl: mockFetch,
    });

    assert.equal(res.ok, true);
    assert.equal(res.text, "Jawaban fallback model berhasil.");
    assert.equal(res.modelUsed, FALLBACK_GEMINI_MODEL);
    assert.equal(res.keySource, "SUBSYSTEM_LEARNING");
    assert.equal(calledUrls.length, 2);
    assert.ok(calledUrls.every((u) => !u.includes("firman-key-123")));
    assert.ok(calledHeaders.every((h) => h["x-goog-api-key"] === "firman-key-123"));
  });

  it("returns TIMEOUT status cleanly on AbortError without throwing", async () => {
    const res = await generateGeminiContent({
      profile: AI_PROFILES.LEARNING,
      userPrompt: "Halo",
      useFallbackModels: false,
      env: { GEMINI_API_KEY_LEARNING: "firman-key" },
      fetchImpl: async () => {
        const err = new Error("Timed out");
        err.name = "AbortError";
        throw err;
      },
    });

    assert.equal(res.ok, false);
    assert.equal(res.status, "TIMEOUT");
    assert.equal(res.text, null);
  });
});
