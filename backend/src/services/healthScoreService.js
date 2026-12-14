import prisma from "../lib/prisma.js";
import { ValidationError } from "../utils/appError.js";
import { getPortfolioSummaryForUser } from "./portfolioService.js";

export const MIN_PERIOD_RETURNS_FOR_PHS = 2;
export const INSUFFICIENT_DATA_MESSAGE =
  "Data riwayat belum mencukupi untuk evaluasi risiko (Minimal 2 periode imbal hasil)";

const roundMetric = (value, decimals = 2) => {
  const factor = 10 ** decimals;
  return Math.round((Number(value) + Number.EPSILON) * factor) / factor;
};

const toNumber = (val, fallback = 0) => {
  if (val === null || val === undefined) return fallback;
  const num = Number(val);
  return Number.isFinite(num) ? num : fallback;
};

const clampScore = (val) => Math.max(0, Math.min(100, Math.round(val)));

/**
 * Normalisasi ROI (%) ke skala 0-100 (arah positif: ROI tinggi -> skor lebih tinggi).
 * ROI -20% -> 0, ROI 0% -> 50, ROI +25% -> 100.
 */
export const normalizeRoiScore = (roiPct) => {
  const roi = Number(roiPct) || 0;
  if (roi <= -20) return 0;
  if (roi >= 25) return 100;
  if (roi <= 0) {
    return clampScore(((roi + 20) / 20) * 50);
  }
  return clampScore(50 + (roi / 25) * 50);
};

/**
 * Normalisasi Volatilitas imbal hasil s (%) ke skala 0-100 (arah terbalik: fluktuasi rendah -> skor tinggi).
 * Volatilitas 0% -> 100, Volatilitas >= 10% per periode -> 0.
 */
export const normalizeVolatilityScore = (volatilityPct) => {
  const vol = Math.max(0, Number(volatilityPct) || 0);
  return clampScore(100 - vol * 10);
};

export const classifyPhsZone = (score) => {
  if (score === null || score === undefined) return null;
  if (score <= 30) {
    return {
      code: "HIGH_RISK",
      label: "High Risk",
      description: "Fluktuasi risiko tinggi atau imbal hasil tertekan. Tinjau ulang diversifikasi.",
    };
  }
  if (score <= 60) {
    return {
      code: "MODERATE_RISK",
      label: "Moderate Risk",
      description: "Keseimbangan imbal hasil dan volatilitas berada pada zona moderat.",
    };
  }
  if (score <= 80) {
    return {
      code: "GOOD_HEALTH",
      label: "Good Health",
      description: "Portofolio bertumbuh cukup stabil dengan pengendalian volatilitas yang baik.",
    };
  }
  return {
    code: "EXCELLENT",
    label: "Well Diversified / Excellent",
    description: "Kinerja imbal hasil positif dengan fluktuasi risiko periodik yang sangat terkendali.",
  };
};

/**
 * Kalkulasi deterministik Rumus 2.1 (ROI), Rumus 2.2 (r_t), dan Rumus 2.3 (Simpangan Baku Sampel s)
 * beserta aturan kecukupan data n >= 2 periode imbal hasil.
 */
export const computePortfolioHealthMetrics = ({
  initialCapital,
  currentTotalValue,
  snapshots = [],
}) => {
  const v0 = Math.max(0, toNumber(initialCapital, 0));
  const vt = Math.max(0, toNumber(currentTotalValue, 0));

  // Rumus 2.1: ROI = ((Vt - V0) / V0) * 100%
  const roiPct = v0 > 0 ? roundMetric(((vt - v0) / v0) * 100, 2) : 0;

  const sortedSnapshots = [...snapshots].sort(
    (a, b) => new Date(a.snapshotDate).getTime() - new Date(b.snapshotDate).getTime()
  );

  // Rumus 2.2: r_t = ((V_t - V_{t-1}) / V_{t-1}) * 100%
  const periodReturns = [];
  const enrichedSnapshots = sortedSnapshots.map((snap, idx) => {
    const val = toNumber(snap.totalPortfolioValue, 0);
    let rt = null;
    if (idx > 0) {
      const prevVal = toNumber(sortedSnapshots[idx - 1].totalPortfolioValue, 0);
      if (prevVal > 0) {
        rt = roundMetric(((val - prevVal) / prevVal) * 100, 4);
        periodReturns.push(rt);
      }
    }
    return {
      id: snap.id,
      snapshotDate: snap.snapshotDate,
      totalPortfolioValue: roundMetric(val, 2),
      cashBalance: roundMetric(toNumber(snap.cashBalance, 0), 2),
      stocksMarketValue: roundMetric(toNumber(snap.stocksMarketValue, 0), 2),
      periodReturnPct: rt,
    };
  });

  const n = periodReturns.length;

  // Penegakan aturan kecukupan data (n >= 2)
  if (n < MIN_PERIOD_RETURNS_FOR_PHS) {
    return {
      status: "DATA_INSUFFICIENT",
      phsScore: null,
      zone: null,
      sufficiencyMessage: INSUFFICIENT_DATA_MESSAGE,
      roiPct,
      volatilityPct: null,
      meanPeriodReturnPct: n === 1 ? roundMetric(periodReturns[0], 4) : null,
      roiNormalizedScore: normalizeRoiScore(roiPct),
      volatilityNormalizedScore: null,
      initialCapital: roundMetric(v0, 2),
      currentTotalValue: roundMetric(vt, 2),
      snapshotsCount: enrichedSnapshots.length,
      periodReturnsCount: n,
      weights: { roi: 0.5, volatility: 0.5 },
      snapshots: enrichedSnapshots,
    };
  }

  // Rumus 2.3: Simpangan baku sampel s = sqrt( sum((r_t - r_bar)^2) / (n - 1) )
  const meanReturn = periodReturns.reduce((acc, r) => acc + r, 0) / n;
  const sumSquaredDiff = periodReturns.reduce(
    (acc, r) => acc + (r - meanReturn) ** 2,
    0
  );
  const sampleStdDev = Math.sqrt(sumSquaredDiff / (n - 1));
  const volatilityPct = roundMetric(sampleStdDev, 4);

  const roiNormalizedScore = normalizeRoiScore(roiPct);
  const volatilityNormalizedScore = normalizeVolatilityScore(volatilityPct);
  const phsScore = clampScore(
    0.5 * roiNormalizedScore + 0.5 * volatilityNormalizedScore
  );

  return {
    status: "READY",
    phsScore,
    zone: classifyPhsZone(phsScore),
    sufficiencyMessage: null,
    roiPct,
    volatilityPct,
    meanPeriodReturnPct: roundMetric(meanReturn, 4),
    roiNormalizedScore,
    volatilityNormalizedScore,
    initialCapital: roundMetric(v0, 2),
    currentTotalValue: roundMetric(vt, 2),
    snapshotsCount: enrichedSnapshots.length,
    periodReturnsCount: n,
    weights: { roi: 0.5, volatility: 0.5 },
    snapshots: enrichedSnapshots,
  };
};

export const getPortfolioHealthScoreForUser = async (
  userId,
  { db = prisma } = {}
) => {
  const [summary, snapshots] = await Promise.all([
    getPortfolioSummaryForUser(userId, { db }),
    db.portfolioDailySnapshot.findMany({
      where: { userId },
      orderBy: [{ snapshotDate: "asc" }],
      take: 90,
    }),
  ]);

  return computePortfolioHealthMetrics({
    initialCapital: summary.initialCapital,
    currentTotalValue: summary.totalPortfolioValue,
    snapshots,
  });
};

const toUtcDateOnly = (dateInput = new Date()) => {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(d.getTime())) {
    throw new ValidationError("Format tanggal snapshot tidak valid.");
  }
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
};

export const recordPortfolioSnapshotForUser = async (
  userId,
  { snapshotDate = new Date(), db = prisma } = {}
) => {
  const targetDate = toUtcDateOnly(snapshotDate);
  const summary = await getPortfolioSummaryForUser(userId, { db });

  const previousSnapshot = await db.portfolioDailySnapshot.findFirst({
    where: {
      userId,
      snapshotDate: { lt: targetDate },
    },
    orderBy: [{ snapshotDate: "desc" }],
  });

  let periodReturnPct = null;
  if (previousSnapshot) {
    const prevValue = toNumber(previousSnapshot.totalPortfolioValue, 0);
    if (prevValue > 0) {
      periodReturnPct = roundMetric(
        ((summary.totalPortfolioValue - prevValue) / prevValue) * 100,
        4
      );
    }
  }

  const saved = await db.portfolioDailySnapshot.upsert({
    where: {
      userId_snapshotDate: {
        userId,
        snapshotDate: targetDate,
      },
    },
    update: {
      totalPortfolioValue: summary.totalPortfolioValue,
      cashBalance: summary.cashBalance,
      stocksMarketValue: summary.totalStockMarketValue,
      periodReturnPct,
    },
    create: {
      userId,
      snapshotDate: targetDate,
      totalPortfolioValue: summary.totalPortfolioValue,
      cashBalance: summary.cashBalance,
      stocksMarketValue: summary.totalStockMarketValue,
      periodReturnPct,
    },
  });

  const health = await getPortfolioHealthScoreForUser(userId, { db });

  return {
    snapshot: {
      id: saved.id,
      snapshotDate: saved.snapshotDate,
      totalPortfolioValue: roundMetric(toNumber(saved.totalPortfolioValue, 0), 2),
      cashBalance: roundMetric(toNumber(saved.cashBalance, 0), 2),
      stocksMarketValue: roundMetric(toNumber(saved.stocksMarketValue, 0), 2),
      periodReturnPct:
        saved.periodReturnPct !== null && saved.periodReturnPct !== undefined
          ? roundMetric(toNumber(saved.periodReturnPct, 0), 4)
          : null,
    },
    health,
  };
};
