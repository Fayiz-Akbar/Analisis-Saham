import prisma from "../lib/prisma.js";
import { NotFoundError, ValidationError } from "../utils/appError.js";

export const LOT_SIZE = 100;
export const DEFAULT_VIRTUAL_BALANCE = 10_000_000;
export const SIMULATION_NOTICE = "Simulasi Modal Virtual • Tanpa Risiko Riil";

const roundMoney = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const toNumber = (val, fallback = 0) => {
  if (val === null || val === undefined) return fallback;
  const num = Number(val);
  return Number.isFinite(num) ? num : fallback;
};

/**
 * Resolusi harga acuan saham otoritatif dari tabel Stock + StockDailyPrice (hasil cache Yahoo Finance / IDX80).
 * Server tidak pernah mempercayai harga yang dikirim dari klien.
 */
export const resolveAuthoritativeMarketPrice = async (symbol, { db = prisma } = {}) => {
  const normalized = String(symbol || "").trim().toUpperCase();
  const stock = await db.stock.findUnique({
    where: { symbol: normalized },
    select: {
      symbol: true,
      companyName: true,
      sector: true,
      industry: true,
      logoUrl: true,
      exchange: true,
      dailyPrice: {
        select: {
          closePrice: true,
          changeAmount: true,
          changePercent: true,
          openPrice: true,
          highPrice: true,
          lowPrice: true,
          lastUpdated: true,
        },
      },
    },
  });

  if (!stock) {
    throw new NotFoundError(`Emiten ${normalized} tidak ditemukan dalam katalog saham BEI.`);
  }

  const pricePerShare = roundMoney(toNumber(stock.dailyPrice?.closePrice, 0));
  if (!pricePerShare || pricePerShare <= 0) {
    throw new ValidationError(
      `Harga acuan pasar untuk emiten ${normalized} belum tersedia. Coba pilih emiten IDX80 lainnya.`
    );
  }

  return {
    symbol: stock.symbol,
    companyName: stock.companyName,
    sector: stock.sector,
    industry: stock.industry,
    logoUrl: stock.logoUrl,
    exchange: stock.exchange || "IDX",
    pricePerShare,
    pricePerLot: roundMoney(pricePerShare * LOT_SIZE),
    changeAmount: roundMoney(toNumber(stock.dailyPrice?.changeAmount, 0)),
    changePercent: roundMoney(toNumber(stock.dailyPrice?.changePercent, 0)),
    priceSource: "Yahoo Finance / IDX Market Cache",
    priceTimestamp: stock.dailyPrice?.lastUpdated || new Date(),
  };
};

/**
 * Ambil saldo kas virtual & ringkasan kepemilikan aktif milik pengguna (GET /api/virtual-trade/balance)
 */
export const getVirtualBalanceForUser = async (userId, { db = prisma } = {}) => {
  const [user, holdings] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        virtualBalance: true,
        initialVirtualCapital: true,
      },
    }),
    db.virtualHolding.findMany({
      where: { userId },
      orderBy: [{ updatedAt: "desc" }],
      include: {
        stock: {
          select: {
            symbol: true,
            companyName: true,
            sector: true,
            logoUrl: true,
            dailyPrice: {
              select: {
                closePrice: true,
                changePercent: true,
                lastUpdated: true,
              },
            },
          },
        },
      },
    }),
  ]);

  if (!user) {
    throw new NotFoundError("Akun pengguna tidak ditemukan.");
  }

  const cashBalance = roundMoney(toNumber(user.virtualBalance, DEFAULT_VIRTUAL_BALANCE));
  const initialCapital = roundMoney(
    toNumber(user.initialVirtualCapital, DEFAULT_VIRTUAL_BALANCE)
  );

  const formattedHoldings = holdings.map((h) => {
    const avgBuyPrice = roundMoney(toNumber(h.avgBuyPrice, 0));
    const currentPrice = roundMoney(
      toNumber(h.stock?.dailyPrice?.closePrice, avgBuyPrice)
    );
    const investedAmount = roundMoney(h.shares * avgBuyPrice);
    const marketValue = roundMoney(h.shares * currentPrice);
    const unrealizedPnl = roundMoney(marketValue - investedAmount);
    const unrealizedPnlPct =
      investedAmount > 0 ? roundMoney((unrealizedPnl / investedAmount) * 100) : 0;

    return {
      id: h.id,
      symbol: h.symbol,
      companyName: h.stock?.companyName || h.symbol,
      sector: h.stock?.sector || "Lainnya",
      logoUrl: h.stock?.logoUrl || null,
      lots: h.lots,
      shares: h.shares,
      avgBuyPrice,
      currentPrice,
      investedAmount,
      marketValue,
      unrealizedPnl,
      unrealizedPnlPct,
      priceTimestamp: h.stock?.dailyPrice?.lastUpdated || h.updatedAt,
    };
  });

  const totalStockMarketValue = roundMoney(
    formattedHoldings.reduce((acc, item) => acc + item.marketValue, 0)
  );
  const totalPortfolioValue = roundMoney(cashBalance + totalStockMarketValue);
  const totalReturnAmount = roundMoney(totalPortfolioValue - initialCapital);
  const totalReturnPct =
    initialCapital > 0 ? roundMoney((totalReturnAmount / initialCapital) * 100) : 0;

  return {
    virtualBalance: cashBalance,
    initialVirtualCapital: initialCapital,
    totalStockMarketValue,
    totalPortfolioValue,
    totalReturnAmount,
    totalReturnPct,
    holdingsCount: formattedHoldings.length,
    holdings: formattedHoldings,
    lotSize: LOT_SIZE,
    simulationNotice: SIMULATION_NOTICE,
  };
};

/**
 * Ambil referensi harga pasar + posisi lot pengguna untuk satu emiten (GET /api/virtual-trade/quote/:symbol)
 */
export const getVirtualTradeQuoteForUser = async (
  userId,
  symbol,
  { db = prisma } = {}
) => {
  const [market, user, holding] = await Promise.all([
    resolveAuthoritativeMarketPrice(symbol, { db }),
    db.user.findUnique({
      where: { id: userId },
      select: { id: true, virtualBalance: true },
    }),
    db.virtualHolding.findUnique({
      where: {
        userId_symbol: {
          userId,
          symbol: String(symbol || "").trim().toUpperCase(),
        },
      },
    }),
  ]);

  if (!user) {
    throw new NotFoundError("Akun pengguna tidak ditemukan.");
  }

  const cashBalance = roundMoney(toNumber(user.virtualBalance, DEFAULT_VIRTUAL_BALANCE));
  const maxAffordableLots =
    market.pricePerLot > 0 ? Math.floor(cashBalance / market.pricePerLot) : 0;

  return {
    ...market,
    lotSize: LOT_SIZE,
    userCashBalance: cashBalance,
    maxAffordableLots,
    userHolding: holding
      ? {
          lots: holding.lots,
          shares: holding.shares,
          avgBuyPrice: roundMoney(toNumber(holding.avgBuyPrice, 0)),
        }
      : null,
    simulationNotice: SIMULATION_NOTICE,
  };
};

/**
 * Eksekusi order BUY atau SELL secara atomik di dalam prisma.$transaction (POST /api/virtual-trade/execute)
 */
export const executeVirtualTradeForUser = async (
  userId,
  { symbol, transactionType, lots },
  { db = prisma } = {}
) => {
  const normalizedSymbol = String(symbol || "").trim().toUpperCase();
  const normalizedType = String(transactionType || "").trim().toUpperCase();
  const lotQty = Number(lots);

  if (!Number.isInteger(lotQty) || lotQty < 1) {
    throw new ValidationError("Jumlah lot harus berupa bilangan bulat minimal 1 lot.");
  }
  if (normalizedType !== "BUY" && normalizedType !== "SELL") {
    throw new ValidationError("Tipe transaksi tidak valid. Gunakan BUY atau SELL.");
  }

  const market = await resolveAuthoritativeMarketPrice(normalizedSymbol, { db });
  const shares = lotQty * LOT_SIZE;
  const totalAmount = roundMoney(shares * market.pricePerShare);

  const txResult = await db.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { id: true, virtualBalance: true, initialVirtualCapital: true },
    });
    if (!user) {
      throw new NotFoundError("Akun pengguna tidak ditemukan.");
    }

    const currentBalance = roundMoney(toNumber(user.virtualBalance, DEFAULT_VIRTUAL_BALANCE));
    const existingHolding = await tx.virtualHolding.findUnique({
      where: {
        userId_symbol: { userId, symbol: normalizedSymbol },
      },
    });

    let updatedBalance = currentBalance;
    let updatedHolding = null;
    let realizedPnl = null;

    if (normalizedType === "BUY") {
      if (currentBalance < totalAmount) {
        throw new ValidationError(
          `Saldo Modal Virtual Tidak Cukup. Dibutuhkan Rp ${totalAmount.toLocaleString("id-ID")}, saldo tersedia Rp ${currentBalance.toLocaleString("id-ID")}.`,
          {
            code: "INSUFFICIENT_BALANCE",
            requiredAmount: totalAmount,
            availableBalance: currentBalance,
          }
        );
      }

      updatedBalance = roundMoney(currentBalance - totalAmount);
      await tx.user.update({
        where: { id: userId },
        data: { virtualBalance: updatedBalance },
      });

      if (existingHolding) {
        const prevShares = existingHolding.shares;
        const prevAvg = toNumber(existingHolding.avgBuyPrice, 0);
        const newLots = existingHolding.lots + lotQty;
        const newShares = prevShares + shares;
        const newAvgBuyPrice = roundMoney(
          (prevShares * prevAvg + totalAmount) / newShares
        );

        updatedHolding = await tx.virtualHolding.update({
          where: { id: existingHolding.id },
          data: {
            lots: newLots,
            shares: newShares,
            avgBuyPrice: newAvgBuyPrice,
          },
        });
      } else {
        updatedHolding = await tx.virtualHolding.create({
          data: {
            userId,
            symbol: normalizedSymbol,
            lots: lotQty,
            shares,
            avgBuyPrice: market.pricePerShare,
          },
        });
      }
    } else {
      // SELL: larangan short selling (No Short Selling)
      if (!existingHolding || existingHolding.lots < lotQty) {
        const ownedLots = existingHolding?.lots || 0;
        throw new ValidationError(
          `Kepemilikan Saham Tidak Mencukupi (No Short Selling). Anda memiliki ${ownedLots} lot ${normalizedSymbol}, mencoba menjual ${lotQty} lot.`,
          {
            code: "INSUFFICIENT_HOLDINGS",
            ownedLots,
            requestedLots: lotQty,
          }
        );
      }

      const avgBuyPrice = toNumber(existingHolding.avgBuyPrice, 0);
      realizedPnl = roundMoney((market.pricePerShare - avgBuyPrice) * shares);
      updatedBalance = roundMoney(currentBalance + totalAmount);

      await tx.user.update({
        where: { id: userId },
        data: { virtualBalance: updatedBalance },
      });

      const remainingLots = existingHolding.lots - lotQty;
      if (remainingLots === 0) {
        await tx.virtualHolding.delete({
          where: { id: existingHolding.id },
        });
        updatedHolding = null;
      } else {
        updatedHolding = await tx.virtualHolding.update({
          where: { id: existingHolding.id },
          data: {
            lots: remainingLots,
            shares: remainingLots * LOT_SIZE,
          },
        });
      }
    }

    const transactionRecord = await tx.virtualTransaction.create({
      data: {
        userId,
        symbol: normalizedSymbol,
        transactionType: normalizedType,
        lots: lotQty,
        shares,
        pricePerShare: market.pricePerShare,
        totalAmount,
        realizedPnl,
        priceSource: market.priceSource,
        priceTimestamp: market.priceTimestamp,
      },
    });

    return {
      transaction: {
        id: transactionRecord.id,
        symbol: transactionRecord.symbol,
        companyName: market.companyName,
        transactionType: transactionRecord.transactionType,
        lots: transactionRecord.lots,
        shares: transactionRecord.shares,
        pricePerShare: roundMoney(toNumber(transactionRecord.pricePerShare, market.pricePerShare)),
        totalAmount: roundMoney(toNumber(transactionRecord.totalAmount, totalAmount)),
        realizedPnl:
          transactionRecord.realizedPnl !== null &&
          transactionRecord.realizedPnl !== undefined
            ? roundMoney(toNumber(transactionRecord.realizedPnl, 0))
            : null,
        priceSource: transactionRecord.priceSource,
        priceTimestamp: transactionRecord.priceTimestamp,
        transactionDate: transactionRecord.transactionDate,
      },
      updatedBalance,
      holding: updatedHolding
        ? {
            symbol: updatedHolding.symbol,
            lots: updatedHolding.lots,
            shares: updatedHolding.shares,
            avgBuyPrice: roundMoney(toNumber(updatedHolding.avgBuyPrice, 0)),
          }
        : null,
    };
  });

  return {
    ...txResult,
    lotSize: LOT_SIZE,
    simulationNotice: SIMULATION_NOTICE,
  };
};

/**
 * Ambil riwayat transaksi virtual kronologis milik pengguna dengan paginasi (GET /api/virtual-trade/transactions)
 */
export const getVirtualTransactionsForUser = async (
  userId,
  { symbol = undefined, page = 1, limit = 20 } = {},
  { db = prisma } = {}
) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
  const where = {
    userId,
    ...(symbol ? { symbol: String(symbol).trim().toUpperCase() } : {}),
  };

  const [total, rows] = await Promise.all([
    db.virtualTransaction.count({ where }),
    db.virtualTransaction.findMany({
      where,
      orderBy: [{ transactionDate: "desc" }],
      skip: (safePage - 1) * safeLimit,
      take: safeLimit,
      include: {
        stock: {
          select: {
            companyName: true,
            sector: true,
          },
        },
      },
    }),
  ]);

  return {
    transactions: rows.map((row) => ({
      id: row.id,
      symbol: row.symbol,
      companyName: row.stock?.companyName || row.symbol,
      sector: row.stock?.sector || "Lainnya",
      transactionType: row.transactionType,
      lots: row.lots,
      shares: row.shares,
      pricePerShare: roundMoney(toNumber(row.pricePerShare, 0)),
      totalAmount: roundMoney(toNumber(row.totalAmount, 0)),
      realizedPnl:
        row.realizedPnl !== null && row.realizedPnl !== undefined
          ? roundMoney(toNumber(row.realizedPnl, 0))
          : null,
      priceSource: row.priceSource,
      priceTimestamp: row.priceTimestamp,
      transactionDate: row.transactionDate,
    })),
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
    simulationNotice: SIMULATION_NOTICE,
  };
};
