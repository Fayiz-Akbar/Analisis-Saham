/**
 * URL Sanitizer untuk mencegah Stored XSS melalui skema URI berbahaya (javascript:, vbscript:, data:text/html).
 */

const SAFE_HTTP_PROTOCOLS = new Set(["http:", "https:"]);
const SAFE_DATA_IMAGE_REGEX =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const MAX_DATA_IMAGE_LENGTH = 2_000_000;

export const sanitizeHttpUrl = (rawUrl) => {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return "";

  try {
    const parsed = new URL(trimmed);
    if (!SAFE_HTTP_PROTOCOLS.has(parsed.protocol)) {
      return "";
    }
    return parsed.href;
  } catch {
    return "";
  }
};

export const sanitizeImageUrl = (rawUrl) => {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return "";

  const httpUrl = sanitizeHttpUrl(trimmed);
  if (httpUrl) return httpUrl;

  if (trimmed.length <= MAX_DATA_IMAGE_LENGTH && SAFE_DATA_IMAGE_REGEX.test(trimmed)) {
    return trimmed;
  }

  return "";
};

const ALLOWED_AUTHORITY_TIERS = new Set([
  "TIER_1_REGULATOR",
  "TIER_2_ACADEMIC",
  "TIER_3_PRIMARY_DATA",
]);

export const sanitizeReferences = (references) => {
  if (!Array.isArray(references)) return [];
  return references.map((ref, idx) => {
    if (!ref || typeof ref !== "object") {
      return { title: String(ref || "").trim(), url: "", source: "" };
    }
    const tier = ALLOWED_AUTHORITY_TIERS.has(ref.authorityTier)
      ? ref.authorityTier
      : undefined;
    const yearNum = Number(ref.publishedYear);
    return {
      ...ref,
      id: String(ref.id || `ref-${idx + 1}`).trim(),
      title: String(ref.title || "").trim(),
      source: String(ref.source || "").trim(),
      url: sanitizeHttpUrl(ref.url),
      ...(tier ? { authorityTier: tier } : {}),
      ...(ref.documentCode ? { documentCode: String(ref.documentCode).trim() } : {}),
      ...(Number.isInteger(yearNum) && yearNum >= 1900 && yearNum <= 2100
        ? { publishedYear: yearNum }
        : {}),
      ...(ref.verifiedAt ? { verifiedAt: String(ref.verifiedAt).trim() } : {}),
      ...(ref.scopeNote ? { scopeNote: String(ref.scopeNote).trim() } : {}),
    };
  });
};
