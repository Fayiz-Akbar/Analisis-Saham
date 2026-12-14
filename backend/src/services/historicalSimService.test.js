import test from "node:test";
import assert from "node:assert/strict";
import { runHistoricalSimulation } from "./historicalSimService.js";
import { ValidationError } from "../utils/appError.js";

const MOCK_CANDLES = [
  { time: "2024-01-02", close: 9000 },
  { time: "2024-06-03", close: 9500 },
  { time: "2024-12-30", close: 10000 },
];

test("runHistoricalSimulation calculates full BEI lots, remaining cash, and timeline cleanly", async () => {
  const result = await runHistoricalSimulation(
    {
      symbol: "bbca",
      initialCapital: 10_000_000,
      startDate: "2024-01-01",
      endDate: "2024-12-31",
    },
    {
      fetchCandles: async () => ({ candles: MOCK_CANDLES, fromCache: true }),
    }
  );

  assert.equal(result.symbol, "BBCA");
  assert.equal(result.mode, "LUMP_SUM_HISTORICAL");
  assert.equal(result.isolatedFromVirtualBalance, true);
  assert.equal(result.actualEntryDate, "2024-01-02");
  assert.equal(result.actualExitDate, "2024-12-30");
  // 10.000.000 / (9000 * 100 = 900.000) = 11 lot, sisa Rp 100.000
  assert.equal(result.lotsPurchased, 11);
  assert.equal(result.sharesPurchased, 1100);
  assert.equal(result.investedCapital, 9_900_000);
  assert.equal(result.remainingCash, 100_000);
  // Nilai akhir: 1100 * 10000 + 100.000 = 11.100.000 (+11%)
  assert.equal(result.endingStockValue, 11_000_000);
  assert.equal(result.endingTotalValue, 11_100_000);
  assert.equal(result.totalReturnAmount, 1_100_000);
  assert.equal(result.totalReturnPct, 11);
  assert.equal(result.timeline.length, 3);
});

test("runHistoricalSimulation throws ValidationError when historical bars are insufficient", async () => {
  await assert.rejects(
    () =>
      runHistoricalSimulation(
        {
          symbol: "BBCA",
          initialCapital: 5_000_000,
          startDate: "2024-01-01",
          endDate: "2024-12-31",
        },
        {
          fetchCandles: async () => ({ candles: [{ time: "2024-01-02", close: 9000 }] }),
        }
      ),
    ValidationError
  );
});
