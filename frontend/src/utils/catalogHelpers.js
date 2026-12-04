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
    profileTitle: "Baru Kenal Saham BEI",
    profileHint:
      "Pahami konsep saham, satuan lot 100 lembar, bid/ask, IHSG, dan kapitalisasi pasar.",
    defaultDescription:
      "Fondasi pasar modal Indonesia: bukti kepemilikan perusahaan terbuka (Tbk), aturan satuan lot BEI, pembentukan harga, IHSG, dan kapitalisasi pasar.",
    accentBarClass: "bg-slate-900 dark:bg-white",
    accentTextClass: "text-slate-700 dark:text-slate-300",
    accentTagClass:
      "bg-slate-100 border-slate-200 text-slate-800 dark:bg-[#1a1d24] dark:border-[#2c313d] dark:text-slate-200",
  },
  INTERMEDIATE: {
    volumeCode: "02",
    label: "Menengah",
    profileTitle: "Ingin Bedah Laporan Keuangan",
    profileHint:
      "Pelajari 4 pilar rasio fundamental: ROE, NPM, PER, PBV, dan audit utang DER.",
    defaultDescription:
      "Analisis fundamental terstruktur untuk menilai kualitas laba bisnis serta kewajaran valuasi dan risiko solvabilitas emiten.",
    accentBarClass: "bg-emerald-600 dark:bg-[#34d399]",
    accentTextClass: "text-emerald-700 dark:text-[#34d399]",
    accentTagClass:
      "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]",
  },
  ADVANCED: {
    volumeCode: "03",
    label: "Mahir",
    profileTitle: "Susun Strategi & Risiko Portofolio",
    profileHint:
      "Kuasai keseimbangan ROI vs volatilitas, diversifikasi lintas sektor, dan strategi DCA berbasis lot.",
    defaultDescription:
      "Manajemen risiko portofolio modern, diversifikasi lintas sektor, evaluasi volatilitas imbal hasil, serta disiplin Dollar-Cost Averaging realistis.",
    accentBarClass: "bg-amber-600 dark:bg-amber-400",
    accentTextClass: "text-amber-700 dark:text-amber-300",
    accentTagClass:
      "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-800/60 dark:text-amber-300",
  },
};

export const CATALOG_MECHANISMS = [
  {
    id: "progress",
    tabLabel: "Progres Persisten",
    headline: "Status baca tersimpan otomatis dan terpisah dari kuis",
    description:
      "Setiap materi yang Anda buka langsung tercatat sebagai sesi aktif di tabel learning_progress, sehingga Anda bebas mengulang atau menandai selesai tanpa bergantung pada nilai kuis.",
    details: [
      "Pembukaan materi otomatis mencatat status IN_PROGRESS pada akun terdaftar.",
      "Tombol selesai membaca dapat diubah kapan saja sesuai kesiapan belajar Anda.",
      "Progres dihitung per tingkat (Pemula, Menengah, Mahir) maupun keseluruhan kurikulum.",
    ],
  },
  {
    id: "quiz",
    tabLabel: "Kuis Deterministik",
    headline: "Penilaian objektif berbasis kunci jawaban dan pembahasan resmi",
    description:
      "Butir evaluasi pada tiap modul dicocokkan langsung dengan kunci jawaban resmi di server, bukan tebakan model bahasa, sehingga skor berskala 0 hingga 100 selalu konsisten.",
    details: [
      "Pembahasan resmi tampil per soal beserta indikator konsep yang diuji.",
      "Percobaan dapat diulang kapan saja tanpa memblokir akses ke modul berikutnya.",
      "Skor terbaik per modul direkam di riwayat percobaan akun Anda.",
    ],
  },
  {
    id: "notes-tutor",
    tabLabel: "Catatan & Tutor",
    headline: "Catatan belajar per artikel dan tanya-jawab terarah pada materi",
    description:
      "Simpan rangkuman rumus atau poin penting langsung di samping pembaca artikel, serta ajukan pertanyaan konseptual ke Tutor berbasis isi materi yang sedang dipelajari.",
    details: [
      "Catatan tersimpan aman per pengguna dan dapat disunting atau dihapus kapan saja.",
      "Jawaban Tutor merujuk definisi dan konteks materi kurikulum, bukan sinyal beli atau jual.",
      "Seluruh ruang belajar tetap menjaga pemisahan tegas antara edukasi dan saran investasi.",
    ],
  },
];

const VERIFIED_CONCEPT_PROBES = [
  { id: "lot", label: "Satuan Lot", matchTerms: ["satuan lot", "100 lembar", "lot"] },
  { id: "ihsg", label: "IHSG & IDX80", matchTerms: ["ihsg", "idx80"] },
  {
    id: "mcap",
    label: "Kapitalisasi Pasar",
    matchTerms: ["kapitalisasi pasar", "market cap", "blue chip"],
  },
  {
    id: "roe-npm",
    label: "ROE & NPM",
    matchTerms: ["roe", "return on equity", "npm", "net profit margin"],
  },
  { id: "per-pbv", label: "PER & PBV", matchTerms: ["per", "pbv", "valuasi"] },
  {
    id: "der",
    label: "Rasio DER",
    matchTerms: ["der", "debt to equity", "solvabilitas"],
  },
  {
    id: "diversifikasi",
    label: "Diversifikasi",
    matchTerms: ["diversifikasi", "risiko portofolio", "volatilitas"],
  },
  {
    id: "dca",
    label: "Strategi DCA",
    matchTerms: ["dca", "dollar-cost averaging", "rollover"],
  },
];

const dedupeStrings = (items = []) => {
  const seen = new Set();
  const out = [];
  for (const raw of items) {
    const cleaned = String(raw || "").trim();
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
  }
  return out;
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

      const objectives = dedupeStrings(
        displayLessons.flatMap((les) =>
          Array.isArray(les.learningObjectives) ? les.learningObjectives : []
        )
      );

      const keywords = dedupeStrings(
        displayLessons.flatMap((les) =>
          Array.isArray(les.keywords) ? les.keywords : []
        )
      );

      const searchableText = [
        mod.title,
        mod.summary,
        mod.submoduleTitle,
        course.title,
        ...displayLessons.map((l) => `${l.displayTitle} ${l.summary || ""}`),
        ...objectives,
        ...keywords,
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
        firstLessonSlug: displayLessons[0]?.slug || mod.slug,
        objectives,
        keywords,
        searchableText,
      });
    }
  }

  return normalized;
};

export const extractCatalogConcepts = (allModules = []) => {
  if (!Array.isArray(allModules) || allModules.length === 0) return [];

  const concepts = [];
  const seenLabels = new Set();

  for (const mod of allModules) {
    for (const kw of mod.keywords || []) {
      const key = kw.toLowerCase();
      if (seenLabels.has(key)) continue;
      seenLabels.add(key);
      concepts.push({
        id: `kw-${key.replace(/[^a-z0-9]+/g, "-")}`,
        label: kw,
        matchTerms: [key],
      });
      if (concepts.length >= 8) return concepts;
    }
  }

  for (const probe of VERIFIED_CONCEPT_PROBES) {
    if (concepts.length >= 8) break;
    const key = probe.label.toLowerCase();
    if (seenLabels.has(key)) continue;
    const hasMatch = allModules.some((mod) =>
      probe.matchTerms.some((term) => mod.searchableText.includes(term))
    );
    if (hasMatch) {
      seenLabels.add(key);
      concepts.push(probe);
    }
  }

  return concepts;
};

export const moduleMatchesConcept = (mod, concept) => {
  if (!concept) return true;
  const hay = mod?.searchableText || "";
  return (concept.matchTerms || []).some((term) => hay.includes(term.toLowerCase()));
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

    const rawCourseObjectives = Array.isArray(course?.learningObjectives)
      ? course.learningObjectives
      : [];
    const fallbackObjectives = modules.flatMap((m) => m.objectives);
    const fallbackTitles = modules.map((m) => m.title);

    const outcomes = dedupeStrings([
      ...rawCourseObjectives,
      ...fallbackObjectives,
      ...fallbackTitles,
    ]).slice(0, 3);

    return {
      level,
      meta,
      course,
      title: course?.title || `Investasi Saham Level ${meta.label}`,
      description: course?.description || meta.defaultDescription,
      modules,
      totalMinutes,
      totalLessons,
      totalQuizzes,
      completedLessons,
      percentage,
      firstSlug: modules[0]?.firstLessonSlug || null,
      outcomes,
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

export const getPrimaryActionMeta = (isAuthenticated, modStatus) => {
  if (!isAuthenticated) {
    return {
      label: "Masuk untuk Membaca",
      className:
        "bg-slate-950 hover:bg-slate-800 text-white dark:bg-white dark:hover:bg-slate-200 dark:text-slate-950",
    };
  }
  if (modStatus === "COMPLETED") {
    return {
      label: "Baca Ulang",
      className:
        "border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 dark:border-[#0e4429] dark:bg-[#062c19] dark:hover:bg-[#0a3c23] dark:text-[#34d399]",
    };
  }
  if (modStatus === "IN_PROGRESS") {
    return {
      label: "Lanjutkan",
      className: "bg-[#e3252f] hover:bg-[#c91f28] text-white",
    };
  }
  return {
    label: "Mulai Membaca",
    className:
      "bg-slate-950 hover:bg-slate-800 text-white dark:bg-white dark:hover:bg-slate-200 dark:text-slate-950",
  };
};
