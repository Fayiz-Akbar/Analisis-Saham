import prisma from "../lib/prisma.js";
import {
  CURATED_LEVEL1_VERSION,
  LEVEL1_BEGINNER_COURSE,
  LEVEL1_BEGINNER_MODULES,
} from "../../prisma/curriculumData/level1Beginner.js";
import {
  CURATED_LEVEL2_VERSION,
  LEVEL2_INTERMEDIATE_COURSE,
  LEVEL2_INTERMEDIATE_MODULES,
} from "../../prisma/curriculumData/level2Intermediate.js";
import {
  CURATED_LEVEL3_VERSION,
  LEVEL3_ADVANCED_COURSE,
  LEVEL3_ADVANCED_MODULES,
} from "../../prisma/curriculumData/level3Advanced.js";
import {
  blocksToMarkdown,
  buildLessonContentChunks,
  extractStructuredPlainText,
  normalizeContentBlocks,
} from "../utils/structuredContentEngine.js";
import { sanitizeReferences } from "../utils/urlSanitizer.js";

const LEGACY_LEVEL1_MOVED_QUIZ_PREFIXES = [
  "mengapa menyimpan seluruh kekayaan jangka panjang dalam bentuk uang tunai",
  "manakah pernyataan yang paling tepat mengenai hakikat kepemilikan saham perusahaan terbuka",
  "dalam arsitektur pasar modal indonesia, lembaga manakah yang berperan sebagai penyimpan",
  "apa perbedaan fokus utama antara analisis fundamental dan analisis sentimen pasar?",
  "sesuai prinsip 2l (legal dan logis) dari ojk dan satgas pasti, ciri mutlak transaksi saham",
  "investor membeli 5 lot saham di harga rp 2.000/lembar",
  "pada jadwal pembagian dividen tunai di bei, batas hari perdagangan terakhir",
  "rumus yang benar untuk menghitung kapitalisasi pasar (market cap) suatu perusahaan terbuka",
  "apa fungsi utama analisis sentimen pasar dan klasifikasi berita",
  "sebelum mengalokasikan dana ke pasar saham, langkah prioritas pertama menurut piramida",
  "dorongan membeli saham secara terburu-buru semata karena melihat harganya sudah melonjak tajam dan ramai",
  "menurut benjamin graham (the intelligent investor), syarat utama yang membedakan",
  // Soal legacy v1.0 bawaan seed.js awal sebelum kurikulum terkurasi v2.x
  "apa yang dimaksud dengan kapitalisasi pasar (market capitalization) suatu emiten saham?",
  "indeks di bursa efek indonesia yang mengukur kinerja harga dari 80 saham",
  "dalam mekanisme perdagangan saham di bursa, antrean pesanan dari investor yang ingin membeli",
  "berdasarkan klasifikasi kapitalisasi pasar di indonesia, emiten dengan market cap di atas rp 10 triliun",
  "berapa jumlah lembar saham dalam 1 lot pada perdagangan pasar reguler bursa efek indonesia",
  "seorang investor ingin membeli 3 lot saham bbca pada harga rp 8.850 per lembar",
  "keuntungan yang diperoleh investor karena menjual saham pada harga yang lebih tinggi daripada harga belinya",
  "pembagian sebagian laba bersih perusahaan kepada para pemegang saham berdasarkan keputusan rapat umum",
];

const LEGACY_LEVEL2_V10_QUIZ_PREFIXES = [
  "rumus yang tepat untuk menghitung rasio return on equity (roe) adalah",
  "sebuah emiten konsumer memiliki total ekuitas rp 2 triliun dan berhasil mencetak laba bersih rp 400 miliar",
  "apa arti jika sebuah perusahaan memiliki net profit margin (npm) sebesar 18%",
  "sebuah perusahaan mencatat total pendapatan (revenue) sebesar rp 500 miliar dan laba bersih rp 75 miliar",
  "saham emiten a diperdagangkan pada harga rp 3.000 per lembar dan memiliki laba per saham (eps) tahunan sebesar rp 250",
  "rasio fundamental apakah yang mengukur perbandingan antara total utang (liabilitas) terhadap total modal sendiri",
  "saham sebuah bank diperdagangkan pada harga rp 4.500 per lembar dengan nilai buku per saham (bvps) sebesar rp 3.000",
  "untuk perusahaan non-keuangan, batas umum rasio debt to equity ratio (der) yang dianggap konservatif",
];

const LEGACY_LEVEL3_V10_QUIZ_PREFIXES = [
  "mengapa evaluasi kesehatan portofolio (portfolio health score) perlu mengombinasikan metrik return on investment",
  "dalam simulasi dollar-cost averaging (dca) realistic lot mode di bei, apa yang terjadi apabila anggaran bulanan rp 500.000",
  "seorang investor memulai portofolio dengan modal awal rp 10.000.000 dan setelah satu tahun nilai akhirnya menjadi rp 12.500.000",
  "apa tujuan utama menerapkan diversifikasi lintas sektor (misalnya menggabungkan perbankan, konsumer primer",
];

/**
 * Mesin sinkronisasi idempoten generik per Level Kurikulum Terkurasi.
 * - Aman dijalankan berulang kali (seed.js, seedProduction.js, maupun inisialisasi CMS).
 * - Secara default TIDAK menimpa isi materi lesson yang telah diedit manual oleh Admin (version > 1),
 *   namun tetap menyelaraskan moduleId & orderIndex agar tidak terjadi tabrakan urutan.
 * - Membersihkan stub 1-lesson lama bawaan seeder otomatis (slug === module.slug, version === 1)
 *   serta soal kuis legacy bawaan seeder lama tanpa menghapus kuis kustom buatan admin.
 */
export const syncCuratedLevelCurriculum = async ({
  db = prisma,
  courseDef,
  modulesDef,
  legacyMovedQuizPrefixes = [],
  versionLabel = "2.1",
  forceUpdateCurated = false,
}) => {
  // 1. Pastikan Course level terkait tersedia & mutakhir
  let courseRecord = await db.learningCourse.findFirst({
    where: {
      OR: [
        { slug: courseDef.slug },
        { learningLevel: courseDef.learningLevel },
      ],
    },
    orderBy: { orderIndex: "asc" },
  });

  if (!courseRecord) {
    courseRecord = await db.learningCourse.create({
      data: {
        ...courseDef,
        status: "PUBLISHED",
      },
    });
  } else {
    courseRecord = await db.learningCourse.update({
      where: { id: courseRecord.id },
      data: {
        description: courseDef.description,
        learningObjectives: courseDef.learningObjectives,
        tags: courseDef.tags,
        orderIndex: courseDef.orderIndex,
        status: "PUBLISHED",
      },
    });
  }

  const allCuratedQuizTexts = new Set(
    modulesDef.flatMap((m) =>
      (m.quizzes || []).map((q) => String(q.questionText || "").trim().toLowerCase())
    )
  );

  let modulesSynced = 0;
  let lessonsSynced = 0;
  let quizzesAdded = 0;
  const savedModulesBySlug = new Map();

  // Langkah A: Upsert seluruh modul level ini terlebih dahulu agar moduleId & orderIndex baru siap
  for (const modDef of modulesDef) {
    const firstLessonBlocks = normalizeContentBlocks(
      modDef.lessons[0]?.contentBlocks || { schemaVersion: 1, blocks: [] }
    );
    const modReferences = sanitizeReferences(modDef.references);
    const modMarkdown = blocksToMarkdown(firstLessonBlocks);
    const modPlainText = extractStructuredPlainText({
      courseTitle: courseRecord.title,
      moduleTitle: modDef.title,
      lessonTitle: modDef.title,
      difficultyLevel: modDef.level,
      summary: modDef.summary,
      learningObjectives: modDef.learningObjectives,
      keywords: modDef.keywords,
      references: modReferences,
      contentBlocks: firstLessonBlocks,
    });

    const savedModule = await db.learningModule.upsert({
      where: { slug: modDef.slug },
      update: {
        courseId: courseRecord.id,
        submoduleTitle: modDef.submoduleTitle,
        title: modDef.title,
        level: modDef.level,
        summary: modDef.summary,
        estimatedMinutes: modDef.estimatedMinutes,
        orderIndex: modDef.orderIndex,
        learningObjectives: modDef.learningObjectives,
        keywords: modDef.keywords,
        tags: modDef.keywords,
        references: modReferences,
        contentBody: modMarkdown,
        contentBlocks: firstLessonBlocks,
        plainTextContent: modPlainText,
        status: "PUBLISHED",
        isPublished: true,
        publishedAt: new Date(),
      },
      create: {
        courseId: courseRecord.id,
        submoduleTitle: modDef.submoduleTitle,
        title: modDef.title,
        slug: modDef.slug,
        level: modDef.level,
        summary: modDef.summary,
        estimatedMinutes: modDef.estimatedMinutes,
        orderIndex: modDef.orderIndex,
        learningObjectives: modDef.learningObjectives,
        keywords: modDef.keywords,
        tags: modDef.keywords,
        references: modReferences,
        contentBody: modMarkdown,
        contentBlocks: firstLessonBlocks,
        plainTextContent: modPlainText,
        status: "PUBLISHED",
        isPublished: true,
        version: 1,
        publishedAt: new Date(),
      },
    });
    savedModulesBySlug.set(modDef.slug, savedModule);
    modulesSynced += 1;
  }

  // Langkah B: Sinkronkan 4 Micro-Lessons & 5 Kuis terkurasi untuk masing-masing modul
  for (const modDef of modulesDef) {
    const savedModule = savedModulesBySlug.get(modDef.slug);
    if (!savedModule) continue;

    // Bersihkan stub 1-lesson lama bawaan seeder otomatis (jika belum pernah diedit admin)
    const curatedSlugs = new Set(modDef.lessons.map((l) => l.slug));
    const existingLessons = await db.learningLesson.findMany({
      where: { moduleId: savedModule.id },
      select: { id: true, slug: true, version: true },
    });

    for (const existing of existingLessons) {
      if (
        existing.slug === modDef.slug &&
        !curatedSlugs.has(existing.slug) &&
        Number(existing.version || 1) === 1
      ) {
        await db.learningLesson.delete({ where: { id: existing.id } });
      }
    }

    // Sinkronkan Micro-Lessons terkurasi per modul
    for (const lesDef of modDef.lessons) {
      const normalizedBlocks = normalizeContentBlocks(lesDef.contentBlocks);
      const cleanRefs = sanitizeReferences(lesDef.references);
      const markdown = blocksToMarkdown(normalizedBlocks);
      const plainText = extractStructuredPlainText({
        courseTitle: courseRecord.title,
        moduleTitle: savedModule.title,
        lessonTitle: lesDef.title,
        difficultyLevel: lesDef.difficultyLevel || modDef.level,
        summary: lesDef.summary,
        learningObjectives: lesDef.learningObjectives,
        keywords: lesDef.keywords,
        references: cleanRefs,
        contentBlocks: normalizedBlocks,
      });

      const existingLesson = await db.learningLesson.findUnique({
        where: { slug: lesDef.slug },
        select: { id: true, version: true, moduleId: true, orderIndex: true },
      });

      const currentVersion = Number(existingLesson?.version || 1);

      if (existingLesson && currentVersion > 1 && !forceUpdateCurated) {
        if (
          existingLesson.moduleId !== savedModule.id ||
          existingLesson.orderIndex !== lesDef.orderIndex
        ) {
          await db.learningLesson.update({
            where: { id: existingLesson.id },
            data: {
              moduleId: savedModule.id,
              orderIndex: lesDef.orderIndex,
            },
          });
        }
        continue;
      }

      const nextVersion =
        existingLesson && currentVersion > 1 && forceUpdateCurated
          ? currentVersion + 1
          : currentVersion;

      const contentChunks = buildLessonContentChunks({
        courseId: courseRecord.id,
        courseTitle: courseRecord.title,
        moduleId: savedModule.id,
        moduleTitle: savedModule.title,
        lessonId: existingLesson?.id || lesDef.slug,
        lessonTitle: lesDef.title,
        lessonSlug: lesDef.slug,
        keywords: lesDef.keywords,
        references: cleanRefs,
        version: nextVersion,
        status: "PUBLISHED",
        contentBlocks: normalizedBlocks,
      });

      if (!existingLesson) {
        const created = await db.learningLesson.create({
          data: {
            moduleId: savedModule.id,
            submoduleTitle: lesDef.submoduleTitle || modDef.submoduleTitle,
            title: lesDef.title,
            slug: lesDef.slug,
            summary: lesDef.summary,
            learningObjectives: lesDef.learningObjectives,
            estimatedDuration: lesDef.estimatedDuration || 6,
            keywords: lesDef.keywords,
            tags: lesDef.keywords,
            difficultyLevel: lesDef.difficultyLevel || modDef.level,
            contentBlocks: normalizedBlocks,
            contentBody: markdown,
            plainTextContent: plainText,
            contentChunks,
            references: cleanRefs,
            accessLevel: "PUBLIC",
            status: "PUBLISHED",
            version: 1,
            orderIndex: lesDef.orderIndex,
            publishedAt: new Date(),
          },
        });

        await db.learningLessonRevision.create({
          data: {
            lessonId: created.id,
            version: 1,
            title: created.title,
            summary: created.summary,
            contentBlocks: normalizedBlocks,
            plainTextContent: plainText,
            changeSummary: `Publikasi kurikulum terkurasi ${courseDef.title} (v${versionLabel})`,
            status: "PUBLISHED",
            changedByName: "System Seeder",
          },
        });
        lessonsSynced += 1;
      } else {
        await db.learningLesson.update({
          where: { id: existingLesson.id },
          data: {
            moduleId: savedModule.id,
            submoduleTitle: lesDef.submoduleTitle || modDef.submoduleTitle,
            title: lesDef.title,
            summary: lesDef.summary,
            learningObjectives: lesDef.learningObjectives,
            estimatedDuration: lesDef.estimatedDuration || 6,
            keywords: lesDef.keywords,
            tags: lesDef.keywords,
            difficultyLevel: lesDef.difficultyLevel || modDef.level,
            contentBlocks: normalizedBlocks,
            contentBody: markdown,
            plainTextContent: plainText,
            contentChunks,
            references: cleanRefs,
            status: "PUBLISHED",
            version: nextVersion,
            orderIndex: lesDef.orderIndex,
          },
        });

        if (currentVersion > 1 && forceUpdateCurated && db.learningLessonRevision?.create) {
          await db.learningLessonRevision.create({
            data: {
              lessonId: existingLesson.id,
              version: nextVersion,
              title: lesDef.title,
              summary: lesDef.summary,
              contentBlocks: normalizedBlocks,
              plainTextContent: plainText,
              changeSummary: `Sinkronisasi kurikulum terkurasi ${courseDef.title} (v${versionLabel})`,
              status: "PUBLISHED",
              changedByName: "System Seeder",
            },
          });
        }
        lessonsSynced += 1;
      }
    }

    // Sinkronkan Bank Soal Kuis Evaluasi (bersihkan soal legacy seeder lama, pertahankan kuis kustom admin)
    const targetQuizTexts = new Set(
      (modDef.quizzes || []).map((q) => String(q.questionText || "").trim().toLowerCase())
    );
    const existingQuizzes = await db.quizQuestion.findMany({
      where: { moduleId: savedModule.id },
      select: { id: true, questionText: true },
    });

    const staleQuizIds = existingQuizzes
      .filter((q) => {
        const lower = String(q.questionText || "").trim().toLowerCase();
        if (targetQuizTexts.has(lower)) return false;
        return (
          allCuratedQuizTexts.has(lower) ||
          legacyMovedQuizPrefixes.some((prefix) => lower.startsWith(prefix))
        );
      })
      .map((q) => q.id);

    if (staleQuizIds.length > 0 && typeof db.quizQuestion.deleteMany === "function") {
      await db.quizQuestion.deleteMany({
        where: { id: { in: staleQuizIds } },
      });
    }

    const remainingSet = new Set(
      existingQuizzes
        .filter((q) => !staleQuizIds.includes(q.id))
        .map((q) => String(q.questionText || "").trim().toLowerCase())
    );
    const missingQuizzes = (modDef.quizzes || []).filter(
      (q) => !remainingSet.has(String(q.questionText || "").trim().toLowerCase())
    );

    if (missingQuizzes.length > 0) {
      await db.quizQuestion.createMany({
        data: missingQuizzes.map((q) => ({
          moduleId: savedModule.id,
          questionText: q.questionText,
          optionA: q.optionA,
          optionB: q.optionB,
          optionC: q.optionC,
          optionD: q.optionD,
          correctKey: q.correctKey,
          explanationText: q.explanationText,
          indicatorConcept: q.indicatorConcept,
        })),
      });
      quizzesAdded += missingQuizzes.length;
    }
  }

  return {
    courseId: courseRecord.id,
    modulesSynced,
    lessonsSynced,
    quizzesAdded,
  };
};

export const syncCuratedLevel1Curriculum = async ({
  db = prisma,
  forceUpdateCurated = false,
} = {}) =>
  syncCuratedLevelCurriculum({
    db,
    courseDef: LEVEL1_BEGINNER_COURSE,
    modulesDef: LEVEL1_BEGINNER_MODULES,
    legacyMovedQuizPrefixes: LEGACY_LEVEL1_MOVED_QUIZ_PREFIXES,
    versionLabel: CURATED_LEVEL1_VERSION,
    forceUpdateCurated,
  });

export const syncCuratedLevel2Curriculum = async ({
  db = prisma,
  forceUpdateCurated = false,
} = {}) =>
  syncCuratedLevelCurriculum({
    db,
    courseDef: LEVEL2_INTERMEDIATE_COURSE,
    modulesDef: LEVEL2_INTERMEDIATE_MODULES,
    legacyMovedQuizPrefixes: LEGACY_LEVEL2_V10_QUIZ_PREFIXES,
    versionLabel: CURATED_LEVEL2_VERSION,
    forceUpdateCurated,
  });

export const syncCuratedLevel3Curriculum = async ({
  db = prisma,
  forceUpdateCurated = false,
} = {}) =>
  syncCuratedLevelCurriculum({
    db,
    courseDef: LEVEL3_ADVANCED_COURSE,
    modulesDef: LEVEL3_ADVANCED_MODULES,
    legacyMovedQuizPrefixes: LEGACY_LEVEL3_V10_QUIZ_PREFIXES,
    versionLabel: CURATED_LEVEL3_VERSION,
    forceUpdateCurated,
  });

export const syncAllCuratedCurricula = async ({
  db = prisma,
  forceUpdateCurated = false,
} = {}) => {
  const level1 = await syncCuratedLevel1Curriculum({ db, forceUpdateCurated });
  const level2 = await syncCuratedLevel2Curriculum({ db, forceUpdateCurated });
  const level3 = await syncCuratedLevel3Curriculum({ db, forceUpdateCurated });
  return {
    level1,
    level2,
    level3,
    totalModulesSynced:
      level1.modulesSynced + level2.modulesSynced + level3.modulesSynced,
    totalLessonsSynced:
      level1.lessonsSynced + level2.lessonsSynced + level3.lessonsSynced,
    totalQuizzesAdded:
      level1.quizzesAdded + level2.quizzesAdded + level3.quizzesAdded,
  };
};
