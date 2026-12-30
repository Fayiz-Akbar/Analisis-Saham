import prisma from "../lib/prisma.js";
import { ForbiddenError } from "../utils/appError.js";

export const PASSING_SCORE_THRESHOLD = 75;
export const MIN_QUIZ_QUESTIONS_PER_MODULE = 4;
export const LEVEL_ORDER = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];
export const LEVEL_RANK = {
  BEGINNER: 0,
  INTERMEDIATE: 1,
  ADVANCED: 2,
};

export const sortCoursesByCurriculumOrder = (courses = []) =>
  [...(courses || [])].sort((a, b) => {
    const rankA = LEVEL_RANK[a?.learningLevel || a?.level] ?? 99;
    const rankB = LEVEL_RANK[b?.learningLevel || b?.level] ?? 99;
    if (rankA !== rankB) return rankA - rankB;

    const orderDiff = (a?.orderIndex ?? 1) - (b?.orderIndex ?? 1);
    if (orderDiff !== 0) return orderDiff;

    const timeA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
    return timeA - timeB;
  });

export const buildModuleLockReason = (prereq) => {
  if (!prereq) return null;

  const missingLessons = !prereq.lessonsCompleted;
  const missingQuiz = prereq.quizCount > 0 && !prereq.quizPassed;

  if (missingLessons && missingQuiz) {
    return `Selesaikan seluruh materi (${prereq.completedLessonsCount}/${prereq.totalLessonsCount}) dan lulus kuis minimal ${PASSING_SCORE_THRESHOLD}% pada modul "${prereq.title}" terlebih dahulu.`;
  }
  if (missingLessons) {
    return `Selesaikan seluruh materi (${prereq.completedLessonsCount}/${prereq.totalLessonsCount}) pada modul "${prereq.title}" terlebih dahulu.`;
  }
  if (missingQuiz) {
    if (prereq.bestQuizScore === null || prereq.bestQuizScore === undefined) {
      return `Kerjakan kuis dan raih skor minimal ${PASSING_SCORE_THRESHOLD}% pada modul "${prereq.title}" terlebih dahulu.`;
    }
    return `Skor terbaik kuis modul "${prereq.title}" masih ${Math.round(
      prereq.bestQuizScore
    )}%. Raih minimal ${PASSING_SCORE_THRESHOLD}% untuk membuka modul ini.`;
  }

  return null;
};

/**
 * Evaluasi status kunci/kelulusan seluruh modul secara berurutan (Pemula -> Menengah -> Mahir).
 * Syarat membuka modul berikutnya: seluruh materi selesai dibaca DAN nilai kuis >= PASSING_SCORE_THRESHOLD (jika modul memiliki kuis).
 */
export const evaluateCurriculumProgression = (
  courses = [],
  {
    lessonProgressMap = {},
    moduleProgressMap = {},
    quizAttemptMap = {},
    isAuthenticated = true,
  } = {}
) => {
  const sortedCourses = sortCoursesByCurriculumOrder(courses);
  const progressionMap = new Map();
  const orderedModules = [];

  let prevState = null;

  for (const course of sortedCourses) {
    for (const mod of course?.modules || []) {
      const lessons = mod?.lessons || [];
      const modCompletedExplicit = Boolean(moduleProgressMap[mod.id]?.isCompleted);

      let completedLessonsCount = 0;
      let firstIncompleteLessonSlug = null;
      for (const les of lessons) {
        const lpStatus = lessonProgressMap[les.id]?.status;
        const effectiveStatus = lpStatus || (modCompletedExplicit ? "COMPLETED" : "NOT_STARTED");
        if (effectiveStatus === "COMPLETED") {
          completedLessonsCount += 1;
        } else if (!firstIncompleteLessonSlug && les?.slug) {
          firstIncompleteLessonSlug = les.slug;
        }
      }

      const totalLessonsCount = lessons.length;
      const lessonsCompleted =
        totalLessonsCount > 0
          ? completedLessonsCount >= totalLessonsCount
          : modCompletedExplicit;

      const quizCount = mod?._count?.quizQuestions ?? mod?.quizCount ?? 0;
      const quizRequired = quizCount > 0;
      const rawBest = quizAttemptMap[mod.id];
      const bestQuizScore =
        rawBest !== null && rawBest !== undefined ? Number(rawBest) : null;
      const quizPassed =
        !quizRequired ||
        (bestQuizScore !== null && bestQuizScore >= PASSING_SCORE_THRESHOLD);
      const isModulePassed = lessonsCompleted && quizPassed;

      const isFirstModule = orderedModules.length === 0;
      let isUnlocked = false;
      if (isFirstModule) {
        isUnlocked = true;
      } else if (!isAuthenticated) {
        isUnlocked = false;
      } else {
        isUnlocked = Boolean(prevState?.isUnlocked && prevState?.isModulePassed);
      }

      const prerequisiteModule =
        isFirstModule || isUnlocked || !prevState
          ? null
          : {
              id: prevState.moduleId,
              slug: prevState.moduleSlug,
              title: prevState.moduleTitle,
              firstLessonSlug: prevState.firstLessonSlug,
              lessonsCompleted: prevState.lessonsCompleted,
              completedLessonsCount: prevState.completedLessonsCount,
              totalLessonsCount: prevState.totalLessonsCount,
              quizCount: prevState.quizCount,
              bestQuizScore: prevState.bestQuizScore,
              passingThreshold: PASSING_SCORE_THRESHOLD,
              quizPassed: prevState.quizPassed,
            };

      const lockReason = isUnlocked ? null : buildModuleLockReason(prerequisiteModule);
      const firstLessonSlug = lessons[0]?.slug || mod.slug;
      const isQuizUnlocked = isUnlocked && lessonsCompleted && quizRequired;

      const state = {
        moduleId: mod.id,
        moduleSlug: mod.slug,
        moduleTitle: mod.title,
        courseId: course.id,
        firstLessonSlug,
        firstIncompleteLessonSlug: lessonsCompleted ? null : firstIncompleteLessonSlug || firstLessonSlug,
        lessonsCompleted,
        completedLessonsCount,
        totalLessonsCount,
        quizCount,
        quizRequired,
        isQuizUnlocked,
        bestQuizScore,
        passingThreshold: PASSING_SCORE_THRESHOLD,
        quizPassed,
        isModulePassed,
        isUnlocked,
        prerequisiteModule,
        lockReason,
        nextModule: null,
      };

      if (prevState) {
        prevState.nextModule = {
          id: state.moduleId,
          slug: state.moduleSlug,
          title: state.moduleTitle,
          firstLessonSlug: state.firstLessonSlug,
        };
      }

      progressionMap.set(mod.id, state);
      orderedModules.push(state);
      prevState = state;
    }
  }

  return { progressionMap, orderedModules };
};

export const loadCurriculumProgressionForUser = async (db, userId) => {
  if (!userId || typeof db?.learningCourse?.findMany !== "function") {
    return null;
  }

  const [courses, lessonProgs, modProgs, quizAttempts] = await Promise.all([
    db.learningCourse.findMany({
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
            slug: true,
            title: true,
            level: true,
            orderIndex: true,
            createdAt: true,
            _count: {
              select: { quizQuestions: true },
            },
            lessons: {
              where: { status: "PUBLISHED" },
              orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
              select: {
                id: true,
                slug: true,
                orderIndex: true,
                createdAt: true,
              },
            },
          },
        },
      },
    }),
    typeof db?.learningLessonProgress?.findMany === "function"
      ? db.learningLessonProgress.findMany({
          where: { userId },
          select: {
            lessonId: true,
            status: true,
          },
        })
      : [],
    typeof db?.learningProgress?.findMany === "function"
      ? db.learningProgress.findMany({
          where: { userId },
          select: {
            moduleId: true,
            isCompleted: true,
          },
        })
      : [],
    typeof db?.quizAttempt?.findMany === "function"
      ? db.quizAttempt.findMany({
          where: { userId },
          orderBy: { scorePercentage: "desc" },
          take: 500,
          select: {
            moduleId: true,
            scorePercentage: true,
          },
        })
      : [],
  ]);

  const lessonProgressMap = {};
  for (const lp of lessonProgs || []) {
    lessonProgressMap[lp.lessonId] = lp;
  }

  const moduleProgressMap = {};
  for (const mp of modProgs || []) {
    moduleProgressMap[mp.moduleId] = mp;
  }

  const quizAttemptMap = {};
  for (const qa of quizAttempts || []) {
    const score = Number(qa.scorePercentage);
    if (quizAttemptMap[qa.moduleId] === undefined || score > quizAttemptMap[qa.moduleId]) {
      quizAttemptMap[qa.moduleId] = score;
    }
  }

  return evaluateCurriculumProgression(courses, {
    lessonProgressMap,
    moduleProgressMap,
    quizAttemptMap,
    isAuthenticated: true,
  });
};

export const assertModuleUnlockedForUser = async (db, userId, targetModuleId) => {
  const result = await loadCurriculumProgressionForUser(db, userId);
  if (!result) return null;

  const state = result.progressionMap.get(targetModuleId);
  if (state && !state.isUnlocked) {
    throw new ForbiddenError(
      state.lockReason ||
        `Selesaikan materi dan lulus kuis minimal ${PASSING_SCORE_THRESHOLD}% pada modul sebelumnya untuk membuka modul ini.`,
      {
        moduleId: targetModuleId,
        prerequisiteModule: state.prerequisiteModule,
        passingThreshold: PASSING_SCORE_THRESHOLD,
      },
      "MODULE_LOCKED"
    );
  }

  return state || null;
};

/**
 * Pastikan modul terbuka DAN seluruh materi dalam modul sudah selesai dibaca
 * sebelum pengguna diizinkan mengambil atau mengirim jawaban kuis evaluasi.
 */
export const assertModuleQuizUnlockedForUser = async (db, userId, targetModuleId) => {
  const state = await assertModuleUnlockedForUser(db, userId, targetModuleId);
  if (!state) return null;

  if (!state.lessonsCompleted) {
    throw new ForbiddenError(
      `Selesaikan seluruh materi (${state.completedLessonsCount}/${state.totalLessonsCount}) pada modul "${state.moduleTitle}" terlebih dahulu sebelum mengerjakan kuis.`,
      {
        moduleId: targetModuleId,
        moduleTitle: state.moduleTitle,
        completedLessonsCount: state.completedLessonsCount,
        totalLessonsCount: state.totalLessonsCount,
        firstIncompleteLessonSlug: state.firstIncompleteLessonSlug || state.firstLessonSlug,
      },
      "QUIZ_LOCKED_LESSONS_INCOMPLETE"
    );
  }

  return state;
};
