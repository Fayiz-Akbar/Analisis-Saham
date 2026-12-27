import { API_ORIGIN, marketApi, newsApi, stocksApi } from "@/services/apiClient";

/**
 * Konfigurasi origin API terpusat agar kompatibel dengan development lokal,
 * pengujian LAN/mobile, maupun deployment produksi via VITE_API_BASE_URL / VITE_API_URL.
 */
export const API_BASE_URL = API_ORIGIN;

/**
 * Helper cache memori ringan dengan batas ukuran + deduplikasi in-flight request
 * agar perpindahan antar-halaman instan tanpa menembak endpoint ganda.
 */
function createTimedCache(ttlMs, maxEntries = 60) {
  const store = new Map();
  const inflight = new Map();

  return async function load(key, fetcher, { forceRefresh = false, signal } = {}) {
    const cached = store.get(key);
    if (!forceRefresh && cached && Date.now() - cached.at < ttlMs) {
      if (signal?.aborted) throw new DOMException("Aborted", "AbortError");
      return cached.data;
    }

    let promise = !forceRefresh ? inflight.get(key) : null;
    if (!promise) {
      promise = Promise.resolve()
        .then(fetcher)
        .then((data) => {
          if (data !== null && data !== undefined) {
            if (store.size >= maxEntries) {
              const oldestKey = store.keys().next().value;
              if (oldestKey !== undefined) store.delete(oldestKey);
            }
            store.set(key, { data, at: Date.now() });
          }
          return data;
        })
        .finally(() => {
          if (inflight.get(key) === promise) {
            inflight.delete(key);
          }
        });
      inflight.set(key, promise);
    }

    const result = await promise;
    if (signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    return result;
  };
}

let idx80Cache = null;
let idx80CacheAt = 0;
let idx80Inflight = null;
const IDX80_CACHE_TTL_MS = 5 * 60 * 1000;

let tickerTapeCache = null;
let tickerTapeCacheAt = 0;
let tickerTapeInflight = null;
const TICKER_TAPE_TTL_MS = 60 * 1000;

const marketSentimentCache = new Map();
const marketSentimentInflight = new Map();
const MARKET_SENTIMENT_TTL_MS = 2 * 60 * 1000;

const loadMarketOverviewCached = createTimedCache(60 * 1000, 24);
const loadLatestNewsCached = createTimedCache(2 * 60 * 1000, 8);
const loadCompanyNewsCached = createTimedCache(2 * 60 * 1000, 40);
const loadStockQuoteCached = createTimedCache(45 * 1000, 40);
const loadStockHistoryCached = createTimedCache(60 * 1000, 60);
const loadFinancialHistoryCached = createTimedCache(5 * 60 * 1000, 40);
const loadStockComparisonCached = createTimedCache(2 * 60 * 1000, 30);

/**
 * Muat snapshot Market & Sentiment dengan cache memori 2 menit & deduplikasi inflight
 * agar Dashboard dan halaman Market & Sentiment saling berbagi data tanpa fetch ganda.
 */
export async function fetchMarketSentimentSnapshot({
  period = "1m",
  index = "IDX80",
  refresh = false,
  signal,
} = {}) {
  const key = `${index}|${period}`;
  const cached = marketSentimentCache.get(key);

  if (!refresh && cached && Date.now() - cached.at < MARKET_SENTIMENT_TTL_MS) {
    return cached.data;
  }

  let promise = !refresh ? marketSentimentInflight.get(key) : null;
  if (!promise) {
    promise = marketApi
      .getMarketSentiment({ period, index, refresh })
      .then((res) => {
        const payload = res?.data || null;
        if (payload) {
          marketSentimentCache.set(key, { data: payload, at: Date.now() });
        }
        return payload;
      })
      .finally(() => {
        if (marketSentimentInflight.get(key) === promise) {
          marketSentimentInflight.delete(key);
        }
      });
    marketSentimentInflight.set(key, promise);
  }

  const data = await promise;
  if (signal?.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }
  return data;
}

/**
 * Muat data ticker-tape IDX80 dengan cache memori 60 detik & deduplikasi request
 * agar Idx80TickerTapeBar, LandingPage, dan DashboardView tidak memanggil endpoint yang sama berulang.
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

export function fetchMarketOverview(symbol = "IHSG", period = "1d", { forceRefresh = false, signal } = {}) {
  const key = `${String(symbol).toUpperCase()}|${String(period).toLowerCase()}`;
  return loadMarketOverviewCached(
    key,
    async () => {
      const json = await stocksApi.getMarketOverview(symbol, period);
      return json?.success && json?.data ? json.data : null;
    },
    { forceRefresh, signal }
  );
}

export function fetchLatestNews(limit = 20, { forceRefresh = false, signal } = {}) {
  return loadLatestNewsCached(
    String(limit),
    async () => {
      const json = await newsApi.getLatest(limit);
      return json?.success && Array.isArray(json.data) ? json.data : [];
    },
    { forceRefresh, signal }
  );
}

export function fetchCompanyNews(symbol, limit = 9, { forceRefresh = false, signal } = {}) {
  const sym = String(symbol || "").trim().toUpperCase();
  return loadCompanyNewsCached(
    `${sym}|${limit}`,
    async () => {
      const json = await stocksApi.getNews(sym, limit);
      return json?.success && Array.isArray(json.data) ? json.data : [];
    },
    { forceRefresh, signal }
  );
}

export function fetchStockQuote(symbol, { forceRefresh = false, signal } = {}) {
  const sym = String(symbol || "").trim().toUpperCase();
  return loadStockQuoteCached(
    sym,
    async () => {
      const json = await stocksApi.getQuote(sym);
      if (!json?.success || !json?.data) {
        throw new Error(json?.message || "Gagal memuat data quote.");
      }
      return json.data;
    },
    { forceRefresh, signal }
  );
}

export function fetchStockHistory(symbol, range = "1y", { interval, forceRefresh = false, signal } = {}) {
  const sym = String(symbol || "").trim().toUpperCase();
  const key = `${sym}|${range}|${interval || ""}`;
  return loadStockHistoryCached(
    key,
    async () => {
      const json = await stocksApi.getHistory(sym, range, interval ? { interval } : {});
      return json?.success && Array.isArray(json.data?.candles) ? json.data.candles : [];
    },
    { forceRefresh, signal }
  );
}

export function fetchStockFinancialHistory(symbol, { forceRefresh = false, signal } = {}) {
  const sym = String(symbol || "").trim().toUpperCase();
  return loadFinancialHistoryCached(
    sym,
    async () => {
      const json = await stocksApi.getFinancialHistory(sym);
      if (!json?.success || !json?.data) {
        throw new Error(json?.message || "Gagal memuat riwayat laporan keuangan.");
      }
      return json.data;
    },
    { forceRefresh, signal }
  );
}

export function fetchStockComparison(symbols, range = "1y", { forceRefresh = false, signal } = {}) {
  const symKey = Array.isArray(symbols) ? symbols.join(",") : String(symbols || "");
  return loadStockComparisonCached(
    `${symKey}|${range}`,
    async () => {
      const json = await stocksApi.compare(symKey, range);
      if (!json?.success || !json?.data) {
        throw new Error(json?.message || "Gagal memuat data perbandingan saham.");
      }
      return json.data;
    },
    { forceRefresh, signal }
  );
}
