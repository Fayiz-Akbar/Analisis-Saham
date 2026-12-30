import {
  LEVEL_ORDER,
  getDisplayLessonTitle,
  getEffectiveLessonStatus,
  getEffectiveModuleStatus,
} from "./learningHelpers";

export const TRACK_EDITORIAL_META = {
  BEGINNER: {
    volumeCode: "01",
    label: "Pemula",
    visualTab: "01 Lot BEI",
    shortTagline: "Dasar saham, satuan lot, dan mekanisme pasar.",
    accentBarClass: "bg-slate-900 dark:bg-white",
    accentTextClass: "text-slate-700 dark:text-slate-300",
    accentTagClass:
      "bg-slate-100 border-slate-200 text-slate-800 dark:bg-[#1a1d24] dark:border-[#2c313d] dark:text-slate-200",
  },
  INTERMEDIATE: {
    volumeCode: "02",
    label: "Menengah",
    visualTab: "02 Rasio 4 Pilar",
    shortTagline: "Laporan keuangan dan rasio valuasi emiten.",
    accentBarClass: "bg-emerald-600 dark:bg-[#34d399]",
    accentTextClass: "text-emerald-700 dark:text-[#34d399]",
    accentTagClass:
      "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]",
  },
  ADVANCED: {
    volumeCode: "03",
    label: "Mahir",
    visualTab: "03 Kurva DCA",
    shortTagline: "Risiko portofolio, diversifikasi, dan strategi DCA.",
    accentBarClass: "bg-amber-600 dark:bg-amber-400",
    accentTextClass: "text-amber-700 dark:text-amber-300",
    accentTagClass:
      "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-800/60 dark:text-amber-300",
  },
};

export const INTERACTIVE_VISUAL_DATA = {
  lotSteps: [1, 2, 5],
  fundamentalPillars: [
    {
      id: "PER",
      code: "PER",
      name: "Valuasi Laba",
      formula: "Harga / Laba per Saham",
      heightPct: 64,
    },
    {
      id: "PBV",
      code: "PBV",
      name: "Valuasi Buku",
      formula: "Harga / Nilai Buku",
      heightPct: 48,
    },
    {
      id: "ROE",
      code: "ROE",
      name: "Profitabilitas",
      formula: "Laba Bersih / Ekuitas",
      heightPct: 84,
    },
    {
      id: "DER",
      code: "DER",
      name: "Solvabilitas",
      formula: "Total Utang / Ekuitas",
      heightPct: 42,
    },
  ],
  dcaMilestones: [
    {
      id: "m1",
      label: "Bln 1",
      cx: 48,
      cy: 64,
      priceY: 50,
      caption: "Mulai akumulasi rutin bulanan",
    },
    {
      id: "m6",
      label: "Bln 6",
      cx: 162,
      cy: 72,
      priceY: 96,
      caption: "Harga turun: dapat lebih banyak lot",
    },
    {
      id: "m12",
      label: "Bln 12",
      cx: 278,
      cy: 52,
      priceY: 32,
      caption: "Rata-rata beli lebih stabil",
    },
  ],
};

export const resolveModuleIllustrationKey = (mod) => {
  const hay = `${mod?.slug || ""} ${mod?.title || ""}`.toLowerCase();
  if (hay.includes("lot") || hay.includes("mengenal-saham")) return "lot";
  if (hay.includes("ihsg") || hay.includes("harga") || hay.includes("market-cap")) {
    return "index";
  }
  if (hay.includes("roe") || hay.includes("profitabilitas") || hay.includes("npm")) {
    return "profitability";
  }
  if (
    hay.includes("per") ||
    hay.includes("pbv") ||
    hay.includes("der") ||
    hay.includes("valuasi")
  ) {
    return "valuation";
  }
  if (hay.includes("dca") || hay.includes("risiko") || hay.includes("portofolio")) {
    return "portfolio";
  }
  if (mod?.level === "INTERMEDIATE") return "profitability";
  if (mod?.level === "ADVANCED") return "portfolio";
  return "lot";
};

export const normalizeCatalogModules = (courses = [], isAuthenticated = false) => {
  const levelCounters = { BEGINNER: 0, INTERMEDIATE: 0, ADVANCED: 0 };
  const normalized = [];

  const sortedCourses = [...(courses || [])].sort((a, b) => {
    const lvlA = LEVEL_ORDER.indexOf(a.learningLevel || a.level || "BEGINNER");
    const lvlB = LEVEL_ORDER.indexOf(b.learningLevel || b.level || "BEGINNER");
    if (lvlA !== lvlB) return lvlA - lvlB;
    return (a.orderIndex || 1) - (b.orderIndex || 1);
  });

  for (const course of sortedCourses) {
    const courseLevel = course.learningLevel || course.level || "BEGINNER";
    for (const mod of course.modules || []) {
      const level = TRACK_EDITORIAL_META[mod.level]
        ? mod.level
        : TRACK_EDITORIAL_META[courseLevel]
          ? courseLevel
          : "BEGINNER";
      levelCounters[level] += 1;

      const meta = TRACK_EDITORIAL_META[level];
      const moduleCode = `${meta.volumeCode}.${levelCounters[level]}`;
      const rawLessons = mod.lessons || [];
      const displayLessons = rawLessons.map((les, idx) => ({
        ...les,
        displayTitle: getDisplayLessonTitle(les, mod),
        lessonCode: `${moduleCode}.${idx + 1}`,
        durationMinutes: Number(les.estimatedDuration || les.estimatedMinutes || 5),
        effectiveStatus: getEffectiveLessonStatus(les, isAuthenticated, {}),
      }));

      const totalMinutes =
        displayLessons.reduce((sum, les) => sum + les.durationMinutes, 0) ||
        Number(mod.estimatedMinutes || 5);

      const searchableText = [
        mod.title,
        mod.summary,
        mod.submoduleTitle,
        course.title,
        ...displayLessons.map((l) => `${l.displayTitle} ${l.summary || ""}`),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      normalized.push({
        ...mod,
        level,
        moduleCode,
        courseTitle: course.title || "",
        displayLessons,
        lessonCount: displayLessons.length,
        quizCount: Number(mod.quizCount || 0),
        totalMinutes,
        modStatus: isAuthenticated
          ? getEffectiveModuleStatus(mod, true, {})
          : "NOT_STARTED",
        bestQuizScore:
          isAuthenticated &&
          mod.bestQuizScore !== null &&
          mod.bestQuizScore !== undefined
            ? Number(mod.bestQuizScore)
            : null,
        passingThreshold: Number(mod.passingThreshold || 75),
        lessonsCompleted: Boolean(mod.lessonsCompleted),
        quizPassed: mod.quizPassed !== undefined ? Boolean(mod.quizPassed) : Number(mod.quizCount || 0) === 0,
        isModulePassed: Boolean(mod.isModulePassed),
        isUnlocked: isAuthenticated ? mod.isUnlocked !== false : true,
        hasFreePreview:
          Boolean(mod.hasFreePreview) ||
          displayLessons.some((l) => Boolean(l.isFreePreview)),
        lockReason: mod.lockReason || null,
        prerequisiteModule: mod.prerequisiteModule || null,
        firstLessonSlug: displayLessons[0]?.slug || mod.slug,
        searchableText,
      });
    }
  }

  return normalized;
};

export const buildLevelVolumes = (courses = [], allModules = [], stats = null) => {
  return LEVEL_ORDER.map((level) => {
    const meta = TRACK_EDITORIAL_META[level];
    const course =
      (courses || []).find((c) => (c.learningLevel || c.level) === level) || null;
    const modules = allModules.filter((m) => m.level === level);
    const totalMinutes = modules.reduce((sum, m) => sum + m.totalMinutes, 0);
    const totalLessons = modules.reduce((sum, m) => sum + m.lessonCount, 0);
    const totalQuizzes = modules.reduce((sum, m) => sum + m.quizCount, 0);

    const levelStats = stats?.byLevel?.[level];
    const completedLessons =
      levelStats?.completedLessons ??
      modules.reduce(
        (sum, m) =>
          sum +
          m.displayLessons.filter((l) => l.effectiveStatus === "COMPLETED").length,
        0
      );
    const percentage =
      levelStats?.percentage ??
      (totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0);

    return {
      level,
      meta,
      course,
      title: course?.title || `Level ${meta.label}`,
      modules,
      totalMinutes,
      totalLessons,
      totalQuizzes,
      completedLessons,
      percentage,
      firstSlug: modules[0]?.firstLessonSlug || null,
    };
  });
};

export const computeCatalogTotals = (allModules = [], stats = null) => {
  const totalModules = allModules.length;
  const totalLessons =
    stats?.overall?.totalLessons ||
    allModules.reduce((sum, m) => sum + m.lessonCount, 0);
  const totalQuizzes = allModules.reduce((sum, m) => sum + m.quizCount, 0);
  const totalMinutes =
    stats?.overall?.totalMinutes ||
    allModules.reduce((sum, m) => sum + m.totalMinutes, 0);
  const completedLessons = stats?.overall?.completedLessons || 0;
  const percentage =
    stats?.overall?.percentage ??
    (totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0);

  return {
    totalModules,
    totalLessons,
    totalQuizzes,
    totalMinutes,
    completedLessons,
    percentage,
  };
};

export const getPrimaryActionMeta = (
  isAuthenticated,
  modStatus,
  isUnlocked = true,
  hasFreePreview = false
) => {
  if (!isAuthenticated) {
    if (hasFreePreview) {
      return {
        label: "Baca Gratis",
        disabled: false,
        className:
          "bg-emerald-600 hover:bg-emerald-700 text-white dark:bg-[#008a4b] dark:hover:bg-[#00733e]",
      };
    }
    return {
      label: "Masuk",
      disabled: false,
      className:
        "bg-slate-950 hover:bg-slate-800 text-white dark:bg-white dark:hover:bg-slate-200 dark:text-slate-950",
    };
  }
  if (isUnlocked === false) {
    return {
      label: "Terkunci",
      disabled: true,
      className:
        "bg-slate-100 border border-slate-200 text-slate-400 dark:bg-[#171717] dark:border-[#262626] dark:text-slate-500 cursor-not-allowed",
    };
  }
  if (modStatus === "COMPLETED") {
    return {
      label: "Ulangi",
      disabled: false,
      className:
        "border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 dark:border-[#0e4429] dark:bg-[#062c19] dark:hover:bg-[#0a3c23] dark:text-[#34d399]",
    };
  }
  if (modStatus === "IN_PROGRESS") {
    return {
      label: "Lanjutkan",
      disabled: false,
      className: "bg-[#e3252f] hover:bg-[#c91f28] text-white",
    };
  }
  return {
    label: "Mulai",
    disabled: false,
    className:
      "bg-slate-950 hover:bg-slate-800 text-white dark:bg-white dark:hover:bg-slate-200 dark:text-slate-950",
  };
};
