import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  COMPARISON_METRICS,
  applyFinancialPeriod,
  computeComparisonScoreboard,
  computeRadarProfiles,
  getMetricLeader,
} from "./comparisonUtils.js";

const mockStocks = [
  {
    symbol: "BBCA",
    companyName: "Bank Central Asia Tbk.",
    sector: "Financials",
    industry: "Diversified Banking",
    price: { current: 6150, changePercent: 1.2 },
    performance: { periodReturn: -10, annualizedVolatility: 25 },
    fundamentals: {
      peRatio: 11.5,
      pbvRatio: 2.4,
      roe: 21.0,
      roa: 3.6,
      netProfitMargin: 50.0,
      der: 4.6,
      eps: 467,
      epsIdr: 467,
      dividendYield: 6.5,
      revenue: 114e12,
      revenueIdr: 114e12,
      netIncome: 57e12,
      netIncomeIdr: 57e12,
      totalAssets: 1580e12,
      totalEquity: 280e12,
      cashEquivalents: 90e12,
      cashEquivalentsIdr: 90e12,
      revenueGrowth: 6.0,
      netIncomeGrowth: 5.5,
      financialCurrency: "IDR",
    },
  },
  {
    symbol: "BMRI",
    companyName: "Bank Mandiri Tbk.",
    sector: "Financials",
    industry: "Diversified Banking",
    price: { current: 4050, changePercent: -0.5 },
    performance: { periodReturn: -5, annualizedVolatility: 30 },
    fundamentals: {
      peRatio: 5.7,
      pbvRatio: 1.25,
      roe: 19.2,
      roa: 2.2,
      netProfitMargin: 38.0,
      der: 7.4,
      eps: 580,
      epsIdr: 580,
      dividendYield: 12.0,
      revenue: 140e12,
      revenueIdr: 140e12,
      netIncome: 55e12,
      netIncomeIdr: 55e12,
      totalAssets: 2300e12,
      totalEquity: 270e12,
      cashEquivalents: 110e12,
      cashEquivalentsIdr: 110e12,
      revenueGrowth: 8.0,
      netIncomeGrowth: 7.0,
      financialCurrency: "IDR",
    },
  },
  {
    symbol: "BBNI",
    companyName: "Bank Negara Indonesia Tbk.",
    sector: "Financials",
    industry: "Diversified Banking",
    price: { current: 3650, changePercent: -1.0 },
    performance: { periodReturn: -15, annualizedVolatility: 32 },
    fundamentals: {
      peRatio: 6.4,
      pbvRatio: 0.8,
      roe: 13.5,
      roa: 1.9,
      netProfitMargin: 31.0,
      der: 6.1,
      eps: 540,
      epsIdr: 540,
      dividendYield: 9.8,
      revenue: 68e12,
      revenueIdr: 68e12,
      netIncome: 21e12,
      netIncomeIdr: 21e12,
      totalAssets: 1100e12,
      totalEquity: 155e12,
      cashEquivalents: 60e12,
      cashEquivalentsIdr: 60e12,
      revenueGrowth: 3.0,
      netIncomeGrowth: 2.5,
      financialCurrency: "IDR",
    },
  },
];

describe("comparisonUtils scoring & ranking", () => {
  it("memilih leader metrik secara akurat termasuk arah lower & higher", () => {
    const peMetric = COMPARISON_METRICS.find((m) => m.id === "peRatio");
    const roeMetric = COMPARISON_METRICS.find((m) => m.id === "roe");
    assert.equal(getMetricLeader(mockStocks, peMetric), "BMRI");
    assert.equal(getMetricLeader(mockStocks, roeMetric), "BBCA");
  });

  it("membandingkan emiten USD dan IDR secara adil menggunakan revenueIdr/epsIdr", () => {
    const revMetric = COMPARISON_METRICS.find((m) => m.id === "revenue");
    const epsMetric = COMPARISON_METRICS.find((m) => m.id === "eps");
    const mixedCurrency = [
      {
        symbol: "ITMG",
        fundamentals: {
          revenue: 1_880_000_000, // USD 1.88B
          revenueIdr: 30_456_000_000_000, // Rp 30.45T
          eps: 0.17,
          epsIdr: 2754,
          financialCurrency: "USD",
        },
      },
      {
        symbol: "PTBA",
        fundamentals: {
          revenue: 20_000_000_000_000, // Rp 20T
          revenueIdr: 20_000_000_000_000,
          eps: 420,
          epsIdr: 420,
          financialCurrency: "IDR",
        },
      },
    ];

    assert.equal(getMetricLeader(mixedCurrency, revMetric), "ITMG");
    assert.equal(getMetricLeader(mixedCurrency, epsMetric), "ITMG");
  });

  it("menghitung Poin Peringkat Borda (Top 1, Top 2, Top 3) dan Skor Laporan 0–100", () => {
    const board = computeComparisonScoreboard(mockStocks);
    assert.equal(board.length, 3);

    for (const row of board) {
      assert.ok(row.reportScore >= 10 && row.reportScore <= 98);
      assert.ok(row.rankPoints > 0 && row.rankPoints <= row.maxRankPoints);
      assert.equal(row.pillarBreakdown.length, 4);
      const totalRanks = row.rankCounts[1] + row.rankCounts[2] + row.rankCounts[3];
      assert.equal(totalRanks, row.evaluatedCount);
    }

    // Pastikan total poin Borda untuk 3 saham per metrik = 3 + 2 + 1 = 6
    const sumRankPoints = board.reduce((acc, r) => acc + r.rankPoints, 0);
    assert.equal(sumRankPoints, board[0].evaluatedCount * 6);
  });

  it("menjaga konsistensi skor pilar Valuasi & Profitabilitas antara Radar dan Scoreboard", () => {
    const radar = computeRadarProfiles(mockStocks);
    const board = computeComparisonScoreboard(mockStocks);

    for (let i = 0; i < mockStocks.length; i += 1) {
      const valPillar = board[i].pillarBreakdown.find((p) => p.id === "valuation");
      const profPillar = board[i].pillarBreakdown.find((p) => p.id === "profitability");
      assert.equal(radar[i].scores.VAL, valPillar.score);
      assert.equal(radar[i].scores.PROF, profPillar.score);
    }
  });

  it("menerapkan periode kuartal/tahun terpilih dan mengosongkan angka jika emiten belum merilis periode tersebut", () => {
    const sample = [
      {
        symbol: "BBCA",
        fundamentals: { marketCap: 680e12, peRatio: 11.5, revenue: 114e12, roe: 20.4 },
        financialPeriods: {
          "Q3 2026": {
            label: "Q3 2026",
            periodType: "quarterly",
            revenue: 30e12,
            revenueIdr: 30e12,
            netIncome: 15e12,
            netIncomeIdr: 15e12,
            roe: 22.1,
            roa: 3.8,
            netProfitMargin: 50.0,
            der: 4.7,
            revenueGrowth: 4.2,
            netIncomeGrowth: 5.1,
          },
        },
      },
      {
        symbol: "BBNI",
        fundamentals: { marketCap: 133e12, peRatio: 6.4, revenue: 68e12, roe: 13.5 },
        financialPeriods: {
          FY2025: { label: "FY2025 (Audit)", periodType: "annual", revenue: 68e12, roe: 13.5 },
        },
      },
    ];

    const switched = applyFinancialPeriod(sample, "Q3 2026");
    assert.equal(switched[0].fundamentals.revenue, 30e12);
    assert.equal(switched[0].fundamentals.roe, 22.1);
    assert.equal(switched[0].fundamentals.marketCap, 680e12);
    assert.equal(switched[1].fundamentals.revenue, null);
    assert.equal(switched[1].fundamentals.roe, null);
    assert.equal(switched[1].fundamentals.marketCap, 133e12);
  });
});
