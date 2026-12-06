import prisma from "../lib/prisma.js";
import { NotFoundError, ValidationError } from "../utils/appError.js";
import { sanitizeText } from "../utils/textSanitizer.js";
import {
  PASSING_SCORE_THRESHOLD,
  assertModuleUnlockedForUser,
  loadCurriculumProgressionForUser,
} from "./moduleProgressionService.js";

export { PASSING_SCORE_THRESHOLD };
export const DEFAULT_GEMINI_TIMEOUT_MS = 5000;
export const DEFAULT_GEMINI_MODEL = "gemini-2.0-flash";

const VALID_OPTION_KEYS = new Set(["A", "B", "C", "D"]);

const NON_FINANCIAL_DISCLAIMER =
  "Evaluasi pemahaman ini bersifat edukatif untuk membantu literasi pasar modal dan tidak mengubah skor kuis deterministik. Bukan rekomendasi beli atau jual saham.";

const SPECULATIVE_ADVICE_PATTERN =
  /\b(rekomendasi\s+beli|rekomendasi\s+jual|sinyal\s+beli|sinyal\s+jual|wajib\s+beli|segera\s+beli|segera\s+jual|target\s+harga|pasti\s+naik|pasti\s+turun|jamin\s+untung|buy\s+signal|sell\s+signal)\b/i;

const cleanText = (val, fallback = "") => {
  const cleaned = sanitizeText(String(val ?? ""))
    .replace(/\u2014/g, ", ")
    .trim();
  return cleaned || fallback;
};

export const shuffleArray = (items = [], rng = Math.random) => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * Penilaian kuis murni deterministik: skor 0-100% hanya berasal dari kecocokan kunci resmi.
 */
export const gradeQuizDeterministically = (quizQuestions = [], answers = []) => {
  const answerMap = {};
  for (const ans of answers || []) {
    if (!ans || typeof ans !== "object") continue;
    const qId = ans.questionId || ans.question_id || ans.quizId;
    const rawKey = ans.selectedKey || ans.selectedOption || ans.selected_key || ans.answer;
    const key = String(rawKey || "")
      .trim()
      .toUpperCase();
    if (qId && VALID_OPTION_KEYS.has(key)) {
      answerMap[qId] = key;
    }
  }

  let correctCount = 0;
  let answeredCount = 0;
  const masteredConcepts = [];
  const needsReviewItems = [];

  const evaluations = quizQuestions.map((q, idx) => {
    const selectedKey = answerMap[q.id] || null;
    if (selectedKey) answeredCount += 1;

    const isCorrect = selectedKey === q.correctKey;
    if (isCorrect) {
      correctCount += 1;
      masteredConcepts.push(q.indicatorConcept);
    } else {
      needsReviewItems.push({
        questionNumber: idx + 1,
        indicatorConcept: q.indicatorConcept,
        selectedKey,
        correctKey: q.correctKey,
        explanationText: q.explanationText,
      });
    }

    return {
      questionId: q.id,
      questionNumber: idx + 1,
      questionText: q.questionText,
      selectedKey,
      correctKey: q.correctKey,
      isCorrect,
      indicatorConcept: q.indicatorConcept,
      explanationText: q.explanationText,
      options: {
        A: q.optionA,
        B: q.optionB,
        C: q.optionC,
        D: q.optionD,
      },
    };
  });

  const totalQuestions = quizQuestions.length;
  const scorePercentage =
    totalQuestions > 0
      ? Number(((correctCount / totalQuestions) * 100).toFixed(2))
      : 0;
  const passed = scorePercentage >= PASSING_SCORE_THRESHOLD;

  return {
    correctCount,
    totalQuestions,
    answeredCount,
    scorePercentage,
    passed,
    evaluations,
    masteredConcepts: Array.from(new Set(masteredConcepts.filter(Boolean))),
    needsReviewItems,
  };
};

const resolveRecommendedModules = (
  mod,
  needsReviewItems = [],
  publishedModules = []
) => {
  const safeCatalog = Array.isArray(publishedModules) ? publishedModules : [];
  if (needsReviewItems.length > 0) {
    const weakTopics = Array.from(
      new Set(needsReviewItems.map((i) => i.indicatorConcept).filter(Boolean))
    ).slice(0, 3);
    return [
      {
        slug: mod.slug,
        title: mod.title,
        level: mod.level,
        reason:
          weakTopics.length > 0
            ? `Perkuat kembali konsep: ${weakTopics.join(", ")}.`
            : "Tinjau ulang materi modul ini untuk memperdalam pemahaman.",
      },
    ];
  }

  const currentIdx = safeCatalog.findIndex((m) => m.slug === mod.slug);
  const nextMod =
    currentIdx !== -1 && currentIdx + 1 < safeCatalog.length
      ? safeCatalog[currentIdx + 1]
      : null;

  if (nextMod) {
    return [
      {
        slug: nextMod.slug,
        title: nextMod.title,
        level: nextMod.level,
        reason: "Seluruh indikator modul ini telah dikuasai. Lanjut ke modul berikutnya.",
      },
    ];
  }

  return [
    {
      slug: mod.slug,
      title: mod.title,
      level: mod.level,
      reason: "Seluruh indikator modul ini telah dikuasai dengan sangat baik.",
    },
  ];
};

export const buildDeterministicFallbackFeedback = (
  mod,
  grading,
  publishedModules = [],
  llmStatus = "FALLBACK_NO_API_KEY"
) => {
  const recommendedModules = resolveRecommendedModules(
    mod,
    grading.needsReviewItems,
    publishedModules
  );

  const needsReviewFormatted = grading.needsReviewItems.map((item) => ({
    indicator_concept: cleanText(item.indicatorConcept, "Konsep Materi"),
    gap_explanation: cleanText(
      item.explanationText,
      "Tinjau kembali pembahasan resmi pada butir soal terkait."
    ),
    study_tip: item.selectedKey
      ? `Anda memilih opsi ${item.selectedKey}, sedangkan kunci resmi adalah ${item.correctKey}. Pelajari kembali bagian "${mod.title}".`
      : `Anda belum memilih jawaban. Kunci resmi adalah ${item.correctKey}.`,
  }));

  const weakNames = Array.from(
    new Set(grading.needsReviewItems.map((i) => i.indicatorConcept).filter(Boolean))
  );

  const summaryNarrative =
    grading.needsReviewItems.length === 0
      ? `Anda menjawab benar seluruh ${grading.totalQuestions} soal pada modul "${mod.title}". Seluruh indikator konsep utama telah dikuasai.`
      : `Anda menjawab benar ${grading.correctCount} dari ${grading.totalQuestions} soal. Tinjau kembali pembahasan pada indikator: ${weakNames.join(", ")}.`;

  return {
    source: "DETERMINISTIC_FALLBACK",
    llmStatus,
    summary_narrative: summaryNarrative,
    mastered_concepts: grading.masteredConcepts,
    needs_review: needsReviewFormatted,
    recommended_module: recommendedModules[0]?.slug || mod.slug,
    recommended_modules: recommendedModules,
    disclaimer: NON_FINANCIAL_DISCLAIMER,
  };
};

const stripJsonCodeFences = (raw = "") =>
  String(raw || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

const normalizeLlmNeedsReview = (rawList, fallbackList) => {
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return fallbackList;
  }
  const normalized = rawList
    .map((item) => {
      if (typeof item === "string") {
        const txt = cleanText(item);
        if (!txt) return null;
        return {
          indicator_concept: "Konsep Terkait",
          gap_explanation: txt,
          study_tip: "Tinjau ulang pembahasan resmi soal terkait.",
        };
      }
      if (!item || typeof item !== "object") return null;
      const concept = cleanText(
        item.indicator_concept || item.concept || item.topic,
        "Konsep Terkait"
      );
      const explanation = cleanText(
        item.gap_explanation || item.explanation || item.reason
      );
      const tip = cleanText(
        item.study_tip || item.recommendation,
        "Baca ulang sub-bagian terkait pada modul rujukan."
      );
      if (!explanation) return null;
      return {
        indicator_concept: concept.slice(0, 150),
        gap_explanation: explanation.slice(0, 600),
        study_tip: tip.slice(0, 400),
      };
    })
    .filter(Boolean);

  return normalized.length > 0 ? normalized : fallbackList;
};

/**
 * Menghasilkan umpan balik kualitatif berbantuan Google Gemini API dengan fallback deterministik.
 * Tidak pernah melempar error ke caller dan tidak pernah memodifikasi skor numerik.
 */
export const generateLlmQuizFeedback = async (
  mod,
  grading,
  publishedModules = [],
  {
    fetchImpl = fetch,
    env = process.env,
    timeoutMs = DEFAULT_GEMINI_TIMEOUT_MS,
  } = {}
) => {
  const apiKey = String(env?.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return buildDeterministicFallbackFeedback(
      mod,
      grading,
      publishedModules,
      "FALLBACK_NO_API_KEY"
    );
  }

  const model = String(env?.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
  const safeTimeout = Math.min(Math.max(Number(timeoutMs) || DEFAULT_GEMINI_TIMEOUT_MS, 500), 15000);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const catalogLines = (publishedModules || []).map(
    (m) => `- slug: ${m.slug} | judul: ${m.title} | level: ${m.level}`
  );

  const reviewDetailsText = grading.evaluations
    .map((ev) =>
      [
        `Soal ${ev.questionNumber} (${ev.indicatorConcept}):`,
        `Pertanyaan: ${ev.questionText}`,
        `Jawaban Pengguna: ${ev.selectedKey || "Kosong"} | Kunci Resmi: ${ev.correctKey} | Status: ${
          ev.isCorrect ? "BENAR" : "SALAH"
        }`,
        `Pembahasan Resmi: ${ev.explanationText}`,
      ].join("\n")
    )
    .join("\n\n");

  const systemInstructionText = [
    "Anda adalah Evaluator Pembelajaran Edukatif pada platform literasi pasar modal Indonesia Investpedia.",
    "Tugas Anda: menyusun umpan balik formatif berbahasa Indonesia berdasarkan hasil kuis pilihan ganda pengguna.",
    "ATURAN MUTLAK:",
    "1. JANGAN PERNAH mengubah, menghitung ulang, atau menyebutkan bahwa Anda mengubah skor kuis pengguna.",
    "2. JANGAN PERNAH memberikan rekomendasi beli/jual saham tertentu, sinyal trading, atau prediksi target harga.",
    "3. Rekomendasikan modul belajar HANYA menggunakan slug persis yang ada pada <curriculum_catalog>.",
    "4. Jangan gunakan karakter em dash (tanda pisah panjang).",
    "Kembalikan respons JSON murni dengan skema persis:",
    '{"summary_narrative":"string","mastered_concepts":["string"],"needs_review":[{"indicator_concept":"string","gap_explanation":"string","study_tip":"string"}],"recommended_module_slugs":["string"]}',
  ].join("\n");

  const userPayloadText = [
    "<curriculum_catalog>",
    catalogLines.join("\n") || `- slug: ${mod.slug} | judul: ${mod.title} | level: ${mod.level}`,
    "</curriculum_catalog>",
    "<quiz_evaluation_context>",
    `Modul Aktif: ${mod.title} (slug: ${mod.slug}, level: ${mod.level})`,
    `Capaian Benar: ${grading.correctCount} dari ${grading.totalQuestions} soal`,
    `Konsep Terjawab Benar: ${grading.masteredConcepts.join(", ") || "Belum ada"}`,
    "",
    reviewDetailsText,
    "</quiz_evaluation_context>",
  ].join("\n");

  try {
    const response = await fetchImpl(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemInstructionText }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPayloadText }],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          maxOutputTokens: 750,
          responseMimeType: "application/json",
        },
      }),
      signal: AbortSignal.timeout(safeTimeout),
    });

    if (!response.ok) {
      return buildDeterministicFallbackFeedback(
        mod,
        grading,
        publishedModules,
        "FALLBACK_HTTP_ERROR"
      );
    }

    const json = await response.json();
    const rawCandidate = json?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawCandidate) {
      return buildDeterministicFallbackFeedback(
        mod,
        grading,
        publishedModules,
        "FALLBACK_PARSE_ERROR"
      );
    }

    let parsed = null;
    try {
      parsed = JSON.parse(stripJsonCodeFences(rawCandidate));
    } catch {
      return buildDeterministicFallbackFeedback(
        mod,
        grading,
        publishedModules,
        "FALLBACK_PARSE_ERROR"
      );
    }

    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return buildDeterministicFallbackFeedback(
        mod,
        grading,
        publishedModules,
        "FALLBACK_PARSE_ERROR"
      );
    }

    const fallback = buildDeterministicFallbackFeedback(
      mod,
      grading,
      publishedModules,
      "OK"
    );

    const summaryNarrative = cleanText(
      parsed.summary_narrative,
      fallback.summary_narrative
    ).slice(0, 800);

    const masteredConcepts =
      Array.isArray(parsed.mastered_concepts) && grading.masteredConcepts.length > 0
        ? Array.from(
            new Set(
              parsed.mastered_concepts
                .map((c) => cleanText(c))
                .filter(Boolean)
                .slice(0, 12)
            )
          )
        : grading.masteredConcepts;

    const needsReview =
      grading.needsReviewItems.length === 0
        ? []
        : normalizeLlmNeedsReview(parsed.needs_review, fallback.needs_review);

    const catalogBySlug = new Map(
      (publishedModules || []).map((m) => [m.slug, m])
    );
    const verifiedRecommended = [];
    const seenSlugs = new Set();

    const rawSlugs = Array.isArray(parsed.recommended_module_slugs)
      ? parsed.recommended_module_slugs
      : typeof parsed.recommended_module === "string"
        ? [parsed.recommended_module]
        : [];

    for (const rawSlug of rawSlugs) {
      const slug = cleanText(rawSlug);
      if (!slug || seenSlugs.has(slug)) continue;
      if (!grading.passed && slug !== mod.slug) continue;
      const catalogMod = catalogBySlug.get(slug);
      if (!catalogMod) continue;
      seenSlugs.add(slug);
      verifiedRecommended.push({
        slug: catalogMod.slug,
        title: catalogMod.title,
        level: catalogMod.level,
        reason:
          grading.needsReviewItems.length > 0
            ? `Direkomendasikan untuk memperkuat konsep pada modul "${catalogMod.title}".`
            : `Direkomendasikan sebagai kelanjutan dari modul "${mod.title}".`,
      });
      if (verifiedRecommended.length >= 2) break;
    }

    const recommendedModules =
      verifiedRecommended.length > 0
        ? verifiedRecommended
        : fallback.recommended_modules;

    const inspectionText = [
      summaryNarrative,
      ...masteredConcepts,
      ...needsReview.map((n) => `${n.indicator_concept} ${n.gap_explanation} ${n.study_tip}`),
    ].join(" ");

    if (SPECULATIVE_ADVICE_PATTERN.test(inspectionText)) {
      return buildDeterministicFallbackFeedback(
        mod,
        grading,
        publishedModules,
        "FALLBACK_GUARDRAIL_BLOCKED"
      );
    }

    return {
      source: "GEMINI_LLM",
      llmStatus: "OK",
      model,
      summary_narrative: summaryNarrative,
      mastered_concepts: masteredConcepts,
      needs_review: needsReview,
      recommended_module: recommendedModules[0]?.slug || mod.slug,
      recommended_modules: recommendedModules,
      disclaimer: NON_FINANCIAL_DISCLAIMER,
    };
  } catch (error) {
    const status =
      error?.name === "AbortError" || error?.name === "TimeoutError"
        ? "FALLBACK_TIMEOUT"
        : "FALLBACK_NETWORK_ERROR";
    return buildDeterministicFallbackFeedback(
      mod,
      grading,
      publishedModules,
      status
    );
  }
};

/**
 * Ambil soal kuis modul untuk pengguna tanpa membocorkan kunci jawaban atau pembahasan.
 */
export const getModuleQuizForUser = async (
  moduleId,
  userId = null,
  { shuffle = true, db = prisma, rng = Math.random } = {}
) => {
  const mod = await db.learningModule.findUnique({
    where: { id: moduleId },
    select: {
      id: true,
      title: true,
      slug: true,
      level: true,
      isPublished: true,
      quizQuestions: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          questionText: true,
          optionA: true,
          optionB: true,
          optionC: true,
          optionD: true,
          indicatorConcept: true,
        },
      },
    },
  });

  if (!mod || !mod.isPublished) {
    throw new NotFoundError("Modul kuis tidak ditemukan.");
  }

  await assertModuleUnlockedForUser(db, userId, mod.id);

  const orderedQuestions =
    shuffle === false
      ? [...(mod.quizQuestions || [])]
      : shuffleArray(mod.quizQuestions || [], rng);

  let userStats = {
    attemptCount: 0,
    bestScore: null,
    lastAttemptAt: null,
  };

  if (userId) {
    const priorAttempts = await db.quizAttempt.findMany({
      where: { userId, moduleId: mod.id },
      orderBy: { createdAt: "desc" },
      take: 50,
      select: {
        scorePercentage: true,
        createdAt: true,
      },
    });
    if (priorAttempts.length > 0) {
      const scores = priorAttempts.map((a) => Number(a.scorePercentage));
      userStats = {
        attemptCount: priorAttempts.length,
        bestScore: Math.max(...scores),
        lastAttemptAt: priorAttempts[0].createdAt,
      };
    }
  }

  return {
    module: {
      id: mod.id,
      title: mod.title,
      slug: mod.slug,
      level: mod.level,
      passingThreshold: PASSING_SCORE_THRESHOLD,
    },
    recommendedSeconds: orderedQuestions.length * 90,
    shuffled: shuffle !== false,
    userStats,
    questions: orderedQuestions.map((q, index) => ({
      id: q.id,
      number: index + 1,
      questionText: q.questionText,
      indicatorConcept: q.indicatorConcept,
      options: [
        { key: "A", text: q.optionA },
        { key: "B", text: q.optionB },
        { key: "C", text: q.optionC },
        { key: "D", text: q.optionD },
      ],
    })),
  };
};

/**
 * Submit lembar jawaban kuis -> penilaian deterministik + evaluasi pemahaman LLM -> simpan attempt.
 */
export const submitModuleQuizForUser = async (
  userId,
  moduleId,
  answers = [],
  {
    db = prisma,
    fetchImpl = fetch,
    env = process.env,
    timeoutMs = DEFAULT_GEMINI_TIMEOUT_MS,
  } = {}
) => {
  const [mod, publishedModules] = await Promise.all([
    db.learningModule.findUnique({
      where: { id: moduleId },
      include: {
        quizQuestions: {
          orderBy: { createdAt: "asc" },
        },
      },
    }),
    db.learningModule.findMany({
      where: { isPublished: true },
      orderBy: [{ level: "asc" }, { orderIndex: "asc" }],
      take: 50,
      select: {
        slug: true,
        title: true,
        level: true,
        orderIndex: true,
      },
    }),
  ]);

  if (!mod || !mod.isPublished) {
    throw new NotFoundError("Modul kuis tidak ditemukan.");
  }
  if (!mod.quizQuestions || mod.quizQuestions.length === 0) {
    throw new ValidationError("Modul ini belum memiliki soal kuis evaluasi.");
  }

  await assertModuleUnlockedForUser(db, userId, mod.id);

  const grading = gradeQuizDeterministically(mod.quizQuestions, answers);
  const aiFeedback = await generateLlmQuizFeedback(
    mod,
    grading,
    publishedModules,
    { fetchImpl, env, timeoutMs }
  );

  let savedAttempt = null;
  let currentProg = null;
  if (userId) {
    savedAttempt = await db.quizAttempt.create({
      data: {
        userId,
        moduleId: mod.id,
        scorePercentage: grading.scorePercentage,
        answersPayload: grading.evaluations,
        aiFeedbackPayload: aiFeedback,
      },
      select: {
        id: true,
        createdAt: true,
      },
    });
    const progResult = await loadCurriculumProgressionForUser(db, userId);
    currentProg = progResult?.progressionMap?.get(mod.id) || null;
  }

  return {
    attemptId: savedAttempt?.id || null,
    createdAt: savedAttempt?.createdAt || new Date().toISOString(),
    moduleId: mod.id,
    moduleTitle: mod.title,
    moduleSlug: mod.slug,
    scorePercentage: grading.scorePercentage,
    correctCount: grading.correctCount,
    totalQuestions: grading.totalQuestions,
    answeredCount: grading.answeredCount,
    passed: grading.passed,
    passingThreshold: PASSING_SCORE_THRESHOLD,
    currentModuleLessonsCompleted: currentProg ? currentProg.lessonsCompleted : null,
    nextModuleUnlocked: currentProg
      ? Boolean(currentProg.isModulePassed && currentProg.nextModule)
      : false,
    nextModule: currentProg?.nextModule || null,
    evaluations: grading.evaluations,
    aiFeedback,
  };
};

/**
 * Ambil riwayat percobaan kuis milik pengguna tertentu pada modul tertentu (anti-IDOR).
 */
export const getModuleQuizAttemptsForUser = async (
  userId,
  moduleId,
  { limit = 10, db = prisma } = {}
) => {
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), 20);

  const [mod, rows] = await Promise.all([
    db.learningModule.findUnique({
      where: { id: moduleId },
      select: { id: true, title: true, slug: true, isPublished: true },
    }),
    db.quizAttempt.findMany({
      where: { userId, moduleId },
      orderBy: { createdAt: "desc" },
      take: safeLimit,
      select: {
        id: true,
        moduleId: true,
        scorePercentage: true,
        aiFeedbackPayload: true,
        createdAt: true,
      },
    }),
  ]);

  if (!mod || !mod.isPublished) {
    throw new NotFoundError("Modul kuis tidak ditemukan.");
  }

  let total = rows.length;
  let bestScore =
    rows.length > 0
      ? Math.max(...rows.map((r) => Number(r.scorePercentage)))
      : null;

  if (typeof db.quizAttempt.aggregate === "function") {
    const agg = await db.quizAttempt.aggregate({
      where: { userId, moduleId },
      _count: { id: true },
      _max: { scorePercentage: true },
    });
    total = agg?._count?.id ?? total;
    bestScore =
      agg?._max?.scorePercentage !== null &&
      agg?._max?.scorePercentage !== undefined
        ? Number(agg._max.scorePercentage)
        : bestScore;
  }

  return {
    module: {
      id: mod.id,
      title: mod.title,
      slug: mod.slug,
    },
    total,
    bestScore,
    attempts: rows.map((row) => ({
      id: row.id,
      moduleId: row.moduleId,
      scorePercentage: Number(row.scorePercentage),
      passed: Number(row.scorePercentage) >= PASSING_SCORE_THRESHOLD,
      feedbackSource: row.aiFeedbackPayload?.source || "DETERMINISTIC_FALLBACK",
      summaryNarrative: row.aiFeedbackPayload?.summary_narrative || "",
      createdAt: row.createdAt,
    })),
  };
};
