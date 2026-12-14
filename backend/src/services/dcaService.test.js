import test from "node:test";
import assert from "node:assert/strict";
import { runDcaSimulation } from "./dcaService.js";

test("runDcaSimulation enforces Realistic Lot Mode rollover across low-budget months & holiday shift", async () => {
  // Harga 10.000/lembar -> 1 lot = Rp 1.000.000.
  // Budget bulanan Rp 600.000 -> Bulan 1: 0 lot, rollover 600.000;
  // Bulan 2: available 1.200.000 -> beli 1 lot (Rp 1.000.000), rollover 200.000;
  // Bulan 3: available 800.000 -> 0 lot, rollover 800.000.
  // Hari libur: 2025-01-01 tidak ada di candle, bergeser ke 2025-01-02.
  const candles = [
    { time: "2025-01-02", close: 10_000 },
    { time: "2025-02-03", close: 10_000 },
    { time: "2025-03-03", close: 12_000 },
    { time: "2025-03-28", close: 12_000 },
  ];

  const result = await runDcaSimulation(
    {
      symbol: "bbca",
      monthlyAmount: 600_000,
      periodMonths: 3,
      executionDay: 1,
    },
    {
      fetchCandles: async () => ({ candles }),
      referenceDate: new Date("2025-03-28T00:00:00Z"),
    }
  );

  assert.equal(result.isolatedFromVirtualBalance, true);
  assert.equal(result.mode, "DCA_REALISTIC_LOT");
  assert.equal(result.breakdown.length, 3);

  // Bulan 1: target 2025-01-01 -> geser ke 2025-01-02 (wasHolidayShifted = true)
  assert.equal(result.breakdown[0].targetDate, "2025-01-01");
  assert.equal(result.breakdown[0].executionDate, "2025-01-02");
  assert.equal(result.breakdown[0].wasHolidayShifted, true);
  assert.equal(result.breakdown[0].lotsPurchased, 0);
  assert.equal(result.breakdown[0].rolloverCash, 600_000);

  // Bulan 2: available 1.200.000 @ 10.000/lembar -> beli 1 lot, sisa 200.000
  assert.equal(result.breakdown[1].availableCash, 1_200_000);
  assert.equal(result.breakdown[1].lotsPurchased, 1);
  assert.equal(result.breakdown[1].spentAmount, 1_000_000);
  assert.equal(result.breakdown[1].rolloverCash, 200_000);

  // Bulan 3: available 800.000 @ 12.000/lembar (1 lot = 1.200.000) -> 0 lot, sisa 800.000
  assert.equal(result.breakdown[2].availableCash, 800_000);
  assert.equal(result.breakdown[2].lotsPurchased, 0);
  assert.equal(result.breakdown[2].rolloverCash, 800_000);

  // Total disetor = 1.800.000, total saham = 100 lembar @ 12.000 = 1.200.000 + rollover 800.000 = 2.000.000
  assert.equal(result.summary.totalDeposited, 1_800_000);
  assert.equal(result.summary.totalInvestedInStocks, 1_000_000);
  assert.equal(result.summary.endingRolloverCash, 800_000);
  assert.equal(result.summary.totalLots, 1);
  assert.equal(result.summary.endingStockValue, 1_200_000);
  assert.equal(result.summary.endingTotalValue, 2_000_000);
  assert.equal(result.summary.totalReturnAmount, 200_000);

  // Lump Sum comparison: Rp 1.800.000 pada entry 2025-01-02 (@ 10.000/lembar) -> 1 lot (1.000.000) + sisa 800.000
  assert.equal(result.lumpSumComparison.lotsPurchased, 1);
  assert.equal(result.lumpSumComparison.endingTotalValue, 2_000_000);
  assert.equal(result.lumpSumComparison.dcaAdvantageAmount, 0);
});
