import prisma from "../lib/prisma.js";
import { AppError } from "../utils/appError.js";
import { MarketDataService } from "./marketDataService.js";
import { NEWS_CREDIBILITY_WINDOW_DAYS, NewsService } from "./newsService.js";
import { syncIdx80Constituents } from "./idx80SyncService.js";

export const COMPARE_RANGE_CONFIG = {
  "1mo": { yahooRange: "1mo", yahooInterval: "1d", days: 31 },
  "3mo": { yahooRange: "3mo", yahooInterval: "1d", days: 92 },
  "6mo": { yahooRange: "6mo", yahooInterval: "1d", days: 183 },
  "1y": { yahooRange: "1y", yahooInterval: "1d", days: 366 },
  "3y": { yahooRange: "5y", yahooInterval: "1wk", days: 1096 },
  "5y": { yahooRange: "5y", yahooInterval: "1wk", days: 1826 },
};

const COMPARE_USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

const DEFAULT_USD_TO_IDR = 16200;
const inFlightFinancialFetches = new Map();
const symbolCompareCache = new Map();
const inFlightSymbolCompare = new Map();
const SYMBOL_COMPARE_TTL_MS = 3 * 60 * 1000;
const COLD_FINANCIAL_WAIT_MS = 1200;
const COLD_NEWS_WAIT_MS = 1200;

function raceWithTimeout(promise, ms) {
  let timerId;
  const timeout = new Promise((resolve) => {
    timerId = setTimeout(() => resolve({ timedOut: true, value: null }), ms);
  });
  return Promise.race([
    promise.then((value) => ({ timedOut: false, value })),
    timeout,
  ]).finally(() => clearTimeout(timerId));
}

const calcGrowthPct = (curr, prev) => {
  const c = toNumOrNull(curr);
  const p = toNumOrNull(prev);
  if (c === null || p === null || p === 0) return null;
  const g = ((c - p) / Math.abs(p)) * 100;
  return Number.isFinite(g) ? Number(g.toFixed(2)) : null;
};

const parseAnnualOrder = (period) => {
  const m = String(period || "").match(/(\d{4})/);
  return m ? Number(m[1]) : 0;
};

const parseQuarterOrder = (period) => {
  const m = String(period || "").match(/Q([1-4])\s*(\d{4})/i);
  return m ? Number(m[2]) * 10 + Number(m[1]) : 0;
};

const buildPeriodEntry = (rawItem, { periodKey, label, periodType, prevItem, currency, rate }) => {
  if (!rawItem) return null;
  const mult = currency === "USD" ? rate : 1;
  const conv = (rawVal, preIdr) => {
    const pre = toNumOrNull(preIdr);
    if (pre !== null) return pre;
    const n = toNumOrNull(rawVal);
    return n !== null ? Number((n * mult).toFixed(2)) : null;
  };

  return {
    periodKey,
    label,
    periodType,
    date: rawItem.date || null,
    revenue: toNumOrNull(rawItem.revenue),
    revenueIdr: conv(rawItem.revenue, rawItem.revenueIdr),
    netIncome: toNumOrNull(rawItem.netIncome),
    netIncomeIdr: conv(rawItem.netIncome, rawItem.netIncomeIdr),
    totalAssets: toNumOrNull(rawItem.totalAssets),
    totalAssetsIdr: conv(rawItem.totalAssets, rawItem.totalAssetsIdr),
    totalEquity: toNumOrNull(rawItem.totalEquity),
    totalEquityIdr: conv(rawItem.totalEquity, rawItem.totalEquityIdr),
    totalLiabilities: toNumOrNull(rawItem.totalLiabilities),
    totalLiabilitiesIdr: conv(rawItem.totalLiabilities, rawItem.totalLiabilitiesIdr),
    cashEquivalents: toNumOrNull(rawItem.cashEquivalents),
    cashEquivalentsIdr: conv(rawItem.cashEquivalents, rawItem.cashEquivalentsIdr),
    roe: toNumOrNull(rawItem.roe),
    roa: toNumOrNull(rawItem.roa),
    netProfitMargin: toNumOrNull(rawItem.netProfitMargin),
    der: toNumOrNull(rawItem.der),
    eps: toNumOrNull(rawItem.eps),
    epsIdr: conv(rawItem.eps, rawItem.epsIdr),
    revenueGrowth: prevItem ? calcGrowthPct(rawItem.revenue, prevItem.revenue) : null,
    netIncomeGrowth: prevItem ? calcGrowthPct(rawItem.netIncome, prevItem.netIncome) : null,
  };
};

/**
 * Ekstrak seluruh snapshot periode laporan keuangan (TTM, Tahunan, Kuartalan)
 * secara dinamis mengikuti laporan terbaru yang tersedia di sumber data.
 */
export function buildFinancialPeriodSnapshots(finData, normalizedFund) {
  const periods = {};
  const currency = normalizedFund?.financialCurrency || "IDR";
  const rate = normalizedFund?.usdToIdrRate || DEFAULT_USD_TO_IDR;

  if (!finData) return periods;

  const annualList = Array.isArray(finData.annual) ? finData.annual : [];
  for (let i = 0; i < annualList.length; i += 1) {
    const item = annualList[i];
    if (!item?.period) continue;
    const prev = i > 0 ? annualList[i - 1] : null;
    periods[item.period] = buildPeriodEntry(item, {
      periodKey: item.period,
      label: `${item.period} (Audit)`,
      periodType: "annual",
      prevItem: prev,
      currency,
      rate,
    });
  }

  const quarterlyList = Array.isArray(finData.quarterly) ? finData.quarterly : [];
  for (let i = 0; i < quarterlyList.length; i += 1) {
    const item = quarterlyList[i];
    if (!item?.period) continue;
    const prev = i > 0 ? quarterlyList[i - 1] : null;
    periods[item.period] = buildPeriodEntry(item, {
      periodKey: item.period,
      label: item.period,
      periodType: "quarterly",
      prevItem: prev,
      currency,
      rate,
    });
  }

  if (finData.ttm) {
    const latestAnnual = annualList.length > 0 ? annualList[annualList.length - 1] : null;
    const prevAnnual = annualList.length > 1 ? annualList[annualList.length - 2] : null;
    const refAnnual =
      latestAnnual && finData.ttm.date && latestAnnual.date === finData.ttm.date
        ? prevAnnual
        : latestAnnual;
    const qRangeSuffix =
      quarterlyList.length >= 2
        ? `${quarterlyList[0].period} - ${quarterlyList[quarterlyList.length - 1].period}`
        : "4 Kuartal Terakhir";
    periods.TTM = buildPeriodEntry(finData.ttm, {
      periodKey: "TTM",
      label: `TTM (${qRangeSuffix})`,
      periodType: "ttm",
      prevItem: refAnnual,
      currency,
      rate,
    });
  }

  return periods;
}

const ISSUE_THEMES = [
  { label: "kinerja laba & keuangan", re: /\b(laba|pendapatan|kinerja|kuartal|omzet|revenue|profit|earning)\b/i },
  { label: "dividen & aksi korporasi", re: /\b(dividen|rups|buyback|akuisisi|merger|rights issue|stock split|ekspansi)\b/i },
  { label: "pergerakan saham & arus asing", re: /\b(asing|net buy|net sell|ihsg|menguat|melemah|koreksi|rebound|saham|harga)\b/i },
  { label: "kredit, bunga & makro", re: /\b(kredit|bunga|bi rate|rupiah|inflasi|likuiditas|dpk|nim|ojk)\b/i },
  { label: "komoditas, energi & produksi", re: /\b(batu bara|batubara|nikel|emas|minyak|sawit|cpo|produksi|ekspor|energi)\b/i },
  { label: "risiko & tekanan pasar", re: /\b(tekanan|risiko|turun|anjlok|rugi|beban|utang|gagal|defisit|sanksi)\b/i },
];

/**
 * Agregasi sentimen berita kredibel & ringkasan isu utama per emiten dalam jendela 30 hari terakhir.
 */
export function aggregateStockNewsSentiment(
  rawArticles = [],
  symbol = "",
  { windowDays = NEWS_CREDIBILITY_WINDOW_DAYS } = {}
) {
  const articles = Array.isArray(rawArticles) ? rawArticles : [];
  const total = articles.length;

  if (total === 0) {
    return {
      total: 0,
      positive: 0,
      neutral: 0,
      negative: 0,
      positivePct: 0,
      neutralPct: 0,
      negativePct: 0,
      avgScore: 0,
      windowDays,
      credibleOnly: true,
      isLowSample: false,
      dominantLabel: "Belum tersedia",
      themes: [],
      issueSummary: `Belum ada berita kredibel untuk ${symbol} dalam ${windowDays} hari terakhir.`,
      topIssues: [],
    };
  }

  let positive = 0;
  let neutral = 0;
  let negative = 0;
  let scoreSum = 0;

  for (const item of articles) {
    const sent = String(item.sentiment || "NEUTRAL").toUpperCase();
    if (sent === "POSITIVE") positive += 1;
    else if (sent === "NEGATIVE") negative += 1;
    else neutral += 1;

    const sc = Number(item.sentimentScore ?? item.sentiment_score ?? 0);
    if (Number.isFinite(sc)) scoreSum += sc;
  }

  const positivePct = Number(((positive / total) * 100).toFixed(1));
  const neutralPct = Number(((neutral / total) * 100).toFixed(1));
  const negativePct = Number(Math.max(0, 100 - positivePct - neutralPct).toFixed(1));
  const avgScore = Number((scoreSum / total).toFixed(2));

  let dominantLabel = "Netral";
  if (positive > negative && positive >= neutral) dominantLabel = "Positif";
  else if (negative > positive && negative >= neutral) dominantLabel = "Negatif";
  else if (positive > negative && positivePct >= 40) dominantLabel = "Cenderung Positif";
  else if (negative > positive && negativePct >= 40) dominantLabel = "Cenderung Negatif";

  // Deteksi tema isu utama dari judul & ringkasan berita
  const themeCounts = ISSUE_THEMES.map((t) => {
    let hits = 0;
    for (const item of articles) {
      if (t.re.test(`${item.title || ""} ${item.description || ""}`)) hits += 1;
    }
    return { label: t.label, hits };
  })
    .filter((t) => t.hits > 0)
    .sort((a, b) => b.hits - a.hits);

  const themes = themeCounts.slice(0, 2).map((t) => t.label);
  const latestTitle = String(articles[0]?.title || "").trim();
  const isLowSample = total > 0 && total < 5;

  const dominantCount =
    dominantLabel.includes("Positif")
      ? positive
      : dominantLabel.includes("Negatif")
        ? negative
        : neutral;

  const issueSummary =
    themes.length > 0
      ? `${symbol} dominan ${dominantLabel.toLowerCase()} (${dominantCount} dari ${total} berita), banyak membahas ${themes.join(" dan ")}.`
      : `${symbol} dominan ${dominantLabel.toLowerCase()} (${dominantCount} dari ${total} berita)${
          latestTitle ? `, dengan sorotan terbaru: ${latestTitle}.` : "."
        }`;

  const topIssues = articles.slice(0, 3).map((item) => ({
    title: String(item.title || "").trim(),
    source: item.source || "Media Pasar Modal",
    sentiment: String(item.sentiment || "NEUTRAL").toLowerCase(),
    publishedAt: item.publishedAt
      ? new Date(item.publishedAt).toISOString()
      : item.published_at || null,
    url: item.url || null,
  }));

  return {
    total,
    positive,
    neutral,
    negative,
    positivePct,
    neutralPct,
    negativePct,
    avgScore,
    windowDays,
    credibleOnly: true,
    isLowSample,
    dominantLabel,
    themes,
    issueSummary,
    topIssues,
  };
}

export function collectAvailableFinancialPeriods(stocks) {
  let hasTtm = false;
  const annualSet = new Set();
  const quarterlySet = new Set();

  for (const st of stocks) {
    const map = st.financialPeriods || {};
    for (const [key, snap] of Object.entries(map)) {
      if (key === "TTM" || snap?.periodType === "ttm") {
        hasTtm = true;
      } else if (snap?.periodType === "annual" || /^FY\d{4}$/i.test(key)) {
        annualSet.add(key);
      } else if (snap?.periodType === "quarterly" || /^Q[1-4]\s*\d{4}$/i.test(key)) {
        quarterlySet.add(key);
      }
    }
  }

  const annual = Array.from(annualSet).sort((a, b) => parseAnnualOrder(b) - parseAnnualOrder(a));
  const quarterly = Array.from(quarterlySet)
    .sort((a, b) => parseQuarterOrder(b) - parseQuarterOrder(a))
    .slice(0, 4);

  const defaultPeriod = hasTtm ? "TTM" : annual[0] || quarterly[0] || "LATEST";

  return {
    hasTtm,
    annual,
    quarterly,
    defaultPeriod,
  };
}

const toIsoDateJakarta = (unixSec) => {
  const d = new Date(unixSec * 1000);
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(d);
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
};

const downsampleCandles = (candles, maxPoints = 120) => {
  if (!Array.isArray(candles) || candles.length <= maxPoints) return candles || [];
  const sampled = [candles[0]];
  const step = (candles.length - 1) / (maxPoints - 1);
  for (let i = 1; i < maxPoints - 1; i += 1) {
    sampled.push(candles[Math.round(i * step)]);
  }
  sampled.push(candles[candles.length - 1]);
  return sampled;
};

const computeVolatilityPct = (candles) => {
  if (!Array.isArray(candles) || candles.length < 5) return null;
  const returns = [];
  const gapsDays = [];
  for (let i = 1; i < candles.length; i += 1) {
    const prev = Number(candles[i - 1]?.close);
    const curr = Number(candles[i]?.close);
    const dt = (Number(candles[i]?.time) - Number(candles[i - 1]?.time)) / 86400;
    if (prev > 0 && curr > 0) {
      returns.push((curr - prev) / prev);
      if (dt > 0) gapsDays.push(dt);
    }
  }
  if (returns.length < 4) return null;

  gapsDays.sort((a, b) => a - b);
  const medianGap = gapsDays.length > 0 ? gapsDays[Math.floor(gapsDays.length / 2)] : 1;
  const periodsPerYear = medianGap <= 3.5 ? 252 : medianGap <= 11 ? 52 : 12;

  const mean = returns.reduce((acc, r) => acc + r, 0) / returns.length;
  const variance =
    returns.reduce((acc, r) => acc + (r - mean) ** 2, 0) / (returns.length - 1);
  const annualized = Math.sqrt(variance) * Math.sqrt(periodsPerYear) * 100;
  return Number.isFinite(annualized) ? Number(annualized.toFixed(2)) : null;
};

const toNumOrNull = (val) => {
  if (val === null || val === undefined) return null;
  const n = Number(val);
  return Number.isFinite(n) ? n : null;
};

/**
 * Deteksi & normalisasi mata uang laporan keuangan (USD vs IDR).
 * Memastikan emiten IDX80 berpelaporan USD (mis. ITMG, ADRO, INCO, MEDC)
 * tidak salah tampil sebagai IDR dan tetap dibandingkan secara adil dalam IDR.
 */
export function normalizeFundamentalCurrency(baseFund, currentPrice) {
  const rate =
    toNumOrNull(baseFund.usdToIdrRate) && Number(baseFund.usdToIdrRate) > 1000
      ? Number(baseFund.usdToIdrRate)
      : DEFAULT_USD_TO_IDR;

  let currency = String(baseFund.financialCurrency || "").toUpperCase();

  // Deteksi deterministik jika DB menyimpan angka laporan dalam USD tanpa kolom mata uang
  if (currency !== "USD") {
    const pe = toNumOrNull(baseFund.peRatio);
    const eps = toNumOrNull(baseFund.eps);
    const pbv = toNumOrNull(baseFund.pbvRatio);
    const mcap = toNumOrNull(baseFund.marketCap);
    const equity = toNumOrNull(baseFund.totalEquity);
    const price = toNumOrNull(currentPrice);

    const epsImpliesUsd =
      price > 0 && pe > 0 && eps > 0 && price / pe / eps > 5000;
    const equityImpliesUsd =
      mcap > 0 && pbv > 0 && equity > 0 && mcap / pbv / equity > 5000;

    if (epsImpliesUsd || equityImpliesUsd) {
      currency = "USD";
    } else if (!currency) {
      currency = "IDR";
    }
  }

  const mult = currency === "USD" ? rate : 1;
  const convert = (rawVal, precomputedIdr) => {
    const pre = toNumOrNull(precomputedIdr);
    if (pre !== null) return pre;
    const n = toNumOrNull(rawVal);
    return n !== null ? Number((n * mult).toFixed(2)) : null;
  };

  return {
    marketCap: toNumOrNull(baseFund.marketCap),
    peRatio: toNumOrNull(baseFund.peRatio),
    pbvRatio: toNumOrNull(baseFund.pbvRatio),
    roe: toNumOrNull(baseFund.roe),
    roa: toNumOrNull(baseFund.roa),
    netProfitMargin: toNumOrNull(baseFund.netProfitMargin),
    der: toNumOrNull(baseFund.der),
    eps: toNumOrNull(baseFund.eps),
    epsIdr: convert(baseFund.eps, baseFund.epsIdr),
    dividendYield: toNumOrNull(baseFund.dividendYield),
    revenue: toNumOrNull(baseFund.revenue),
    revenueIdr: convert(baseFund.revenue, baseFund.revenueIdr),
    netIncome: toNumOrNull(baseFund.netIncome),
    netIncomeIdr: convert(baseFund.netIncome, baseFund.netIncomeIdr),
    totalAssets: toNumOrNull(baseFund.totalAssets),
    totalAssetsIdr: convert(baseFund.totalAssets, baseFund.totalAssetsIdr),
    totalEquity: toNumOrNull(baseFund.totalEquity),
    totalEquityIdr: convert(baseFund.totalEquity, baseFund.totalEquityIdr),
    totalLiabilities: toNumOrNull(baseFund.totalLiabilities),
    totalLiabilitiesIdr: convert(baseFund.totalLiabilities, baseFund.totalLiabilitiesIdr),
    cashEquivalents: toNumOrNull(baseFund.cashEquivalents),
    cashEquivalentsIdr: convert(baseFund.cashEquivalents, baseFund.cashEquivalentsIdr),
    revenueGrowth: toNumOrNull(baseFund.revenueGrowth),
    netIncomeGrowth: toNumOrNull(baseFund.netIncomeGrowth),
    financialPeriod: baseFund.financialPeriod || "FY Audit",
    financialCurrency: currency,
    usdToIdrRate: rate,
  };
}

async function fetchComparisonChart(sym, rangeKey) {
  const cfg = COMPARE_RANGE_CONFIG[rangeKey] || COMPARE_RANGE_CONFIG["1y"];
  const ticker = `${sym}.JK`;
  const endpointKey = `compare_chart_${ticker}_${cfg.yahooRange}_${cfg.yahooInterval}`;

  try {
    const cached = await prisma.apiCache.findUnique({ where: { endpointKey } });
    if (cached && new Date(cached.expiresAt) > new Date() && cached.responseData) {
      return cached.responseData;
    }
  } catch {
    // Abaikan error baca cache
  }

  const url = `https://query2.finance.yahoo.com/v8/finance/chart/${ticker}?interval=${cfg.yahooInterval}&range=${cfg.yahooRange}`;
  const resp = await fetch(url, {
    headers: { "User-Agent": COMPARE_USER_AGENT },
    signal: AbortSignal.timeout(8000),
  });
  if (!resp.ok) {
    return MarketDataService.fetchYahooChart(sym, "1d", "1d");
  }
  const json = await resp.json();
  const result = json?.chart?.result?.[0];
  if (!result || !Array.isArray(result.timestamp)) {
    return MarketDataService.fetchYahooChart(sym, "1d", "1d");
  }

  const meta = result.meta || {};
  const quote = result.indicators?.quote?.[0] || {};
  const candles = [];
  let lastTs = null;

  result.timestamp.forEach((ts, idx) => {
    const close = quote.close?.[idx];
    if (close == null || Number.isNaN(close) || close <= 0) return;
    if (lastTs !== null && ts <= lastTs) return;
    lastTs = ts;
    candles.push({
      time: ts,
      open: Number((quote.open?.[idx] ?? close).toFixed(2)),
      high: Number((quote.high?.[idx] ?? close).toFixed(2)),
      low: Number((quote.low?.[idx] ?? close).toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Number(quote.volume?.[idx] || 0),
    });
  });

  const currentPrice =
    Number(meta.regularMarketPrice) ||
    (candles.length > 0 ? candles[candles.length - 1].close : null);
  const prevClose =
    Number(meta.chartPreviousClose || meta.previousClose) ||
    (candles.length >= 2 ? candles[candles.length - 2].close : currentPrice);
  const isDailyInterval = cfg.yahooInterval === "1d";
  const dailyPrev = isDailyInterval
    ? candles.length >= 2
      ? candles[candles.length - 2].close
      : prevClose
    : null;
  const changeAmount =
    isDailyInterval && currentPrice !== null && dailyPrev
      ? Number((currentPrice - dailyPrev).toFixed(2))
      : null;
  const changePercent =
    isDailyInterval && changeAmount !== null && dailyPrev > 0
      ? Number(((changeAmount / dailyPrev) * 100).toFixed(2))
      : null;

  const payload = {
    longName: meta.longName || meta.shortName || sym,
    regularMarketPrice: currentPrice,
    changeAmount,
    changePercent,
    regularMarketVolume: Number(meta.regularMarketVolume || 0) || null,
    candles,
  };

  try {
    await prisma.apiCache.upsert({
      where: { endpointKey },
      update: {
        responseData: payload,
        fetchedAt: new Date(),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
      create: {
        provider: "yahoo-finance-compare",
        endpointKey,
        responseData: payload,
        fetchedAt: new Date(),
        expiresAt: new Date(Date.now() + 15 * 60 * 1000),
      },
    });
  } catch {
    // Abaikan error simpan cache
  }

  return payload;
}

/**
 * Validasi & eksekusi komparasi 2–4 saham IDX80 secara terstruktur.
 */
export async function buildStockComparison({
  rawSymbolsParam,
  rawRangeParam,
  sanitizeFundamental,
  buildRealFundamentalObject,
  fetchFinancialDataFromSource,
}) {
  await syncIdx80Constituents();

  const hasExplicitParam =
    rawSymbolsParam !== undefined && String(rawSymbolsParam).trim().length > 0;

  let targetSymbols;
  if (!hasExplicitParam) {
    targetSymbols = ["BBCA", "BBRI", "BMRI"];
  } else {
    const rawTokens = String(rawSymbolsParam)
      .split(",")
      .map((s) => s.trim().toUpperCase().replace(".JK", ""))
      .filter(Boolean);

    const invalidTokens = rawTokens.filter((s) => !/^[A-Z0-9-]{2,10}$/.test(s));
    if (invalidTokens.length > 0) {
      throw new AppError(
        "Format kode saham tidak valid. Gunakan kode emiten IDX80 (mis. BBCA,BBRI).",
        400,
        "INVALID_SYMBOL_FORMAT"
      );
    }

    const uniqueSymbols = Array.from(new Set(rawTokens));
    if (uniqueSymbols.length < 2 || uniqueSymbols.length > 4) {
      throw new AppError(
        "Pilih minimal 2 dan maksimal 4 saham.",
        400,
        "INVALID_SYMBOL_COUNT"
      );
    }
    targetSymbols = uniqueSymbols;
  }

  // Batch lookup IDX80 whitelist dari DB (mencegah SSRF/DoS subprocess untuk ticker fiktif)
  const dbRows = await prisma.stock.findMany({
    where: {
      symbol: { in: targetSymbols },
      isIdx80: true,
    },
    include: { dailyPrice: true, fundamentals: true },
  });

  const dbBySymbol = new Map(dbRows.map((row) => [row.symbol, row]));
  const missingSymbols = targetSymbols.filter((sym) => !dbBySymbol.has(sym));
  if (missingSymbols.length > 0) {
    throw new AppError(
      `Emiten berikut tidak terdaftar dalam indeks IDX80: ${missingSymbols.join(", ")}.`,
      400,
      "NON_IDX80_SYMBOL"
    );
  }

  const rawRange = String(rawRangeParam || "1y").toLowerCase();
  const range = COMPARE_RANGE_CONFIG[rawRange] ? rawRange : "1y";
  const lookbackSec = COMPARE_RANGE_CONFIG[range].days * 24 * 60 * 60;

  // Batch lookup cache financial_history agar tidak N+1 query
  const finCacheKeys = targetSymbols.map((sym) => `financial_history_${sym}`);
  const finCacheRows = await prisma.apiCache.findMany({
    where: { endpointKey: { in: finCacheKeys } },
  });
  const finCacheBySym = new Map(
    finCacheRows.map((row) => [row.endpointKey.replace("financial_history_", ""), row])
  );

  const settled = await Promise.allSettled(
    targetSymbols.map(async (sym) => {
      const cacheKey = `${sym}|${range}`;
      const memHit = symbolCompareCache.get(cacheKey);
      if (memHit && Date.now() - memHit.at < SYMBOL_COMPARE_TTL_MS) {
        return memHit.value;
      }

      if (inFlightSymbolCompare.has(cacheKey)) {
        return inFlightSymbolCompare.get(cacheKey);
      }

      const loadSymbolBundle = async () => {
      const dbStock = dbBySymbol.get(sym);

      let baseFund = sanitizeFundamental(dbStock?.fundamentals) || {};
      const hasCoreDbFund = Boolean(
        baseFund.marketCap || baseFund.peRatio || baseFund.revenue || baseFund.netIncome
      );
      let finHistoryData = finCacheBySym.get(sym)?.responseData || null;
      const cachedFin = finCacheBySym.get(sym);
      let enrichmentPending = false;

      // Jalankan 3 sumber data (Chart Yahoo, Laporan Keuangan, dan Berita) SECARA PARALEL
      const chartTask = fetchComparisonChart(sym, range).catch((chartErr) => {
        console.warn(`Compare chart fallback untuk ${sym}:`, chartErr.message);
        return null;
      });

      const finTask = (async () => {
        if (finHistoryData) {
          const isFresh = cachedFin && new Date(cachedFin.expiresAt) > new Date();
          if (isFresh) {
            return finHistoryData;
          }
          // Cache lama tetap dipakai instan sementara refresh ringan berjalan di background
          if (typeof fetchFinancialDataFromSource === "function" && !inFlightFinancialFetches.has(sym)) {
            const bg = fetchFinancialDataFromSource(sym)
              .catch(() => {})
              .finally(() => inFlightFinancialFetches.delete(sym));
            inFlightFinancialFetches.set(sym, bg);
          }
          return finHistoryData;
        }

        if (typeof fetchFinancialDataFromSource !== "function") return null;

        let pending = inFlightFinancialFetches.get(sym);
        if (!pending) {
          pending = fetchFinancialDataFromSource(sym)
            .catch((finErr) => {
              console.warn(`Compare financial enrichment skip untuk ${sym}:`, finErr.message);
              return null;
            })
            .finally(() => {
              inFlightFinancialFetches.delete(sym);
            });
          inFlightFinancialFetches.set(sym, pending);
        }

        // Jika fundamental dasar sudah ada di DB, jangan blokir user hingga 8 detik menunggu Python yfinance;
        // beri jendela 1.2 detik lalu lanjut tampil instan sementara Python selesai di background.
        const budgetMs = hasCoreDbFund ? COLD_FINANCIAL_WAIT_MS : 8000;
        const raced = await raceWithTimeout(pending, budgetMs);
        if (raced.timedOut) {
          enrichmentPending = true;
          return null;
        }
        return raced.value;
      })();

      const newsTask = (async () => {
        try {
          const [cachedNews, syncFresh] = await Promise.all([
            NewsService.getCachedCompanyNews(100, sym, null, {
              maxDays: NEWS_CREDIBILITY_WINDOW_DAYS,
            }).catch(() => []),
            NewsService.isCompanyNewsSyncFresh(sym).catch(() => false),
          ]);

          if (syncFresh) {
            return cachedNews;
          }

          if (cachedNews.length > 0) {
            // Sudah ada berita di DB -> kembalikan instan, segarkan RSS di background
            void NewsService.getCredibleCompanyNewsWindow(sym, {
              maxDays: NEWS_CREDIBILITY_WINDOW_DAYS,
              maxItems: 100,
            }).catch(() => {});
            return cachedNews;
          }

          // Belum ada berita sama sekali: tunggu maksimal 1.2 detik agar tambah saham tetap responsif
          const livePromise = NewsService.getCredibleCompanyNewsWindow(sym, {
            maxDays: NEWS_CREDIBILITY_WINDOW_DAYS,
            maxItems: 100,
          }).catch(() => []);
          const raced = await raceWithTimeout(livePromise, COLD_NEWS_WAIT_MS);
          if (!raced.timedOut && Array.isArray(raced.value)) {
            return raced.value;
          }
          enrichmentPending = true;
          return [];
        } catch {
          return [];
        }
      })();

      const [chartData, resolvedFinData, symNews] = await Promise.all([
        chartTask,
        finTask,
        newsTask,
      ]);

      if (resolvedFinData) {
        finHistoryData = resolvedFinData;
        const realFund = buildRealFundamentalObject(resolvedFinData, sym);
        if (realFund) {
          baseFund = {
            ...baseFund,
            ...Object.fromEntries(
              Object.entries(realFund).filter(([, v]) => v !== null && v !== undefined)
            ),
          };
        }
      } else if (finHistoryData) {
        if (finHistoryData.financialCurrency) {
          baseFund.financialCurrency = finHistoryData.financialCurrency;
        }
        if (finHistoryData.usdToIdrRate) {
          baseFund.usdToIdrRate = finHistoryData.usdToIdrRate;
        }
      }

      const allCandles = Array.isArray(chartData?.candles) ? chartData.candles : [];
      const latestCandleTs =
        allCandles.length > 0
          ? Number(allCandles[allCandles.length - 1].time)
          : Math.floor(Date.now() / 1000);
      const cutoffSec = latestCandleTs - lookbackSec;
      const windowCandles = allCandles.filter(
        (c) => Number(c.time) >= cutoffSec && Number(c.close) > 0
      );
      const effectiveCandles = windowCandles.length >= 2 ? windowCandles : allCandles;

      const firstClose = effectiveCandles.length > 0 ? Number(effectiveCandles[0].close) : null;
      const lastClose =
        effectiveCandles.length > 0
          ? Number(effectiveCandles[effectiveCandles.length - 1].close)
          : null;

      const periodReturn =
        firstClose && lastClose && firstClose > 0
          ? Number((((lastClose - firstClose) / firstClose) * 100).toFixed(2))
          : null;
      const annualizedVolatility = computeVolatilityPct(effectiveCandles);

      let maxDrawdown = null;
      if (effectiveCandles.length >= 2) {
        let peak = Number(effectiveCandles[0].close);
        let worstDd = 0;
        for (const c of effectiveCandles) {
          const cl = Number(c.close);
          if (cl > peak) peak = cl;
          if (peak > 0) {
            const dd = ((cl - peak) / peak) * 100;
            if (dd < worstDd) worstDd = dd;
          }
        }
        maxDrawdown = Number(worstDd.toFixed(2));
      }

      let periodHigh = null;
      let periodLow = null;
      if (effectiveCandles.length > 0) {
        periodHigh = Math.max(...effectiveCandles.map((c) => Number(c.high || c.close)));
        periodLow = Math.min(...effectiveCandles.map((c) => Number(c.low || c.close)));
      }

      const validVolumes = effectiveCandles
        .map((c) => Number(c.volume || 0))
        .filter((v) => v > 0);
      const avgVolume =
        validVolumes.length > 0
          ? Math.round(validVolumes.reduce((acc, v) => acc + v, 0) / validVolumes.length)
          : null;

      const sampled = downsampleCandles(effectiveCandles, 120);
      const byDate = new Map();
      for (const c of sampled) {
        const isoDate = toIsoDateJakarta(Number(c.time));
        const closeNum = Number(c.close);
        byDate.set(isoDate, {
          date: isoDate,
          close: Number(closeNum.toFixed(2)),
          volume: Number(c.volume || 0),
        });
      }

      const normalizedSeries = Array.from(byDate.values())
        .sort((a, b) => a.date.localeCompare(b.date))
        .map((c) => ({
          date: c.date,
          close: c.close,
          returnPct:
            firstClose && firstClose > 0
              ? Number((((c.close - firstClose) / firstClose) * 100).toFixed(2))
              : 0,
          volume: c.volume,
        }));

      const currentPrice =
        Number(chartData?.regularMarketPrice) ||
        lastClose ||
        (dbStock?.dailyPrice?.closePrice !== undefined
          ? Number(dbStock.dailyPrice.closePrice)
          : null);

      const changeAmount =
        chartData?.changeAmount !== undefined && chartData?.changeAmount !== null
          ? Number(chartData.changeAmount)
          : dbStock?.dailyPrice?.changeAmount !== undefined
            ? Number(dbStock.dailyPrice.changeAmount)
            : null;

      const changePercent =
        chartData?.changePercent !== undefined && chartData?.changePercent !== null
          ? Number(chartData.changePercent)
          : dbStock?.dailyPrice?.changePercent !== undefined
            ? Number(dbStock.dailyPrice.changePercent)
            : null;

      const lastCandleVol =
        effectiveCandles.length > 0
          ? Number(effectiveCandles[effectiveCandles.length - 1].volume || 0)
          : 0;
      const volume =
        chartData?.regularMarketVolume !== undefined && chartData?.regularMarketVolume !== null
          ? Number(chartData.regularMarketVolume)
          : lastCandleVol > 0
            ? lastCandleVol
            : dbStock?.dailyPrice?.volume
              ? Number(dbStock.dailyPrice.volume)
              : null;

      const normalizedFund = normalizeFundamentalCurrency(baseFund, currentPrice);
      const financialPeriods = buildFinancialPeriodSnapshots(finHistoryData, normalizedFund);
      const newsSentiment = aggregateStockNewsSentiment(symNews, sym, {
        windowDays: NEWS_CREDIBILITY_WINDOW_DAYS,
      });

      const bundle = {
        symbol: sym,
        companyName: dbStock?.companyName || chartData?.longName || sym,
        sector: dbStock?.sector || "Lainnya",
        industry: dbStock?.industry || "-",
        exchange: dbStock?.exchange || "IDX",
        logoUrl: dbStock?.logoUrl || `https://assets.stockbit.com/logos/companies/${sym}.png`,
        price: {
          current: currentPrice,
          changeAmount,
          changePercent,
          volume,
          avgVolume,
          periodHigh,
          periodLow,
        },
        performance: {
          range,
          periodReturn,
          annualizedVolatility,
          maxDrawdown,
          dataPoints: effectiveCandles.length,
        },
        fundamentals: normalizedFund,
        financialPeriods,
        newsSentiment,
        series: normalizedSeries,
        _enrichmentPending: enrichmentPending,
      };

      if (!enrichmentPending) {
        if (symbolCompareCache.size >= 160) {
          const oldest = symbolCompareCache.keys().next().value;
          if (oldest !== undefined) symbolCompareCache.delete(oldest);
        }
        symbolCompareCache.set(cacheKey, { value: bundle, at: Date.now() });
      }

      return bundle;
      };

      const job = loadSymbolBundle().finally(() => {
        if (inFlightSymbolCompare.get(cacheKey) === job) {
          inFlightSymbolCompare.delete(cacheKey);
        }
      });
      inFlightSymbolCompare.set(cacheKey, job);
      return job;
    })
  );

  const stocks = settled
    .filter((r) => r.status === "fulfilled" && r.value)
    .map((r) => r.value);

  if (stocks.length === 0) {
    throw new AppError(
      "Tidak ada data saham valid yang ditemukan untuk dibandingkan.",
      404,
      "NO_VALID_STOCKS"
    );
  }

  // Gabungkan deret tanggal terpadu untuk grafik performa, harga, sparkline & volume
  const allDatesSet = new Set();
  const bySymbolDate = new Map();
  for (const st of stocks) {
    const dateMap = new Map();
    for (const pt of st.series) {
      allDatesSet.add(pt.date);
      dateMap.set(pt.date, pt);
    }
    bySymbolDate.set(st.symbol, dateMap);
  }

  const sortedDates = Array.from(allDatesSet).sort();
  const lastKnown = new Map();
  const chartSeries = sortedDates.map((date) => {
    const row = { date };
    for (const st of stocks) {
      const pt = bySymbolDate.get(st.symbol)?.get(date);
      if (pt) {
        lastKnown.set(st.symbol, pt);
        row[st.symbol] = pt.returnPct;
        row[`${st.symbol}_price`] = pt.close;
        row[`${st.symbol}_volume`] = pt.volume;
      } else if (lastKnown.has(st.symbol)) {
        const prev = lastKnown.get(st.symbol);
        row[st.symbol] = prev.returnPct;
        row[`${st.symbol}_price`] = prev.close;
        row[`${st.symbol}_volume`] = 0;
      } else {
        row[st.symbol] = null;
        row[`${st.symbol}_price`] = null;
        row[`${st.symbol}_volume`] = 0;
      }
    }
    return row;
  });

  // Saran emiten peer satu sektor dari katalog IDX80
  const primarySector = stocks[0]?.sector;
  let suggestedPeers = [];
  if (primarySector && primarySector !== "Lainnya") {
    const peerRows = await prisma.stock.findMany({
      where: {
        isIdx80: true,
        sector: primarySector,
        symbol: { notIn: stocks.map((s) => s.symbol) },
      },
      take: 8,
      orderBy: { symbol: "asc" },
      include: { dailyPrice: true, fundamentals: true },
    });
    suggestedPeers = peerRows.map((p) => ({
      symbol: p.symbol,
      companyName: p.companyName,
      sector: p.sector,
      logoUrl: p.logoUrl || `https://assets.stockbit.com/logos/companies/${p.symbol}.png`,
      price: p.dailyPrice?.closePrice !== undefined ? Number(p.dailyPrice.closePrice) : null,
      changePercent:
        p.dailyPrice?.changePercent !== undefined ? Number(p.dailyPrice.changePercent) : null,
      marketCap: p.fundamentals?.marketCap ? Number(p.fundamentals.marketCap) : null,
    }));
    suggestedPeers.sort((a, b) => (b.marketCap || 0) - (a.marketCap || 0));
  }

  const availableFinancialPeriods = collectAvailableFinancialPeriods(stocks);
  const pendingEnrichmentSymbols = stocks
    .filter((s) => s._enrichmentPending)
    .map((s) => s.symbol);

  return {
    range,
    symbols: stocks.map((s) => s.symbol),
    availableFinancialPeriods,
    pendingEnrichmentSymbols,
    stocks: stocks.map(({ series: _series, _enrichmentPending, ...rest }) => rest),
    chartSeries,
    suggestedPeers: suggestedPeers.slice(0, 6),
  };
}
