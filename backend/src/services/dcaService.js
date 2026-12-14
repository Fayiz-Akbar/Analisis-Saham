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

const formatIsoDate = (year, monthZeroBased, day) => {
  const maxDay = new Date(Date.UTC(year, monthZeroBased + 1, 0)).getUTCDate();
  const clampedDay = Math.min(Math.max(1, day), maxDay);
  const mm = String(monthZeroBased + 1).padStart(2, "0");
  const dd = String(clampedDay).padStart(2, "0");
  return `${year}-${mm}-${dd}`;
};

const findNextTradingBar = (sortedCandles, targetDate) => {
  const bar = sortedCandles.find((c) => c.date >= targetDate);
  return bar || sortedCandles[sortedCandles.length - 1] || null;
};

/**
 * Mesin Simulasi Dollar-Cost Averaging (Realistic Lot Mode).
 * Menegakkan aturan 1 lot = 100 lembar, rollover sisa kas ke bulan berikutnya,
 * penanganan hari libur bursa (next trading day), serta komparasi terhadap Lump Sum.
 * Murni analitik dan tidak pernah memodifikasi kas virtual utama pengguna.
 */
export const runDcaSimulation = async (
  { symbol, monthlyAmount, periodMonths, executionDay },
  {
    fetchCandles = (sym) => MarketDataService.fetchYahooChart(sym, "5y", "1d"),
    referenceDate = new Date(),
  } = {}
) => {
  const normalizedSymbol = String(symbol || "").trim().toUpperCase();
  const market = await fetchCandles(normalizedSymbol);
  const candles = normalizeCandles(market?.candles);

  if (candles.length < 2) {
    throw new ValidationError(
      `Data historis harga untuk ${normalizedSymbol} tidak mencukupi untuk simulasi DCA.`
    );
  }

  const latestBar = candles[candles.length - 1];
  const latestDateObj = new Date(`${latestBar.date}T00:00:00Z`);
  const anchorDate =
    latestDateObj.getTime() < referenceDate.getTime() ? latestDateObj : referenceDate;

  // Mundurkan periodMonths - 1 bulan dari bulan terakhir agar seluruh bulan eksekusi punya bar historis
  const startMonthDate = new Date(
    Date.UTC(anchorDate.getUTCFullYear(), anchorDate.getUTCMonth() - (periodMonths - 1), 1)
  );

  let rolloverCash = 0;
  let totalLots = 0;
  let totalShares = 0;
  let totalInvestedInStocks = 0;
  let totalDeposited = 0;
  const breakdown = [];

  for (let i = 0; i < periodMonths; i += 1) {
    const slotDate = new Date(
      Date.UTC(startMonthDate.getUTCFullYear(), startMonthDate.getUTCMonth() + i, 1)
    );
    const targetDate = formatIsoDate(
      slotDate.getUTCFullYear(),
      slotDate.getUTCMonth(),
      executionDay
    );
    const executionBar = findNextTradingBar(candles, targetDate);

    const availableCash = roundMoney(monthlyAmount + rolloverCash);
    const pricePerShare = roundMoney(executionBar.close);
    const lotPrice = roundMoney(pricePerShare * LOT_SIZE);

    const lotsPurchased = lotPrice > 0 ? Math.floor(availableCash / lotPrice) : 0;
    const sharesPurchased = lotsPurchased * LOT_SIZE;
    const spentAmount = roundMoney(lotsPurchased * lotPrice);
    rolloverCash = roundMoney(availableCash - spentAmount);

    totalLots += lotsPurchased;
    totalShares += sharesPurchased;
    totalInvestedInStocks = roundMoney(totalInvestedInStocks + spentAmount);
    totalDeposited = roundMoney(totalDeposited + monthlyAmount);

    const portfolioValueAtPeriod = roundMoney(totalShares * pricePerShare + rolloverCash);

    breakdown.push({
      monthIndex: i + 1,
      targetDate,
      executionDate: executionBar.date,
      wasHolidayShifted: executionBar.date !== targetDate,
      pricePerShare,
      lotPrice,
      monthlyBudget: roundMoney(monthlyAmount),
      availableCash,
      lotsPurchased,
      sharesPurchased,
      spentAmount,
      rolloverCash,
      cumulativeLots: totalLots,
      cumulativeShares: totalShares,
      cumulativeDeposited: totalDeposited,
      portfolioValue: portfolioValueAtPeriod,
    });
  }

  const finalPrice = roundMoney(latestBar.close);
  const endingStockValue = roundMoney(totalShares * finalPrice);
  const endingTotalValue = roundMoney(endingStockValue + rolloverCash);
  const averageCostPerShare =
    totalShares > 0 ? roundMoney(totalInvestedInStocks / totalShares) : 0;
  const totalReturnAmount = roundMoney(endingTotalValue - totalDeposited);
  const totalReturnPct =
    totalDeposited > 0 ? roundMoney((totalReturnAmount / totalDeposited) * 100) : 0;

  // Komparasi Lump Sum dengan total modal setara (totalDeposited) di bulan 1
  const firstBarPrice = breakdown[0]?.pricePerShare || finalPrice;
  const lumpSumLotPrice = roundMoney(firstBarPrice * LOT_SIZE);
  const lumpSumLots =
    lumpSumLotPrice > 0 ? Math.floor(totalDeposited / lumpSumLotPrice) : 0;
  const lumpSumShares = lumpSumLots * LOT_SIZE;
  const lumpSumRemainingCash = roundMoney(
    totalDeposited - lumpSumLots * lumpSumLotPrice
  );
  const lumpSumEndingValue = roundMoney(
    lumpSumShares * finalPrice + lumpSumRemainingCash
  );
  const lumpSumReturnAmount = roundMoney(lumpSumEndingValue - totalDeposited);
  const lumpSumReturnPct =
    totalDeposited > 0 ? roundMoney((lumpSumReturnAmount / totalDeposited) * 100) : 0;

  return {
    symbol: normalizedSymbol,
    mode: "DCA_REALISTIC_LOT",
    isolatedFromVirtualBalance: true,
    monthlyAmount: roundMoney(monthlyAmount),
    periodMonths,
    executionDay,
    finalPriceDate: latestBar.date,
    finalPrice,
    summary: {
      totalDeposited,
      totalInvestedInStocks,
      endingRolloverCash: rolloverCash,
      totalLots,
      totalShares,
      averageCostPerShare,
      endingStockValue,
      endingTotalValue,
      totalReturnAmount,
      totalReturnPct,
    },
    lumpSumComparison: {
      entryDate: breakdown[0]?.executionDate || latestBar.date,
      entryPrice: firstBarPrice,
      totalCapital: totalDeposited,
      lotsPurchased: lumpSumLots,
      sharesPurchased: lumpSumShares,
      remainingCash: lumpSumRemainingCash,
      endingTotalValue: lumpSumEndingValue,
      totalReturnAmount: lumpSumReturnAmount,
      totalReturnPct: lumpSumReturnPct,
      dcaAdvantageAmount: roundMoney(endingTotalValue - lumpSumEndingValue),
    },
    breakdown,
  };
};
