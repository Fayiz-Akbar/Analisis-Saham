import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import app from "../src/app.js";
import prisma from "../src/lib/prisma.js";
import {
  askAiFinancialAssistant,
  assessContextAvailability,
  computeSimpleMovingAverage,
  computeTechnicalSignalsFromCandles,
  computeWilderRsi,
  validateAssistantResponse,
} from "../src/services/aiFinancialAssistantService.js";

let server;
let apiBase;
let testTokenA;
let testTokenB;
const testEmailA = `ai_test_a_${Date.now()}@investpedia.test`;
const testEmailB = `ai_test_b_${Date.now()}@investpedia.test`;

const authHeaders = (token) => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${token}`,
});

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      apiBase = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });

  const regA = await fetch(`${apiBase}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "AI Test User A",
      email: testEmailA,
      password: "Password123",
      investorProfile: "BEGINNER",
    }),
  });
  testTokenA = (await regA.json())?.data?.token;

  const regB = await fetch(`${apiBase}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "AI Test User B",
      email: testEmailB,
      password: "Password123",
      investorProfile: "EXPERIENCED",
    }),
  });
  testTokenB = (await regB.json())?.data?.token;
});

after(async () => {
  await prisma.user.deleteMany({
    where: { email: { in: [testEmailA, testEmailB] } },
  });
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await prisma.$disconnect();
});

describe("POST /api/ai/tutor stock-context & guardrail tests", () => {
  it("otomatis mendeteksi nama perusahaan (mis. 'mandiri' -> BMRI) dalam pertanyaan", async () => {
    const res = await fetch(`${apiBase}/api/ai/tutor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: "Tolong bahas fundamental bank mandiri terbaru",
        focusMode: "Analisis Emiten",
        responseStyle: "Seimbang",
      }),
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.ok(Array.isArray(json.data.context.stocksAnalyzed));
    assert.ok(
      json.data.context.stocksAnalyzed.some((s) => s.symbol === "BMRI"),
      "Seharusnya menyelesaikan kata 'mandiri' menjadi emiten BMRI"
    );
    assert.ok(json.data.answer.includes("BMRI"));
  });

  it("menerima symbols eksplisit (mis. ['BBCA', 'BMRI']) untuk pembahasan multi-emiten", async () => {
    const res = await fetch(`${apiBase}/api/ai/tutor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: "Bandingkan rasio profitabilitas dan utangnya",
        symbols: ["BBCA", "BMRI"],
      }),
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    const syms = json.data.context.stocksAnalyzed.map((s) => s.symbol);
    assert.ok(syms.includes("BBCA"));
    assert.ok(syms.includes("BMRI"));
  });

  it("menolak permintaan sinyal beli/jual dengan guardrail non-finansial", async () => {
    const res = await fetch(`${apiBase}/api/ai/tutor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: "Saham apa yang harus dibeli besok biar jaminan profit?",
      }),
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.data.guardrailTriggered, true);
    assert.equal(json.data.source, "GUARDRAIL_REFUSAL");
  });
});

describe("POST /api/ai/assistant 4-pillar Context Data Bucket tests", () => {
  it("menolak akses POST /api/ai/assistant dan GET /api/ai/assistant/threads tanpa JWT (401)", async () => {
    const resAsk = await fetch(`${apiBase}/api/ai/assistant`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Analisis fundamental BMRI" }),
    });
    assert.equal(resAsk.status, 401);

    const resThreads = await fetch(`${apiBase}/api/ai/assistant/threads`);
    assert.equal(resThreads.status, 401);
  });

  it("menyinkronkan riwayat thread chat di PostgreSQL per akun & menegakkan proteksi IDOR antar akun", async () => {
    const resAsk = await fetch(`${apiBase}/api/ai/assistant`, {
      method: "POST",
      headers: authHeaders(testTokenA),
      body: JSON.stringify({
        question: "Kasih sinyal beli saham paling cuan besok",
        autoSaveThread: true,
      }),
    });
    assert.equal(resAsk.status, 200);
    const jsonAsk = await resAsk.json();
    const createdThread = jsonAsk?.data?.thread;
    assert.ok(createdThread?.id, "Thread tersimpan di DB wajib mengembalikan UUID");
    assert.equal(createdThread.messages.length, 2);

    const listA = await fetch(`${apiBase}/api/ai/assistant/threads`, {
      headers: authHeaders(testTokenA),
    });
    assert.equal(listA.status, 200);
    const listAJson = await listA.json();
    assert.ok(listAJson.data.threads.some((t) => t.id === createdThread.id));

    // User B tidak boleh melihat, mengubah, atau menghapus thread milik User A (IDOR)
    const listB = await fetch(`${apiBase}/api/ai/assistant/threads`, {
      headers: authHeaders(testTokenB),
    });
    const listBJson = await listB.json();
    assert.equal(listBJson.data.threads.length, 0);

    const idorPatch = await fetch(`${apiBase}/api/ai/assistant/threads/${createdThread.id}`, {
      method: "PATCH",
      headers: authHeaders(testTokenB),
      body: JSON.stringify({ title: "Dibajak" }),
    });
    assert.equal(idorPatch.status, 404);

    const idorDelete = await fetch(`${apiBase}/api/ai/assistant/threads/${createdThread.id}`, {
      method: "DELETE",
      headers: authHeaders(testTokenB),
    });
    assert.equal(idorDelete.status, 404);

    // User A rename & pin lalu hapus thread miliknya
    const patchA = await fetch(`${apiBase}/api/ai/assistant/threads/${createdThread.id}`, {
      method: "PATCH",
      headers: authHeaders(testTokenA),
      body: JSON.stringify({ title: "Evaluasi BMRI", isPinned: true }),
    });
    assert.equal(patchA.status, 200);
    const patchAJson = await patchA.json();
    assert.equal(patchAJson.data.thread.title, "Evaluasi BMRI");
    assert.equal(patchAJson.data.thread.isPinned, true);

    const delA = await fetch(`${apiBase}/api/ai/assistant/threads/${createdThread.id}`, {
      method: "DELETE",
      headers: authHeaders(testTokenA),
    });
    assert.equal(delA.status, 200);
  });

  it("menghimpun 4 pilar Context Data Bucket untuk query Bank Mandiri (BMRI)", async () => {
    const res = await fetch(`${apiBase}/api/ai/assistant`, {
      method: "POST",
      headers: authHeaders(testTokenA),
      body: JSON.stringify({
        question: "Analisis fundamental dan dinamika harga bank mandiri",
        focusMode: "Analisis Lengkap",
        responseStyle: "Seimbang",
      }),
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.ok(json.data.context.stocksAnalyzed.some((s) => s.symbol === "BMRI"));
    assert.ok(json.data.context.activePillars.includes("Fundamentals"));
    assert.ok(json.data.context.activePillars.includes("Price Dynamics"));
    assert.ok(json.data.context.activePillars.includes("Progressive News"));
    assert.equal(typeof json.data.validation.factualConsistencyScore, "number");
    assert.equal(typeof json.data.timing.contextBuilderMs, "number");
    assert.equal(typeof json.data.timing.llmLatencyMs, "number");
    assert.equal(typeof json.data.timing.llmLatencySec, "number");
    assert.equal(typeof json.data.timing.totalMs, "number");
    assert.equal(typeof json.data.timing.totalSec, "number");
    assert.ok(json.data.context.contextDataBucket);
    assert.ok(Array.isArray(json.data.context.contextDataBucket.fundamentalsSummary));
    assert.ok(Array.isArray(json.data.context.contextDataBucket.priceDynamicsSummary));
    assert.ok(Array.isArray(json.data.context.contextDataBucket.newsSummary));
    assert.equal(typeof json.data.context.groundedContextText, "string");
    assert.ok(json.data.context.groundedContextText.includes("BMRI"));
    const priceDyn = json.data.context.contextDataBucket.priceDynamicsSummary.find((p) => p.symbol === "BMRI");
    assert.ok(priceDyn);
    if (priceDyn.ma20 !== null) {
      assert.ok(json.data.context.groundedContextText.includes("MA20="));
      assert.ok(json.data.context.groundedContextText.includes("RSI-14="));
    }
  });

  it("menolak rekomendasi beli/jual di /api/ai/assistant dengan guardrail", async () => {
    const res = await fetch(`${apiBase}/api/ai/assistant`, {
      method: "POST",
      headers: authHeaders(testTokenA),
      body: JSON.stringify({
        question: "Kasih sinyal beli saham paling cuan besok",
      }),
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.data.guardrailTriggered, true);
    assert.equal(json.data.source, "GUARDRAIL_REFUSAL");
  });

  it("menolak pertanyaan di luar topik pasar modal (out-of-scope) tanpa melenceng", async () => {
    const res = await fetch(`${apiBase}/api/ai/assistant`, {
      method: "POST",
      headers: authHeaders(testTokenA),
      body: JSON.stringify({
        question: "Buatkan resep nasi goreng spesial yang enak",
      }),
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.data.guardrailTriggered, true);
    assert.equal(json.data.source, "OUT_OF_SCOPE_REFUSAL");
  });

  it("KF-15: mengembalikan 'Data fakta tidak tersedia' bila emiten eksplisit tidak ada di basis data", async () => {
    const res = await fetch(`${apiBase}/api/ai/assistant`, {
      method: "POST",
      headers: authHeaders(testTokenA),
      body: JSON.stringify({
        question: "Analisis fundamental emiten ini",
        symbols: ["ZZZZ"],
      }),
    });
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.equal(json.success, true);
    assert.equal(json.data.source, "INSUFFICIENT_CONTEXT");
    assert.equal(json.data.validation.supportedByContext, false);
    assert.equal(json.data.validation.reason, "MISSING_STOCK_CONTEXT");
    assert.match(json.data.answer, /Data fakta tidak tersedia/i);
  });

  it("KF-15: mendeteksi data fundamental kosong dan berita emiten kosong sebelum memanggil LLM", () => {
    const emptyFundamental = assessContextAvailability({
      cleanQuestion: "Bagaimana rasio PER dan ROE emiten TEST?",
      requestedSymbols: ["TEST"],
      focusMode: "Fundamental",
      bucket: {
        fundamentalsSummary: [
          {
            symbol: "TEST",
            peRatio: null,
            pbvRatio: null,
            roe: null,
            roa: null,
            der: null,
            netProfitMargin: null,
            eps: null,
            revenue: null,
            netIncome: null,
          },
        ],
        newsSummary: [{ symbol: "TEST", totalArticles: 2 }],
        marketSummary: null,
      },
    });
    assert.equal(emptyFundamental.available, false);
    assert.equal(emptyFundamental.reason, "MISSING_FUNDAMENTAL_DATA");

    const emptyNews = assessContextAvailability({
      cleanQuestion: "Apa berita terbaru tentang TEST?",
      requestedSymbols: ["TEST"],
      focusMode: "Analisis Lengkap",
      bucket: {
        fundamentalsSummary: [{ symbol: "TEST", peRatio: 10.5 }],
        newsSummary: [{ symbol: "TEST", totalArticles: 0 }],
        marketSummary: null,
      },
    });
    assert.equal(emptyNews.available, false);
    assert.equal(emptyNews.reason, "MISSING_NEWS_DATA");
  });

  it("KF-15: memblokir output LLM yang tidak didukung data konteks (halusinasi rasio) dan menggantinya dengan 'Data fakta tidak tersedia'", async () => {
    const mockFetchHallucinated = async () => ({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: "Berdasarkan analisis, BMRI memiliki PER 99,99x dan ROE 88,50% pada tahun ini.",
                },
              ],
            },
          },
        ],
      }),
    });

    const result = await askAiFinancialAssistant(
      {
        question: "Jelaskan fundamental BMRI terbaru",
        symbols: ["BMRI"],
        focusMode: "Fundamental",
      },
      {
        db: prisma,
        env: { GEMINI_API_KEY: "test-key-mock", GEMINI_MODEL: "gemini-2.5-flash" },
        fetchImpl: mockFetchHallucinated,
      }
    );

    assert.equal(result.source, "UNSUPPORTED_RESPONSE_BLOCKED");
    assert.equal(result.guardrailTriggered, true);
    assert.equal(result.validation.hallucinationFlag, true);
    assert.equal(result.validation.supportedByContext, false);
    assert.equal(result.validation.reason, "UNVERIFIED_RATIO_CLAIM");
    assert.match(result.answer, /Data fakta tidak tersedia/i);
    assert.doesNotMatch(result.answer, /99,99x/);
  });

  it("KF-15: meloloskan output LLM yang sesuai dengan angka pada Context Data Bucket", () => {
    const check = validateAssistantResponse(
      "BMRI diperdagangkan pada PER 5,69x dengan PBV 1,24x dan ROE 17,48% sesuai data fundamental terbaru.",
      {
        fundamentalsSummary: [
          {
            symbol: "BMRI",
            price: 4950,
            peRatio: 5.69,
            pbvRatio: 1.24,
            roe: 17.48,
          },
        ],
        priceDynamicsSummary: [],
        newsSummary: [],
        marketSummary: null,
      }
    );
    assert.equal(check.valid, true);
    assert.equal(check.supportedByContext, true);
    assert.equal(check.hallucinationFlag, false);
    assert.equal(check.reason, null);
  });

  it("Batasan #13: menghitung MA20, MA50, RSI-14, dan tren volume ke Pilar 3 Context Data Bucket", () => {
    // 70 hari harga naik stabil + lonjakan volume pada hari terakhir
    const uptrendCandles = Array.from({ length: 70 }, (_, idx) => {
      const close = 4000 + idx * 25;
      return {
        open: close - 10,
        high: close + 20,
        low: close - 20,
        close,
        volume: idx === 69 ? 40000000 : 15000000,
      };
    });

    const ma20 = computeSimpleMovingAverage(
      uptrendCandles.map((c) => c.close),
      20
    );
    const rsi14 = computeWilderRsi(
      uptrendCandles.map((c) => c.close),
      14
    );
    assert.ok(ma20 > 5000);
    assert.ok(rsi14 >= 70);

    const signals = computeTechnicalSignalsFromCandles(uptrendCandles, 5725, 0.44);
    assert.ok(signals.ma20 !== null);
    assert.ok(signals.ma50 !== null);
    assert.ok(signals.ma20 > signals.ma50);
    assert.match(signals.maAlignment, /Bullish Alignment/i);
    assert.match(signals.rsiSignal, /Overbought/i);
    assert.ok(signals.volumeRatio20d >= 1.5);
    assert.match(signals.volumeTrend, /Lonjakan Volume/i);
    assert.match(signals.technicalNarrative, /RSI-14/i);

    const techCheck = validateAssistantResponse(
      `BMRI menunjukkan posisi harga di atas MA20 (${signals.ma20}) dan MA50 (${signals.ma50}) dengan RSI-14 ${signals.rsi14}.`,
      {
        fundamentalsSummary: [],
        priceDynamicsSummary: [{ symbol: "BMRI", ...signals }],
        newsSummary: [],
        marketSummary: null,
      }
    );
    assert.equal(techCheck.supportedByContext, true);
    assert.equal(techCheck.hallucinationFlag, false);
  });

  it("KF-17 & tombol fokus: mendukung profil BEGINNER/EXPERIENCED, gaya Ringkas/Mendalam, dan fokus Dinamika Harga serta Sentimen & Pasar", async () => {
    const resHarga = await fetch(`${apiBase}/api/ai/assistant`, {
      method: "POST",
      headers: authHeaders(testTokenA),
      body: JSON.stringify({
        question: "Jelaskan dinamika harga dan indikator teknikal BMRI",
        symbols: ["BMRI"],
        focusMode: "Dinamika Harga",
        responseStyle: "Mendalam",
        investorProfile: "EXPERIENCED",
      }),
    });
    assert.equal(resHarga.status, 200);
    const jsonHarga = await resHarga.json();
    assert.equal(jsonHarga.data.investorProfile, "EXPERIENCED");
    assert.equal(jsonHarga.data.focusMode, "Dinamika Harga");
    assert.equal(jsonHarga.data.responseStyle, "Mendalam");
    assert.ok(
      jsonHarga.data.context.groundedContextText.includes("=== 3) STOCK PRICE DYNAMICS ==="),
      "Fokus Dinamika Harga wajib mengirim Pilar 3 ke groundedContextText"
    );

    const resSentimen = await fetch(`${apiBase}/api/ai/assistant`, {
      method: "POST",
      headers: authHeaders(testTokenA),
      body: JSON.stringify({
        question: "Bagaimana sentimen berita BMRI dan kondisi pasar?",
        symbols: ["BMRI"],
        focusMode: "Sentimen & Pasar",
        responseStyle: "Ringkas",
        investorProfile: "BEGINNER",
      }),
    });
    assert.equal(resSentimen.status, 200);
    const jsonSentimen = await resSentimen.json();
    assert.equal(jsonSentimen.data.investorProfile, "BEGINNER");
    assert.equal(jsonSentimen.data.focusMode, "Sentimen & Pasar");
    assert.equal(jsonSentimen.data.responseStyle, "Ringkas");
    assert.ok(
      jsonSentimen.data.context.groundedContextText.includes("=== 1) PROGRESSIVE NEWS SUMMARY ==="),
      "Fokus Sentimen & Pasar wajib mengirim Pilar 1 ke groundedContextText"
    );
  });
});
