export const GUEST_PROGRESS_STORAGE_KEY = "investpedia_guest_lesson_progress_v1";
export const GUEST_NOTES_STORAGE_KEY = "investpedia_guest_study_notes_v1";

export const LEVEL_ORDER = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

export const LEVEL_DETAILS = {
  BEGINNER: {
    id: "BEGINNER",
    trackNumber: "01",
    shortLabel: "Pemula",
    title: "Level Pemula",
    subtitle:
      "Pengenalan pasar modal Indonesia, bursa efek IDX, mekanisme 1 lot (100 lembar), kapitalisasi pasar, capital gain, dan dividen.",
  },
  INTERMEDIATE: {
    id: "INTERMEDIATE",
    trackNumber: "02",
    shortLabel: "Menengah",
    title: "Level Menengah",
    subtitle:
      "Pembacaan laporan keuangan dan analisis fundamental 4 pilar: Valuasi (PER, PBV), Profitabilitas (ROE, NPM), Solvabilitas (DER), serta sentimen berita.",
  },
  ADVANCED: {
    id: "ADVANCED",
    trackNumber: "03",
    shortLabel: "Mahir",
    title: "Level Mahir",
    subtitle:
      "Manajemen risiko portofolio, diversifikasi lintas sektor, volatilitas imbal hasil, serta strategi Dollar-Cost Averaging (DCA) vs Lump Sum.",
  },
};

export const PROGRESS_META = {
  COMPLETED: {
    status: "COMPLETED",
    label: "Selesai Dibaca",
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

export const findLessonContextBySlug = (
  courses = [],
  slug,
  isAuthenticated = false,
  guestProgressMap = {}
) => {
  if (!slug || !Array.isArray(courses) || courses.length === 0) {
    return null;
  }

  for (const course of courses) {
    const flatLessons = [];
    for (const mod of course.modules || []) {
      for (const lesson of mod.lessons || []) {
        flatLessons.push({
          ...lesson,
          progressStatus: getEffectiveLessonStatus(
            lesson,
            isAuthenticated,
            guestProgressMap
          ),
          moduleId: mod.id,
          moduleTitle: mod.title,
          moduleSlug: mod.slug,
          moduleQuizCount: mod.quizCount ?? 0,
          level: lesson.difficultyLevel || mod.level || course.learningLevel,
        });
      }
    }

    let matchIndex = flatLessons.findIndex((l) => l.slug === slug);
    if (matchIndex === -1) {
      matchIndex = flatLessons.findIndex((l) => l.moduleSlug === slug);
    }

    if (matchIndex !== -1) {
      const targetLesson = flatLessons[matchIndex];
      const targetModule = (course.modules || []).find(
        (m) => m.id === targetLesson.moduleId
      );
      return {
        course,
        module: targetModule || null,
        lesson: targetLesson,
        prevLesson: matchIndex > 0 ? flatLessons[matchIndex - 1] : null,
        nextLesson:
          matchIndex < flatLessons.length - 1
            ? flatLessons[matchIndex + 1]
            : null,
        courseLessonsFlat: flatLessons,
      };
    }
  }

  return null;
};

export const getRecommendedNextLesson = (
  courses = [],
  isAuthenticated = false,
  guestProgressMap = {}
) => {
  let firstUnfinished = null;
  let firstLesson = null;

  for (const course of courses) {
    for (const mod of course.modules || []) {
      for (const lesson of mod.lessons || []) {
        const status = getEffectiveLessonStatus(
          lesson,
          isAuthenticated,
          guestProgressMap
        );
        const enriched = {
          ...lesson,
          courseTitle: course.title,
          moduleTitle: mod.title,
          level: lesson.difficultyLevel || mod.level || course.learningLevel,
          progressStatus: status,
        };
        if (!firstLesson) firstLesson = enriched;
        if (status === "IN_PROGRESS") return enriched;
        if (status === "NOT_STARTED" && !firstUnfinished) {
          firstUnfinished = enriched;
        }
      }
    }
  }

  return firstUnfinished || firstLesson;
};
