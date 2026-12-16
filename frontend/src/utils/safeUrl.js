const SAFE_HTTP_PROTOCOLS = new Set(["http:", "https:"]);
const SAFE_RASTER_DATA_IMAGE =
  /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
const MAX_DATA_IMAGE_LENGTH = 2_000_000;

export const getSafeExternalUrl = (rawUrl) => {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (!SAFE_HTTP_PROTOCOLS.has(parsed.protocol)) {
      return null;
    }
    return parsed.href;
  } catch {
    return null;
  }
};

export const getSafeImageUrl = (rawUrl) => {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return null;

  const httpUrl = getSafeExternalUrl(trimmed);
  if (httpUrl) return httpUrl;

  if (trimmed.length <= MAX_DATA_IMAGE_LENGTH && SAFE_RASTER_DATA_IMAGE.test(trimmed)) {
    return trimmed;
  }

  return null;
};
