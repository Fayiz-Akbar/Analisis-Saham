import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  computePortfolioHealthMetrics,
  INSUFFICIENT_DATA_MESSAGE,
  recordPortfolioSnapshotForUser,
} from "./healthScoreService.js";

describe("healthScoreService", () => {
  it("enforces n < 2 guard (DATA_INSUFFICIENT, phsScore === null) while returning raw ROI", () => {
    const result = computePortfolioHealthMetrics({
      initialCapital: 10_000_000,
      currentTotalValue: 10_500_000,
      snapshots: [
        {
          id: "s1",
          snapshotDate: "2026-12-10",
          totalPortfolioValue: 10_000_000,
          cashBalance: 5_000_000,
          stocksMarketValue: 5_000_000,
        },
        {
          id: "s2",
          snapshotDate: "2026-12-11",
          totalPortfolioValue: 10_500_000,
          cashBalance: 5_000_000,
          stocksMarketValue: 5_500_000,
        },
      ],
    });

    assert.equal(result.status, "DATA_INSUFFICIENT");
    assert.equal(result.phsScore, null);
    assert.equal(result.zone, null);
    assert.equal(result.sufficiencyMessage, INSUFFICIENT_DATA_MESSAGE);
    assert.equal(result.roiPct, 5);
    assert.equal(result.periodReturnsCount, 1);
  });

  it("computes Formula 2.1 ROI, Formula 2.2 r_t, and Formula 2.3 sample volatility s accurately", () => {
    // Values: 10M -> 10.2M (+2%), 10.2M -> 10.608M (+4%)
    // Mean r_bar = 3%, s = sqrt(((2-3)^2 + (4-3)^2) / (2-1)) = sqrt(2) = 1.4142%
    const result = computePortfolioHealthMetrics({
      initialCapital: 10_000_000,
      currentTotalValue: 10_608_000,
      snapshots: [
        { id: "s1", snapshotDate: "2026-12-09", totalPortfolioValue: 10_000_000 },
        { id: "s2", snapshotDate: "2026-12-10", totalPortfolioValue: 10_200_000 },
        { id: "s3", snapshotDate: "2026-12-11", totalPortfolioValue: 10_608_000 },
      ],
    });

    assert.equal(result.status, "READY");
    assert.equal(result.roiPct, 6.08);
    assert.equal(result.periodReturnsCount, 2);
    assert.equal(result.meanPeriodReturnPct, 3);
    assert.equal(result.volatilityPct, 1.4142);
    assert.ok(result.phsScore >= 61 && result.phsScore <= 100);
    assert.ok(result.zone && result.zone.code);
  });

  it("assigns lower PHS score when volatility is higher (inverse risk contribution)", () => {
    const calm = computePortfolioHealthMetrics({
      initialCapital: 10_000_000,
      currentTotalValue: 10_500_000,
      snapshots: [
        { id: "s1", snapshotDate: "2026-12-01", totalPortfolioValue: 10_000_000 },
        { id: "s2", snapshotDate: "2026-12-02", totalPortfolioValue: 10_200_000 },
        { id: "s3", snapshotDate: "2026-12-03", totalPortfolioValue: 10_500_000 },
      ],
    });

    const volatile = computePortfolioHealthMetrics({
      initialCapital: 10_000_000,
      currentTotalValue: 10_500_000,
      snapshots: [
        { id: "s1", snapshotDate: "2026-12-01", totalPortfolioValue: 10_000_000 },
        { id: "s2", snapshotDate: "2026-12-02", totalPortfolioValue: 11_000_000 }, // +10%
        { id: "s3", snapshotDate: "2026-12-03", totalPortfolioValue: 10_500_000 }, // -4.5455%
      ],
    });

    assert.ok(volatile.volatilityPct > calm.volatilityPct);
    assert.ok(volatile.phsScore < calm.phsScore);
  });

  it("records daily snapshot idempotently and computes periodReturnPct against prior snapshot", async () => {
    const snapshots = [
      {
        id: "snap-1",
        userId: "user-1",
        snapshotDate: new Date("2026-12-10T00:00:00Z"),
        totalPortfolioValue: 10_000_000,
        cashBalance: 10_000_000,
        stocksMarketValue: 0,
        periodReturnPct: null,
      },
    ];

    const db = {
      user: {
        findUnique: async () => ({
          id: "user-1",
          name: "Fayiz",
          virtualBalance: 2_000_000,
          initialVirtualCapital: 10_000_000,
        }),
      },
      virtualHolding: {
        findMany: async () => [
          {
            id: "h1",
            userId: "user-1",
            symbol: "BBCA",
            lots: 10,
            shares: 1000,
            avgBuyPrice: 8_000,
            updatedAt: new Date(),
            stock: {
              symbol: "BBCA",
              companyName: "Bank Central Asia Tbk",
              sector: "Financials",
              industry: "Banking",
              logoUrl: null,
              dailyPrice: { closePrice: 8_500, changePercent: 1.0, lastUpdated: new Date() },
            },
          },
        ],
      },
      virtualTransaction: {
        aggregate: async () => ({ _sum: { realizedPnl: 0 } }),
        count: async () => 1,
      },
      portfolioDailySnapshot: {
        findFirst: async () => snapshots[0],
        findMany: async () => snapshots,
        upsert: async ({ create }) => {
          const row = { id: "snap-2", ...create };
          snapshots.push(row);
          return row;
        },
      },
    };

    const res = await recordPortfolioSnapshotForUser("user-1", {
      snapshotDate: new Date("2026-12-11T00:00:00Z"),
      db,
    });

    assert.equal(res.snapshot.totalPortfolioValue, 10_500_000);
    assert.equal(res.snapshot.periodReturnPct, 5);
    assert.equal(res.health.status, "DATA_INSUFFICIENT");
    assert.equal(res.health.roiPct, 5);
  });
});
