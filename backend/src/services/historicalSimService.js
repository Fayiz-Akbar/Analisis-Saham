import { MarketDataService } from "./marketDataService.js";
import { ValidationError } from "../utils/appError.js";

export const LOT_SIZE = 100;

const roundMoney = (value) => Math.round((Number(value) + Number.EPSILON) * 100) / 100;

const toIsoDateString = (rawTime) => {
  if (typeof rawTime === "number" && Number.isFinite(rawTime)) {
    const ms = rawTime < 1e12 ? rawTime * 1000 : rawTime;
    return new Date(ms).toISOString().slice(0, 10);
  }
  const str = String(rawTime || "").trim();
  if (/^\d{9,13}$/.test(str)) {
    const num = Number(str);
    const ms = num < 1e12 ? num * 1000 : num;
    return new Date(ms).toISOString().slice(0, 10);
  }
  return str.slice(0, 10);
};

const normalizeCandles = (candles = []) =>
  (Array.isArray(candles) ? candles : [])
    .map((c) => ({
      date: toIsoDateString(c.time ?? c.date),
      close: Number(c.close ?? c.value ?? 0),
    }))
    .filter((c) => /^\d{4}-\d{2}-\d{2}$/.test(c.date) && c.close > 0)
    .sort((a, b) => a.date.localeCompare(b.date));

const findNextTradingBar = (sortedCandles, targetDate) => {
  const exactOrAfter = sortedCandles.find((c) => c.date >= targetDate);
  if (exactOrAfter) return exactOrAfter;
  return sortedCandles[sortedCandles.length - 1] || null;
};

const findLastTradingBarBeforeOrOn = (sortedCandles, targetDate) => {
  for (let i = sortedCandles.length - 1; i >= 0; i -= 1) {
    if (sortedCandles[i].date <= targetDate) {
      return sortedCandles[i];
    }
  }
  return sortedCandles[0] || null;
};

/**
 * Simulasi Investasi Historis (Lump Sum Skenario) berbasis harga penutupan historis BEI.
 * Murni analitik dan terisolasi penuh dari saldo kas maupun portofolio virtual utama.
 */
export const runHistoricalSimulation = async (
  { symbol, initialCapital, startDate, endDate },
  {
    fetchCandles = (sym) => MarketDataService.fetchYahooChart(sym, "5y", "1d"),
  } = {}
) => {
  const normalizedSymbol = String(symbol || "").trim().toUpperCase();
  const market = await fetchCandles(normalizedSymbol);
  const candles = normalizeCandles(market?.candles);

  if (candles.length < 2) {
    throw new ValidationError(
      `Data historis harga untuk ${normalizedSymbol} tidak mencukupi untuk simulasi backtesting.`
    );
  }

  const entryBar = findNextTradingBar(candles, startDate);
  const exitBar = findLastTradingBarBeforeOrOn(candles, endDate);

  if (!entryBar || !exitBar || entryBar.date > exitBar.date) {
    throw new ValidationError(
      `Rentang tanggal ${startDate} sampai ${endDate} tidak memiliki data bursa aktif yang valid untuk ${normalizedSymbol}.`
    );
  }

  const entryLotPrice = roundMoney(entryBar.close * LOT_SIZE);
  const lotsPurchased = Math.floor(initialCapital / entryLotPrice);
  const sharesPurchased = lotsPurchased * LOT_SIZE;
  const investedCapital = roundMoney(sharesPurchased * entryBar.close);
  const remainingCash = roundMoney(initialCapital - investedCapital);

  const endingStockValue = roundMoney(sharesPurchased * exitBar.close);
  const endingTotalValue = roundMoney(endingStockValue + remainingCash);
  const totalReturnAmount = roundMoney(endingTotalValue - initialCapital);
  const totalReturnPct =
    initialCapital > 0
      ? roundMoney((totalReturnAmount / initialCapital) * 100)
      : 0;

  const rangeCandles = candles.filter(
    (c) => c.date >= entryBar.date && c.date <= exitBar.date
  );
  // Sample maksimal ~60 titik agar grafik responsif tetap ringan
  const step = Math.max(1, Math.floor(rangeCandles.length / 60));
  const timeline = rangeCandles
    .filter((_, idx) => idx % step === 0 || idx === rangeCandles.length - 1)
    .map((c) => ({
      date: c.date,
      price: roundMoney(c.close),
      investedModal: roundMoney(initialCapital),
      portfolioValue: roundMoney(sharesPurchased * c.close + remainingCash),
    }));

  return {
    symbol: normalizedSymbol,
    mode: "LUMP_SUM_HISTORICAL",
    isolatedFromVirtualBalance: true,
    requestedStartDate: startDate,
    requestedEndDate: endDate,
    actualEntryDate: entryBar.date,
    actualExitDate: exitBar.date,
    entryPrice: roundMoney(entryBar.close),
    exitPrice: roundMoney(exitBar.close),
    initialCapital: roundMoney(initialCapital),
    lotsPurchased,
    sharesPurchased,
    investedCapital,
    remainingCash,
    endingStockValue,
    endingTotalValue,
    totalReturnAmount,
    totalReturnPct,
    timeline,
  };
};
