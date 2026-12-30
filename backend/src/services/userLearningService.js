import prisma from "../lib/prisma.js";
import {
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from "../utils/appError.js";
import { sanitizeText } from "../utils/textSanitizer.js";
import {
  sanitizeHttpUrl,
  sanitizeImageUrl,
  sanitizeReferences,
} from "../utils/urlSanitizer.js";
import {
  PASSING_SCORE_THRESHOLD,
  assertModuleUnlockedForUser,
  evaluateCurriculumProgression,
  sortCoursesByCurriculumOrder,
} from "./moduleProgressionService.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

const resolveDisplayTitle = (rawTitle, fallbackTitle) => {
  const trimmed = String(rawTitle || "").trim();
  if (!trimmed || trimmed.toLowerCase() === "materi tanpa judul") {
    return String(fallbackTitle || "").trim() || "Materi Pembelajaran";
  }
  return trimmed;
};

const sanitizeContentBlocksForReader = (rawBlocks) => {
  if (!rawBlocks || typeof rawBlocks !== "object") {
    return { schemaVersion: 1, blocks: [] };
  }
  const blocks = Array.isArray(rawBlocks.blocks) ? rawBlocks.blocks : [];
  return {
    schemaVersion: rawBlocks.schemaVersion || 1,
    ...(rawBlocks.meta && typeof rawBlocks.meta === "object"
      ? { meta: rawBlocks.meta }
      : {}),
    blocks: blocks.map((block) => {
      if (!block || typeof block !== "object") return block;
      if (block.type === "image") {
        return { ...block, url: sanitizeImageUrl(block.url) };
      }
      if (block.type === "video" || block.type === "attachment") {
        return { ...block, url: sanitizeHttpUrl(block.url) };
      }
      return block;
    }),
  };
};

/**
 * Menentukan daftar ID lesson yang terbuka sebagai Pratinjau Gratis tanpa login:
 * tepat 1 lesson pertama dari modul pertama pada setiap tingkat (BEGINNER, INTERMEDIATE, ADVANCED).
 */
export const computeFreePreviewLessonIds = (sortedCourses = []) => {
  const previewIds = new Set();
  const seenLevels = new Set();

  for (const course of sortedCourses || []) {
    const level = course?.learningLevel || course?.level || "BEGINNER";
    if (seenLevels.has(level)) continue;

    const firstModuleWithLesson = (course?.modules || []).find(
      (mod) => Array.isArray(mod?.lessons) && mod.lessons.length > 0
    );
    const firstLesson = firstModuleWithLesson?.lessons?.[0];
    if (firstLesson?.id) {
      previewIds.add(firstLesson.id);
      seenLevels.add(level);
    }
  }

  return previewIds;
};

const isLessonEligibleForGuestPreview = async (db, lesson) => {
  if (!lesson?.id) return false;

  if (typeof db?.learningCourse?.findMany === "function") {
    const courses = await db.learningCourse.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        learningLevel: true,
        orderIndex: true,
        createdAt: true,
        modules: {
          where: { isPublished: true },
          orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
          select: {
            id: true,
            orderIndex: true,
            createdAt: true,
            lessons: {
              where: { status: "PUBLISHED" },
              orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
              select: { id: true, orderIndex: true },
            },
          },
        },
      },
    });
    const sorted = sortCoursesByCurriculumOrder(courses);
    return computeFreePreviewLessonIds(sorted).has(lesson.id);
  }

  // Fallback untuk mock unit test minimal tanpa learningCourse.findMany
  const firstSiblingId = lesson.module?.lessons?.[0]?.id;
  return (
    lesson.id === firstSiblingId &&
    Number(lesson.orderIndex || 1) === 1 &&
    Number(lesson.module?.orderIndex || 1) === 1
  );
};

const formatLessonDetail = (lesson, mod = null, course = null) => ({
  id: lesson.id,
  moduleId: lesson.moduleId,
  moduleTitle: mod?.title || "",
  moduleSlug: mod?.slug || "",
  courseId: course?.id || mod?.courseId || null,
  courseTitle: course?.title || "",
  courseSlug: course?.slug || "",
  submoduleTitle: lesson.submoduleTitle || mod?.submoduleTitle || "",
  title: resolveDisplayTitle(lesson.title, mod?.title),
  slug: lesson.slug,
  summary: lesson.summary || "",
  estimatedDuration: lesson.estimatedDuration || mod?.estimatedMinutes || 5,
  estimatedMinutes: lesson.estimatedDuration || mod?.estimatedMinutes || 5,
  difficultyLevel: lesson.difficultyLevel || mod?.level || "BEGINNER",
  level: lesson.difficultyLevel || mod?.level || "BEGINNER",
  learningObjectives: Array.isArray(lesson.learningObjectives)
    ? lesson.learningObjectives
    : [],
  keywords: Array.isArray(lesson.keywords) ? lesson.keywords : [],
  tags: Array.isArray(lesson.tags) ? lesson.tags : [],
  references: sanitizeReferences(lesson.references),
  contentBlocks: sanitizeContentBlocksForReader(lesson.contentBlocks),
  contentBody: lesson.contentBody || "",
  plainTextContent: lesson.plainTextContent || "",
  accessLevel: lesson.accessLevel || "PUBLIC",
  status: lesson.status,
  isPublished: lesson.status === "PUBLISHED",
  version: lesson.version || 1,
  orderIndex: lesson.orderIndex || 1,
  publishedAt: lesson.publishedAt,
  createdAt: lesson.createdAt,
  updatedAt: lesson.updatedAt,
});

const loadUserProgressMaps = async (db, userId) => {
  const lessonProgressMap = {};
  const moduleProgressMap = {};
  const quizAttemptMap = {};

  if (!userId) {
    return { lessonProgressMap, moduleProgressMap, quizAttemptMap };
  }

  const [lessonProgs, modProgs, quizAttempts] = await Promise.all([
    db.learningLessonProgress.findMany({
      where: { userId },
      select: {
        lessonId: true,
        status: true,
        progressPercent: true,
        completedAt: true,
        lastAccessedAt: true,
      },
    }),
    db.learningProgress.findMany({
      where: { userId },
      select: {
        moduleId: true,
        isCompleted: true,
        completedAt: true,
      },
    }),
    db.quizAttempt.findMany({
      where: { userId },
      orderBy: { scorePercentage: "desc" },
      take: 500,
      select: {
        moduleId: true,
        scorePercentage: true,
      },
    }),
  ]);

  for (const lp of lessonProgs) {
    lessonProgressMap[lp.lessonId] = lp;
  }
  for (const mp of modProgs) {
    moduleProgressMap[mp.moduleId] = mp;
  }
  for (const qa of quizAttempts) {
    const score = Number(qa.scorePercentage);
    if (quizAttemptMap[qa.moduleId] === undefined || score > quizAttemptMap[qa.moduleId]) {
      quizAttemptMap[qa.moduleId] = score;
    }
  }

  return { lessonProgressMap, moduleProgressMap, quizAttemptMap };
};

const createEmptyLevelsSummary = () => {
  const summary = {};
  for (const lvl of LEVELS) {
    summary[lvl] = {
      level: lvl,
      totalModules: 0,
      completedModules: 0,
      totalLessons: 0,
      completedLessons: 0,
      progressPercent: 0,
    };
  }
  return summary;
};

/**
 * Ambil katalog pembelajaran terstruktur (Courses -> Modules -> Lessons)
 * Menggunakan narrow `select` agar list payload tidak memuat JSONB contentBlocks/contentChunks yang berat.
 */
export const getPublicLearningCatalog = async (
  userId = null,
  filters = {},
  { db = prisma } = {}
) => {
  const levelFilter = LEVELS.includes(filters?.level) ? filters.level : null;
  const searchQuery = String(filters?.search || "")
    .trim()
    .toLowerCase();

  const courses = await db.learningCourse.findMany({
    where: {
      status: "PUBLISHED",
    },
    orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      title: true,
      slug: true,
      description: true,
      learningLevel: true,
      learningObjectives: true,
      tags: true,
      orderIndex: true,
      modules: {
        where: { isPublished: true },
        orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
        select: {
          id: true,
          courseId: true,
          submoduleTitle: true,
          title: true,
          slug: true,
          level: true,
          summary: true,
          estimatedMinutes: true,
          orderIndex: true,
          _count: {
            select: { quizQuestions: true },
          },
          lessons: {
            where: { status: "PUBLISHED" },
            orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
            select: {
              id: true,
              moduleId: true,
              submoduleTitle: true,
              title: true,
              slug: true,
              summary: true,
              estimatedDuration: true,
              difficultyLevel: true,
              learningObjectives: true,
              keywords: true,
              orderIndex: true,
              version: true,
            },
          },
        },
      },
    },
  });

  const { lessonProgressMap, moduleProgressMap, quizAttemptMap } =
    await loadUserProgressMaps(db, userId);

  const sortedCourses = sortCoursesByCurriculumOrder(courses);
  const freePreviewLessonIds = computeFreePreviewLessonIds(sortedCourses);
  const { progressionMap } = evaluateCurriculumProgression(sortedCourses, {
    lessonProgressMap,
    moduleProgressMap,
    quizAttemptMap,
    isAuthenticated: Boolean(userId),
  });

  const activeCourses = levelFilter
    ? sortedCourses.filter((c) => (c.learningLevel || c.level) === levelFilter)
    : sortedCourses;

  const levelsSummary = createEmptyLevelsSummary();
  let globalTotalLessons = 0;
  let globalCompletedLessons = 0;
  let globalTotalModules = 0;
  let globalCompletedModules = 0;
  const flatModules = [];

  const formattedCourses = activeCourses.map((course) => {
    let courseTotalLessons = 0;
    let courseCompletedLessons = 0;

    const modules = (course.modules || [])
      .map((mod) => {
        const modLevel = mod.level || course.learningLevel || "BEGINNER";
        const modCompletedExplicit = Boolean(moduleProgressMap[mod.id]?.isCompleted);
        const modCompletedAt = moduleProgressMap[mod.id]?.completedAt || null;

        const lessons = (mod.lessons || []).map((les) => {
          const lp = lessonProgressMap[les.id];
          const status = lp?.status || (modCompletedExplicit ? "COMPLETED" : "NOT_STARTED");
          const isDone = status === "COMPLETED";

          courseTotalLessons += 1;
          globalTotalLessons += 1;
          if (levelsSummary[modLevel]) {
            levelsSummary[modLevel].totalLessons += 1;
          }

          if (isDone) {
            courseCompletedLessons += 1;
            globalCompletedLessons += 1;
            if (levelsSummary[modLevel]) {
              levelsSummary[modLevel].completedLessons += 1;
            }
          }

          return {
            id: les.id,
            moduleId: mod.id,
            courseId: course.id,
            submoduleTitle: les.submoduleTitle || mod.submoduleTitle || "Materi",
            title: resolveDisplayTitle(les.title, mod.title),
            slug: les.slug,
            summary: les.summary || "",
            estimatedDuration: les.estimatedDuration || mod.estimatedMinutes || 5,
            estimatedMinutes: les.estimatedDuration || mod.estimatedMinutes || 5,
            difficultyLevel: les.difficultyLevel || modLevel,
            level: les.difficultyLevel || modLevel,
            learningObjectives: Array.isArray(les.learningObjectives)
              ? les.learningObjectives
              : [],
            keywords: Array.isArray(les.keywords) ? les.keywords : [],
            version: les.version || 1,
            orderIndex: les.orderIndex || 1,
            isFreePreview: freePreviewLessonIds.has(les.id),
            progressStatus: status,
            completedAt: lp?.completedAt || null,
            lastAccessedAt: lp?.lastAccessedAt || null,
          };
        });

        const isModuleCompleted =
          modCompletedExplicit ||
          (lessons.length > 0 && lessons.every((l) => l.progressStatus === "COMPLETED"));

        globalTotalModules += 1;
        if (levelsSummary[modLevel]) {
          levelsSummary[modLevel].totalModules += 1;
        }
        if (isModuleCompleted) {
          globalCompletedModules += 1;
          if (levelsSummary[modLevel]) {
            levelsSummary[modLevel].completedModules += 1;
          }
        }

        const completedCountInMod = lessons.filter(
          (l) => l.progressStatus === "COMPLETED"
        ).length;
        const modProgressPercent =
          lessons.length > 0
            ? Math.round((completedCountInMod / lessons.length) * 100)
            : isModuleCompleted
              ? 100
              : 0;

        const prog = progressionMap.get(mod.id);
        const quizCount = mod._count?.quizQuestions ?? 0;

        const formattedModule = {
          id: mod.id,
          courseId: course.id,
          courseTitle: course.title,
          courseSlug: course.slug,
          submoduleTitle: mod.submoduleTitle || "Modul Pembelajaran",
          title: mod.title,
          slug: mod.slug,
          level: modLevel,
          summary: mod.summary || "",
          estimatedMinutes: mod.estimatedMinutes || 5,
          orderIndex: mod.orderIndex || 1,
          quizCount,
          bestQuizScore: quizAttemptMap[mod.id] ?? null,
          passingThreshold: PASSING_SCORE_THRESHOLD,
          lessonsCompleted: prog?.lessonsCompleted ?? isModuleCompleted,
          isQuizUnlocked: prog?.isQuizUnlocked ?? (isModuleCompleted && quizCount > 0),
          firstIncompleteLessonSlug: prog?.firstIncompleteLessonSlug ?? null,
          quizPassed: prog?.quizPassed ?? quizCount === 0,
          isModulePassed: prog?.isModulePassed ?? false,
          isUnlocked: prog ? prog.isUnlocked : true,
          hasFreePreview: lessons.some((l) => l.isFreePreview),
          lockReason: prog?.lockReason ?? null,
          prerequisiteModule: prog?.prerequisiteModule ?? null,
          isCompleted: isModuleCompleted,
          completedAt: modCompletedAt,
          completedLessonsCount: completedCountInMod,
          totalLessonsCount: lessons.length,
          progressPercent: modProgressPercent,
          lessons,
        };

        const matchesSearch =
          !searchQuery ||
          mod.title.toLowerCase().includes(searchQuery) ||
          (mod.summary || "").toLowerCase().includes(searchQuery) ||
          (mod.submoduleTitle || "").toLowerCase().includes(searchQuery) ||
          course.title.toLowerCase().includes(searchQuery) ||
          lessons.some((l) => l.title.toLowerCase().includes(searchQuery));

        if (matchesSearch) {
          flatModules.push(formattedModule);
        }

        return matchesSearch ? formattedModule : null;
      })
      .filter(Boolean);

    const progressPercent =
      courseTotalLessons > 0
        ? Math.round((courseCompletedLessons / courseTotalLessons) * 100)
        : 0;

    return {
      id: course.id,
      title: course.title,
      slug: course.slug,
      description: course.description || "",
      learningLevel: course.learningLevel,
      level: course.learningLevel,
      learningObjectives: Array.isArray(course.learningObjectives)
        ? course.learningObjectives
        : [],
      tags: Array.isArray(course.tags) ? course.tags : [],
      orderIndex: course.orderIndex,
      totalLessons: courseTotalLessons,
      completedLessons: courseCompletedLessons,
      progressPercent,
      modules,
    };
  });

  for (const lvl of LEVELS) {
    const s = levelsSummary[lvl];
    s.progressPercent =
      s.totalLessons > 0
        ? Math.round((s.completedLessons / s.totalLessons) * 100)
        : 0;
  }

  return {
    courses: formattedCourses,
    modules: flatModules,
    levelsSummary,
    overallProgress: {
      totalLessons: globalTotalLessons,
      completedLessons: globalCompletedLessons,
      totalModules: globalTotalModules,
      completedModules: globalCompletedModules,
      progressPercent:
        globalTotalLessons > 0
          ? Math.round((globalCompletedLessons / globalTotalLessons) * 100)
          : 0,
    },
  };
};

/**
 * Ambil katalog modul 3 tingkat dengan paginasi terikat (GET /api/learning/modules)
 */
export const getPublishedModulesCatalog = async (
  userId = null,
  { level, search, page = 1, limit = 50 } = {},
  { db = prisma } = {}
) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(100, Math.max(1, Number(limit) || 50));

  const catalog = await getPublicLearningCatalog(
    userId,
    { level, search },
    { db }
  );

  const total = catalog.modules.length;
  const totalPages = Math.max(1, Math.ceil(total / safeLimit));
  const offset = (safePage - 1) * safeLimit;
  const paginatedModules = catalog.modules.slice(offset, offset + safeLimit);

  return {
    modules: paginatedModules,
    levelsSummary: catalog.levelsSummary,
    overallProgress: catalog.overallProgress,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages,
    },
  };
};

/**
 * Ambil detail 1 materi yang dipublikasikan (berdasarkan ID/Slug lesson atau slug modul)
 */
export const getPublicLessonDetail = async (
  idOrSlug,
  userId = null,
  { db = prisma } = {}
) => {
  const isUuid = UUID_REGEX.test(idOrSlug);

  let lesson = await db.learningLesson.findFirst({
    where: {
      ...(isUuid ? { id: idOrSlug } : { slug: idOrSlug }),
      status: "PUBLISHED",
    },
    include: {
      module: {
        include: {
          course: true,
          lessons: {
            where: { status: "PUBLISHED" },
            orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
            select: {
              id: true,
              title: true,
              slug: true,
              orderIndex: true,
              estimatedDuration: true,
            },
          },
          _count: { select: { quizQuestions: true } },
        },
      },
    },
  });

  // Fallback jika user membuka /learn/:moduleSlug
  if (!lesson && typeof db.learningModule?.findFirst === "function") {
    const fallbackModule = await db.learningModule.findFirst({
      where: {
        ...(isUuid ? { id: idOrSlug } : { slug: idOrSlug }),
        isPublished: true,
      },
      include: {
        course: true,
        lessons: {
          where: { status: "PUBLISHED" },
          orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
        },
        _count: { select: { quizQuestions: true } },
      },
    });

    if (fallbackModule && fallbackModule.lessons?.length > 0) {
      const first = fallbackModule.lessons[0];
      lesson = {
        ...first,
        module: {
          ...fallbackModule,
          lessons: fallbackModule.lessons.map((l) => ({
            id: l.id,
            title: l.title,
            slug: l.slug,
            orderIndex: l.orderIndex,
            estimatedDuration: l.estimatedDuration,
          })),
        },
      };
    }
  }

  if (!lesson || !lesson.module?.isPublished) {
    throw new NotFoundError(
      "Materi pembelajaran tidak ditemukan atau belum dipublikasikan."
    );
  }

  const isFreePreview = await isLessonEligibleForGuestPreview(db, lesson);

  if (!userId && !isFreePreview) {
    throw new UnauthorizedError(
      "Masuk akun untuk mengakses materi ini secara penuh dan menyimpan progres belajar Anda.",
      "AUTH_REQUIRED_LESSON",
      {
        lessonSlug: lesson.slug,
        moduleTitle: lesson.module.title,
      }
    );
  }

  const moduleProgression = userId
    ? await assertModuleUnlockedForUser(db, userId, lesson.moduleId)
    : null;

  let progress = null;
  if (userId) {
    const existingProgress = await db.learningLessonProgress.findUnique({
      where: {
        userId_lessonId: {
          userId,
          lessonId: lesson.id,
        },
      },
    });

    const now = new Date();
    if (typeof db.learningLessonProgress?.upsert === "function") {
      if (!existingProgress) {
        progress = await db.learningLessonProgress.upsert({
          where: {
            userId_lessonId: {
              userId,
              lessonId: lesson.id,
            },
          },
          update: {
            lastAccessedAt: now,
          },
          create: {
            userId,
            courseId: lesson.module.courseId,
            moduleId: lesson.moduleId,
            lessonId: lesson.id,
            status: "IN_PROGRESS",
            progressPercent: 10,
            startedAt: now,
            lastAccessedAt: now,
          },
        });
      } else {
        const preservedStatus = existingProgress.status || "IN_PROGRESS";
        progress = await db.learningLessonProgress.upsert({
          where: {
            userId_lessonId: {
              userId,
              lessonId: lesson.id,
            },
          },
          update: {
            status: preservedStatus,
            lastAccessedAt: now,
          },
          create: {
            userId,
            courseId: lesson.module.courseId,
            moduleId: lesson.moduleId,
            lessonId: lesson.id,
            status: preservedStatus,
            progressPercent: existingProgress.progressPercent ?? 10,
            startedAt: existingProgress.startedAt || now,
            completedAt: existingProgress.completedAt || null,
            lastAccessedAt: now,
          },
        });
      }
    } else {
      progress = existingProgress;
    }
  }

  return {
    lesson: {
      ...formatLessonDetail(lesson, lesson.module, lesson.module.course),
      quizCount: lesson.module._count?.quizQuestions ?? 0,
      isFreePreview,
      isGuestPreview: !userId && isFreePreview,
      progressStatus: progress?.status || (userId ? "IN_PROGRESS" : "NOT_STARTED"),
      completedAt: progress?.completedAt || null,
      lastAccessedAt: progress?.lastAccessedAt || null,
      ...(moduleProgression ? { moduleProgression } : {}),
      siblingLessons: Array.isArray(lesson.module.lessons)
        ? lesson.module.lessons.map((sib) => ({
            ...sib,
            title: resolveDisplayTitle(sib.title, lesson.module.title),
          }))
        : [],
    },
  };
};

/**
 * Ambil detail 1 modul terbit beserta materi-materinya (GET /api/learning/modules/:idOrSlug)
 */
export const getPublicModuleDetail = async (
  idOrSlug,
  userId = null,
  { db = prisma } = {}
) => {
  const isUuid = UUID_REGEX.test(idOrSlug);

  const mod = await db.learningModule.findFirst({
    where: {
      ...(isUuid ? { id: idOrSlug } : { slug: idOrSlug }),
      isPublished: true,
    },
    include: {
      course: true,
      lessons: {
        where: { status: "PUBLISHED" },
        orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
      },
      _count: { select: { quizQuestions: true } },
    },
  });

  if (!mod) {
    throw new NotFoundError("Modul pembelajaran tidak ditemukan atau belum dipublikasikan.");
  }

  const moduleProgression = await assertModuleUnlockedForUser(db, userId, mod.id);

  let modProgress = null;
  const lessonProgMap = {};
  if (userId) {
    const [mp, lps] = await Promise.all([
      db.learningProgress.findUnique({
        where: { userId_moduleId: { userId, moduleId: mod.id } },
      }),
      db.learningLessonProgress.findMany({
        where: { userId, moduleId: mod.id },
      }),
    ]);
    modProgress = mp;
    for (const lp of lps) {
      lessonProgMap[lp.lessonId] = lp;
    }
  }

  const formattedLessons = mod.lessons.map((les) => {
    const lp = lessonProgMap[les.id];
    const progressStatus =
      lp?.status || (modProgress?.isCompleted ? "COMPLETED" : "NOT_STARTED");
    return {
      ...formatLessonDetail(les, mod, mod.course),
      progressStatus,
      completedAt: lp?.completedAt || null,
    };
  });

  const isCompleted =
    Boolean(modProgress?.isCompleted) ||
    (formattedLessons.length > 0 &&
      formattedLessons.every((l) => l.progressStatus === "COMPLETED"));

  return {
    module: {
      id: mod.id,
      courseId: mod.courseId,
      courseTitle: mod.course?.title || "",
      courseSlug: mod.course?.slug || "",
      submoduleTitle: mod.submoduleTitle || "Modul Pembelajaran",
      title: mod.title,
      slug: mod.slug,
      level: mod.level,
      summary: mod.summary || "",
      estimatedMinutes: mod.estimatedMinutes || 5,
      orderIndex: mod.orderIndex || 1,
      quizCount: mod._count?.quizQuestions ?? 0,
      isCompleted,
      completedAt: modProgress?.completedAt || null,
      ...(moduleProgression ? { moduleProgression } : {}),
      lessons: formattedLessons,
    },
  };
};

/**
 * Catat progres belajar pengguna per lesson secara atomik di $transaction (KF-03)
 * Status baca independen dari nilai kuis evaluasi.
 */
export const updateUserLessonProgress = async (
  userId,
  lessonId,
  { status = "COMPLETED", progressPercent = 100 } = {},
  { db = prisma } = {}
) => {
  const lesson = await db.learningLesson.findFirst({
    where: { id: lessonId, status: "PUBLISHED" },
    include: {
      module: {
        include: {
          lessons: {
            where: { status: "PUBLISHED" },
            select: { id: true },
          },
        },
      },
    },
  });

  if (!lesson || !lesson.module?.isPublished) {
    throw new NotFoundError("Materi pembelajaran tidak ditemukan.");
  }

  await assertModuleUnlockedForUser(db, userId, lesson.moduleId);

  const normalizedStatus = ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"].includes(status)
    ? status
    : "COMPLETED";

  const existingProgress =
    typeof db.learningLessonProgress?.findUnique === "function"
      ? await db.learningLessonProgress.findUnique({
          where: {
            userId_lessonId: {
              userId,
              lessonId: lesson.id,
            },
          },
          select: { status: true, completedAt: true },
        })
      : null;

  // Pastikan pengguna telah membuka materi terlebih dahulu sebelum menyelesaikannya
  if (
    normalizedStatus === "COMPLETED" &&
    typeof db.learningLessonProgress?.findUnique === "function" &&
    !existingProgress
  ) {
    throw new ForbiddenError(
      "Buka dan baca materi terlebih dahulu sebelum menyelesaikannya.",
      { lessonId: lesson.id },
      "LESSON_NOT_OPENED"
    );
  }

  // Status COMPLETED bersifat permanen (tidak dapat diturunkan secara manual)
  const finalStatus =
    existingProgress?.status === "COMPLETED" ? "COMPLETED" : normalizedStatus;
  const normalizedPercent =
    finalStatus === "COMPLETED"
      ? 100
      : finalStatus === "NOT_STARTED"
        ? 0
        : Math.min(99, Math.max(1, Number(progressPercent || 50)));

  const now = new Date();
  const completedAtValue =
    finalStatus === "COMPLETED" ? existingProgress?.completedAt || now : null;
  const publishedLessonIds = lesson.module.lessons.map((l) => l.id);
  const totalLessonsInModule = publishedLessonIds.length || 1;

  return db.$transaction(async (tx) => {
    const lessonProgress = await tx.learningLessonProgress.upsert({
      where: {
        userId_lessonId: {
          userId,
          lessonId: lesson.id,
        },
      },
      update: {
        status: finalStatus,
        progressPercent: normalizedPercent,
        completedAt: completedAtValue,
        lastAccessedAt: now,
      },
      create: {
        userId,
        courseId: lesson.module.courseId,
        moduleId: lesson.moduleId,
        lessonId: lesson.id,
        status: finalStatus,
        progressPercent: normalizedPercent,
        startedAt: now,
        completedAt: completedAtValue,
        lastAccessedAt: now,
      },
    });

    const completedLessonsInModule = await tx.learningLessonProgress.count({
      where: {
        userId,
        moduleId: lesson.moduleId,
        lessonId: { in: publishedLessonIds },
        status: "COMPLETED",
      },
    });

    const isModuleCompleted = completedLessonsInModule >= totalLessonsInModule;

    await tx.learningProgress.upsert({
      where: {
        userId_moduleId: {
          userId,
          moduleId: lesson.moduleId,
        },
      },
      update: {
        isCompleted: isModuleCompleted,
        completedAt: isModuleCompleted ? now : null,
      },
      create: {
        userId,
        moduleId: lesson.moduleId,
        isCompleted: isModuleCompleted,
        completedAt: isModuleCompleted ? now : null,
      },
    });

    return {
      lessonProgress,
      isModuleCompleted,
      completedLessonsInModule,
      totalLessonsInModule,
    };
  });
};

/**
 * Penandaan selesai massal pada modul dinonaktifkan agar pengguna wajib membuka,
 * membaca sampai akhir halaman, dan mengisi uji pemahaman singkat pada tiap materi.
 */
export const updateUserModuleProgress = async (
  _userId,
  moduleId
) => {
  throw new ForbiddenError(
    "Fitur tandai selesai manual pada modul tidak diizinkan. Buka dan selesaikan setiap materi hingga akhir halaman.",
    { moduleId },
    "MANUAL_MODULE_COMPLETION_DISABLED"
  );
};

// ============================================================================
// CATATAN BELAJAR PENGGUNA (Study Notes - Anti-IDOR userId Ownership)
// ============================================================================

export const getUserLearningNotes = async (
  userId,
  lessonIdOrOptions = null,
  { db = prisma } = {}
) => {
  const isOptionsObj =
    lessonIdOrOptions && typeof lessonIdOrOptions === "object";
  const lessonId = isOptionsObj
    ? lessonIdOrOptions.lessonId || null
    : lessonIdOrOptions || null;
  const rawLimit = isOptionsObj ? lessonIdOrOptions.limit : 50;
  const safeLimit = Math.min(100, Math.max(1, Number(rawLimit) || 50));

  const where = { userId };
  if (lessonId) where.lessonId = lessonId;

  return db.learningNote.findMany({
    where,
    include: {
      lesson: { select: { id: true, title: true, slug: true } },
    },
    orderBy: { updatedAt: "desc" },
    take: safeLimit,
  });
};

export const createUserLearningNote = async (
  userId,
  { lessonId, title, content },
  { db = prisma } = {}
) => {
  const lesson = await db.learningLesson.findUnique({
    where: { id: lessonId },
    select: { id: true, moduleId: true, title: true },
  });
  if (!lesson) {
    throw new NotFoundError("Materi terkait catatan tidak ditemukan.");
  }

  const trimmedContent = sanitizeText(content || "");
  if (!trimmedContent) {
    throw new ValidationError("Isi catatan belajar tidak boleh kosong.");
  }

  return db.learningNote.create({
    data: {
      userId,
      lessonId,
      moduleId: lesson.moduleId,
      title: sanitizeText(title || lesson.title),
      content: trimmedContent,
    },
    include: {
      lesson: { select: { id: true, title: true, slug: true } },
    },
  });
};

export const updateUserLearningNote = async (
  userId,
  noteId,
  { title, content },
  { db = prisma } = {}
) => {
  const existing = await db.learningNote.findUnique({ where: { id: noteId } });
  if (!existing || existing.userId !== userId) {
    throw new NotFoundError("Catatan belajar tidak ditemukan.");
  }

  return db.learningNote.update({
    where: { id: noteId },
    data: {
      ...(title !== undefined ? { title: sanitizeText(title) } : {}),
      ...(content !== undefined ? { content: sanitizeText(content) } : {}),
    },
    include: {
      lesson: { select: { id: true, title: true, slug: true } },
    },
  });
};

export const deleteUserLearningNote = async (
  userId,
  noteId,
  { db = prisma } = {}
) => {
  const existing = await db.learningNote.findUnique({ where: { id: noteId } });
  if (!existing || existing.userId !== userId) {
    throw new NotFoundError("Catatan belajar tidak ditemukan.");
  }

  await db.learningNote.delete({ where: { id: noteId } });
  return { id: noteId };
};
