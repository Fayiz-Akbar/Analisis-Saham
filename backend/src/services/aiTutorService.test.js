import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AI_TUTOR_DISCLAIMER,
  askAiInvestmentTutor,
  TUTOR_SYSTEM_INSTRUCTION,
} from "./aiTutorService.js";

const createMockDb = () => {
  const createdLogs = [];
  const lessonRecord = {
    id: "11111111-1111-4111-8111-111111111111",
    slug: "valuasi-per-pbv-dan-solvabilitas-der",
    title: "Valuasi Saham & Risiko Solvabilitas: PER, PBV, dan DER",
    moduleId: "22222222-2222-4222-8222-222222222222",
    difficultyLevel: "INTERMEDIATE",
    version: 2,
    status: "PUBLISHED",
    learningObjectives: [
      "Menghitung rasio DER dari total liabilitas dan ekuitas.",
      "Menilai batas aman leverage perusahaan non-keuangan.",
    ],
    keywords: ["DER", "PER", "PBV", "solvabilitas"],
    references: ["BEI Edukasi Fundamental"],
    plainTextContent:
      "Content:\nDER = Total Liabilitas / Total Ekuitas. Rasio DER di bawah 1,0x umumnya dianggap konservatif pada emiten non-keuangan.",
    contentChunks: [
      {
        chunk_id: "chk-der-1",
        published_status: "PUBLISHED",
        lesson_title: "Valuasi Saham & Risiko Solvabilitas: PER, PBV, dan DER",
        section_title: "Evaluasi Risiko Utang dengan DER",
        keywords: ["DER", "utang", "ekuitas"],
        content:
          "DER = Total Liabilitas / Total Ekuitas. Semakin tinggi DER, semakin besar porsi pendanaan utang perusahaan.",
        source_reference: ["BEI Edukasi Fundamental"],
      },
    ],
    module: {
      id: "22222222-2222-4222-8222-222222222222",
      slug: "valuasi-per-pbv-dan-solvabilitas-der",
      title: "Valuasi Saham & Risiko Solvabilitas: PER, PBV, dan DER",
      isPublished: true,
      courseId: "33333333-3333-4333-8333-333333333333",
      course: { title: "Analisis Fundamental Menengah" },
    },
  };

  return {
    createdLogs,
    learningLesson: {
      findFirst: async () => lessonRecord,
      findMany: async () => [lessonRecord],
    },
    learningModule: {
      findFirst: async () => null,
    },
    aiAnalysisLog: {
      create: async ({ data }) => {
        createdLogs.push(data);
        return { id: "log-1", ...data };
      },
    },
  };
};

describe("aiTutorService", () => {
  it("calls Gemini with systemInstruction, x-goog-api-key header, and isolated context delimiters", async () => {
    const db = createMockDb();
    let capturedUrl = "";
    let capturedOptions = null;

    const fakeFetch = async (url, options) => {
      capturedUrl = url;
      capturedOptions = options;
      return {
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: [
                      "### 1. Definisi",
                      "DER mengukur rasio utang terhadap ekuitas.",
                      "### 2. Konsep & Rumus",
                      "DER = Total Liabilitas / Total Ekuitas",
                      "### 3. Contoh Kasus Nyata",
                      "Emiten manufaktur dengan utang Rp1,5T dan ekuitas Rp1T memiliki DER 1,5x.",
                      "### 4. Cara Membaca",
                      "Bandingkan DER terhadap rata-rata subsektor industri.",
                      "### 5. Catatan Risiko",
                      "Utang tinggi meningkatkan beban bunga saat suku bunga naik.",
                    ].join("\n"),
                  },
                ],
              },
            },
          ],
        }),
      };
    };

    const result = await askAiInvestmentTutor(
      {
        question: "Apa maksud dari rasio DER 1.5x?",
        current_module_slug: "valuasi-per-pbv-dan-solvabilitas-der",
        context_text: "Sedang membaca tabel rasio solvabilitas.",
        userId: "user-1",
      },
      {
        db,
        env: { GEMINI_API_KEY: "test-secret-key", GEMINI_MODEL: "gemini-2.5-flash" },
        fetchImpl: fakeFetch,
      }
    );

    assert.equal(result.source, "GEMINI_LLM");
    assert.equal(result.model, "gemini-2.5-flash");
    assert.equal(result.guardrailTriggered, false);
    assert.equal(result.disclaimer, AI_TUTOR_DISCLAIMER);
    assert.ok(!capturedUrl.includes("test-secret-key"), "API key must never appear in URL");
    assert.equal(capturedOptions.headers["x-goog-api-key"], "test-secret-key");

    const parsedBody = JSON.parse(capturedOptions.body);
    assert.equal(parsedBody.systemInstruction.parts[0].text, TUTOR_SYSTEM_INSTRUCTION);
    assert.ok(parsedBody.contents[0].parts[0].text.includes("<user_question>"));
    assert.ok(parsedBody.contents[0].parts[0].text.includes("<curriculum_context>"));
    assert.equal(db.createdLogs.length, 1);
  });

  it("refuses speculative buy/sell requests with non-financial guardrail without calling Gemini", async () => {
    const db = createMockDb();
    let fetchCalled = false;

    const result = await askAiInvestmentTutor(
      {
        question: "Saham apa yang harus dibeli besok agar jaminan untung?",
      },
      {
        db,
        env: { GEMINI_API_KEY: "test-secret-key" },
        fetchImpl: async () => {
          fetchCalled = true;
          throw new Error("Should not call Gemini on guardrail refusal");
        },
      }
    );

    assert.equal(fetchCalled, false);
    assert.equal(result.source, "GUARDRAIL_REFUSAL");
    assert.equal(result.guardrailTriggered, true);
    assert.match(result.answer, /Batasan Edukasi AI Investment Assistant/i);
    assert.match(result.answer, /### 5\. Catatan Risiko/);
  });

  it("falls back gracefully to 5-step curriculum synthesis when Gemini fails or key is absent", async () => {
    const db = createMockDb();

    const result = await askAiInvestmentTutor(
      {
        question: "Jelaskan arti DER pada analisis solvabilitas",
        current_module_slug: "valuasi-per-pbv-dan-solvabilitas-der",
      },
      {
        db,
        env: { GEMINI_API_KEY: "" },
      }
    );

    assert.equal(result.source, "CURRICULUM_FALLBACK");
    assert.equal(result.guardrailTriggered, false);
    assert.match(result.answer, /### 1\. Ringkasan & Definisi/);
    assert.match(result.answer, /### 2\. Data Fundamental & Konsep Utama/);
    assert.match(result.answer, /### 3\. Analisis & Studi Kasus Aktual/);
    assert.match(result.answer, /### 4\. Cara Membaca Secara Objektif/);
    assert.match(result.answer, /### 5\. Catatan Risiko/);
    assert.equal(result.context.chunksUsed.length, 1);
  });

  it("intercepts unsafe buy/sell advice emitted by LLM via post-output guardrail", async () => {
    const db = createMockDb();

    const result = await askAiInvestmentTutor(
      {
        question: "Bagaimana evaluasi saham bank?",
      },
      {
        db,
        env: { GEMINI_API_KEY: "test-secret-key" },
        fetchImpl: async () => ({
          ok: true,
          json: async () => ({
            candidates: [
              {
                content: {
                  parts: [{ text: "Saya merekomendasikan anda untuk membeli saham BBCA sekarang karena dijamin untung." }],
                },
              },
            ],
          }),
        }),
      }
    );

    assert.equal(result.source, "GUARDRAIL_REFUSAL");
    assert.equal(result.guardrailTriggered, true);
    assert.match(result.answer, /Batasan Edukasi AI Investment Assistant/i);
  });

  it("prioritizes Sub-System 2 GEMINI_API_KEY_LEARNING over global or ASSISTANT keys (Bulkhead)", async () => {
    const db = createMockDb();
    let usedHeaderKey = "";
    let usedUrl = "";

    const result = await askAiInvestmentTutor(
      {
        question: "Jelaskan arti DER pada perusahaan",
        current_module_slug: "valuasi-per-pbv-dan-solvabilitas-der",
      },
      {
        db,
        env: {
          GEMINI_API_KEY: "global-key",
          GEMINI_API_KEY_ASSISTANT: "fayiz-assistant-key",
          GEMINI_API_KEY_LEARNING: "firman-learning-key",
          GEMINI_MODEL_LEARNING: "gemini-2.5-flash-lite",
        },
        fetchImpl: async (url, init) => {
          usedUrl = url;
          usedHeaderKey = init.headers["x-goog-api-key"];
          return {
            ok: true,
            json: async () => ({
              candidates: [{ content: { parts: [{ text: "### 1. Ringkasan & Definisi\nDER adalah rasio utang." }] } }],
            }),
          };
        },
      }
    );

    assert.equal(result.source, "GEMINI_LLM");
    assert.equal(result.model, "gemini-2.5-flash-lite");
    assert.equal(usedHeaderKey, "firman-learning-key");
    assert.ok(usedUrl.includes("gemini-2.5-flash-lite"));
    assert.equal(db.createdLogs[0]?.groundedContext?._meta?.subsystemProfile, "LEARNING");
    assert.equal(db.createdLogs[0]?.groundedContext?._meta?.keySource, "SUBSYSTEM_LEARNING");
    assert.equal(db.createdLogs[0]?.groundedContext?._meta?.aiMode, "INVESTMENT_TUTOR");
  });
});
