import { lazy } from "react";

const RELOAD_COOLDOWN_MS = 15_000;
const GLOBAL_RELOAD_KEY = "investpedia_chunk_reload:__any__";

const CHUNK_ERROR_PATTERNS = [
  /Failed to fetch dynamically imported module/i,
  /Importing a module script failed/i,
  /error loading dynamically imported module/i,
  /Loading chunk [\d]+ failed/i,
  /Outdated Optimize Dep/i,
];

export function isChunkLoadError(error) {
  if (!error) return false;
  if (error.name === "ChunkLoadError") return true;
  const message = typeof error === "string" ? error : String(error.message || "");
  return CHUNK_ERROR_PATTERNS.some((pattern) => pattern.test(message));
}

export function triggerSafeChunkReload(scope = "route") {
  if (typeof window === "undefined") return false;
  try {
    const scopedKey = `investpedia_chunk_reload:${scope}`;
    const now = Date.now();
    const lastScoped = Number(window.sessionStorage.getItem(scopedKey) || "0");
    const lastGlobal = Number(window.sessionStorage.getItem(GLOBAL_RELOAD_KEY) || "0");

    if (now - lastScoped < RELOAD_COOLDOWN_MS || now - lastGlobal < RELOAD_COOLDOWN_MS) {
      return false;
    }

    window.sessionStorage.setItem(scopedKey, String(now));
    window.sessionStorage.setItem(GLOBAL_RELOAD_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

export function lazyWithRetry(importer, scope = "route") {
  return lazy(async () => {
    try {
      return await importer();
    } catch (error) {
      if (isChunkLoadError(error) && triggerSafeChunkReload(scope)) {
        return new Promise(() => {});
      }
      throw error;
    }
  });
}
