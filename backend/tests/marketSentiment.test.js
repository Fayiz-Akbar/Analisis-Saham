import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import prisma from "../src/lib/prisma.js";
import {
  analyzeMacroMarketSentiment,
  buildDeterministicMacroSynthesis,
  computeIdx80BreadthSectorsAndMovers,
  getMarketContextBucket,
  preprocessMacroNewsArticles,
  summarizeMacroNewsSentiment,
  validateMarketDataCompleteness,
} from "../src/services/marketSentimentService.js";
import { classifySentiment } from "../src/services/newsService.js";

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

describe("marketSentimentService unit tests", () => {
  it("menghitung market breadth, rotasi sektor, dan top movers IDX80 secara akurat", () => {
    const sampleRows = [
      {
        symbol: "BBCA",
        companyName: "Bank Central Asia Tbk",
        sector: "Financials",
        dailyPrice: { closePrice: 9200, changeAmount: 150, changePercent: 1.66, volume: 85_000_000 },
      },
      {
        symbol: "BBRI",
        companyName: "Bank Rakyat Indonesia Tbk",
        sector: "Financials",
        dailyPrice: { closePrice: 4400, changeAmount: -80, changePercent: -1.79, volume: 120_000_000 },
      },
      {
        symbol: "ADRO",
        companyName: "Alamtri Resources Indonesia Tbk",
        sector: "Energy",
        dailyPrice: { closePrice: 2800, changeAmount: 110, changePercent: 4.09, volume: 65_000_000 },
      },
      {
        symbol: "TLKM",
        companyName: "Telkom Indonesia Tbk",
        sector: "Infrastructures",
        dailyPrice: { closePrice: 2700, changeAmount: 0, changePercent: 0, volume: 50_000_000 },
      },
    ];

    const res = computeIdx80BreadthSectorsAndMovers(sampleRows);
    assert.equal(res.breadth.totalConstituents, 4);
    assert.equal(res.breadth.advancing, 2);
    assert.equal(res.breadth.declining, 1);
    assert.equal(res.breadth.unchanged, 1);
    assert.equal(res.breadth.advancingPct, 50);
    assert.equal(res.sectors[0].sector, "Energy");
    assert.equal(res.movers.topGainers[0].symbol, "ADRO");
    assert.equal(res.movers.topLosers[0].symbol, "BBRI");
    assert.equal(res.movers.mostActive[0].symbol, "BBCA"); // 9200 * 85M = 782B > 4400 * 120M = 528B
  });

  it("menyusun sintesis deterministik tanpa em-dash dan minimal 3 faktor utama", () => {
    const newsSummary = summarizeMacroNewsSentiment([
      { sentiment: "positive" },
      { sentiment: "positive" },
      { sentiment: "neutral" },
    ]);
    assert.equal(newsSummary.label, "Positif");

    const syn = buildDeterministicMacroSynthesis(
      {
        domesticIndex: { indexCode: "IHSG", price: 7320.5, changePercent: 0.84 },
        breadth: { totalConstituents: 80, advancing: 48, declining: 22, unchanged: 10 },
        globalIndices: [
          { code: "SPX", name: "S&P 500", region: "Amerika", value: 5800, changePercent: 0.5 },
          { code: "N225", name: "Nikkei 225", region: "Asia", value: 39100, changePercent: 0.3 },
        ],
        commodities: [
          { code: "WTI", name: "Minyak WTI", price: 78.2, changePercent: 1.1 },
          { code: "COAL", name: "Batubara", price: 112.5, changePercent: 0.8 },
          { code: "USDIDR", name: "USD/IDR", price: 16250, changePercent: -0.2 },
        ],
        sectors: [{ sector: "Energy", sectorLabel: "Energi", avgChangePercent: 1.9 }],
        macroNews: [{ title: "Surplus Neraca Dagang Indonesia Berlanjut", source: "Kontan" }],
        newsSentiment: newsSummary,
      },
      "Dampak komoditas energi"
    );

    assert.equal(syn.sentiment, "Positif");
    assert.ok(syn.gaugeScore >= 60 && syn.gaugeScore <= 100);
    assert.ok(syn.mainFactors.length >= 3);
    assert.ok(!syn.summary.includes("—"));
    assert.ok(syn.mainFactors.every((f) => !f.includes("—")));
  });

  it("melakukan preprocessing berita makro/geopolitik, validasi kelengkapan data, dan zero-shot Gemini sentiment", async () => {
    const now = new Date().toISOString();
    const preprocessed = preprocessMacroNewsArticles([
      {
        title: "<b>Home › Investasi ›</b> BI Rate Tetap di Level 6%, Inflasi Terkendali",
        description: "Bank Indonesia menjaga suku bunga acuan di tengah dinamika ekonomi.",
        source: "Kontan",
        url: "https://nasional.kontan.co.id/1",
        publishedAt: now,
      },
      {
        title: "Konflik Geopolitik Timur Tengah Tekan Harga Minyak Dunia",
        description: "Ketegangan geopolitik mendorong fluktuasi komoditas energi.",
        source: "CNBC Indonesia",
        url: "https://www.cnbcindonesia.com/2",
        publishedAt: now,
      },
      {
        title: "Resep Masakan Viral Akhir Pekan",
        description: "Tips kuliner santai bersama keluarga.",
        source: "Kompas",
        url: "https://kompas.com/3",
        publishedAt: now,
      },
      {
        title: "IHSG Menguat Tajam",
        description: "Artikel dari situs blog tidak terverifikasi.",
        source: "Journalarta",
        url: "https://journalarta.com/4",
        publishedAt: now,
      },
    ]);

    assert.equal(preprocessed.length, 2);
    assert.equal(preprocessed[0].macroTopic, "Suku Bunga");
    assert.ok(!preprocessed[0].title.includes("<b>"));
    assert.equal(preprocessed[1].macroTopic, "Geopolitik");

    // Uji Langkah 5: Validasi kelengkapan data saat salah satu API gagal merespons
    const incomplete = validateMarketDataCompleteness({
      domesticIndex: { price: 7200, chartData: [{ price: 7200 }] },
      breadth: { totalConstituents: 80 },
      globalIndices: [],
      commodities: [{ code: "GOLD", price: 2700 }],
      macroNews: preprocessed,
    });
    assert.equal(incomplete.isComplete, false);
    assert.equal(incomplete.message, "Data pasar belum lengkap");
    assert.ok(incomplete.missingSources.includes("Indeks Bursa Global"));

    // Uji zero-shot prompting Gemini API (Muhammad & Rospocher, 2025) dengan systemInstruction terisolasi
    let sentHeaderKey = null;
    const zeroShot = await classifySentiment("BI Rate Ditahan dan Inflasi Terkendali", "", {
      env: { GEMINI_API_KEY: "test-zero-shot-key" },
      fetchImpl: async (_url, opts) => {
        sentHeaderKey = opts.headers["x-goog-api-key"];
        return {
          ok: true,
          json: async () => ({
            candidates: [{ content: { parts: [{ text: "POSITIVE" }] } }],
          }),
        };
      },
    });
    assert.equal(sentHeaderKey, "test-zero-shot-key");
    assert.equal(zeroShot.label, "POSITIVE");
    assert.equal(zeroShot.method, "gemini-zero-shot");
  });

  it("mengisolasi systemInstruction Gemini dan menahan output yang melanggar BR-MKT-001 (rekomendasi beli/jual)", async () => {
    const mockSnapshot = {
      domesticIndex: { indexCode: "IHSG", price: 7100, changePercent: -0.4 },
      breadth: { totalConstituents: 80, advancing: 30, declining: 42, unchanged: 8 },
      globalIndices: [{ code: "SPX", name: "S&P 500", region: "Amerika", value: 5700, changePercent: -0.2 }],
      commodities: [{ code: "GOLD", name: "Emas Dunia", price: 2700, unit: "USD/t.oz", changePercent: 0.5 }],
      sectors: [{ sector: "Basic Materials", sectorLabel: "Bahan Baku", avgChangePercent: 0.7 }],
      movers: { topGainers: [], topLosers: [] },
      macroNews: [{ title: "BI Jaga Stabilitas Nilai Tukar Rupiah", source: "CNBC Indonesia", sentiment: "neutral" }],
      newsSentiment: { total: 1, positive: 0, neutral: 1, negative: 0, netScore: 0 },
    };

    let capturedBody = null;
    let capturedHeaders = null;
    const validGeminiFetch = async (_url, opts) => {
      capturedHeaders = opts.headers;
      capturedBody = JSON.parse(opts.body);
      return {
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      sentiment: "Netral",
                      headline: "Pasar bergerak konsolidasi menunggu rilis makro",
                      summary: "IHSG berada di 7.100 (-0,40%) dengan 30 saham menguat dan 42 melemah.",
                      main_factors: [
                        "Sebaran IDX80 mencatat 42 saham melemah dan 30 menguat.",
                        "S&P 500 bergerak -0,20% pada penutupan terakhir.",
                        "Harga emas dunia naik +0,50% menopang sektor bahan baku.",
                      ],
                    }),
                  },
                ],
              },
            },
          ],
        }),
      };
    };

    const okRes = await analyzeMacroMarketSentiment({
      focus: "Stabilitas nilai tukar",
      env: { GEMINI_API_KEY: "test-secret-key" },
      fetchImpl: validGeminiFetch,
      snapshotOverride: mockSnapshot,
    });

    assert.equal(capturedHeaders["x-goog-api-key"], "test-secret-key");
    assert.ok(capturedBody.systemInstruction?.parts?.[0]?.text.includes("BR-MKT-001"));
    assert.equal(okRes.source, "gemini");
    assert.equal(okRes.sentiment, "Netral");

    // Uji guardrail BR-MKT-001: jika LLM mencoba mengeluarkan saran beli/jual, wajib jatuh ke fallback deterministik
    const unsafeGeminiFetch = async () => ({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    sentiment: "Positif",
                    headline: "Saatnya borong saham sekarang",
                    summary: "Investor wajib beli saham energi hari ini juga.",
                    main_factors: ["Faktor 1", "Faktor 2", "Faktor 3"],
                  }),
                },
              ],
            },
          },
        ],
      }),
    });

    const guardedRes = await analyzeMacroMarketSentiment({
      env: { GEMINI_API_KEY: "test-secret-key" },
      fetchImpl: unsafeGeminiFetch,
      snapshotOverride: mockSnapshot,
    });
    assert.equal(guardedRes.source, "grounded-engine");
  });
});

describe("GET /api/stocks/market-sentiment & POST /api/ai/market-analysis integration", () => {
  it("mengembalikan snapshot lengkap Market & Sentiment dengan HTTP 200", async () => {
    const res = await fetch(`${apiBase}/api/stocks/market-sentiment?period=1m&index=IHSG`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.data.domesticIndex.indexCode, "IHSG");
    assert.ok(typeof json.data.breadth.totalConstituents === "number");
    assert.ok(Array.isArray(json.data.globalIndices));
    assert.ok(Array.isArray(json.data.commodities));
    assert.ok(Array.isArray(json.data.sectors));
    assert.ok(Array.isArray(json.data.movers.topGainers));
    assert.ok(Array.isArray(json.data.macroNews));
    assert.ok(json.data.macroNews.length > 0);
    assert.ok(typeof json.data.macroNews[0].macroTopic === "string");
    assert.ok(json.data.dataCompleteness?.isComplete === true);
    assert.ok(json.data.synthesis && Array.isArray(json.data.synthesis.mainFactors));
    assert.ok(typeof json.data.synthesis.gaugeScore === "number");

    // Verifikasi Langkah 6: Context Data Bucket tersimpan dan terbaca oleh AI Financial Assistant
    const bucket = await getMarketContextBucket();
    assert.ok(bucket);
    assert.equal(bucket.pillar, "Market & Economic Summary");
    assert.ok(bucket.synthesis && typeof bucket.synthesis.gaugeScore === "number");

    const tutorRes = await fetch(`${apiBase}/api/ai/tutor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Bagaimana kondisi IHSG dan sentimen pasar hari ini?" }),
    });
    assert.equal(tutorRes.status, 200);
    const tutorJson = await tutorRes.json();
    assert.equal(tutorJson.success, true);
    assert.ok(tutorJson.data?.context?.marketEconomicSummary);
    assert.ok(typeof tutorJson.data.context.marketEconomicSummary.gauge_score === "number");
    assert.ok(typeof tutorJson.data?.answer === "string" && tutorJson.data.answer.length > 40);
  });

  it("menolak query period tidak valid dengan HTTP 400", async () => {
    const res = await fetch(`${apiBase}/api/stocks/market-sentiment?period=99y`);
    assert.equal(res.status, 400);
  });

  it("memproses POST /api/ai/market-analysis secara valid dan menolak payload > 300 karakter", async () => {
    const okRes = await fetch(`${apiBase}/api/ai/market-analysis`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ focus: "Dampak komoditas energi terhadap sektor IDX80" }),
    });
    assert.equal(okRes.status, 200);
    const okJson = await okRes.json();
    assert.equal(okJson.success, true);
    assert.ok(["Positif", "Netral", "Negatif"].includes(okJson.data.sentiment));
    assert.ok(okJson.data.mainFactors.length >= 3);

    const badRes = await fetch(`${apiBase}/api/ai/market-analysis`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ focus: "a".repeat(320) }),
    });
    assert.equal(badRes.status, 400);
  });
});
