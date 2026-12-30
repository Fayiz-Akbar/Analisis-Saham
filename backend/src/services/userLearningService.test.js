import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  getPublicLearningCatalog,
  getPublishedModulesCatalog,
  getPublicLessonDetail,
  updateUserLessonProgress,
  updateUserModuleProgress,
  updateUserLearningNote,
  deleteUserLearningNote,
} from "./userLearningService.js";
import { ForbiddenError, NotFoundError, UnauthorizedError } from "../utils/appError.js";

const buildMockCourses = () => [
  {
    id: "course-beg",
    title: "Investasi Saham Pemula",
    slug: "investasi-saham-pemula",
    description: "Dasar pasar modal dan satuan lot",
    learningLevel: "BEGINNER",
    learningObjectives: ["Memahami saham & BEI"],
    tags: ["Pemula", "Lot"],
    orderIndex: 1,
    modules: [
      {
        id: "mod-1",
        courseId: "course-beg",
        submoduleTitle: "Pengenalan",
        title: "Mengenal Saham BEI dan Satuan Lot",
        slug: "mengenal-saham-bei-dan-satuan-lot",
        level: "BEGINNER",
        summary: "Dasar kepemilikan saham dan aturan 1 lot = 100 lembar.",
        estimatedMinutes: 8,
        orderIndex: 1,
        _count: { quizQuestions: 2 },
        lessons: [
          {
            id: "les-1",
            moduleId: "mod-1",
            submoduleTitle: "Pengenalan",
            title: "Konsep Saham dan BEI",
            slug: "konsep-saham-dan-bei",
            summary: "Pengantar bursa efek",
            estimatedDuration: 4,
            difficultyLevel: "BEGINNER",
            learningObjectives: ["Memahami BEI"],
            keywords: ["Saham", "BEI"],
            orderIndex: 1,
            version: 1,
          },
          {
            id: "les-2",
            moduleId: "mod-1",
            submoduleTitle: "Pengenalan",
            title: "Kalkulasi Lot dan Modal",
            slug: "kalkulasi-lot-dan-modal",
            summary: "Simulasi 1 lot = 100 lembar",
            estimatedDuration: 4,
            difficultyLevel: "BEGINNER",
            learningObjectives: ["Menghitung modal"],
            keywords: ["Lot"],
            orderIndex: 2,
            version: 1,
          },
        ],
      },
    ],
  },
  {
    id: "course-adv",
    title: "Investasi Saham Mahir",
    slug: "investasi-saham-mahir",
    description: "Strategi DCA & Risiko",
    learningLevel: "ADVANCED",
    learningObjectives: ["Evaluasi risiko"],
    tags: ["DCA", "Mahir"],
    orderIndex: 3,
    modules: [
      {
        id: "mod-2",
        courseId: "course-adv",
        submoduleTitle: "Strategi",
        title: "Simulasi DCA vs Lump Sum",
        slug: "simulasi-dca-vs-lump-sum",
        level: "ADVANCED",
        summary: "Perbandingan eksekusi rutin",
        estimatedMinutes: 10,
        orderIndex: 1,
        _count: { quizQuestions: 3 },
        lessons: [
          {
            id: "les-3",
            moduleId: "mod-2",
            submoduleTitle: "Strategi",
            title: "Mekanisme Rollover Kas DCA",
            slug: "mekanisme-rollover-kas-dca",
            summary: "Rollover sisa dana lot",
            estimatedDuration: 10,
            difficultyLevel: "ADVANCED",
            learningObjectives: ["Memahami DCA"],
            keywords: ["DCA"],
            orderIndex: 1,
            version: 1,
          },
        ],
      },
    ],
  },
];

describe("userLearningService", () => {
  it("getPublicLearningCatalog uses narrow select (omits heavy body/blocks) and computes 3-level progress independently of quiz score", async () => {
    let capturedCourseArgs = null;
    const mockDb = {
      learningCourse: {
        findMany: async (args) => {
          capturedCourseArgs = args;
          return buildMockCourses();
        },
      },
      learningLessonProgress: {
        findMany: async () => [
          {
            lessonId: "les-1",
            status: "COMPLETED",
            completedAt: new Date("2026-01-01T00:00:00Z"),
            lastAccessedAt: new Date("2026-01-01T00:00:00Z"),
          },
          {
            lessonId: "les-2",
            status: "COMPLETED",
            completedAt: new Date("2026-01-01T00:00:00Z"),
            lastAccessedAt: new Date("2026-01-01T00:00:00Z"),
          },
        ],
      },
      learningProgress: {
        findMany: async () => [],
      },
      quizAttempt: {
        findMany: async () => [{ moduleId: "mod-1", scorePercentage: 0 }],
      },
    };

    const result = await getPublicLearningCatalog("user-1", {}, { db: mockDb });

    // Verify Prisma query did not fetch contentBlocks/contentBody/contentChunks
    const lessonSelect =
      capturedCourseArgs.select.modules.select.lessons.select;
    assert.equal(lessonSelect.contentBlocks, undefined);
    assert.equal(lessonSelect.contentBody, undefined);
    assert.equal(lessonSelect.contentChunks, undefined);
    assert.equal(lessonSelect.plainTextContent, undefined);

    // Overall progress reflects 2 of 3 lessons completed even though quiz score is 0
    assert.equal(result.overallProgress.totalLessons, 3);
    assert.equal(result.overallProgress.completedLessons, 2);
    assert.equal(result.overallProgress.progressPercent, 67);
    assert.equal(result.courses[0].level, "BEGINNER");
    assert.equal(result.courses[0].learningLevel, "BEGINNER");
    assert.equal(result.courses[0].modules[0].isCompleted, true);
    assert.equal(result.courses[0].modules[0].lessons[0].estimatedMinutes, 4);
    assert.equal(result.levelsSummary.BEGINNER.progressPercent, 100);
    assert.equal(result.levelsSummary.ADVANCED.progressPercent, 0);
  });

  it("getPublishedModulesCatalog filters by level and search and returns bounded pagination", async () => {
    const mockDb = {
      learningCourse: { findMany: async () => buildMockCourses() },
      learningLessonProgress: { findMany: async () => [] },
      learningProgress: { findMany: async () => [] },
      quizAttempt: { findMany: async () => [] },
    };

    const res = await getPublishedModulesCatalog(
      null,
      { level: "ADVANCED", search: "DCA", page: 1, limit: 10 },
      { db: mockDb }
    );

    assert.equal(res.modules.length, 1);
    assert.equal(res.modules[0].slug, "simulasi-dca-vs-lump-sum");
    assert.deepEqual(res.pagination, {
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });
  });

  it("getPublicLessonDetail sanitizes javascript: URLs inside references and media blocks", async () => {
    const mockDb = {
      learningLesson: {
        findFirst: async () => ({
          id: "les-1",
          moduleId: "mod-1",
          title: "Konsep Saham",
          slug: "konsep-saham",
          summary: "Ringkasan",
          estimatedDuration: 5,
          difficultyLevel: "BEGINNER",
          learningObjectives: ["Tujuan 1"],
          keywords: ["BEI"],
          tags: ["BEI"],
          references: [
            { title: "BEI", url: "https://www.idx.co.id", source: "IDX" },
            { title: "Bad", url: "javascript:alert(1)", source: "XSS" },
          ],
          contentBlocks: {
            schemaVersion: 1,
            blocks: [
              { id: "b1", type: "image", url: "javascript:alert(1)", alt: "bad" },
              { id: "b2", type: "video", url: "https://youtube.com/watch?v=abc1234", title: "Vid" },
              { id: "b3", type: "attachment", url: "vbscript:evil", fileName: "bad.pdf" },
            ],
          },
          contentBody: "Materi",
          status: "PUBLISHED",
          version: 1,
          orderIndex: 1,
          module: {
            id: "mod-1",
            title: "Modul 1",
            slug: "modul-1",
            level: "BEGINNER",
            isPublished: true,
            courseId: "course-beg",
            course: { id: "course-beg", title: "Pemula", slug: "pemula" },
            lessons: [{ id: "les-1", title: "Konsep Saham", slug: "konsep-saham", orderIndex: 1, estimatedDuration: 5 }],
            _count: { quizQuestions: 2 },
          },
        }),
      },
      learningModule: { findFirst: async () => null },
      learningLessonProgress: { findUnique: async () => null },
    };

    const data = await getPublicLessonDetail("konsep-saham", null, { db: mockDb });
    assert.equal(data.lesson.references[0].url, "https://www.idx.co.id/");
    assert.equal(data.lesson.references[1].url, "");
    assert.equal(data.lesson.contentBlocks.blocks[0].url, "");
    assert.equal(data.lesson.contentBlocks.blocks[1].url, "https://youtube.com/watch?v=abc1234");
    assert.equal(data.lesson.contentBlocks.blocks[2].url, "");
    assert.equal(data.lesson.isFreePreview, true);
    assert.equal(data.lesson.isGuestPreview, true);
  });

  it("getPublicLessonDetail allows guest preview ONLY for first lesson of each level and rejects non-preview lessons with 401", async () => {
    const courses = buildMockCourses();
    const mockDb = {
      learningCourse: {
        findMany: async () => courses,
      },
      learningLesson: {
        findFirst: async ({ where }) => {
          if (where.slug === "kalkulasi-lot-dan-modal") {
            return {
              id: "les-2",
              moduleId: "mod-1",
              title: "Kalkulasi Lot dan Modal",
              slug: "kalkulasi-lot-dan-modal",
              status: "PUBLISHED",
              orderIndex: 2,
              contentBlocks: { schemaVersion: 1, blocks: [] },
              module: {
                id: "mod-1",
                title: "Modul 1",
                slug: "mengenal-saham-bei-dan-satuan-lot",
                level: "BEGINNER",
                isPublished: true,
                courseId: "course-beg",
                course: { id: "course-beg", title: "Pemula", slug: "investasi-saham-pemula" },
                lessons: courses[0].modules[0].lessons,
                _count: { quizQuestions: 2 },
              },
            };
          }
          return {
            id: "les-3",
            moduleId: "mod-2",
            title: "Mekanisme Rollover Kas DCA",
            slug: "mekanisme-rollover-kas-dca",
            status: "PUBLISHED",
            orderIndex: 1,
            contentBlocks: { schemaVersion: 1, blocks: [] },
            module: {
              id: "mod-2",
              title: "Simulasi DCA vs Lump Sum",
              slug: "simulasi-dca-vs-lump-sum",
              level: "ADVANCED",
              isPublished: true,
              courseId: "course-adv",
              course: { id: "course-adv", title: "Mahir", slug: "investasi-saham-mahir" },
              lessons: courses[1].modules[0].lessons,
              _count: { quizQuestions: 3 },
            },
          };
        },
      },
      learningModule: { findFirst: async () => null },
      learningLessonProgress: { findUnique: async () => null },
    };

    // First lesson of ADVANCED level -> free preview allowed for guest
    const previewRes = await getPublicLessonDetail("mekanisme-rollover-kas-dca", null, {
      db: mockDb,
    });
    assert.equal(previewRes.lesson.isFreePreview, true);
    assert.equal(previewRes.lesson.isGuestPreview, true);

    // Second lesson of BEGINNER level -> blocked for guest with 401 AUTH_REQUIRED_LESSON
    await assert.rejects(
      () => getPublicLessonDetail("kalkulasi-lot-dan-modal", null, { db: mockDb }),
      (err) => err instanceof UnauthorizedError && err.code === "AUTH_REQUIRED_LESSON"
    );
  });

  it("updateUserLessonProgress runs atomically inside $transaction after lesson is opened and rejects unopened lessons", async () => {
    let usedTransaction = false;
    let moduleProgressUpserted = null;

    const mockTx = {
      learningLessonProgress: {
        upsert: async (args) => ({ id: "lp-1", ...args.create }),
        count: async () => 2,
      },
      learningProgress: {
        upsert: async (args) => {
          moduleProgressUpserted = args;
          return { id: "mp-1", isCompleted: true };
        },
      },
    };

    const unopenedDb = {
      learningLesson: {
        findFirst: async () => ({
          id: "les-2",
          moduleId: "mod-1",
          status: "PUBLISHED",
          module: {
            id: "mod-1",
            courseId: "course-beg",
            isPublished: true,
            lessons: [{ id: "les-1" }, { id: "les-2" }],
          },
        }),
      },
      learningLessonProgress: {
        findUnique: async () => null,
      },
      $transaction: async (cb) => cb(mockTx),
    };

    await assert.rejects(
      () =>
        updateUserLessonProgress(
          "user-1",
          "les-2",
          { status: "COMPLETED", progressPercent: 100 },
          { db: unopenedDb }
        ),
      (err) => err instanceof ForbiddenError && err.code === "LESSON_NOT_OPENED"
    );

    const openedDb = {
      ...unopenedDb,
      learningLessonProgress: {
        findUnique: async () => ({ status: "IN_PROGRESS", completedAt: null }),
      },
      $transaction: async (cb) => {
        usedTransaction = true;
        return cb(mockTx);
      },
    };

    const res = await updateUserLessonProgress(
      "user-1",
      "les-2",
      { status: "COMPLETED", progressPercent: 100 },
      { db: openedDb }
    );

    assert.equal(usedTransaction, true);
    assert.equal(res.isModuleCompleted, true);
    assert.equal(moduleProgressUpserted.update.isCompleted, true);
  });

  it("updateUserModuleProgress rejects manual bulk module completion with 403", async () => {
    await assert.rejects(
      () => updateUserModuleProgress("user-1", "mod-1", { completed: true }),
      (err) =>
        err instanceof ForbiddenError &&
        err.statusCode === 403 &&
        err.code === "MANUAL_MODULE_COMPLETION_DISABLED"
    );
  });

  it("updateUserLearningNote and deleteUserLearningNote reject cross-user IDOR attempts", async () => {
    const mockDb = {
      learningNote: {
        findUnique: async () => ({ id: "note-1", userId: "owner-user" }),
      },
    };

    await assert.rejects(
      () => updateUserLearningNote("attacker-user", "note-1", { content: "hijack" }, { db: mockDb }),
      (err) => err instanceof NotFoundError
    );

    await assert.rejects(
      () => deleteUserLearningNote("attacker-user", "note-1", { db: mockDb }),
      (err) => err instanceof NotFoundError
    );
  });

  it("replaces 'Materi Tanpa Judul' placeholder with parent module title in catalog and detail", async () => {
    const coursesWithUntitled = buildMockCourses();
    coursesWithUntitled[0].modules[0].lessons[0].title = "Materi Tanpa Judul";

    const mockDb = {
      learningCourse: { findMany: async () => coursesWithUntitled },
      learningLessonProgress: { findMany: async () => [] },
      learningProgress: { findMany: async () => [] },
      quizAttempt: { findMany: async () => [] },
      learningLesson: {
        findFirst: async () => ({
          id: "les-1",
          moduleId: "mod-1",
          title: "Materi Tanpa Judul",
          slug: "konsep-saham-dan-bei",
          summary: "",
          estimatedDuration: 4,
          difficultyLevel: "BEGINNER",
          learningObjectives: [],
          keywords: [],
          tags: [],
          references: [],
          contentBlocks: { schemaVersion: 1, blocks: [] },
          contentBody: "Isi",
          status: "PUBLISHED",
          version: 1,
          orderIndex: 1,
          module: {
            id: "mod-1",
            title: "Mengenal Saham BEI dan Satuan Lot",
            slug: "mengenal-saham-bei-dan-satuan-lot",
            level: "BEGINNER",
            isPublished: true,
            courseId: "course-beg",
            course: { id: "course-beg", title: "Pemula", slug: "pemula" },
            lessons: [
              {
                id: "les-1",
                title: "Materi Tanpa Judul",
                slug: "konsep-saham-dan-bei",
                orderIndex: 1,
                estimatedDuration: 4,
              },
            ],
            _count: { quizQuestions: 0 },
          },
        }),
      },
      learningModule: { findFirst: async () => null },
      learningLessonProgress: { findMany: async () => [], findUnique: async () => null },
    };

    const catalog = await getPublicLearningCatalog(null, {}, { db: mockDb });
    assert.equal(
      catalog.courses[0].modules[0].lessons[0].title,
      "Mengenal Saham BEI dan Satuan Lot"
    );

    const detail = await getPublicLessonDetail("konsep-saham-dan-bei", null, { db: mockDb });
    assert.equal(detail.lesson.title, "Mengenal Saham BEI dan Satuan Lot");
    assert.equal(detail.lesson.siblingLessons[0].title, "Mengenal Saham BEI dan Satuan Lot");
  });

  it("getPublicLessonDetail persists IN_PROGRESS study session for authenticated user and preserves COMPLETED status", async () => {
    const upsertCalls = [];
    const lessonRecord = {
      id: "les-1",
      moduleId: "mod-1",
      title: "Konsep Saham",
      slug: "konsep-saham",
      summary: "Ringkasan",
      estimatedDuration: 5,
      difficultyLevel: "BEGINNER",
      learningObjectives: [],
      keywords: [],
      tags: [],
      references: [],
      contentBlocks: { schemaVersion: 1, blocks: [] },
      contentBody: "Isi",
      status: "PUBLISHED",
      version: 1,
      orderIndex: 1,
      module: {
        id: "mod-1",
        title: "Modul 1",
        slug: "modul-1",
        level: "BEGINNER",
        isPublished: true,
        courseId: "course-beg",
        course: { id: "course-beg", title: "Pemula", slug: "pemula" },
        lessons: [],
        _count: { quizQuestions: 0 },
      },
    };

    // Case 1: first open -> creates IN_PROGRESS session
    const firstVisitDb = {
      learningLesson: { findFirst: async () => lessonRecord },
      learningModule: { findFirst: async () => null },
      learningLessonProgress: {
        findUnique: async () => null,
        upsert: async (args) => {
          upsertCalls.push(args);
          return {
            status: args.create.status,
            completedAt: null,
            lastAccessedAt: args.create.lastAccessedAt,
          };
        },
      },
    };

    const firstRes = await getPublicLessonDetail("konsep-saham", "user-1", {
      db: firstVisitDb,
    });
    assert.equal(firstRes.lesson.progressStatus, "IN_PROGRESS");
    assert.ok(firstRes.lesson.lastAccessedAt);
    assert.equal(upsertCalls.length, 1);
    assert.equal(upsertCalls[0].create.status, "IN_PROGRESS");

    // Case 2: already COMPLETED -> updates lastAccessedAt without downgrading COMPLETED
    const completedAt = new Date("2026-01-01T00:00:00Z");
    const repeatVisitDb = {
      learningLesson: { findFirst: async () => lessonRecord },
      learningModule: { findFirst: async () => null },
      learningLessonProgress: {
        findUnique: async () => ({
          status: "COMPLETED",
          progressPercent: 100,
          completedAt,
          startedAt: completedAt,
        }),
        upsert: async (args) => {
          upsertCalls.push(args);
          return {
            status: args.update.status,
            completedAt,
            lastAccessedAt: args.update.lastAccessedAt,
          };
        },
      },
    };

    const repeatRes = await getPublicLessonDetail("konsep-saham", "user-1", {
      db: repeatVisitDb,
    });
    assert.equal(repeatRes.lesson.progressStatus, "COMPLETED");
    assert.equal(repeatRes.lesson.completedAt, completedAt);
  });
});
