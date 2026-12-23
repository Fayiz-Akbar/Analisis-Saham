import { API_ORIGIN, stocksApi } from "@/services/apiClient";

/**
 * Konfigurasi origin API terpusat agar kompatibel dengan development lokal,
 * pengujian LAN/mobile, maupun deployment produksi via VITE_API_BASE_URL / VITE_API_URL.
 */
export const API_BASE_URL = API_ORIGIN;

let idx80Cache = null;
let idx80CacheAt = 0;
let idx80Inflight = null;
const IDX80_CACHE_TTL_MS = 5 * 60 * 1000;

let tickerTapeCache = null;
let tickerTapeCacheAt = 0;
let tickerTapeInflight = null;
const TICKER_TAPE_TTL_MS = 60 * 1000;

/**
 * Muat data ticker-tape IDX80 dengan cache memori 60 detik & deduplikasi request
 * agar Idx80TickerTapeBar dan DashboardView tidak memanggil endpoint yang sama 2x.
 */
export async function fetchTickerTape({ signal } = {}) {
  if (tickerTapeCache && Date.now() - tickerTapeCacheAt < TICKER_TAPE_TTL_MS) {
    return tickerTapeCache;
  }

  if (!tickerTapeInflight) {
    tickerTapeInflight = stocksApi
      .getTickerTape()
      .then((json) => {
        if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
          tickerTapeCache = json.data;
          tickerTapeCacheAt = Date.now();
          return tickerTapeCache;
        }
        return [];
      })
      .finally(() => {
        tickerTapeInflight = null;
      });
  }

  const data = await tickerTapeInflight;
  if (signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }
  return data;
}

/**
 * Muat katalog 80 konstituen IDX80 dengan cache memori 5 menit
 * untuk mencegah fetch berulang antar-komponen.
 */
export async function fetchIdx80Catalog({ signal } = {}) {
  if (idx80Cache && Date.now() - idx80CacheAt < IDX80_CACHE_TTL_MS) {
    return idx80Cache;
  }

  if (!idx80Inflight) {
    idx80Inflight = stocksApi
      .listStocks({ limit: 80 })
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
