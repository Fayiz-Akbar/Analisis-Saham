import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  executeVirtualTradeForUser,
  getVirtualBalanceForUser,
  LOT_SIZE,
  SIMULATION_NOTICE,
} from "./virtualTradeService.js";

const createMockVirtualDb = ({
  initialBalance = 10_000_000,
  stockPrice = 8_500,
  initialHoldings = [],
} = {}) => {
  const state = {
    user: {
      id: "user-1",
      name: "Fayiz",
      virtualBalance: initialBalance,
      initialVirtualCapital: 10_000_000,
    },
    stock: {
      symbol: "BBCA",
      companyName: "Bank Central Asia Tbk",
      sector: "Financials",
      industry: "Banking",
      logoUrl: null,
      exchange: "IDX",
      dailyPrice: {
        closePrice: stockPrice,
        changeAmount: 100,
        changePercent: 1.19,
        openPrice: 8400,
        highPrice: 8550,
        lowPrice: 8375,
        lastUpdated: new Date("2026-12-11T09:00:00Z"),
      },
    },
    holdings: new Map(
      initialHoldings.map((h) => [`${h.userId}:${h.symbol}`, { ...h }])
    ),
    transactions: [],
  };

  const txClient = {
    user: {
      findUnique: async ({ where }) =>
        where.id === state.user.id ? { ...state.user } : null,
      update: async ({ data }) => {
        state.user.virtualBalance = Number(data.virtualBalance);
        return { ...state.user };
      },
    },
    stock: {
      findUnique: async ({ where }) =>
        where.symbol === state.stock.symbol ? state.stock : null,
    },
    virtualHolding: {
      findUnique: async ({ where }) => {
        const key = `${where.userId_symbol.userId}:${where.userId_symbol.symbol}`;
        const hit = state.holdings.get(key);
        return hit ? { ...hit } : null;
      },
      findMany: async () =>
        Array.from(state.holdings.values()).map((h) => ({
          ...h,
          stock: state.stock,
        })),
      create: async ({ data }) => {
        const created = { id: `hold-${state.holdings.size + 1}`, updatedAt: new Date(), ...data };
        state.holdings.set(`${data.userId}:${data.symbol}`, created);
        return { ...created };
      },
      update: async ({ where, data }) => {
        for (const [k, v] of state.holdings.entries()) {
          if (v.id === where.id) {
            const updated = { ...v, ...data, updatedAt: new Date() };
            state.holdings.set(k, updated);
            return { ...updated };
          }
        }
        throw new Error("Holding not found");
      },
      delete: async ({ where }) => {
        for (const [k, v] of state.holdings.entries()) {
          if (v.id === where.id) {
            state.holdings.delete(k);
            return v;
          }
        }
        return null;
      },
    },
    virtualTransaction: {
      create: async ({ data }) => {
        const created = {
          id: `tx-${state.transactions.length + 1}`,
          transactionDate: new Date(),
          ...data,
        };
        state.transactions.push(created);
        return { ...created };
      },
    },
  };

  return {
    state,
    ...txClient,
    $transaction: async (cb) => cb(txClient),
  };
};

describe("virtualTradeService", () => {
  it("executes BUY order atomically, deducts cash by lots*100*price, and computes weighted average price", async () => {
    const db = createMockVirtualDb({ initialBalance: 10_000_000, stockPrice: 8_500 });

    // First BUY: 2 lots @ 8,500 = 1,700,000
    const res1 = await executeVirtualTradeForUser(
      "user-1",
      { symbol: "BBCA", transactionType: "BUY", lots: 2 },
      { db }
    );

    assert.equal(res1.transaction.shares, 2 * LOT_SIZE);
    assert.equal(res1.transaction.totalAmount, 1_700_000);
    assert.equal(res1.updatedBalance, 8_300_000);
    assert.equal(res1.holding.lots, 2);
    assert.equal(res1.holding.avgBuyPrice, 8_500);
    assert.equal(res1.simulationNotice, SIMULATION_NOTICE);

    // Second BUY at higher price: 2 lots @ 9,500 -> weighted avg = 9,000
    db.state.stock.dailyPrice.closePrice = 9_500;
    const res2 = await executeVirtualTradeForUser(
      "user-1",
      { symbol: "BBCA", transactionType: "BUY", lots: 2 },
      { db }
    );

    assert.equal(res2.updatedBalance, 6_400_000);
    assert.equal(res2.holding.lots, 4);
    assert.equal(res2.holding.shares, 400);
    assert.equal(res2.holding.avgBuyPrice, 9_000);
  });

  it("rejects BUY order when virtual cash balance is insufficient", async () => {
    const db = createMockVirtualDb({ initialBalance: 500_000, stockPrice: 8_500 });

    await assert.rejects(
      () =>
        executeVirtualTradeForUser(
          "user-1",
          { symbol: "BBCA", transactionType: "BUY", lots: 1 },
          { db }
        ),
      /Saldo Modal Virtual Tidak Cukup/i
    );
    assert.equal(db.state.user.virtualBalance, 500_000);
    assert.equal(db.state.transactions.length, 0);
  });

  it("executes SELL order, credits cash, calculates realized P/L, and removes holding when 0 lots remain", async () => {
    const db = createMockVirtualDb({
      initialBalance: 5_000_000,
      stockPrice: 9_000,
      initialHoldings: [
        {
          id: "hold-1",
          userId: "user-1",
          symbol: "BBCA",
          lots: 3,
          shares: 300,
          avgBuyPrice: 8_500,
        },
      ],
    });

    // Partial SELL: 1 lot @ 9,000 -> proceeds 900,000, realizedPnl = +50,000
    const sell1 = await executeVirtualTradeForUser(
      "user-1",
      { symbol: "BBCA", transactionType: "SELL", lots: 1 },
      { db }
    );
    assert.equal(sell1.updatedBalance, 5_900_000);
    assert.equal(sell1.transaction.realizedPnl, 50_000);
    assert.equal(sell1.holding.lots, 2);

    // Full SELL remaining 2 lots -> holding deleted
    const sell2 = await executeVirtualTradeForUser(
      "user-1",
      { symbol: "BBCA", transactionType: "SELL", lots: 2 },
      { db }
    );
    assert.equal(sell2.updatedBalance, 7_700_000);
    assert.equal(sell2.transaction.realizedPnl, 100_000);
    assert.equal(sell2.holding, null);
  });

  it("rejects SELL order when user does not own enough lots (No Short Selling)", async () => {
    const db = createMockVirtualDb({ initialBalance: 10_000_000, stockPrice: 8_500 });

    await assert.rejects(
      () =>
        executeVirtualTradeForUser(
          "user-1",
          { symbol: "BBCA", transactionType: "SELL", lots: 1 },
          { db }
        ),
      /No Short Selling/i
    );
    assert.equal(db.state.transactions.length, 0);
  });

  it("returns balance summary with market value and simulation notice", async () => {
    const db = createMockVirtualDb({
      initialBalance: 8_300_000,
      stockPrice: 9_000,
      initialHoldings: [
        {
          id: "hold-1",
          userId: "user-1",
          symbol: "BBCA",
          lots: 2,
          shares: 200,
          avgBuyPrice: 8_500,
        },
      ],
    });

    const summary = await getVirtualBalanceForUser("user-1", { db });
    assert.equal(summary.virtualBalance, 8_300_000);
    assert.equal(summary.totalStockMarketValue, 1_800_000);
    assert.equal(summary.totalPortfolioValue, 10_100_000);
    assert.equal(summary.totalReturnAmount, 100_000);
    assert.equal(summary.simulationNotice, SIMULATION_NOTICE);
  });
});
