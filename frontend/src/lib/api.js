/**
 * Konfigurasi base URL API terpusat agar kompatibel dengan development lokal,
 * pengujian LAN/mobile, maupun deployment produksi via VITE_API_URL.
 */
export const API_BASE_URL = (
  import.meta.env?.VITE_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

let idx80Cache = null;
let idx80CacheAt = 0;
let idx80Inflight = null;
const IDX80_CACHE_TTL_MS = 5 * 60 * 1000;

/**
 * Muat katalog 80 konstituen IDX80 dengan cache memori 5 menit
 * untuk mencegah fetch berulang antar-komponen.
 */
export async function fetchIdx80Catalog({ signal } = {}) {
  if (idx80Cache && Date.now() - idx80CacheAt < IDX80_CACHE_TTL_MS) {
    return idx80Cache;
  }

  if (!idx80Inflight) {
    idx80Inflight = fetch(`${API_BASE_URL}/api/stocks?limit=80`)
      .then((res) => res.json())
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          idx80Cache = json.data;
          idx80CacheAt = Date.now();
          return idx80Cache;
        }
        return [];
      })
      .finally(() => {
        idx80Inflight = null;
      });
  }

  const data = await idx80Inflight;
  if (signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }
  return data;
}
