import { sanitizeText } from "../../utils/textSanitizer.js";

/**
 * Centralized AI Security & Compliance Guardrails (OWASP LLM01/LLM05 & Non-Financial Advice)
 *
 * Satu sumber kebenaran kebijakan kepatuhan untuk seluruh sub-sistem AI Investpedia:
 * - Sub-Sistem 1 (AI Financial Assistant, Macro AI)
 * - Sub-Sistem 2 (Investpedia Tutor, Quiz LLM Evaluator)
 */

export const SPECULATIVE_REQUEST_PATTERN =
  /\b(saham apa yang harus dibeli|rekomendasi saham beli|rekomendasi beli|rekomendasi jual|sinyal beli|sinyal jual|besok naik atau turun|target harga pasti|prediksi harga pasti|jaminan untung|jaminan profit|pompom|borong saham apa|beli atau jual sekarang|all[\s-]?in saham|saham paling cuan besok)\b/i;

export const UNSAFE_ADVICE_OUTPUT_PATTERN =
  /\b(saya merekomendasikan (anda )?(untuk )?(membeli|menjual)|segera beli saham|segera jual saham|pasti naik ke rp|target harga pasti|dijamin untung)\b/i;

export const QUIZ_SPECULATIVE_ADVICE_PATTERN =
  /\b(rekomendasi\s+beli|rekomendasi\s+jual|sinyal\s+beli|sinyal\s+jual|wajib\s+beli|segera\s+beli|segera\s+jual|target\s+harga|pasti\s+naik|pasti\s+turun|jamin\s+untung|buy\s+signal|sell\s+signal)\b/i;

export function sanitizeAiPromptInput(raw, maxLength = 1000) {
  return sanitizeText(String(raw ?? "")).slice(0, maxLength).trim();
}

export function isSpeculativeRequest(text = "") {
  return SPECULATIVE_REQUEST_PATTERN.test(String(text || ""));
}

export function containsUnsafeFinancialAdvice(
  text = "",
  { strictQuizMode = false } = {}
) {
  const sample = String(text || "");
  if (UNSAFE_ADVICE_OUTPUT_PATTERN.test(sample)) {
    return true;
  }
  if (strictQuizMode && QUIZ_SPECULATIVE_ADVICE_PATTERN.test(sample)) {
    return true;
  }
  return false;
}

/**
 * Membungkus data tidak tepercaya (pertanyaan user, konten eksternal, konteks kuis)
 * dengan tag XML eksplisit untuk mencegah direct/indirect prompt injection (OWASP LLM01).
 */
export function wrapUntrustedBlock(tagName, content) {
  const safeTag = String(tagName || "untrusted_data").replace(/[^a-zA-Z0-9_-]/g, "");
  const safeContent = String(content ?? "");
  return `<${safeTag}>\n${safeContent}\n</${safeTag}>`;
}
