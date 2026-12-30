import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  MIN_QUIZ_QUESTIONS_PER_MODULE,
  PASSING_SCORE_THRESHOLD,
  assertModuleUnlockedForUser,
  evaluateCurriculumProgression,
} from "./moduleProgressionService.js";
import {
  getPublicLearningCatalog,
  getPublicLessonDetail,
  updateUserLessonProgress,
} from "./userLearningService.js";
import {
  getModuleQuizForUser,
  submitModuleQuizForUser,
} from "./quizEvaluationService.js";
import { ForbiddenError } from "../utils/appError.js";

const buildThreeLevelCourses = () => [
  {
    id: "course-beg",
    title: "Investasi Saham Pemula",
    slug: "investasi-saham-pemula",
    description: "Dasar pasar modal",
    learningLevel: "BEGINNER",
    learningObjectives: ["Memahami saham & BEI"],
    tags: ["Pemula"],
    orderIndex: 1,
    modules: [
      {
        id: "mod-1",
        courseId: "course-beg",
        submoduleTitle: "Dasar",
        title: "Mengenal Saham dan Satuan Lot",
        slug: "mengenal-saham-dan-satuan-lot",
        level: "BEGINNER",
        summary: "Dasar kepemilikan saham",
        estimatedMinutes: 8,
        orderIndex: 1,
        _count: { quizQuestions: 4 },
        lessons: [
          {
            id: "les-1",
            moduleId: "mod-1",
            title: "Konsep Saham",
            slug: "konsep-saham",
            orderIndex: 1,
            estimatedDuration: 4,
          },
          {
            id: "les-2",
            moduleId: "mod-1",
            title: "Aturan Satuan Lot",
            slug: "aturan-satuan-lot",
            orderIndex: 2,
            estimatedDuration: 4,
          },
        ],
      },
      {
        id: "mod-2",
        courseId: "course-beg",
        submoduleTitle: "Mekanisme",
        title: "Mekanisme Harga dan IHSG",
        slug: "mekanisme-harga-dan-ihsg",
        level: "BEGINNER",
        summary: "Order book dan indeks",
        estimatedMinutes: 8,
        orderIndex: 2,
        _count: { quizQuestions: 0 },
        lessons: [
          {
            id: "les-3",
            moduleId: "mod-2",
            title: "Bid dan Ask di BEI",
            slug: "bid-dan-ask-di-bei",
            orderIndex: 1,
            estimatedDuration: 8,
          },
        ],
      },
    ],
  },
  {
    id: "course-int",
    title: "Analisis Fundamental Menengah",
    slug: "analisis-fundamental-menengah",
    description: "Rasio keuangan",
    learningLevel: "INTERMEDIATE",
    learningObjectives: ["Membaca ROE & PER"],
    tags: ["Menengah"],
    orderIndex: 2,
    modules: [
      {
        id: "mod-3",
        courseId: "course-int",
        submoduleTitle: "Profitabilitas",
        title: "Rasio ROE dan NPM",
        slug: "rasio-roe-dan-npm",
        level: "INTERMEDIATE",
        summary: "Mengukur efisiensi laba",
        estimatedMinutes: 10,
        orderIndex: 1,
        _count: { quizQuestions: 2 },
        lessons: [
          {
            id: "les-4",
            moduleId: "mod-3",
            title: "Menghitung ROE Emiten",
            slug: "menghitung-roe-emiten",
            orderIndex: 1,
            estimatedDuration: 10,
          },
        ],
      },
    ],
  },
  {
    id: "course-adv",
    title: "Strategi Mahir",
    slug: "strategi-mahir",
    description: "Manajemen risiko dan DCA",
    learningLevel: "ADVANCED",
    learningObjectives: ["Evaluasi risiko"],
    tags: ["Mahir"],
    orderIndex: 3,
    modules: [
      {
        id: "mod-4",
        courseId: "course-adv",
        submoduleTitle: "DCA",
        title: "Strategi DCA vs Lump Sum",
        slug: "strategi-dca-vs-lump-sum",
        level: "ADVANCED",
        summary: "Akumulasi rutin",
        estimatedMinutes: 12,
        orderIndex: 1,
        _count: { quizQuestions: 2 },
        lessons: [
          {
            id: "les-5",
            moduleId: "mod-4",
            title: "Simulasi DCA Bulanan",
            slug: "simulasi-dca-bulanan",
            orderIndex: 1,
            estimatedDuration: 12,
          },
        ],
      },
    ],
  },
];

const createCurriculumMockDb = ({
  lessonProgressRows = [],
  moduleProgressRows = [],
  quizAttemptRows = [],
  targetModule = null,
  targetLesson = null,
} = {}) => {
  const createdAttempts = [];
  let lessonUpsertCalled = false;

  return {
    createdAttempts,
    get lessonUpsertCalled() {
      return lessonUpsertCalled;
    },
    learningCourse: {
      findMany: async () => buildThreeLevelCourses(),
    },
    learningLessonProgress: {
      findMany: async () => lessonProgressRows,
      findUnique: async () => null,
      upsert: async (args) => {
        lessonUpsertCalled = true;
        return { id: "lp-1", ...args.create };
      },
    },
    learningProgress: {
      findMany: async () => moduleProgressRows,
    },
    quizAttempt: {
      findMany: async () => quizAttemptRows,
      create: async ({ data }) => {
        const saved = { id: `att-${createdAttempts.length + 1}`, createdAt: new Date(), ...data };
        createdAttempts.push(saved);
        return saved;
      },
    },
    learningLesson: {
      findFirst: async () => targetLesson,
    },
    learningModule: {
      findFirst: async () => null,
      findUnique: async () => targetModule,
      findMany: async () =>
        buildThreeLevelCourses().flatMap((c) =>
          c.modules.map((m) => ({
            slug: m.slug,
            title: m.title,
            level: m.level,
            orderIndex: m.orderIndex,
          }))
        ),
    },
  };
};

describe("moduleProgressionService", () => {
  it("enforces a minimum of 4 quiz questions per module constant", () => {
    assert.equal(MIN_QUIZ_QUESTIONS_PER_MODULE, 4);
  });

  it("locks module 2 when module 1 has incomplete lessons even if quiz score >= 75%", () => {
    const courses = buildThreeLevelCourses();
    const { progressionMap } = evaluateCurriculumProgression(courses, {
      lessonProgressMap: {
        "les-1": { status: "COMPLETED" },
        "les-2": { status: "IN_PROGRESS" },
      },
      quizAttemptMap: { "mod-1": 100 },
      isAuthenticated: true,
    });

    assert.equal(progressionMap.get("mod-1").isUnlocked, true);
    assert.equal(progressionMap.get("mod-1").lessonsCompleted, false);
    assert.equal(progressionMap.get("mod-1").quizPassed, true);
    assert.equal(progressionMap.get("mod-1").isModulePassed, false);

    const mod2 = progressionMap.get("mod-2");
    assert.equal(mod2.isUnlocked, false);
    assert.equal(mod2.prerequisiteModule.id, "mod-1");
    assert.match(mod2.lockReason, /1\/2/);
  });

  it("locks module 2 when module 1 lessons are completed but quiz is unattempted or below 75%", () => {
    const courses = buildThreeLevelCourses();

    // Case 1: unattempted
    const unattempted = evaluateCurriculumProgression(courses, {
      lessonProgressMap: {
        "les-1": { status: "COMPLETED" },
        "les-2": { status: "COMPLETED" },
      },
      quizAttemptMap: {},
      isAuthenticated: true,
    }).progressionMap;

    assert.equal(unattempted.get("mod-1").lessonsCompleted, true);
    assert.equal(unattempted.get("mod-1").quizPassed, false);
    assert.equal(unattempted.get("mod-2").isUnlocked, false);
    assert.match(unattempted.get("mod-2").lockReason, /minimal 75%/);

    // Case 2: score 74.99% (< 75%)
    const belowThreshold = evaluateCurriculumProgression(courses, {
      lessonProgressMap: {
        "les-1": { status: "COMPLETED" },
        "les-2": { status: "COMPLETED" },
      },
      quizAttemptMap: { "mod-1": 74.99 },
      isAuthenticated: true,
    }).progressionMap;

    assert.equal(belowThreshold.get("mod-1").quizPassed, false);
    assert.equal(belowThreshold.get("mod-2").isUnlocked, false);
    assert.match(belowThreshold.get("mod-2").lockReason, /75%/);
  });

  it("unlocks module 2 and propagates no-quiz module 2 to module 3 cleanly", () => {
    const courses = buildThreeLevelCourses();

    // Boundary 75% unlocks module 2
    const step1 = evaluateCurriculumProgression(courses, {
      lessonProgressMap: {
        "les-1": { status: "COMPLETED" },
        "les-2": { status: "COMPLETED" },
      },
      quizAttemptMap: { "mod-1": PASSING_SCORE_THRESHOLD },
      isAuthenticated: true,
    }).progressionMap;

    assert.equal(step1.get("mod-1").isModulePassed, true);
    assert.equal(step1.get("mod-2").isUnlocked, true);
    // Module 2 (0 quiz, 0 lesson done) is not yet passed -> Module 3 (INTERMEDIATE) stays locked
    assert.equal(step1.get("mod-3").isUnlocked, false);
    assert.equal(step1.get("mod-4").isUnlocked, false);

    // Completing module 2 (which has quizCount === 0) unlocks INTERMEDIATE module 3
    const step2 = evaluateCurriculumProgression(courses, {
      lessonProgressMap: {
        "les-1": { status: "COMPLETED" },
        "les-2": { status: "COMPLETED" },
        "les-3": { status: "COMPLETED" },
      },
      quizAttemptMap: { "mod-1": 75 },
      isAuthenticated: true,
    }).progressionMap;

    assert.equal(step2.get("mod-2").quizPassed, true);
    assert.equal(step2.get("mod-2").isModulePassed, true);
    assert.equal(step2.get("mod-3").isUnlocked, true);
    assert.equal(step2.get("mod-4").isUnlocked, false);
  });

  it("assertModuleUnlockedForUser throws ForbiddenError (403 MODULE_LOCKED) with prerequisite details", async () => {
    const mockDb = createCurriculumMockDb({
      lessonProgressRows: [{ lessonId: "les-1", status: "COMPLETED" }],
      quizAttemptRows: [{ moduleId: "mod-1", scorePercentage: 50 }],
    });

    await assert.doesNotReject(() => assertModuleUnlockedForUser(mockDb, "user-1", "mod-1"));

    await assert.rejects(
      () => assertModuleUnlockedForUser(mockDb, "user-1", "mod-2"),
      (err) => {
        assert.equal(err instanceof ForbiddenError, true);
        assert.equal(err.statusCode, 403);
        assert.equal(err.code, "MODULE_LOCKED");
        assert.equal(err.details.prerequisiteModule.id, "mod-1");
        assert.equal(err.details.passingThreshold, 75);
        return true;
      }
    );
  });

  it("getPublicLearningCatalog keeps ADVANCED module locked when filtered by level=ADVANCED", async () => {
    const mockDb = createCurriculumMockDb({
      lessonProgressRows: [],
      quizAttemptRows: [],
    });

    const filtered = await getPublicLearningCatalog("user-1", { level: "ADVANCED" }, { db: mockDb });
    assert.equal(filtered.courses.length, 1);
    assert.equal(filtered.courses[0].learningLevel, "ADVANCED");
    assert.equal(filtered.modules[0].id, "mod-4");
    assert.equal(filtered.modules[0].isUnlocked, false);
    assert.equal(filtered.modules[0].prerequisiteModule.id, "mod-3");
  });

  it("blocks getPublicLessonDetail, updateUserLessonProgress, getModuleQuizForUser, and submitModuleQuizForUser on locked modules", async () => {
    const lockedLesson = {
      id: "les-4",
      moduleId: "mod-3",
      title: "Menghitung ROE Emiten",
      slug: "menghitung-roe-emiten",
      contentBlocks: { schemaVersion: 1, blocks: [] },
      status: "PUBLISHED",
      module: {
        id: "mod-3",
        courseId: "course-int",
        title: "Rasio ROE dan NPM",
        slug: "rasio-roe-dan-npm",
        isPublished: true,
        course: { id: "course-int", title: "Menengah", slug: "menengah" },
        lessons: [{ id: "les-4", title: "Menghitung ROE Emiten", slug: "menghitung-roe-emiten", orderIndex: 1 }],
        _count: { quizQuestions: 1 },
      },
    };
    const lockedModuleQuiz = {
      id: "mod-3",
      title: "Rasio ROE dan NPM",
      slug: "rasio-roe-dan-npm",
      level: "INTERMEDIATE",
      isPublished: true,
      quizQuestions: [
        {
          id: "q-1",
          questionText: "Apa ROE?",
          optionA: "A",
          optionB: "B",
          optionC: "C",
          optionD: "D",
          correctKey: "A",
          explanationText: "Penjelasan",
          indicatorConcept: "ROE",
        },
      ],
    };

    const mockDb = createCurriculumMockDb({
      targetLesson: lockedLesson,
      targetModule: lockedModuleQuiz,
    });

    await assert.rejects(
      () => getPublicLessonDetail("menghitung-roe-emiten", "user-1", { db: mockDb }),
      (err) => err instanceof ForbiddenError && err.code === "MODULE_LOCKED"
    );
    assert.equal(mockDb.lessonUpsertCalled, false);

    await assert.rejects(
      () => updateUserLessonProgress("user-1", "les-4", { status: "COMPLETED" }, { db: mockDb }),
      (err) => err instanceof ForbiddenError && err.code === "MODULE_LOCKED"
    );

    await assert.rejects(
      () => getModuleQuizForUser("mod-3", "user-1", { db: mockDb }),
      (err) => err instanceof ForbiddenError && err.code === "MODULE_LOCKED"
    );

    await assert.rejects(
      () => submitModuleQuizForUser("user-1", "mod-3", [{ questionId: "q-1", selectedKey: "A" }], { db: mockDb, env: {} }),
      (err) => err instanceof ForbiddenError && err.code === "MODULE_LOCKED"
    );
  });

  it("blocks quiz access and submission until all module lessons are completed, then unlocks next module upon passing", async () => {
    const mod1Quiz = {
      id: "mod-1",
      title: "Mengenal Saham dan Satuan Lot",
      slug: "mengenal-saham-dan-satuan-lot",
      level: "BEGINNER",
      isPublished: true,
      quizQuestions: [
        {
          id: "q-1",
          questionText: "Lot?",
          optionA: "100",
          optionB: "50",
          optionC: "10",
          optionD: "1000",
          correctKey: "A",
          explanationText: "1 lot = 100 lembar",
          indicatorConcept: "Lot",
        },
      ],
    };

    // Case A: only 1/2 lessons completed -> BOTH getModuleQuizForUser and submitModuleQuizForUser MUST reject
    const incompleteLessonsDb = createCurriculumMockDb({
      lessonProgressRows: [{ lessonId: "les-1", status: "COMPLETED" }],
      quizAttemptRows: [],
      targetModule: mod1Quiz,
    });

    await assert.rejects(
      () => getModuleQuizForUser("mod-1", "user-1", { db: incompleteLessonsDb }),
      (err) => {
        assert.equal(err instanceof ForbiddenError, true);
        assert.equal(err.code, "QUIZ_LOCKED_LESSONS_INCOMPLETE");
        assert.equal(err.details.completedLessonsCount, 1);
        assert.equal(err.details.totalLessonsCount, 2);
        assert.equal(err.details.firstIncompleteLessonSlug, "aturan-satuan-lot");
        return true;
      }
    );

    await assert.rejects(
      () =>
        submitModuleQuizForUser(
          "user-1",
          "mod-1",
          [{ questionId: "q-1", selectedKey: "A" }],
          { db: incompleteLessonsDb, env: {} }
        ),
      (err) => err instanceof ForbiddenError && err.code === "QUIZ_LOCKED_LESSONS_INCOMPLETE"
    );
    assert.equal(incompleteLessonsDb.createdAttempts.length, 0);

    // Case B: all 2/2 lessons completed AND quiz 100% passed -> succeeds and nextModuleUnlocked MUST be true
    const completeDb = createCurriculumMockDb({
      lessonProgressRows: [
        { lessonId: "les-1", status: "COMPLETED" },
        { lessonId: "les-2", status: "COMPLETED" },
      ],
      quizAttemptRows: [{ moduleId: "mod-1", scorePercentage: 100 }],
      targetModule: mod1Quiz,
    });

    const quizFetch = await getModuleQuizForUser("mod-1", "user-1", { db: completeDb });
    assert.equal(quizFetch.questions.length, 1);

    const resUnlocked = await submitModuleQuizForUser(
      "user-1",
      "mod-1",
      [{ questionId: "q-1", selectedKey: "A" }],
      { db: completeDb, env: {} }
    );
    assert.equal(resUnlocked.passed, true);
    assert.equal(resUnlocked.currentModuleLessonsCompleted, true);
    assert.equal(resUnlocked.nextModuleUnlocked, true);
    assert.equal(resUnlocked.nextModule.id, "mod-2");
  });
});
