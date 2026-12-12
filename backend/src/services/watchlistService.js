import prisma from "../lib/prisma.js";
import { ConflictError, NotFoundError } from "../utils/appError.js";

const toNullableNumber = (val) => {
  if (val === null || val === undefined) return null;
  const num = Number(val);
  return Number.isFinite(num) ? num : null;
};

const serializeVolume = (volume) => {
  if (volume === null || volume === undefined) return null;
  if (typeof volume === "bigint") {
    return volume <= BigInt(Number.MAX_SAFE_INTEGER)
      ? Number(volume)
      : volume.toString();
  }
  const num = Number(volume);
  return Number.isFinite(num) ? num : null;
};

/**
 * Ekstrak deret titik harga intraday dari entri api_cache jika tersedia.
 */
const extractSparklineFromCache = (cacheRow) => {
  const candles = cacheRow?.responseData?.candles;
  if (!Array.isArray(candles) || candles.length === 0) return [];
  return candles
    .map((c) => {
      const price = Number(c?.close);
      if (!Number.isFinite(price)) return null;
      return {
        price,
        time: c?.time ?? null,
      };
    })
    .filter(Boolean);
};

const formatWatchlistEntry = (row, intradayCacheMap = new Map()) => {
  const stock = row.stock || {};
  const dp = stock.dailyPrice || null;
  const f = stock.fundamentals || null;

  const closePrice = toNullableNumber(dp?.closePrice);
  const changeAmount = toNullableNumber(dp?.changeAmount);
  const changePercent = toNullableNumber(dp?.changePercent);
  const openPrice = toNullableNumber(dp?.openPrice);
  const highPrice = toNullableNumber(dp?.highPrice);
  const lowPrice = toNullableNumber(dp?.lowPrice);
  const volume = serializeVolume(dp?.volume);

  const cacheKey = `chart_${row.symbol}.JK_intraday_5m`;
  const cachedChart = intradayCacheMap.get(cacheKey);
  const sparkline = cachedChart ? extractSparklineFromCache(cachedChart) : [];

  return {
    id: row.id,
    symbol: row.symbol,
    companyName: stock.companyName || row.symbol,
    sector: stock.sector || "Lainnya",
    industry: stock.industry || "-",
    logoUrl: stock.logoUrl || null,
    exchange: stock.exchange || "IDX",
    isIdx80: Boolean(stock.isIdx80),
    price: closePrice,
    change: changeAmount,
    changePercent,
    openPrice,
    highPrice,
    lowPrice,
    volume,
    marketCap: toNullableNumber(f?.marketCap),
    peRatio: toNullableNumber(f?.peRatio),
    pbvRatio: toNullableNumber(f?.pbvRatio),
    roe: toNullableNumber(f?.roe),
    dividendYield: toNullableNumber(f?.dividendYield),
    financialPeriod: f?.financialPeriod || null,
    lastPriceUpdated: dp?.lastUpdated || null,
    addedAt: row.createdAt,
    sparkline,
  };
};

const WATCHLIST_STOCK_INCLUDE = {
  stock: {
    select: {
      symbol: true,
      companyName: true,
      sector: true,
      industry: true,
      logoUrl: true,
      exchange: true,
      isIdx80: true,
      dailyPrice: {
        select: {
          closePrice: true,
          changeAmount: true,
          changePercent: true,
          openPrice: true,
          highPrice: true,
          lowPrice: true,
          volume: true,
          lastUpdated: true,
        },
      },
      fundamentals: {
        select: {
          marketCap: true,
          peRatio: true,
          pbvRatio: true,
          roe: true,
          dividendYield: true,
          financialPeriod: true,
        },
      },
    },
  },
};

/**
 * Mengambil seluruh daftar watchlist milik pengguna terautentikasi
 * beserta harga pasar terkini, rasio PE/PBV, dan cache sparkline batch.
 */
export async function getUserWatchlist(userId) {
  const entries = await prisma.watchlist.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: WATCHLIST_STOCK_INCLUDE,
  });

  if (entries.length === 0) {
    return [];
  }

  const endpointKeys = entries.map((item) => `chart_${item.symbol}.JK_intraday_5m`);
  const cachedRows = await prisma.apiCache.findMany({
    where: {
      endpointKey: { in: endpointKeys },
      expiresAt: { gt: new Date() },
    },
    select: {
      endpointKey: true,
      responseData: true,
    },
  });

  const intradayCacheMap = new Map(
    cachedRows.map((row) => [row.endpointKey, row])
  );

  return entries.map((entry) => formatWatchlistEntry(entry, intradayCacheMap));
}

/**
 * Menambahkan emiten resmi ke watchlist pengguna terautentikasi.
 * Menjaga isolasi userId dan menolak duplikasi (409 Conflict).
 */
export async function addStockToWatchlist(userId, symbol) {
  const normalizedSymbol = String(symbol || "").trim().toUpperCase();

  const stock = await prisma.stock.findUnique({
    where: { symbol: normalizedSymbol },
    select: { symbol: true },
  });

  if (!stock) {
    throw new NotFoundError(
      `Emiten ${normalizedSymbol} tidak terdaftar dalam katalog saham Bursa Efek Indonesia.`
    );
  }

  const existing = await prisma.watchlist.findUnique({
    where: {
      userId_symbol: {
        userId,
        symbol: normalizedSymbol,
      },
    },
    select: { id: true },
  });

  if (existing) {
    throw new ConflictError(
      `Emiten ${normalizedSymbol} sudah tersimpan di watchlist Anda.`,
      { symbol: normalizedSymbol }
    );
  }

  try {
    const created = await prisma.watchlist.create({
      data: {
        userId,
        symbol: normalizedSymbol,
      },
      include: WATCHLIST_STOCK_INCLUDE,
    });

    const cachedChart = await prisma.apiCache.findFirst({
      where: {
        endpointKey: `chart_${normalizedSymbol}.JK_intraday_5m`,
        expiresAt: { gt: new Date() },
      },
      select: {
        endpointKey: true,
        responseData: true,
      },
    });

    const cacheMap = new Map();
    if (cachedChart) {
      cacheMap.set(cachedChart.endpointKey, cachedChart);
    }

    return formatWatchlistEntry(created, cacheMap);
  } catch (err) {
    if (err?.code === "P2002") {
      throw new ConflictError(
        `Emiten ${normalizedSymbol} sudah tersimpan di watchlist Anda.`,
        { symbol: normalizedSymbol }
      );
    }
    throw err;
  }
}

/**
 * Menghapus emiten dari watchlist milik pengguna terautentikasi.
 * Operasi strictly scoped pada userId JWT (anti-IDOR).
 */
export async function removeStockFromWatchlist(userId, symbol) {
  const normalizedSymbol = String(symbol || "").trim().toUpperCase();

  const deleted = await prisma.watchlist.deleteMany({
    where: {
      userId,
      symbol: normalizedSymbol,
    },
  });

  if (deleted.count === 0) {
    throw new NotFoundError(
      `Emiten ${normalizedSymbol} tidak ditemukan dalam watchlist Anda.`
    );
  }

  return {
    symbol: normalizedSymbol,
    removed: true,
  };
}
