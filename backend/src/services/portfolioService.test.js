import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  getPortfolioHistoryForUser,
  getPortfolioSummaryForUser,
} from "./portfolioService.js";

const createMockPortfolioDb = () => ({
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
        lots: 5,
        shares: 500,
        avgBuyPrice: 8_000,
        updatedAt: new Date("2026-12-11T09:00:00Z"),
        stock: {
          symbol: "BBCA",
          companyName: "Bank Central Asia Tbk",
          sector: "Financials",
          industry: "Banking",
          logoUrl: null,
          dailyPrice: {
            closePrice: 9_000,
            changePercent: 1.5,
            lastUpdated: new Date("2026-12-11T09:00:00Z"),
          },
        },
      },
      {
        id: "h2",
        userId: "user-1",
        symbol: "TLKM",
        lots: 10,
        shares: 1000,
        avgBuyPrice: 4_000,
        updatedAt: new Date("2026-12-11T09:00:00Z"),
        stock: {
          symbol: "TLKM",
          companyName: "Telkom Indonesia Tbk",
          sector: "Infrastructures",
          industry: "Telecom",
          logoUrl: null,
          dailyPrice: {
            closePrice: 3_800,
            changePercent: -0.5,
            lastUpdated: new Date("2026-12-11T09:00:00Z"),
          },
        },
      },
    ],
  },
  virtualTransaction: {
    aggregate: async () => ({ _sum: { realizedPnl: 150_000 } }),
    count: async () => 3,
    findMany: async () => [
      {
        id: "tx-1",
        symbol: "BBCA",
        transactionType: "SELL",
        lots: 2,
        shares: 200,
        pricePerShare: 9_000,
        totalAmount: 1_800_000,
        realizedPnl: 150_000,
        priceSource: "Yahoo Finance / IDX Market Cache",
        priceTimestamp: new Date("2026-12-11T09:00:00Z"),
        transactionDate: new Date("2026-12-11T09:05:00Z"),
        stock: { companyName: "Bank Central Asia Tbk", sector: "Financials" },
      },
    ],
  },
});

describe("portfolioService", () => {
  it("computes Vt = cash + stock equity, unrealized/realized P/L, and sector/asset allocations", async () => {
    const db = createMockPortfolioDb();
    const summary = await getPortfolioSummaryForUser("user-1", { db });

    // BBCA: 500 * 9,000 = 4,500,000 (cost 4,000,000 -> +500,000)
    // TLKM: 1000 * 3,800 = 3,800,000 (cost 4,000,000 -> -200,000)
    // Total stock = 8,300,000; Cash = 2,000,000; Vt = 10,300,000
    assert.equal(summary.cashBalance, 2_000_000);
    assert.equal(summary.totalStockMarketValue, 8_300_000);
    assert.equal(summary.totalPortfolioValue, 10_300_000);
    assert.equal(summary.totalReturnAmount, 300_000);
    assert.equal(summary.totalReturnPct, 3);
    assert.equal(summary.totalUnrealizedPnl, 300_000);
    assert.equal(summary.totalRealizedPnl, 150_000);
    assert.equal(summary.holdingsCount, 2);
    assert.equal(summary.sectorAllocation.length, 3); // Financials, Infrastructures, Kas Bebas
    assert.equal(summary.assetAllocation.length, 3); // BBCA, TLKM, KAS
  });

  it("returns paginated chronological transaction history", async () => {
    const db = createMockPortfolioDb();
    const history = await getPortfolioHistoryForUser(
      "user-1",
      { type: "SELL", page: 1, limit: 15 },
      { db }
    );

    assert.equal(history.transactions.length, 1);
    assert.equal(history.transactions[0].realizedPnl, 150_000);
    assert.equal(history.pagination.total, 3);
    assert.equal(history.pagination.page, 1);
  });
});
