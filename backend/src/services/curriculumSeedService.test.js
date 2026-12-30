import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LEVEL1_BEGINNER_MODULES } from "../../prisma/curriculumData/level1Beginner.js";
import { LEVEL2_INTERMEDIATE_MODULES } from "../../prisma/curriculumData/level2Intermediate.js";
import { LEVEL3_ADVANCED_MODULES } from "../../prisma/curriculumData/level3Advanced.js";
import {
  buildLessonContentChunks,
  extractStructuredPlainText,
  normalizeContentBlocks,
} from "../utils/structuredContentEngine.js";
import { sanitizeReferences } from "../utils/urlSanitizer.js";

const assertEditorialQualityGate = ({ courseTitle, modules }) => {
  for (const mod of modules) {
    let hasPracticeMission = false;

    for (const les of mod.lessons) {
      assert.ok(
        Array.isArray(les.learningObjectives) && les.learningObjectives.length >= 2,
        `Lesson ${les.slug} needs >= 2 learningObjectives`
      );

      const refs = sanitizeReferences(les.references);
      assert.ok(refs.length >= 1, `Lesson ${les.slug} needs >= 1 official reference`);
      for (const ref of refs) {
        assert.match(ref.url, /^https:\/\//, `Reference URL in ${les.slug} must be HTTPS`);
        assert.ok(
          ["TIER_1_REGULATOR", "TIER_2_ACADEMIC", "TIER_3_PRIMARY_DATA"].includes(
            ref.authorityTier
          ),
          `Reference in ${les.slug} must declare valid authorityTier`
        );
        assert.ok(ref.verifiedAt, `Reference in ${les.slug} must have verifiedAt`);
      }

      const normalized = normalizeContentBlocks(les.contentBlocks);
      assert.ok(normalized.meta?.verifiedAt, `Lesson ${les.slug} must have editorial meta.verifiedAt`);
      assert.ok(normalized.meta?.regulatoryBasis, `Lesson ${les.slug} must have editorial meta.regulatoryBasis`);

      const blockTypes = new Set(normalized.blocks.map((b) => b.type));
      assert.equal(blockTypes.has("heading"), true, `Lesson ${les.slug} must have headings`);
      assert.equal(
        blockTypes.has("interactive_quiz"),
        true,
        `Lesson ${les.slug} must include active recall interactive_quiz`
      );
      if (blockTypes.has("practice_mission")) hasPracticeMission = true;

      const plainText = extractStructuredPlainText({
        courseTitle,
        moduleTitle: mod.title,
        lessonTitle: les.title,
        difficultyLevel: les.difficultyLevel,
        summary: les.summary,
        learningObjectives: les.learningObjectives,
        keywords: les.keywords,
        references: refs,
        contentBlocks: normalized,
      });
      assert.ok(plainText.length > 300, `Lesson ${les.slug} plainText too short`);
      assert.equal(
        plainText.includes("\u2014"),
        false,
        `Lesson ${les.slug} must not contain em-dash characters`
      );

      const chunks = buildLessonContentChunks({
        lessonId: les.slug,
        lessonTitle: les.title,
        lessonSlug: les.slug,
        keywords: les.keywords,
        references: refs,
        contentBlocks: normalized,
      });
      assert.ok(chunks.length >= 1, `Lesson ${les.slug} must produce RAG contentChunks`);
    }

    assert.equal(
      hasPracticeMission,
      true,
      `Module ${mod.slug} must include at least one practice_mission block`
    );
  }
};

describe("Level 1 Beginner Curated Curriculum Quality Gate", () => {
  it("defines exactly 4 modules, 16 micro-lessons, and 20 quizzes with unique slugs", () => {
    assert.equal(LEVEL1_BEGINNER_MODULES.length, 4);

    const moduleSlugs = new Set();
    const lessonSlugs = new Set();
    let totalLessons = 0;
    let totalQuizzes = 0;

    for (const mod of LEVEL1_BEGINNER_MODULES) {
      assert.equal(mod.level, "BEGINNER");
      assert.equal(moduleSlugs.has(mod.slug), false, `Duplicate module slug: ${mod.slug}`);
      moduleSlugs.add(mod.slug);

      assert.equal(mod.lessons.length, 4, `Module ${mod.slug} must have 4 micro-lessons`);
      assert.equal(mod.quizzes.length, 5, `Module ${mod.slug} must have 5 quizzes`);
      totalLessons += mod.lessons.length;
      totalQuizzes += mod.quizzes.length;

      for (const les of mod.lessons) {
        assert.equal(lessonSlugs.has(les.slug), false, `Duplicate lesson slug: ${les.slug}`);
        lessonSlugs.add(les.slug);
      }
    }

    assert.equal(totalLessons, 16);
    assert.equal(totalQuizzes, 20);
    assert.equal(moduleSlugs.has("mengenal-saham-bei-dan-satuan-lot"), true);
    assert.equal(moduleSlugs.has("mekanisme-harga-ihsg-dan-market-cap"), true);

    assert.equal(LEVEL1_BEGINNER_MODULES[0].orderIndex, 1);
    assert.equal(
      LEVEL1_BEGINNER_MODULES[0].lessons[0].slug,
      "mengapa-berinvestasi-inflasi-compounding-dana-dingin"
    );
    assert.equal(
      LEVEL1_BEGINNER_MODULES[0].lessons[1].slug,
      "dana-darurat-horizon-waktu-dan-profil-risiko"
    );
    assert.equal(
      LEVEL1_BEGINNER_MODULES[0].lessons[3].slug,
      "capital-gain-capital-loss-dan-dividen-tunai"
    );
    assert.equal(LEVEL1_BEGINNER_MODULES[2].slug, "mengenal-saham-bei-dan-satuan-lot");
    assert.equal(
      LEVEL1_BEGINNER_MODULES[2].lessons[3].slug,
      "simulasi-virtual-trading-paper-trading-lot-penuh"
    );
    assert.equal(
      LEVEL1_BEGINNER_MODULES[3].lessons[0].slug,
      "anatomi-portofolio-dasar-avg-price-unrealized-realized-pnl"
    );
  });

  it("enforces editorial quality gate on every Level 1 micro-lesson", () => {
    assertEditorialQualityGate({
      courseTitle: "Investasi Saham Pemula",
      modules: LEVEL1_BEGINNER_MODULES,
    });
  });
});

describe("Level 2 Intermediate Curated Curriculum Quality Gate", () => {
  it("defines exactly 4 modules, 16 micro-lessons, and 20 quizzes in validated pedagogical order", () => {
    assert.equal(LEVEL2_INTERMEDIATE_MODULES.length, 4);

    const allSlugs = new Set(
      LEVEL1_BEGINNER_MODULES.flatMap((m) => [m.slug, ...m.lessons.map((l) => l.slug)])
    );
    const moduleSlugs = new Set();
    let totalLessons = 0;
    let totalQuizzes = 0;

    for (const mod of LEVEL2_INTERMEDIATE_MODULES) {
      assert.equal(mod.level, "INTERMEDIATE");
      assert.equal(moduleSlugs.has(mod.slug), false, `Duplicate module slug: ${mod.slug}`);
      assert.equal(allSlugs.has(mod.slug), false, `Module slug collides with Level 1: ${mod.slug}`);
      moduleSlugs.add(mod.slug);

      assert.equal(mod.lessons.length, 4, `Module ${mod.slug} must have 4 micro-lessons`);
      assert.equal(mod.quizzes.length, 5, `Module ${mod.slug} must have 5 quizzes`);
      totalLessons += mod.lessons.length;
      totalQuizzes += mod.quizzes.length;

      for (const les of mod.lessons) {
        assert.equal(allSlugs.has(les.slug), false, `Duplicate or colliding lesson slug: ${les.slug}`);
        allSlugs.add(les.slug);
      }
    }

    assert.equal(totalLessons, 16);
    assert.equal(totalQuizzes, 20);
    // Preserves legacy INTERMEDIATE slugs for backward compatibility
    assert.equal(moduleSlugs.has("analisis-profitabilitas-roe-dan-npm"), true);
    assert.equal(moduleSlugs.has("valuasi-per-pbv-dan-solvabilitas-der"), true);

    // Validates pedagogical order: Financial Statements -> Profitability/Growth/DuPont -> Solvency/Valuation/Screening -> Moat/Sentiment/Portfolio
    assert.equal(LEVEL2_INTERMEDIATE_MODULES[0].slug, "membaca-laporan-keuangan-emiten-psak");
    assert.equal(LEVEL2_INTERMEDIATE_MODULES[0].orderIndex, 1);
    assert.equal(
      LEVEL2_INTERMEDIATE_MODULES[0].lessons[0].slug,
      "laporan-keuangan-emiten-bei-kuartalan-tahunan-ttm"
    );
    assert.equal(LEVEL2_INTERMEDIATE_MODULES[1].slug, "analisis-profitabilitas-roe-dan-npm");
    assert.equal(
      LEVEL2_INTERMEDIATE_MODULES[1].lessons[3].slug,
      "audit-kualitas-roe-dengan-kerangka-dupont-dasar"
    );
    // Risk-before-Price bridge: L6.4 DuPont Leverage -> L7.1 DER & Current Ratio -> L7.2 PER -> L7.3 PBV -> L7.4 Screening
    assert.equal(LEVEL2_INTERMEDIATE_MODULES[2].slug, "valuasi-per-pbv-dan-solvabilitas-der");
    assert.equal(
      LEVEL2_INTERMEDIATE_MODULES[2].lessons[0].slug,
      "solvabilitas-der-current-ratio-dan-pengecualian-bank"
    );
    assert.equal(
      LEVEL2_INTERMEDIATE_MODULES[2].lessons[1].slug,
      "valuasi-price-to-earnings-ratio-per-dan-value-trap"
    );
    assert.equal(
      LEVEL2_INTERMEDIATE_MODULES[2].lessons[2].slug,
      "valuasi-price-to-book-value-pbv-dan-matriks-pbv-roe"
    );
    assert.equal(LEVEL2_INTERMEDIATE_MODULES[3].slug, "analisis-kualitatif-sektor-dan-berita-pasar");
    assert.equal(
      LEVEL2_INTERMEDIATE_MODULES[3].lessons[3].slug,
      "pengelolaan-portofolio-menengah-alokasi-sektor-dan-risiko-konsentrasi"
    );
  });

  it("enforces editorial quality gate on every Level 2 micro-lesson", () => {
    assertEditorialQualityGate({
      courseTitle: "Investasi Saham Menengah",
      modules: LEVEL2_INTERMEDIATE_MODULES,
    });
  });
});

describe("Level 3 Advanced Curated Curriculum Quality Gate", () => {
  it("defines exactly 4 modules, 16 micro-lessons, and 20 quizzes in validated pedagogical order with zero cross-level slug collisions", () => {
    assert.equal(LEVEL3_ADVANCED_MODULES.length, 4);

    const priorSlugs = new Set(
      [...LEVEL1_BEGINNER_MODULES, ...LEVEL2_INTERMEDIATE_MODULES].flatMap((m) => [
        m.slug,
        ...m.lessons.map((l) => l.slug),
      ])
    );
    const moduleSlugs = new Set();
    let totalLessons = 0;
    let totalQuizzes = 0;

    for (const mod of LEVEL3_ADVANCED_MODULES) {
      assert.equal(mod.level, "ADVANCED");
      assert.equal(moduleSlugs.has(mod.slug), false, `Duplicate module slug: ${mod.slug}`);
      assert.equal(priorSlugs.has(mod.slug), false, `Module slug collides with Level 1/2: ${mod.slug}`);
      moduleSlugs.add(mod.slug);

      assert.equal(mod.lessons.length, 4, `Module ${mod.slug} must have 4 micro-lessons`);
      assert.equal(mod.quizzes.length, 5, `Module ${mod.slug} must have 5 quizzes`);
      totalLessons += mod.lessons.length;
      totalQuizzes += mod.quizzes.length;

      for (const les of mod.lessons) {
        assert.equal(priorSlugs.has(les.slug), false, `Duplicate or colliding lesson slug: ${les.slug}`);
        priorSlugs.add(les.slug);
      }
    }

    assert.equal(totalLessons, 16);
    assert.equal(totalQuizzes, 20);
    // Preserves legacy ADVANCED slug for backward compatibility
    assert.equal(moduleSlugs.has("manajemen-risiko-portofolio-dan-strategi-dca"), true);

    // Validates pedagogical order: M9 Risk/PHS -> M10 Backtesting/DCA/Strategies -> M11 Macro/Fear&Greed/Rotation -> M12 Behavioral/Thesis/Capstone
    assert.equal(LEVEL3_ADVANCED_MODULES[0].slug, "manajemen-risiko-portofolio-dan-strategi-dca");
    assert.equal(LEVEL3_ADVANCED_MODULES[0].orderIndex, 1);
    assert.equal(
      LEVEL3_ADVANCED_MODULES[0].lessons[0].slug,
      "risiko-sistematis-vs-tidak-sistematis-dan-diversifikasi-markowitz"
    );
    assert.equal(
      LEVEL3_ADVANCED_MODULES[0].lessons[2].slug,
      "metodologi-indeks-komposit-portfolio-health-score-phs"
    );
    assert.equal(LEVEL3_ADVANCED_MODULES[1].slug, "strategi-investasi-jangka-panjang-dan-dca");
    assert.equal(
      LEVEL3_ADVANCED_MODULES[1].lessons[1].slug,
      "simulasi-dca-mode-lot-realistis-cash-rollover-vs-lump-sum"
    );
    assert.equal(LEVEL3_ADVANCED_MODULES[2].slug, "ekonomi-makro-dan-siklus-pasar-indonesia");
    assert.equal(
      LEVEL3_ADVANCED_MODULES[2].lessons[2].slug,
      "bedah-indeks-komposit-fear-and-greed-idx80-dan-rotasi-sektor"
    );
    assert.equal(LEVEL3_ADVANCED_MODULES[3].slug, "behavioral-finance-dan-investment-thesis");
    assert.equal(
      LEVEL3_ADVANCED_MODULES[3].lessons[3].slug,
      "studi-kasus-komprehensif-end-to-end-ekosistem-investpedia"
    );
  });

  it("enforces editorial quality gate on every Level 3 micro-lesson", () => {
    assertEditorialQualityGate({
      courseTitle: "Investasi Saham Mahir",
      modules: LEVEL3_ADVANCED_MODULES,
    });
  });
});
