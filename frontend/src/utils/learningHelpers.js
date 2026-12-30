export const GUEST_PROGRESS_STORAGE_KEY = "investpedia_guest_lesson_progress_v1";
export const GUEST_NOTES_STORAGE_KEY = "investpedia_guest_study_notes_v1";
export const PASSING_SCORE_THRESHOLD = 75;

export const LEVEL_ORDER = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

export const LEVEL_DETAILS = {
  BEGINNER: {
    id: "BEGINNER",
    trackNumber: "01",
    shortLabel: "Pemula",
    title: "Pemula",
  },
  INTERMEDIATE: {
    id: "INTERMEDIATE",
    trackNumber: "02",
    shortLabel: "Menengah",
    title: "Menengah",
  },
  ADVANCED: {
    id: "ADVANCED",
    trackNumber: "03",
    shortLabel: "Mahir",
    title: "Mahir",
  },
};

/**
 * Menentukan level belajar aktif pengguna secara dinamis:
 * - Jika seluruh modul level Pemula tuntas & lulus kuis -> naik ke Level Menengah.
 * - Jika seluruh modul level Menengah tuntas & lulus kuis -> naik ke Level Mahir.
 * - Jika seluruh modul Mahir tuntas & lulus kuis -> Mahir · Tuntas.
 */
export const computeActiveLearningLevel = (modules = []) => {
  const byLevel = { BEGINNER: [], INTERMEDIATE: [], ADVANCED: [] };
  for (const mod of modules || []) {
    const lvl = mod?.level || "BEGINNER";
    if (byLevel[lvl]) byLevel[lvl].push(mod);
  }

  const isLevelCompletedAndPassed = (lvl) => {
    const list = byLevel[lvl];
    if (!list || list.length === 0) return false;
    return list.every((m) => m.status === "COMPLETED" && Boolean(m.quizPassed));
  };

  if (!isLevelCompletedAndPassed("BEGINNER")) {
    return { level: "BEGINNER", label: "Level Pemula", shortLabel: "Pemula", completedAll: false };
  }
  if (!isLevelCompletedAndPassed("INTERMEDIATE")) {
    return { level: "INTERMEDIATE", label: "Level Menengah", shortLabel: "Menengah", completedAll: false };
  }
  if (!isLevelCompletedAndPassed("ADVANCED")) {
    return { level: "ADVANCED", label: "Level Mahir", shortLabel: "Mahir", completedAll: false };
  }
  return { level: "ADVANCED", label: "Mahir · Tuntas", shortLabel: "Mahir", completedAll: true };
};

export const PROGRESS_META = {
  COMPLETED: {
    status: "COMPLETED",
    label: "Selesai",
    badgeClass:
      "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]",
  },
  IN_PROGRESS: {
    status: "IN_PROGRESS",
    label: "Sedang Dipelajari",
    badgeClass:
      "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/60 dark:border-amber-800/50 dark:text-amber-300",
  },
  NOT_STARTED: {
    status: "NOT_STARTED",
    label: "Belum Dimulai",
    badgeClass:
      "bg-slate-100 border-slate-200 text-slate-600 dark:bg-[#161616] dark:border-[#272727] dark:text-slate-400",
  },
};

export const getDisplayLessonTitle = (lesson, mod = null) => {
  const raw = String(lesson?.title || "").trim();
  if (!raw || raw.toLowerCase() === "materi tanpa judul") {
    return String(mod?.title || lesson?.moduleTitle || "").trim() || "Materi Pembelajaran";
  }
  return raw;
};

export const getEffectiveLessonStatus = (
  lesson,
  isAuthenticated,
  guestProgressMap = {}
) => {
  if (!lesson) return "NOT_STARTED";
  if (isAuthenticated) {
    return lesson.progressStatus || "NOT_STARTED";
  }
  return guestProgressMap[lesson.id] || lesson.progressStatus || "NOT_STARTED";
};

export const getEffectiveModuleStatus = (
  mod,
  isAuthenticated,
  guestProgressMap = {}
) => {
  const lessons = mod?.lessons || [];
  if (lessons.length === 0) {
    return mod?.isCompleted ? "COMPLETED" : "NOT_STARTED";
  }

  let completedCount = 0;
  let startedCount = 0;
  for (const les of lessons) {
    const st = getEffectiveLessonStatus(les, isAuthenticated, guestProgressMap);
    if (st === "COMPLETED") {
      completedCount += 1;
      startedCount += 1;
    } else if (st === "IN_PROGRESS") {
      startedCount += 1;
    }
  }

  if (completedCount === lessons.length) return "COMPLETED";
  if (startedCount > 0) return "IN_PROGRESS";
  return "NOT_STARTED";
};

export const computeCurriculumStats = (
  courses = [],
  isAuthenticated = false,
  guestProgressMap = {}
) => {
  const byLevel = {};
  for (const lvl of LEVEL_ORDER) {
    byLevel[lvl] = {
      level: lvl,
      totalModules: 0,
      completedModules: 0,
      totalLessons: 0,
      completedLessons: 0,
      totalMinutes: 0,
      percentage: 0,
    };
  }

  let totalModules = 0;
  let completedModules = 0;
  let totalLessons = 0;
  let completedLessons = 0;
  let totalMinutes = 0;

  for (const course of courses) {
    const courseLevel = course.learningLevel || course.level || "BEGINNER";
    for (const mod of course.modules || []) {
      const lvl = mod.level || courseLevel;
      const bucket = byLevel[lvl] || byLevel.BEGINNER;
      const lessons = mod.lessons || [];
      const modStatus = getEffectiveModuleStatus(
        mod,
        isAuthenticated,
        guestProgressMap
      );

      totalModules += 1;
      bucket.totalModules += 1;
      if (modStatus === "COMPLETED") {
        completedModules += 1;
        bucket.completedModules += 1;
      }

      for (const les of lessons) {
        const mins = Number(les.estimatedDuration || les.estimatedMinutes || 5);
        totalMinutes += mins;
        bucket.totalMinutes += mins;

        totalLessons += 1;
        bucket.totalLessons += 1;
        if (
          getEffectiveLessonStatus(les, isAuthenticated, guestProgressMap) ===
          "COMPLETED"
        ) {
          completedLessons += 1;
          bucket.completedLessons += 1;
        }
      }
    }
  }

  for (const lvl of LEVEL_ORDER) {
    const b = byLevel[lvl];
    b.percentage =
      b.totalLessons > 0
        ? Math.round((b.completedLessons / b.totalLessons) * 100)
        : 0;
  }

  return {
    overall: {
      totalModules,
      completedModules,
      totalLessons,
      completedLessons,
      totalMinutes,
      percentage:
        totalLessons > 0
          ? Math.round((completedLessons / totalLessons) * 100)
          : 0,
    },
    byLevel,
  };
};

export const sortCoursesByLevel = (courses = []) =>
  [...(courses || [])].sort((a, b) => {
    const lvlA = LEVEL_ORDER.indexOf(a.learningLevel || a.level || "BEGINNER");
    const lvlB = LEVEL_ORDER.indexOf(b.learningLevel || b.level || "BEGINNER");
    const rankA = lvlA === -1 ? 99 : lvlA;
    const rankB = lvlB === -1 ? 99 : lvlB;
    if (rankA !== rankB) return rankA - rankB;
    return (a.orderIndex || 1) - (b.orderIndex || 1);
  });

export const getModuleProgressionState = (
  mod,
  isAuthenticated = false,
  guestProgressMap = {}
) => {
  if (!mod) {
    return {
      lessonsCompleted: false,
      completedLessonsCount: 0,
      totalLessonsCount: 0,
      quizCount: 0,
      bestQuizScore: null,
      passingThreshold: PASSING_SCORE_THRESHOLD,
      quizPassed: true,
      isModulePassed: false,
      isUnlocked: true,
      lockReason: null,
      prerequisiteModule: null,
    };
  }

  const lessons = mod.lessons || [];
  let completedLessonsCount = 0;
  let firstIncompleteLessonSlug = null;
  for (const les of lessons) {
    if (
      getEffectiveLessonStatus(les, isAuthenticated, guestProgressMap) === "COMPLETED"
    ) {
      completedLessonsCount += 1;
    } else if (!firstIncompleteLessonSlug && les?.slug) {
      firstIncompleteLessonSlug = les.slug;
    }
  }
  const totalLessonsCount = lessons.length;
  const lessonsCompleted =
    totalLessonsCount > 0
      ? completedLessonsCount >= totalLessonsCount
      : Boolean(mod.isCompleted || mod.lessonsCompleted);

  const quizCount = Number(mod.quizCount || 0);
  const passingThreshold = Number(mod.passingThreshold || PASSING_SCORE_THRESHOLD);
  const bestQuizScore =
    mod.bestQuizScore !== null && mod.bestQuizScore !== undefined
      ? Number(mod.bestQuizScore)
      : null;
  const quizPassed =
    quizCount === 0 || (bestQuizScore !== null && bestQuizScore >= passingThreshold);
  const isUnlocked = isAuthenticated ? mod.isUnlocked !== false : true;
  const isQuizUnlocked = isUnlocked && lessonsCompleted && quizCount > 0;
  const isModulePassed = lessonsCompleted && quizPassed;

  return {
    lessonsCompleted,
    completedLessonsCount,
    totalLessonsCount,
    firstIncompleteLessonSlug: lessonsCompleted
      ? null
      : firstIncompleteLessonSlug || mod.firstIncompleteLessonSlug || lessons[0]?.slug || null,
    quizCount,
    bestQuizScore,
    passingThreshold,
    quizPassed,
    isQuizUnlocked,
    isModulePassed,
    isUnlocked,
    lockReason: mod.lockReason || null,
    prerequisiteModule: mod.prerequisiteModule || null,
  };
};

export const findLessonContextBySlug = (
  courses = [],
  slug,
  isAuthenticated = false,
  guestProgressMap = {}
) => {
  if (!slug || !Array.isArray(courses) || courses.length === 0) {
    return null;
  }

  const sortedCourses = sortCoursesByLevel(courses);
  const flatLessons = [];
  const moduleById = new Map();
  const courseById = new Map();

  for (const course of sortedCourses) {
    courseById.set(course.id, course);
    for (const mod of course.modules || []) {
      moduleById.set(mod.id, mod);
      for (const lesson of mod.lessons || []) {
        flatLessons.push({
          ...lesson,
          title: getDisplayLessonTitle(lesson, mod),
          progressStatus: getEffectiveLessonStatus(
            lesson,
            isAuthenticated,
            guestProgressMap
          ),
          courseId: course.id,
          moduleId: mod.id,
          moduleTitle: mod.title,
          moduleSlug: mod.slug,
          moduleQuizCount: mod.quizCount ?? 0,
          moduleIsUnlocked: mod.isUnlocked !== false,
          level: lesson.difficultyLevel || mod.level || course.learningLevel,
        });
      }
    }
  }

  let matchIndex = flatLessons.findIndex((l) => l.slug === slug);
  if (matchIndex === -1) {
    matchIndex = flatLessons.findIndex((l) => l.moduleSlug === slug);
  }

  if (matchIndex === -1) {
    return null;
  }

  const targetLesson = flatLessons[matchIndex];
  const targetModule = moduleById.get(targetLesson.moduleId) || null;
  const targetCourse = courseById.get(targetLesson.courseId) || sortedCourses[0] || null;
  const prevLesson = matchIndex > 0 ? flatLessons[matchIndex - 1] : null;
  const nextLesson =
    matchIndex < flatLessons.length - 1 ? flatLessons[matchIndex + 1] : null;
  const nextModule =
    nextLesson && nextLesson.moduleId !== targetLesson.moduleId
      ? moduleById.get(nextLesson.moduleId) || null
      : null;

  return {
    course: targetCourse,
    module: targetModule,
    lesson: targetLesson,
    prevLesson,
    nextLesson,
    nextModule,
    isNextLessonDifferentModule: Boolean(
      nextLesson && nextLesson.moduleId !== targetLesson.moduleId
    ),
    currentModuleProgression: getModuleProgressionState(
      targetModule,
      isAuthenticated,
      guestProgressMap
    ),
    courseLessonsFlat: flatLessons.filter((l) => l.courseId === targetLesson.courseId),
  };
};

export const getRecommendedNextLesson = (
  courses = [],
  isAuthenticated = false,
  guestProgressMap = {}
) => {
  let firstUnfinished = null;
  let firstUnpassedQuizLesson = null;

  for (const course of sortCoursesByLevel(courses)) {
    for (const mod of course.modules || []) {
      if (isAuthenticated && mod.isUnlocked === false) continue;

      const lessons = mod.lessons || [];
      for (const lesson of lessons) {
        const status = getEffectiveLessonStatus(
          lesson,
          isAuthenticated,
          guestProgressMap
        );
        if (status === "COMPLETED") continue;

        const enriched = {
          ...lesson,
          title: getDisplayLessonTitle(lesson, mod),
          courseTitle: course.title,
          moduleTitle: mod.title,
          level: lesson.difficultyLevel || mod.level || course.learningLevel,
          progressStatus: status,
        };
        if (status === "IN_PROGRESS") return enriched;
        if (status === "NOT_STARTED" && !firstUnfinished) {
          firstUnfinished = enriched;
        }
      }

      const prog = getModuleProgressionState(mod, isAuthenticated, guestProgressMap);
      if (
        !firstUnpassedQuizLesson &&
        lessons.length > 0 &&
        prog.lessonsCompleted &&
        prog.quizCount > 0 &&
        !prog.quizPassed
      ) {
        const firstLes = lessons[0];
        firstUnpassedQuizLesson = {
          ...firstLes,
          title: getDisplayLessonTitle(firstLes, mod),
          courseTitle: course.title,
          moduleTitle: mod.title,
          level: firstLes.difficultyLevel || mod.level || course.learningLevel,
          progressStatus: "COMPLETED",
          needsQuizPass: true,
        };
      }
    }
  }

  return firstUnfinished || firstUnpassedQuizLesson;
};
