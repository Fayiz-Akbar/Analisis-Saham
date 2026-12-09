import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import prisma from "../src/lib/prisma.js";
import {
  analyzeMacroMarketSentiment,
  buildDeterministicMacroSynthesis,
  computeIdx80BreadthSectorsAndMovers,
  computeMarketMomentumIndicator,
  getMarketContextBucket,
  preprocessMacroNewsArticles,
  summarizeMacroNewsSentiment,
  validateMarketDataCompleteness,
} from "../src/services/marketSentimentService.js";
import {
  ARTICLE_SENTIMENT_CACHE_PREFIX,
  classifySentiment,
  classifySentimentBatch,
  computeArticleUrlHash,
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
        domesticIndex: { indexCode: "IHSG", price: 7320.5, changePercent: 1.45 },
        breadth: { totalConstituents: 80, advancing: 60, declining: 12, unchanged: 8 },
        globalIndices: [
          { code: "SPX", name: "S&P 500", region: "Amerika", value: 5800, changePercent: 0.9 },
          { code: "N225", name: "Nikkei 225", region: "Asia", value: 39100, changePercent: 0.8 },
        ],
        commodities: [
          { code: "WTI", name: "Minyak WTI", price: 78.2, changePercent: 1.5 },
          { code: "COAL", name: "Batubara", price: 112.5, changePercent: 1.2 },
          { code: "USDIDR", name: "USD/IDR", price: 16250, changePercent: -0.4, invertPolarity: true },
        ],
        sectors: [{ sector: "Energy", sectorLabel: "Energi", avgChangePercent: 1.9 }],
        macroNews: [{ title: "Surplus Neraca Dagang Indonesia Berlanjut", source: "Kontan" }],
        newsSentiment: newsSummary,
      },
      "Dampak komoditas energi"
    );

    assert.equal(syn.sentiment, "Positif");
    assert.equal(syn.regime, "Bullish");
    assert.ok(syn.gaugeScore > 65 && syn.gaugeScore <= 100);
    assert.ok(typeof syn.scoreBreakdown?.newsSentimentScore === "number");
    assert.ok(typeof syn.scoreBreakdown?.marketMomentumScore === "number");
    assert.ok(syn.mainFactors.length >= 3);
    assert.ok(!syn.summary.includes("—"));
    assert.ok(syn.mainFactors.every((f) => !f.includes("—")));
  });

  it("melakukan batch zero-shot Gemini (dampak IHSG, temperature=0, relevan) + cache hash URL per artikel", async () => {
    const testUrl1 = "https://www.kontan.co.id/test-unit-inflasi-melandai-12345";
    const testUrl2 = "https://www.cnbcindonesia.com/test-unit-the-fed-naik-67890";
    const testUrl3 = "https://www.kompas.com/test-unit-kuliner-non-relevan-99999";
    const keysToClean = [testUrl1, testUrl2, testUrl3].map(
      (u) => `${ARTICLE_SENTIMENT_CACHE_PREFIX}${computeArticleUrlHash(u)}`
    );

    await prisma.apiCache.deleteMany({ where: { endpointKey: { in: keysToClean } } });

    try {
      let geminiCallCount = 0;
      let lastRequestBody = null;
      let lastHeaderKey = null;

      const mockBatchFetch = async (_url, opts) => {
        geminiCallCount += 1;
        lastHeaderKey = opts.headers["x-goog-api-key"];
        lastRequestBody = JSON.parse(opts.body);
        const batchPrompt = lastRequestBody.contents[0].parts[0].text;
        const parsedInput = JSON.parse(
          batchPrompt.replace("<news_batch>\n", "").replace("\n</news_batch>", "")
        );
        const results = parsedInput.map((item, idx) => {
          if (item.judul.includes("Inflasi")) {
            return {
              index: idx,
              label: "POSITIVE",
              skor: 0.8,
              confidence: 0.92,
              alasan_singkat: "Penurunan inflasi membuka ruang pemangkasan suku bunga BI.",
              relevan: true,
            };
          }
          if (item.judul.includes("The Fed")) {
            return {
              index: idx,
              label: "NEGATIVE",
              skor: -0.75,
              confidence: 0.88,
              alasan_singkat: "Kenaikan suku bunga The Fed memicu tekanan arus keluar modal.",
              relevan: true,
            };
          }
          return {
            index: idx,
            label: "NEUTRAL",
            skor: 0,
            confidence: 0.95,
            alasan_singkat: "Tidak berkaitan dengan pasar saham Indonesia.",
            relevan: false,
          };
        });

        return {
          ok: true,
          json: async () => ({
            candidates: [{ content: { parts: [{ text: JSON.stringify({ results }) }] } }],
          }),
        };
      };

      // Panggilan 1: 2 artikel -> 1 batch call Gemini (hemat kuota)
      const firstRun = await classifySentimentBatch(
        [
          {
            title: "Inflasi Indonesia Turun ke 2,1% Sesuai Ekspektasi Pasar",
            description: "Inflasi melandai menjaga daya beli masyarakat.",
            url: testUrl1,
          },
          {
            title: "Resep Kopi Susu Gula Aren Populer",
            description: "Artikel gaya hidup harian.",
            url: testUrl3,
          },
        ],
        {
          env: { GEMINI_API_KEY: "test-batch-key" },
          fetchImpl: mockBatchFetch,
          batchSize: 10,
          useCache: true,
        }
      );

      assert.equal(geminiCallCount, 1);
      assert.equal(lastHeaderKey, "test-batch-key");
      assert.equal(lastRequestBody.generationConfig.temperature, 0);
      assert.ok(
        lastRequestBody.systemInstruction.parts[0].text.includes("pasar saham Indonesia (IHSG)")
      );
      assert.equal(firstRun[0].label, "POSITIVE");
      assert.equal(firstRun[0].skor, 0.8);
      assert.equal(firstRun[0].confidence, 0.92);
      assert.equal(firstRun[0].relevan, true);
      assert.equal(firstRun[0].fromCache, false);
      assert.equal(firstRun[1].relevan, false);

      // Panggilan 2: testUrl1 (lama) + testUrl2 (baru) -> testUrl1 dari cache hash URL, HANYA testUrl2 dikirim ke Gemini!
      const secondRun = await classifySentimentBatch(
        [
          {
            title: "Inflasi Indonesia Turun ke 2,1% Sesuai Ekspektasi Pasar",
            description: "Inflasi melandai menjaga daya beli masyarakat.",
            url: testUrl1,
          },
          {
            title: "Suku Bunga The Fed Naik 25 Bps, Investor Waspadai Arus Asing",
            description: "Kenaikan suku bunga acuan AS menekan bursa negara berkembang.",
            url: testUrl2,
          },
        ],
        {
          env: { GEMINI_API_KEY: "test-batch-key" },
          fetchImpl: mockBatchFetch,
          batchSize: 10,
          useCache: true,
        }
      );

      assert.equal(geminiCallCount, 2);
      assert.equal(secondRun[0].fromCache, true);
      assert.equal(secondRun[0].label, "POSITIVE");
      assert.equal(secondRun[1].fromCache, false);
      assert.equal(secondRun[1].label, "NEGATIVE");
      assert.equal(secondRun[1].skor, -0.75);
    } finally {
      await prisma.apiCache.deleteMany({ where: { endpointKey: { in: keysToClean } } });
    }
  });

  it("menghitung agregasi berbobot, memisahkan Sentimen Berita vs Momentum Pasar, dan mendukung graceful degradation", async () => {
    const nowMs = Date.now();
    const twoHoursAgo = new Date(nowMs - 2 * 60 * 60 * 1000).toISOString();
    const tenDaysAgo = new Date(nowMs - 10 * 24 * 60 * 60 * 1000).toISOString();

    // Berita baru 2 jam lalu dari Kontan (Tier 1, Suku Bunga, confidence 0.95, positif +0.9)
    // harus jauh lebih berbobot daripada berita lama 10 hari lalu (Tier 3, negatif -0.6, confidence 0.5)
    const weightedSummary = summarizeMacroNewsSentiment(
      [
        {
          title: "Bank Indonesia Pangkas BI Rate 25 Bps",
          source: "Kontan",
          url: "https://kontan.co.id/1",
          macroTopic: "Suku Bunga",
          sentiment: "positive",
          sentiment_score: 0.9,
          confidence: 0.95,
          relevan: true,
          published_at: twoHoursAgo,
        },
        {
          title: "Gejolak Saham Kecil Pekan Lalu",
          source: "Merdeka",
          url: "https://merdeka.com/2",
          macroTopic: "Pasar Modal",
          sentiment: "negative",
          sentiment_score: -0.6,
          confidence: 0.5,
          relevan: true,
          published_at: tenDaysAgo,
        },
        {
          title: "Berita Non-Relevan Harus Tersaring",
          source: "Kompas",
          sentiment: "negative",
          sentiment_score: -1.0,
          confidence: 0.9,
          relevan: false,
          published_at: twoHoursAgo,
        },
      ],
      { nowMs }
    );

    assert.equal(weightedSummary.total, 2);
    assert.equal(weightedSummary.filteredOutIrrelevant, 1);
    // Simple gauge = 50 (1 pos, 1 neg), tapi weighted gauge harus > 65 (Bullish) karena recency + kredibilitas + relevansi + confidence!
    assert.equal(weightedSummary.simpleGaugeScore, 50);
    assert.ok(weightedSummary.gaugeScore > 65);
    assert.equal(weightedSummary.regime, "Bullish");

    // Pisahkan Momentum Pasar (sedang Bearish) vs Sentimen Berita (Bullish) -> deteksi divergensi!
    const bearishMomentum = computeMarketMomentumIndicator({
      domesticIndex: { indexCode: "IHSG", price: 6900, changePercent: -2.1 },
      breadth: { totalConstituents: 80, advancing: 10, declining: 65, unchanged: 5 },
      globalIndices: [{ code: "SPX", name: "S&P 500", changePercent: -1.6 }],
      commodities: [{ code: "USDIDR", name: "USD/IDR", changePercent: 1.2, invertPolarity: true }],
    });
    assert.ok(bearishMomentum.score < 35);
    assert.equal(bearishMomentum.regime, "Bearish");

    const divergentSyn = buildDeterministicMacroSynthesis({
      domesticIndex: { indexCode: "IHSG", price: 6900, changePercent: -2.1 },
      breadth: { totalConstituents: 80, advancing: 10, declining: 65, unchanged: 5 },
      globalIndices: [{ code: "SPX", name: "S&P 500", region: "Amerika", value: 5600, changePercent: -1.6 }],
      commodities: [{ code: "USDIDR", name: "USD/IDR", price: 16500, changePercent: 1.2, invertPolarity: true }],
      sectors: [],
      macroNews: [{ title: "Bank Indonesia Pangkas BI Rate 25 Bps", source: "Kontan" }],
      newsSentiment: weightedSummary,
      marketMomentum: bearishMomentum,
    });
    assert.ok(divergentSyn.scoreBreakdown.divergenceNote);
    assert.equal(divergentSyn.scoreBreakdown.newsSentimentScore, weightedSummary.gaugeScore);
    assert.equal(divergentSyn.scoreBreakdown.marketMomentumScore, bearishMomentum.score);

    // Uji Langkah 5 (Graceful Degradation): News API mati -> status "partial", BUKAN unavailable!
    const partialCheck = validateMarketDataCompleteness({
      domesticIndex: { price: 7200, chartData: [{ price: 7200 }] },
      breadth: { totalConstituents: 80 },
      globalIndices: [{ code: "SPX", value: 5800 }],
      commodities: [{ code: "GOLD", price: 2700 }],
      macroNews: [],
    });
    assert.equal(partialCheck.status, "partial");
    assert.equal(partialCheck.isPartial, true);
    assert.equal(partialCheck.isUnavailable, false);
    assert.equal(partialCheck.sectionStatus.domestic.available, true);
    assert.equal(partialCheck.sectionStatus.macroNews.available, false);
    assert.equal(partialCheck.message, "Data sebagian belum tersedia");

    // Jika SELURUH 4 sumber mati -> status "unavailable"
    const unavailableCheck = validateMarketDataCompleteness({
      domesticIndex: null,
      breadth: { totalConstituents: 0 },
      globalIndices: [],
      commodities: [],
      macroNews: [],
    });
    assert.equal(unavailableCheck.status, "unavailable");
    assert.equal(unavailableCheck.isUnavailable, true);

    // Uji wrapper single classifySentiment tetap kompatibel
    const singleFallback = await classifySentiment(
      "Suku Bunga The Fed Naik Tekan Bursa Global",
      "The Fed menaikkan suku bunga acuan.",
      { env: { GEMINI_API_KEY: "" } }
    );
    assert.equal(singleFallback.label, "NEGATIVE");
    assert.ok(singleFallback.skor < 0);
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
    assert.ok(json.data.dataCompleteness?.status === "complete");
    assert.ok(typeof json.data.newsSentiment?.gaugeScore === "number");
    assert.ok(typeof json.data.marketMomentum?.score === "number");
    assert.ok(json.data.synthesis && Array.isArray(json.data.synthesis.mainFactors));
    assert.ok(typeof json.data.synthesis.gaugeScore === "number");
    assert.ok(typeof json.data.synthesis.scoreBreakdown?.newsSentimentScore === "number");
    assert.ok(typeof json.data.synthesis.scoreBreakdown?.marketMomentumScore === "number");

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
    assert.ok(typeof tutorJson.data.context.marketEconomicSummary.news_sentiment_score === "number");
    assert.ok(typeof tutorJson.data.context.marketEconomicSummary.market_momentum_score === "number");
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
