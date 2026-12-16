import prisma from "../lib/prisma.js";
import { NotFoundError } from "../utils/appError.js";
import { DEFAULT_VIRTUAL_BALANCE, LOT_SIZE } from "./virtualTradeService.js";

const roundMoney = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const toNumber = (val, fallback = 0) => {
  if (val === null || val === undefined) return fallback;
  const num = Number(val);
  return Number.isFinite(num) ? num : fallback;
};

const formatHoldingRows = (holdings = [], totalPortfolioValue = 0) =>
  holdings.map((h) => {
    const avgBuyPrice = roundMoney(toNumber(h.avgBuyPrice, 0));
    const currentPrice = roundMoney(
      toNumber(h.stock?.dailyPrice?.closePrice, avgBuyPrice)
    );
    const investedAmount = roundMoney(h.shares * avgBuyPrice);
    const marketValue = roundMoney(h.shares * currentPrice);
    const unrealizedPnl = roundMoney(marketValue - investedAmount);
    const unrealizedPnlPct =
      investedAmount > 0 ? roundMoney((unrealizedPnl / investedAmount) * 100) : 0;
    const weightPct =
      totalPortfolioValue > 0
        ? roundMoney((marketValue / totalPortfolioValue) * 100)
        : 0;

    return {
      id: h.id,
      symbol: h.symbol,
      companyName: h.stock?.companyName || h.symbol,
      sector: h.stock?.sector || "Lainnya",
      industry: h.stock?.industry || "-",
      logoUrl: h.stock?.logoUrl || null,
      lots: h.lots,
      shares: h.shares,
      avgBuyPrice,
      currentPrice,
      dailyChangePercent: roundMoney(toNumber(h.stock?.dailyPrice?.changePercent, 0)),
      investedAmount,
      marketValue,
      unrealizedPnl,
      unrealizedPnlPct,
      weightPct,
      priceTimestamp: h.stock?.dailyPrice?.lastUpdated || h.updatedAt,
    };
  });

const buildAllocations = (formattedHoldings = [], cashBalance = 0, totalPortfolioValue = 0) => {
  const sectorMap = new Map();
  for (const h of formattedHoldings) {
    const key = h.sector || "Lainnya";
    sectorMap.set(key, roundMoney((sectorMap.get(key) || 0) + h.marketValue));
  }

  const sectorAllocation = Array.from(sectorMap.entries())
    .map(([label, value]) => ({
      label,
      value,
      percentage:
        totalPortfolioValue > 0 ? roundMoney((value / totalPortfolioValue) * 100) : 0,
    }))
    .sort((a, b) => b.value - a.value);

  if (cashBalance > 0) {
    sectorAllocation.push({
      label: "Kas Bebas",
      value: cashBalance,
      percentage:
        totalPortfolioValue > 0
          ? roundMoney((cashBalance / totalPortfolioValue) * 100)
          : 100,
    });
  }

  const assetAllocation = formattedHoldings
    .map((h) => ({
      label: h.symbol,
      name: h.companyName,
      value: h.marketValue,
      percentage: h.weightPct,
    }))
    .sort((a, b) => b.value - a.value);

  if (cashBalance > 0) {
    assetAllocation.push({
      label: "KAS",
      name: "Kas Virtual Bebas",
      value: cashBalance,
      percentage:
        totalPortfolioValue > 0
          ? roundMoney((cashBalance / totalPortfolioValue) * 100)
          : 100,
    });
  }

  return { sectorAllocation, assetAllocation };
};

export const getPortfolioSummaryForUser = async (userId, { db = prisma } = {}) => {
  const [user, holdings, sellAggregate, txCount] = await Promise.all([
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
            industry: true,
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
    db.virtualTransaction.aggregate({
      where: { userId, transactionType: "SELL" },
      _sum: { realizedPnl: true },
    }),
    db.virtualTransaction.count({ where: { userId } }),
  ]);

  if (!user) {
    throw new NotFoundError("Akun pengguna tidak ditemukan.");
  }

  const cashBalance = roundMoney(toNumber(user.virtualBalance, DEFAULT_VIRTUAL_BALANCE));
  const initialCapital = roundMoney(
    toNumber(user.initialVirtualCapital, DEFAULT_VIRTUAL_BALANCE)
  );

  // Hitung nilai pasar total terlebih dahulu agar bobot persentase tiap saham akurat
  const preliminaryStockValue = roundMoney(
    holdings.reduce((acc, h) => {
      const price = toNumber(h.stock?.dailyPrice?.closePrice, toNumber(h.avgBuyPrice, 0));
      return acc + h.shares * price;
    }, 0)
  );
  const totalPortfolioValue = roundMoney(cashBalance + preliminaryStockValue);
  const formattedHoldings = formatHoldingRows(holdings, totalPortfolioValue);

  const totalInvestedCost = roundMoney(
    formattedHoldings.reduce((acc, item) => acc + item.investedAmount, 0)
  );
  const totalUnrealizedPnl = roundMoney(
    formattedHoldings.reduce((acc, item) => acc + item.unrealizedPnl, 0)
  );
  const totalUnrealizedPnlPct =
    totalInvestedCost > 0
      ? roundMoney((totalUnrealizedPnl / totalInvestedCost) * 100)
      : 0;
  const totalRealizedPnl = roundMoney(toNumber(sellAggregate?._sum?.realizedPnl, 0));
  const totalReturnAmount = roundMoney(totalPortfolioValue - initialCapital);
  const totalReturnPct =
    initialCapital > 0 ? roundMoney((totalReturnAmount / initialCapital) * 100) : 0;

  const { sectorAllocation, assetAllocation } = buildAllocations(
    formattedHoldings,
    cashBalance,
    totalPortfolioValue
  );

  return {
    cashBalance,
    initialCapital,
    totalStockMarketValue: preliminaryStockValue,
    totalInvestedCost,
    totalPortfolioValue,
    totalReturnAmount,
    totalReturnPct,
    totalUnrealizedPnl,
    totalUnrealizedPnlPct,
    totalRealizedPnl,
    holdingsCount: formattedHoldings.length,
    totalTransactions: txCount,
    lotSize: LOT_SIZE,
    sectorAllocation,
    assetAllocation,
    holdings: formattedHoldings,
  };
};

export const getPortfolioHoldingsForUser = async (userId, { db = prisma } = {}) => {
  const summary = await getPortfolioSummaryForUser(userId, { db });
  return {
    holdings: summary.holdings,
    holdingsCount: summary.holdingsCount,
    totalStockMarketValue: summary.totalStockMarketValue,
    totalInvestedCost: summary.totalInvestedCost,
    totalUnrealizedPnl: summary.totalUnrealizedPnl,
    totalUnrealizedPnlPct: summary.totalUnrealizedPnlPct,
  };
};

export const getPortfolioHistoryForUser = async (
  userId,
  { type = "ALL", symbol = undefined, page = 1, limit = 15 } = {},
  { db = prisma } = {}
) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 15));
  const normalizedType = String(type || "ALL").toUpperCase();

  const where = {
    userId,
    ...(normalizedType === "BUY" || normalizedType === "SELL"
      ? { transactionType: normalizedType }
      : {}),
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
  };
};
