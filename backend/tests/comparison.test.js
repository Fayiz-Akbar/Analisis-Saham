import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import prisma from "../src/lib/prisma.js";
import {
  aggregateStockNewsSentiment,
  collectAvailableFinancialPeriods,
  normalizeFundamentalCurrency,
} from "../src/services/comparisonService.js";
import {
  filterCredibleRecentNews,
  isCredibleNewsSource,
} from "../src/services/newsService.js";

let server;
let apiBase;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      apiBase = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await prisma.$disconnect();
});

describe("comparisonService unit tests", () => {
  it("mendeteksi laporan USD yang tersimpan tanpa kolom currency (mis. ITMG)", () => {
    const norm = normalizeFundamentalCurrency(
      {
        marketCap: 25_000_000_000_000,
        peRatio: 7.01,
        pbvRatio: 0.9,
        eps: 0.17,
        revenue: 1_881_107_000,
        netIncome: 190_940_000,
        totalEquity: 1_750_000_000,
        financialCurrency: "IDR",
      },
      22000
    );

    assert.equal(norm.financialCurrency, "USD");
    assert.ok(norm.revenueIdr > 25_000_000_000_000);
    assert.ok(norm.epsIdr > 2000);
  });

  it("mempertahankan emiten berpelaporan IDR tanpa pengali ganda", () => {
    const norm = normalizeFundamentalCurrency(
      {
        marketCap: 681_000_000_000_000,
        peRatio: 11.49,
        pbvRatio: 2.41,
        eps: 467,
        revenue: 114_319_648_000_000,
        totalEquity: 281_466_478_000_000,
        financialCurrency: "IDR",
      },
      6150
    );

    assert.equal(norm.financialCurrency, "IDR");
    assert.equal(norm.revenueIdr, 114_319_648_000_000);
    assert.equal(norm.epsIdr, 467);
  });
  it("mengurutkan periode tahunan & 4 kuartal terakhir secara dinamis (termasuk 2027+)", () => {
    const periods = collectAvailableFinancialPeriods([
      {
        financialPeriods: {
          TTM: { periodType: "ttm" },
          FY2024: { periodType: "annual" },
          FY2027: { periodType: "annual" },
          FY2026: { periodType: "annual" },
          "Q1 2027": { periodType: "quarterly" },
          "Q4 2027": { periodType: "quarterly" },
          "Q2 2027": { periodType: "quarterly" },
          "Q3 2027": { periodType: "quarterly" },
          "Q4 2026": { periodType: "quarterly" },
        },
      },
    ]);

    assert.equal(periods.hasTtm, true);
    assert.equal(periods.defaultPeriod, "TTM");
    assert.deepEqual(periods.annual, ["FY2027", "FY2026", "FY2024"]);
    assert.deepEqual(periods.quarterly, ["Q4 2027", "Q3 2027", "Q2 2027", "Q1 2027"]);
  });

  it("mengagregasi sentimen positif/netral/negatif dan ringkasan isu utama secara akurat", () => {
    const res = aggregateStockNewsSentiment(
      [
        { title: "Laba BBCA Melonjak dan Bagikan Dividen", sentiment: "POSITIVE", sentimentScore: 0.85, source: "Kontan" },
        { title: "Kredit BBCA Tumbuh Kuat di Kuartal Ini", sentiment: "POSITIVE", sentimentScore: 0.8, source: "CNBC" },
        { title: "IHSG Konsolidasi, Saham BBCA Stabil", sentiment: "NEUTRAL", sentimentScore: 0, source: "Bisnis" },
        { title: "Tekanan Asing Buat Saham Bank Koreksi", sentiment: "NEGATIVE", sentimentScore: -0.7, source: "Detik" },
      ],
      "BBCA"
    );

    assert.equal(res.total, 4);
    assert.equal(res.positive, 2);
    assert.equal(res.neutral, 1);
    assert.equal(res.negative, 1);
    assert.equal(res.positivePct, 50);
    assert.equal(res.dominantLabel, "Positif");
    assert.equal(res.windowDays, 30);
    assert.equal(res.credibleOnly, true);
    assert.ok(res.issueSummary.includes("BBCA"));
    assert.equal(res.topIssues.length, 3);
  });

  it("menyaring hanya media kredibel dalam 30 hari terakhir dan menghapus duplikasi sindikasi", () => {
    const now = Date.now();
    const daysAgo = (d) => new Date(now - d * 24 * 60 * 60 * 1000).toISOString();

    assert.equal(isCredibleNewsSource("CNBC Indonesia", "https://www.cnbcindonesia.com/market/a"), true);
    assert.equal(isCredibleNewsSource("KONTAN Investasi on MSN", "https://www.msn.com/id-id/ekonomi"), true);
    assert.equal(isCredibleNewsSource("Journalarta", "https://journalarta.com/berita"), false);
    assert.equal(isCredibleNewsSource("demokratis.co.id", "https://demokratis.co.id/artikel"), false);

    const filtered = filterCredibleRecentNews(
      [
        { title: "Laba PTBA Naik Kuat", source: "Kontan", url: "https://investasi.kontan.co.id/1", publishedAt: daysAgo(3) },
        { title: "Laba PTBA Naik Kuat!", source: "KONTAN Investasi on MSN", url: "https://msn.com/1", publishedAt: daysAgo(3) },
        { title: "Rumor Saham PTBA", source: "Journalarta", url: "https://journalarta.com/2", publishedAt: daysAgo(2) },
        { title: "Berita PTBA Lama 45 Hari Lalu", source: "CNBC Indonesia", url: "https://cnbcindonesia.com/3", publishedAt: daysAgo(45) },
        { title: "Dividen PTBA Cair Bulan Ini", source: "Investor Daily", url: "https://investor.id/4", publishedAt: daysAgo(12) },
      ],
      { maxDays: 30, maxItems: 100, nowMs: now }
    );

    assert.equal(filtered.length, 2);
    assert.deepEqual(
      filtered.map((x) => x.source),
      ["Kontan", "Investor Daily"]
    );
  });
});

describe("GET /api/stocks/compare API contract & security", () => {
  it("mengembalikan 200 OK terkompresi, Cache-Control, periode TTM/Tahunan/Kuartalan, dan tanpa duplikasi ohlcv", async () => {
    const res = await fetch(
      `${apiBase}/api/stocks/compare?symbols=BBCA,BBRI,BMRI,BBNI&range=1y`,
      { headers: { "Accept-Encoding": "gzip" } }
    );
    assert.equal(res.status, 200);
    assert.ok(res.headers.get("cache-control")?.includes("max-age=60"));
    assert.equal(res.headers.get("x-content-type-options"), "nosniff");

    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.data.stocks.length, 4);
    assert.equal(json.data.stocks[0].ohlcv, undefined);
    assert.ok(json.data.chartSeries.length > 50);
    assert.equal(json.data.availableFinancialPeriods.hasTtm, true);
    assert.ok(json.data.availableFinancialPeriods.annual.length >= 2);
    assert.ok(json.data.availableFinancialPeriods.quarterly.length >= 2);
    assert.ok(json.data.stocks[0].financialPeriods.TTM);
    assert.ok(json.data.stocks[0].newsSentiment);
    assert.equal(typeof json.data.stocks[0].newsSentiment.total, "number");
    assert.equal(typeof json.data.stocks[0].newsSentiment.issueSummary, "string");
  });

  it("menormalisasi mata uang USD pada ITMG secara akurat", async () => {
    const res = await fetch(`${apiBase}/api/stocks/compare?symbols=ADRO,ITMG&range=1y`);
    assert.equal(res.status, 200);
    const json = await res.json();
    const itmg = json.data.stocks.find((s) => s.symbol === "ITMG");
    assert.ok(itmg);
    assert.equal(itmg.fundamentals.financialCurrency, "USD");
    assert.ok(itmg.fundamentals.revenueIdr > itmg.fundamentals.revenue * 1000);
  });

  it("menolak < 2 atau > 4 saham dengan HTTP 400", async () => {
    const rLow = await fetch(`${apiBase}/api/stocks/compare?symbols=BBCA&range=1y`);
    assert.equal(rLow.status, 400);

    const rHigh = await fetch(
      `${apiBase}/api/stocks/compare?symbols=BBCA,BBRI,BMRI,BBNI,TLKM&range=1y`
    );
    assert.equal(rHigh.status, 400);
  });

  it("menolak ticker non-IDX80 (ZZZZ, YYYY) secara cepat dengan HTTP 400 tanpa spawn Python", async () => {
    const t0 = performance.now();
    const res = await fetch(`${apiBase}/api/stocks/compare?symbols=ZZZZ,YYYY&range=1y`);
    const elapsedMs = performance.now() - t0;
    assert.equal(res.status, 400);
    assert.ok(elapsedMs < 1500, `Terlalu lambat (${Math.round(elapsedMs)}ms), indikasi subprocess`);
  });

  it("menolak payload SQLi/Path Traversal dengan HTTP 400", async () => {
    const res = await fetch(
      `${apiBase}/api/stocks/compare?symbols=../../etc/passwd,BBCA';DROP%20TABLE%20stocks;--&range=1y`
    );
    assert.equal(res.status, 400);
  });

  it("memproteksi endpoint /api/stocks/sync-idx80 dari akses tanpa token admin (HTTP 401)", async () => {
    const res = await fetch(`${apiBase}/api/stocks/sync-idx80`);
    assert.equal(res.status, 401);
  });
});
