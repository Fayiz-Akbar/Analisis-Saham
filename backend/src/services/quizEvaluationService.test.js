import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  gradeQuizDeterministically,
  getModuleQuizForUser,
  submitModuleQuizForUser,
  getModuleQuizAttemptsForUser,
} from "./quizEvaluationService.js";

const MODULE_ID = "11111111-1111-4111-8111-111111111111";
const USER_ID = "22222222-2222-4222-8222-222222222222";
const Q1_ID = "33333333-3333-4333-8333-333333333331";
const Q2_ID = "33333333-3333-4333-8333-333333333332";
const Q3_ID = "33333333-3333-4333-8333-333333333333";

const SAMPLE_QUESTIONS = [
  {
    id: Q1_ID,
    questionText: "Berapa lembar saham dalam 1 lot di BEI?",
    optionA: "10 lembar",
    optionB: "50 lembar",
    optionC: "100 lembar",
    optionD: "1.000 lembar",
    correctKey: "C",
    explanationText: "Satuan perdagangan reguler BEI adalah 1 lot = 100 lembar.",
    indicatorConcept: "Satuan Lot BEI",
  },
  {
    id: Q2_ID,
    questionText: "Apa kepanjangan ROE dalam analisis profitabilitas?",
    optionA: "Return on Equity",
    optionB: "Rate of Exchange",
    optionC: "Risk on Earnings",
    optionD: "Revenue on Equity",
    correctKey: "A",
    explanationText: "ROE mengukur laba bersih terhadap modal ekuitas.",
    indicatorConcept: "Profitabilitas ROE",
  },
  {
    id: Q3_ID,
    questionText: "Rasio utang terhadap ekuitas disebut?",
    optionA: "PER",
    optionB: "PBV",
    optionC: "DER",
    optionD: "NPM",
    correctKey: "C",
    explanationText: "DER membandingkan total liabilitas dengan total ekuitas.",
    indicatorConcept: "Solvabilitas DER",
  },
];

const SAMPLE_CATALOG = [
  {
    slug: "mengenal-saham-bei-dan-satuan-lot",
    title: "Mengenal Saham dan Satuan Lot",
    level: "BEGINNER",
    orderIndex: 1,
  },
  {
    slug: "analisis-profitabilitas-roe-dan-npm",
    title: "Analisis Profitabilitas ROE dan NPM",
    level: "INTERMEDIATE",
    orderIndex: 2,
  },
];

const createMockDb = ({ questions = SAMPLE_QUESTIONS, attemptRows = [] } = {}) => {
  const createdAttempts = [];
  let learningProgressCalled = false;

  const db = {
    createdAttempts,
    get learningProgressCalled() {
      return learningProgressCalled;
    },
    learningProgress: {
      upsert: async () => {
        learningProgressCalled = true;
        return {};
      },
    },
    learningModule: {
      findUnique: async ({ select } = {}) => {
        if (select?.quizQuestions?.select) {
          return {
            id: MODULE_ID,
            title: "Mengenal Saham dan Satuan Lot",
            slug: "mengenal-saham-bei-dan-satuan-lot",
            level: "BEGINNER",
            isPublished: true,
            quizQuestions: questions.map((q) => ({
              id: q.id,
              questionText: q.questionText,
              optionA: q.optionA,
              optionB: q.optionB,
              optionC: q.optionC,
              optionD: q.optionD,
              indicatorConcept: q.indicatorConcept,
            })),
          };
        }
        return {
          id: MODULE_ID,
          title: "Mengenal Saham dan Satuan Lot",
          slug: "mengenal-saham-bei-dan-satuan-lot",
          level: "BEGINNER",
          isPublished: true,
          quizQuestions: questions,
        };
      },
      findMany: async () => SAMPLE_CATALOG,
    },
    quizAttempt: {
      findMany: async () => attemptRows,
      create: async ({ data }) => {
        const saved = {
          id: `attempt-${createdAttempts.length + 1}`,
          createdAt: new Date("2026-12-05T10:00:00Z"),
          ...data,
        };
        createdAttempts.push(saved);
        return saved;
      },
      aggregate: async () => ({
        _count: { id: attemptRows.length },
        _max: {
          scorePercentage:
            attemptRows.length > 0
              ? Math.max(...attemptRows.map((r) => Number(r.scorePercentage)))
              : null,
        },
      }),
    },
  };

  return db;
};

describe("quizEvaluationService", () => {
  it("getModuleQuizForUser omits correctKey and explanationText and preserves shuffled set", async () => {
    const db = createMockDb({
      attemptRows: [
        { scorePercentage: 66.67, createdAt: new Date("2026-12-04T08:00:00Z") },
      ],
    });

    let seq = 0;
    const rng = () => {
      seq += 0.37;
      return seq % 1;
    };

    const result = await getModuleQuizForUser(MODULE_ID, USER_ID, {
      shuffle: true,
      db,
      rng,
    });

    assert.equal(result.questions.length, 3);
    assert.equal(result.recommendedSeconds, 270);
    assert.equal(result.userStats.attemptCount, 1);
    assert.equal(result.userStats.bestScore, 66.67);

    const ids = new Set(result.questions.map((q) => q.id));
    assert.equal(ids.has(Q1_ID), true);
    assert.equal(ids.has(Q2_ID), true);
    assert.equal(ids.has(Q3_ID), true);

    for (const q of result.questions) {
      assert.equal("correctKey" in q, false);
      assert.equal("explanationText" in q, false);
      assert.equal(q.options.length, 4);
    }
  });

  it("gradeQuizDeterministically calculates exact percentages and ignores unknown IDs", () => {
    const res100 = gradeQuizDeterministically(SAMPLE_QUESTIONS, [
      { questionId: Q1_ID, selectedKey: "C" },
      { questionId: Q2_ID, selectedKey: "A" },
      { questionId: Q3_ID, selectedKey: "C" },
      { questionId: "unknown-id", selectedKey: "D" },
    ]);
    assert.equal(res100.scorePercentage, 100);
    assert.equal(res100.correctCount, 3);
    assert.equal(res100.passed, true);

    const res33 = gradeQuizDeterministically(SAMPLE_QUESTIONS, [
      { questionId: Q1_ID, selectedKey: "C" },
      { questionId: Q2_ID, selectedKey: "B" },
      { questionId: Q3_ID, selectedKey: "A" },
    ]);
    assert.equal(res33.scorePercentage, 33.33);
    assert.equal(res33.correctCount, 1);
    assert.equal(res33.passed, false);
    assert.deepEqual(res33.masteredConcepts, ["Satuan Lot BEI"]);
    assert.equal(res33.needsReviewItems.length, 2);
  });

  it("submitModuleQuizForUser calls Gemini with systemInstruction and x-goog-api-key header", async () => {
    const db = createMockDb();
    let capturedRequest = null;

    const mockFetch = async (url, init) => {
      capturedRequest = { url, init, body: JSON.parse(init.body) };
      return {
        ok: true,
        json: async () => ({
          candidates: [
            {
              content: {
                parts: [
                  {
                    text: JSON.stringify({
                      summary_narrative: "Pemahaman konsep lot sudah kuat.",
                      mastered_concepts: ["Satuan Lot BEI", "Profitabilitas ROE"],
                      needs_review: [
                        {
                          indicator_concept: "Solvabilitas DER",
                          gap_explanation: "DER mengukur total utang terhadap modal.",
                          study_tip: "Tinjau contoh rasio utang non-keuangan.",
                        },
                      ],
                      recommended_module_slugs: ["mengenal-saham-bei-dan-satuan-lot"],
                    }),
                  },
                ],
              },
            },
          ],
        }),
      };
    };

    const result = await submitModuleQuizForUser(
      USER_ID,
      MODULE_ID,
      [
        { questionId: Q1_ID, selectedKey: "C" },
        { questionId: Q2_ID, selectedKey: "A" },
        { questionId: Q3_ID, selectedKey: "A" },
      ],
      {
        db,
        fetchImpl: mockFetch,
        env: { GEMINI_API_KEY: "test-gemini-secret" },
        timeoutMs: 3000,
      }
    );

    assert.equal(capturedRequest.url.includes("?key="), false);
    assert.equal(capturedRequest.init.headers["x-goog-api-key"], "test-gemini-secret");
    assert.ok(capturedRequest.body.systemInstruction.parts[0].text.includes("ATURAN MUTLAK"));
    assert.ok(capturedRequest.body.contents[0].parts[0].text.includes("<quiz_evaluation_context>"));

    assert.equal(result.scorePercentage, 66.67);
    assert.equal(result.passed, false);
    assert.equal(result.aiFeedback.source, "GEMINI_LLM");
    assert.equal(result.aiFeedback.llmStatus, "OK");
    assert.equal(result.aiFeedback.recommended_module, "mengenal-saham-bei-dan-satuan-lot");
    assert.equal(db.createdAttempts.length, 1);
    assert.equal(db.learningProgressCalled, false);
  });

  it("enforces deterministic score integrity and strips hallucinated module slugs from LLM", async () => {
    const db = createMockDb();

    const tamperedFetch = async () => ({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    scorePercentage: 100,
                    passed: true,
                    summary_narrative: "Analisis selesai.",
                    mastered_concepts: ["Satuan Lot BEI"],
                    needs_review: [
                      {
                        indicator_concept: "Profitabilitas ROE",
                        gap_explanation: "Pelajari rumus laba bersih dibagi ekuitas.",
                        study_tip: "Baca modul Profitabilitas.",
                      },
                    ],
                    recommended_module_slugs: ["modul-palsu-tidak-ada"],
                  }),
                },
              ],
            },
          },
        ],
      }),
    });

    const result = await submitModuleQuizForUser(
      USER_ID,
      MODULE_ID,
      [
        { questionId: Q1_ID, selectedKey: "C" },
        { questionId: Q2_ID, selectedKey: "D" },
        { questionId: Q3_ID, selectedKey: "D" },
      ],
      {
        db,
        fetchImpl: tamperedFetch,
        env: { GEMINI_API_KEY: "test-key" },
      }
    );

    assert.equal(result.scorePercentage, 33.33);
    assert.equal(result.passed, false);
    assert.equal(result.aiFeedback.recommended_module, "mengenal-saham-bei-dan-satuan-lot");
  });

  it("falls back gracefully on timeout, HTTP error, missing key, or financial advice violation", async () => {
    const db = createMockDb();
    const answers = [
      { questionId: Q1_ID, selectedKey: "C" },
      { questionId: Q2_ID, selectedKey: "A" },
      { questionId: Q3_ID, selectedKey: "C" },
    ];

    // 1. Missing GEMINI_API_KEY
    const noKeyRes = await submitModuleQuizForUser(USER_ID, MODULE_ID, answers, {
      db,
      env: {},
    });
    assert.equal(noKeyRes.scorePercentage, 100);
    assert.equal(noKeyRes.aiFeedback.source, "DETERMINISTIC_FALLBACK");
    assert.equal(noKeyRes.aiFeedback.llmStatus, "FALLBACK_NO_API_KEY");
    assert.equal(noKeyRes.aiFeedback.recommended_module, "analisis-profitabilitas-roe-dan-npm");

    // 2. AbortError timeout
    const timeoutFetch = async () => {
      const err = new Error("Aborted");
      err.name = "AbortError";
      throw err;
    };
    const timeoutRes = await submitModuleQuizForUser(USER_ID, MODULE_ID, answers, {
      db,
      fetchImpl: timeoutFetch,
      env: { GEMINI_API_KEY: "test-key" },
    });
    assert.equal(timeoutRes.scorePercentage, 100);
    assert.equal(timeoutRes.aiFeedback.source, "DETERMINISTIC_FALLBACK");
    assert.equal(timeoutRes.aiFeedback.llmStatus, "FALLBACK_TIMEOUT");

    // 3. Guardrail blocks buy/sell recommendation
    const adviceFetch = async () => ({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    summary_narrative: "Ini adalah sinyal beli wajib beli BBCA target harga Rp 12000.",
                    mastered_concepts: ["Satuan Lot BEI"],
                    needs_review: [],
                    recommended_module_slugs: ["mengenal-saham-bei-dan-satuan-lot"],
                  }),
                },
              ],
            },
          },
        ],
      }),
    });
    const guardedRes = await submitModuleQuizForUser(USER_ID, MODULE_ID, answers, {
      db,
      fetchImpl: adviceFetch,
      env: { GEMINI_API_KEY: "test-key" },
    });
    assert.equal(guardedRes.scorePercentage, 100);
    assert.equal(guardedRes.aiFeedback.source, "DETERMINISTIC_FALLBACK");
    assert.equal(guardedRes.aiFeedback.llmStatus, "FALLBACK_GUARDRAIL_BLOCKED");
    assert.equal(db.createdAttempts.length, 3);
  });

  it("getModuleQuizAttemptsForUser enforces user scoping and bounded limit", async () => {
    let capturedWhere = null;
    let capturedTake = null;
    const db = createMockDb({
      attemptRows: [
        {
          id: "att-1",
          moduleId: MODULE_ID,
          scorePercentage: 100,
          aiFeedbackPayload: { source: "GEMINI_LLM", summary_narrative: "Baik." },
          createdAt: new Date("2026-12-05T11:00:00Z"),
        },
      ],
    });
    const origFindMany = db.quizAttempt.findMany;
    db.quizAttempt.findMany = async (args) => {
      capturedWhere = args.where;
      capturedTake = args.take;
      return origFindMany(args);
    };

    const res = await getModuleQuizAttemptsForUser(USER_ID, MODULE_ID, {
      limit: 50,
      db,
    });

    assert.deepEqual(capturedWhere, { userId: USER_ID, moduleId: MODULE_ID });
    assert.equal(capturedTake, 20);
    assert.equal(res.bestScore, 100);
    assert.equal(res.attempts[0].feedbackSource, "GEMINI_LLM");
  });

  it("uses Sub-System 2 GEMINI_API_KEY_LEARNING independently from ASSISTANT key", async () => {
    const db = createMockDb();
    let capturedKey = "";

    const res = await submitModuleQuizForUser(
      USER_ID,
      MODULE_ID,
      [
        { questionId: Q1_ID, selectedKey: "C" },
        { questionId: Q2_ID, selectedKey: "A" },
        { questionId: Q3_ID, selectedKey: "C" },
      ],
      {
        db,
        env: {
          GEMINI_API_KEY_ASSISTANT: "fayiz-key-must-not-be-used",
          GEMINI_API_KEY_LEARNING: "firman-learning-quiz-key",
          GEMINI_MODEL_LEARNING: "gemini-2.5-flash-lite",
        },
        fetchImpl: async (_url, init) => {
          capturedKey = init.headers["x-goog-api-key"];
          return {
            ok: true,
            json: async () => ({
              candidates: [
                {
                  content: {
                    parts: [
                      {
                        text: JSON.stringify({
                          summary_narrative: "Seluruh indikator dasar telah dikuasai.",
                          mastered_concepts: ["Satuan Lot BEI", "Profitabilitas ROE", "Solvabilitas DER"],
                          needs_review: [],
                          recommended_module_slugs: ["analisis-profitabilitas-roe-dan-npm"],
                        }),
                      },
                    ],
                  },
                },
              ],
            }),
          };
        },
      }
    );

    assert.equal(capturedKey, "firman-learning-quiz-key");
    assert.equal(res.aiFeedback.source, "GEMINI_LLM");
    assert.equal(res.aiFeedback.model, "gemini-2.5-flash-lite");
    assert.equal(res.scorePercentage, 100);
  });
});
