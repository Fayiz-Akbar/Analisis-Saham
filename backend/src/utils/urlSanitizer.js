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

export const sanitizeReferences = (references) => {
  if (!Array.isArray(references)) return [];
  return references.map((ref) => {
    if (!ref || typeof ref !== "object") {
      return { title: String(ref || "").trim(), url: "", source: "" };
    }
    return {
      ...ref,
      title: String(ref.title || "").trim(),
      source: String(ref.source || "").trim(),
      url: sanitizeHttpUrl(ref.url),
    };
  });
};
