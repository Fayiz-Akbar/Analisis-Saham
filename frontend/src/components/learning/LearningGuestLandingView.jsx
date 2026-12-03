import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Lock,
  MessageSquare,
  NotebookPen,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import {
  LEVEL_DETAILS,
  LEVEL_ORDER,
  getEffectiveModuleStatus,
} from "../../utils/learningHelpers";
import LearningLevelEmblem from "./LearningLevelEmblem";
import ModuleDetailModal from "./ModuleDetailModal";

const PATH_DESCRIPTIONS = {
  BEGINNER:
    "Fondasi pasar modal Indonesia: konsep saham sebagai kepemilikan bisnis, satuan perdagangan lot BEI, pembentukan harga, IHSG, dan kapitalisasi pasar.",
  INTERMEDIATE:
    "Analisis fundamental terstruktur untuk menilai kesehatan bisnis dan kewajaran harga saham dengan PER, PBV, ROE, NPM, dan DER.",
  ADVANCED:
    "Manajemen risiko portofolio modern, diversifikasi lintas sektor, evaluasi volatilitas imbal hasil, dan strategi Dollar-Cost Averaging realistis.",
};

const PATH_BANNER_CLASSES = {
  BEGINNER:
    "bg-gradient-to-br from-sky-100/90 to-slate-100 dark:from-[#162238] dark:to-[#11151f]",
  INTERMEDIATE:
    "bg-gradient-to-br from-emerald-100/80 to-slate-100 dark:from-[#112620] dark:to-[#101614]",
  ADVANCED:
    "bg-gradient-to-br from-amber-100/80 to-slate-100 dark:from-[#261f12] dark:to-[#16130f]",
};

const LEARNING_PILLARS = [
  {
    num: "01",
    title: "Kurikulum 3 Tingkat",
    description:
      "Materi disusun berjenjang dari Level Pemula, Menengah, hingga Mahir sesuai standar literasi pasar modal.",
  },
  {
    num: "02",
    title: "Kuis Evaluasi Deterministik",
    description:
      "Uji pemahaman konsep pada tiap modul dengan penilaian objektif dan pembahasan resmi yang langsung tampil.",
  },
  {
    num: "03",
    title: "Progres Sesi Persisten",
    description:
      "Setiap sesi baca, status selesai, dan catatan belajar tersimpan aman di akun Anda untuk dilanjutkan kapan saja.",
  },
];

const ACCOUNT_BENEFITS = [
  "Akses penuh seluruh materi Pemula, Menengah, dan Mahir",
  "Penyimpanan progres sesi belajar lintas perangkat",
  "Catatan belajar pribadi di tiap topik artikel",
  "Kuis evaluasi pemahaman beserta pembahasan resmi",
  "Tutor materi berbasis konteks bacaan aktif",
];

export default function LearningGuestLandingView({
  courses,
  stats,
  isLoading,
  error,
  onRetry,
  onOpenLesson,
  onOpenAuthModal,
  isAuthenticated = false,
  recommendedLesson = null,
  onOpenWorkspace = null,
}) {
  const [featuredLevel, setFeaturedLevel] = useState("BEGINNER");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [moduleFilterLevel, setModuleFilterLevel] = useState("ALL");
  const [detailModalModule, setDetailModalModule] = useState(null);

  const coursesByLevel = useMemo(() => {
    const map = {};
    for (const lvl of LEVEL_ORDER) {
      map[lvl] =
        (courses || []).find((c) => (c.learningLevel || c.level) === lvl) ||
        null;
    }
    return map;
  }, [courses]);

  const allModules = useMemo(() => {
    const list = [];
    for (const course of courses || []) {
      const courseLvl = course.learningLevel || course.level || "BEGINNER";
      for (const mod of course.modules || []) {
        const lessons = mod.lessons || [];
        const totalMinutes =
          lessons.reduce(
            (sum, l) =>
              sum + Number(l.estimatedDuration || l.estimatedMinutes || 5),
            0
          ) ||
          mod.estimatedMinutes ||
          5;
        const modStatus = isAuthenticated
          ? getEffectiveModuleStatus(mod, true, {})
          : "NOT_STARTED";
        list.push({
          ...mod,
          level: mod.level || courseLvl,
          courseTitle: course.title,
          totalMinutes,
          modStatus,
          firstLessonSlug: lessons[0]?.slug || mod.slug,
        });
      }
    }
    return list;
  }, [courses, isAuthenticated]);

  const featuredCourse = coursesByLevel[featuredLevel] || courses?.[0] || null;
  const featuredModules = featuredCourse?.modules || [];
  const featuredFirstSlug =
    featuredModules[0]?.lessons?.[0]?.slug ||
    featuredModules[0]?.slug ||
    null;
  const featuredMinutes = featuredModules.reduce(
    (sum, mod) =>
      sum +
      ((mod.lessons || []).reduce(
        (acc, l) =>
          acc + Number(l.estimatedDuration || l.estimatedMinutes || 5),
        0
      ) ||
        mod.estimatedMinutes ||
        5),
    0
  );

  // Section 3: 3 kartu jalur kurikulum (atau hasil pencarian bila user mengetik di search bar)
  const trimmedSearch = catalogSearch.trim().toLowerCase();
  const showcaseTracks = useMemo(() => {
    return LEVEL_ORDER.map((lvl) => {
      const course = coursesByLevel[lvl];
      const levelModules = allModules.filter((m) => m.level === lvl);
      const totalMins = levelModules.reduce(
        (sum, m) => sum + m.totalMinutes,
        0
      );
      return {
        level: lvl,
        meta: LEVEL_DETAILS[lvl],
        title:
          course?.title || `Investasi Saham ${LEVEL_DETAILS[lvl].shortLabel}`,
        description: course?.description || PATH_DESCRIPTIONS[lvl],
        moduleCount: levelModules.length,
        totalMinutes: totalMins,
        firstSlug: levelModules[0]?.firstLessonSlug || null,
      };
    }).filter((item) => {
      if (!trimmedSearch) return true;
      return (
        item.title.toLowerCase().includes(trimmedSearch) ||
        item.description.toLowerCase().includes(trimmedSearch) ||
        allModules.some(
          (m) =>
            m.level === item.level &&
            (m.title.toLowerCase().includes(trimmedSearch) ||
              (m.summary || "").toLowerCase().includes(trimmedSearch))
        )
      );
    });
  }, [allModules, coursesByLevel, trimmedSearch]);

  // Section 4: Grid 2 kolom Daftar Modul Pembelajaran
  const visibleModules = useMemo(() => {
    return allModules.filter((mod) => {
      const matchLevel =
        moduleFilterLevel === "ALL" || mod.level === moduleFilterLevel;
      const matchSearch =
        !trimmedSearch ||
        mod.title.toLowerCase().includes(trimmedSearch) ||
        (mod.summary || "").toLowerCase().includes(trimmedSearch);
      return matchLevel && matchSearch;
    });
  }, [allModules, moduleFilterLevel, trimmedSearch]);

  const scrollToCatalog = (levelToSelect = null) => {
    if (levelToSelect) setModuleFilterLevel(levelToSelect);
    const el = document.getElementById("daftar-modul");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const overall = stats?.overall || {
    totalLessons: 0,
    completedLessons: 0,
    totalModules: 0,
    completedModules: 0,
    percentage: 0,
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-20 space-y-14">
      {/* ================================================================
          SECTION 1: CENTERED EDITORIAL HERO
          ================================================================ */}
      <section className="text-center space-y-4 pt-2">
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight max-w-xl mx-auto">
          Fokus dalam meniti perjalanan belajar Anda
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
          Pelajari pasar modal Indonesia secara terstruktur dari konsep dasar saham hingga manajemen risiko portofolio.
        </p>

        {isAuthenticated && onOpenWorkspace && (
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={onOpenWorkspace}
              className="min-h-[42px] px-5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
            >
              Buka Dashboard Belajar
            </button>
            {recommendedLesson?.slug && (
              <button
                type="button"
                onClick={() => onOpenLesson(recommendedLesson.slug)}
                className="min-h-[42px] px-4 rounded-lg border border-slate-200 dark:border-[#2c3446] bg-white dark:bg-[#141822] hover:bg-slate-50 dark:hover:bg-[#1b202e] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Lanjutkan Materi
              </button>
            )}
          </div>
        )}
      </section>

      {/* State Error */}
      {!isLoading && error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 dark:bg-[#2a0e12]/50 border border-rose-200 dark:border-[#4c151c] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="w-5 h-5 text-rose-600 dark:text-[#f87171] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm text-rose-800 dark:text-rose-200">
              {error}
            </p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[40px] px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Muat Ulang</span>
          </button>
        </div>
      )}

      {/* ================================================================
          SECTION 2: SOFT-TINTED 3-LEVEL FEATURED LEARNING PATH SHOWCASE
          ================================================================ */}
      <section
        aria-label="Jalur belajar unggulan"
        className="rounded-2xl bg-sky-50/80 dark:bg-[#10141f] border border-sky-100 dark:border-[#1f293d] p-5 sm:p-8 space-y-6"
      >
        <h2 className="text-base sm:text-lg font-bold text-center text-slate-900 dark:text-white">
          Rangkaian jalur belajar terstruktur
        </h2>

        {/* 3 Pill Tabs */}
        <div
          role="tablist"
          aria-label="Pilih tingkat kurikulum"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {LEVEL_ORDER.map((lvl) => {
            const active = featuredLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFeaturedLevel(lvl)}
                className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                    : "bg-white dark:bg-[#161b26] border border-slate-200 dark:border-[#2a3242] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-500"
                }`}
              >
                Level {LEVEL_DETAILS[lvl].shortLabel}
              </button>
            );
          })}
        </div>

        {/* Inner Featured Card */}
        {isLoading ? (
          <div className="h-56 rounded-2xl bg-white dark:bg-[#0e1118] border border-slate-200/80 dark:border-[#242c3d] animate-pulse" />
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#0e1118] border border-slate-200/80 dark:border-[#242c3d] p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Tingkat {LEVEL_DETAILS[featuredLevel].trackNumber} ·{" "}
                {LEVEL_DETAILS[featuredLevel].shortLabel}
              </span>

              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                  {featuredCourse?.title ||
                    `Investasi Saham ${LEVEL_DETAILS[featuredLevel].shortLabel}`}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {featuredCourse?.description ||
                    PATH_DESCRIPTIONS[featuredLevel]}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                <span>{featuredModules.length} modul</span>
                <span aria-hidden="true">·</span>
                <span>{featuredMinutes} menit total baca</span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {featuredFirstSlug && (
                  <button
                    type="button"
                    onClick={() => onOpenLesson(featuredFirstSlug)}
                    className="min-h-[42px] px-5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
                  >
                    Mulai Belajar
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => scrollToCatalog(featuredLevel)}
                  className="min-h-[42px] px-4 rounded-lg border border-slate-200 dark:border-[#2c3446] bg-white dark:bg-[#141822] hover:bg-slate-50 dark:hover:bg-[#1b202e] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Lihat Detail
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div
                className={`rounded-xl border border-slate-200/70 dark:border-[#252e42] p-5 space-y-3 ${PATH_BANNER_CLASSES[featuredLevel]}`}
              >
                <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                  <span>Cakupan Modul</span>
                  <span className="font-mono tabular-nums">
                    {featuredModules.length} topik
                  </span>
                </div>

                {featuredModules.length > 0 ? (
                  <div className="space-y-2">
                    {featuredModules.map((mod, idx) => {
                      const slug = mod.lessons?.[0]?.slug || mod.slug;
                      const isModCompleted =
                        isAuthenticated &&
                        getEffectiveModuleStatus(mod, true, {}) === "COMPLETED";

                      return (
                        <button
                          key={mod.id}
                          type="button"
                          onClick={() => slug && onOpenLesson(slug)}
                          className="w-full px-3.5 py-2.5 rounded-lg bg-white/90 dark:bg-[#0e1118]/90 border border-white dark:border-[#242c3d] hover:border-slate-300 dark:hover:border-slate-600 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="font-mono tabular-nums text-[11px] font-semibold text-slate-400 shrink-0">
                              0{idx + 1}
                            </span>
                            <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                              {mod.title}
                            </span>
                          </div>
                          {!isAuthenticated ? (
                            <Lock
                              className="w-3.5 h-3.5 text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                          ) : isModCompleted ? (
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-600 dark:text-[#34d399] shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <ChevronRight
                              className="w-4 h-4 text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Daftar modul akan muncul setelah dipublikasikan.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ================================================================
          SECTION 3: JELAJAHI KURIKULUM (SEARCH BAR + 3-COLUMN CARDS)
          ================================================================ */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-0.5">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Jelajahi kurikulum investasi
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {overall.totalModules || allModules.length} modul tersedia dalam 3 tingkat
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <label htmlFor="guest-curriculum-search" className="sr-only">
                Cari modul atau topik
              </label>
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="guest-curriculum-search"
                type="search"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Apa yang ingin dipelajari?"
                className="w-full min-h-[40px] pl-8 pr-8 rounded-lg text-xs bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-500"
              />
              {catalogSearch && (
                <button
                  type="button"
                  onClick={() => setCatalogSearch("")}
                  aria-label="Hapus pencarian"
                  className="w-7 h-7 rounded flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => scrollToCatalog("ALL")}
              className="min-h-[40px] px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold shrink-0 cursor-pointer"
            >
              Semua Modul
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {showcaseTracks.map((item) => (
            <div
              key={item.level}
              className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] overflow-hidden flex flex-col"
            >
              <div
                className={`h-32 px-5 flex items-center justify-between border-b border-slate-100 dark:border-[#1f1f1f] ${PATH_BANNER_CLASSES[item.level]}`}
              >
                <LearningLevelEmblem level={item.level} size="lg" />
                <span className="font-mono tabular-nums text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {item.moduleCount} modul
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-1.5">
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-[#1e1e1e]">
                  <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#181818] text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    {item.meta.shortLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      item.firstSlug
                        ? onOpenLesson(item.firstSlug)
                        : scrollToCatalog(item.level)
                    }
                    className="text-xs font-semibold text-slate-900 dark:text-white hover:text-[#e3252f] dark:hover:text-[#f87171] cursor-pointer"
                  >
                    {isAuthenticated ? "Mulai Belajar" : "Masuk & Mulai"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
          SECTION 4: DAFTAR MODUL PEMBELAJARAN (GRID 2 KOLOM)
          ================================================================ */}
      <section id="daftar-modul" className="space-y-5 scroll-mt-20">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Daftar Modul Pembelajaran
          </h2>

          <div
            role="tablist"
            aria-label="Filter modul berdasarkan tingkat"
            className="flex flex-wrap items-center gap-1.5"
          >
            {[
              { id: "ALL", label: "Semua" },
              { id: "BEGINNER", label: "Pemula" },
              { id: "INTERMEDIATE", label: "Menengah" },
              { id: "ADVANCED", label: "Mahir" },
            ].map((tab) => {
              const active = moduleFilterLevel === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setModuleFilterLevel(tab.id)}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                      : "bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] text-slate-600 dark:text-slate-300 hover:border-slate-300"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-24 rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] animate-pulse"
              />
            ))}
          </div>
        ) : visibleModules.length === 0 ? (
          <div className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] p-8 text-center space-y-3">
            <BookOpen
              className="w-6 h-6 text-slate-400 mx-auto"
              aria-hidden="true"
            />
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Tidak ada modul yang sesuai dengan filter atau pencarian.
            </p>
            <button
              type="button"
              onClick={() => {
                setModuleFilterLevel("ALL");
                setCatalogSearch("");
              }}
              className="min-h-[38px] px-4 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {visibleModules.map((mod) => (
              <div
                key={mod.id}
                className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] hover:border-slate-300 dark:hover:border-[#363636] p-4 flex items-start gap-4 transition-colors"
              >
                <LearningLevelEmblem level={mod.level} size="md" />

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug line-clamp-2">
                      {mod.title}
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      <span className="inline-flex items-center gap-1 font-sans">
                        <Clock className="w-3 h-3" aria-hidden="true" />
                        {mod.totalMinutes} menit
                      </span>
                      {mod.quizCount > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{mod.quizCount} kuis</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#181818] text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        {LEVEL_DETAILS[mod.level]?.shortLabel || "Pemula"}
                      </span>

                      {!isAuthenticated ? (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <Lock className="w-3 h-3" aria-hidden="true" />
                          Perlu Login
                        </span>
                      ) : mod.modStatus === "COMPLETED" ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-[#34d399]">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          Selesai
                        </span>
                      ) : mod.modStatus === "IN_PROGRESS" ? (
                        <span className="text-[11px] font-medium text-amber-600 dark:text-amber-300">
                          Sedang Dipelajari
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailModalModule(mod)}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                      >
                        Detail
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenLesson(mod.firstLessonSlug)}
                        className="text-xs font-semibold text-slate-900 dark:text-white hover:text-[#e3252f] dark:hover:text-[#f87171] cursor-pointer"
                      >
                        Buka
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ================================================================
          SECTION 5: SARANA PENDUKUNG BELAJAR (3-COLUMN UI PREVIEW SHOWCASE)
          ================================================================ */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              Sarana pendukung dalam Ruang Belajar
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Dirancang untuk menjaga fokus membaca dan evaluasi pemahaman investasi saham.
            </p>
          </div>
          {onOpenWorkspace && (
            <button
              type="button"
              onClick={onOpenWorkspace}
              className="min-h-[38px] px-4 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold shrink-0 self-start sm:self-auto cursor-pointer"
            >
              {isAuthenticated ? "Ke Dashboard Belajar" : "Masuk Ruang Belajar"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Preview 1: Progres Kurikulum 3 Tingkat */}
          <div className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] p-4 space-y-4">
            <div className="rounded-lg bg-sky-50/80 dark:bg-[#141926] border border-sky-100 dark:border-[#242c3d] p-4 space-y-2.5">
              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                Pelacakan Progres
              </div>
              <div className="space-y-1.5">
                {["Pemula", "Menengah", "Mahir"].map((lvlName, i) => (
                  <div
                    key={lvlName}
                    className="flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-300"
                  >
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2
                        className={`w-3.5 h-3.5 ${
                          i === 0
                            ? "text-emerald-600 dark:text-[#34d399]"
                            : "text-slate-300 dark:text-slate-600"
                        }`}
                        aria-hidden="true"
                      />
                      <span>{lvlName}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[10px] text-slate-400">
                      0{i + 1}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Progres Terpisah dari Skor Kuis
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Status selesai membaca tercatat otomatis di akun tanpa terhalang percobaan kuis.
              </p>
            </div>
          </div>

          {/* Preview 2: Kuis Evaluasi & Pembahasan Resmi */}
          <div className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] p-4 space-y-4">
            <div className="rounded-lg bg-sky-50/80 dark:bg-[#141926] border border-sky-100 dark:border-[#242c3d] p-4 space-y-2.5">
              <div className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                Kuis Evaluasi Modul
              </div>
              <div className="rounded-md bg-white dark:bg-[#0e1118] border border-slate-200/80 dark:border-[#242c3d] p-2.5 space-y-1.5 text-[11px]">
                <div className="font-medium text-slate-800 dark:text-slate-200">
                  1 Lot saham BEI = 100 lembar
                </div>
                <div className="flex items-center gap-1.5 text-emerald-700 dark:text-[#34d399]">
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Penilaian deterministik + pembahasan</span>
                </div>
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Evaluasi Konsep &amp; Pembahasan
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Setiap jawaban langsung diverifikasi dengan kunci jawaban dan penjelasan resmi.
              </p>
            </div>
          </div>

          {/* Preview 3: Catatan Pribadi & Tutor Materi */}
          <div className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] p-4 space-y-4">
            <div className="rounded-lg bg-sky-50/80 dark:bg-[#141926] border border-sky-100 dark:border-[#242c3d] p-4 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                <span>Catatan &amp; Tutor</span>
                <NotebookPen className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              </div>
              <div className="rounded-md bg-white dark:bg-[#0e1118] border border-slate-200/80 dark:border-[#242c3d] p-2.5 flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-300">
                <MessageSquare className="w-3.5 h-3.5 text-[#e3252f] shrink-0" aria-hidden="true" />
                <span>Tanya konsep berdasarkan materi aktif</span>
              </div>
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Catatan Belajar &amp; Tutor Kontekstual
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Simpan ringkasan rumus di tiap artikel dan konsultasikan konsep yang belum dipahami.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================
          SECTION 6: STRIP 3 LANGKAH (01 / 02 / 03)
          ================================================================ */}
      <section className="space-y-5">
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Metode Terstruktur dalam Proses Belajar
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 rounded-2xl border border-slate-200 dark:border-[#242424] bg-white dark:bg-[#101010] divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-[#242424] overflow-hidden">
          {LEARNING_PILLARS.map((item) => (
            <div key={item.num} className="p-6 space-y-2.5">
              <span className="block font-mono tabular-nums text-2xl font-bold text-slate-300 dark:text-slate-600">
                {item.num}
              </span>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================
          SECTION 7: BOTTOM CTA CONTAINER (ADAPTIF GUEST VS LOGGED-IN)
          ================================================================ */}
      <section className="rounded-2xl bg-sky-50/80 dark:bg-[#10141f] border border-sky-100 dark:border-[#1f293d] p-5 sm:p-8 space-y-6">
        <h2 className="text-xl sm:text-2xl font-extrabold text-center text-slate-900 dark:text-white">
          {isAuthenticated
            ? "Kelola Progres & Sesi Belajar Anda"
            : "Mulai Belajar dengan Akun Investpedia"}
        </h2>

        <div className="rounded-2xl bg-white dark:bg-[#0e1118] border border-slate-200/80 dark:border-[#242c3d] p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-5 space-y-4 md:border-r md:border-slate-100 md:dark:border-[#222938] md:pr-6">
            <span className="inline-block px-2.5 py-0.5 rounded bg-sky-100 dark:bg-sky-950/60 text-[11px] font-semibold text-sky-800 dark:text-sky-300">
              {isAuthenticated ? "Sesi Aktif" : "Akses Terbuka"}
            </span>

            {isAuthenticated ? (
              <>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Pantau progres per modul, lihat ringkasan catatan, dan lanjutkan materi langsung dari Ruang Belajar Anda.
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                    {overall.percentage}%
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    ({overall.completedLessons}/{overall.totalLessons} materi)
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {onOpenWorkspace && (
                    <button
                      type="button"
                      onClick={onOpenWorkspace}
                      className="min-h-[42px] px-5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
                    >
                      Buka Dashboard Belajar
                    </button>
                  )}
                  {recommendedLesson?.slug && (
                    <button
                      type="button"
                      onClick={() => onOpenLesson(recommendedLesson.slug)}
                      className="min-h-[42px] px-4 rounded-lg border border-slate-200 dark:border-[#2c3446] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#161b26] cursor-pointer"
                    >
                      Lanjutkan Materi
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  Masuk atau buat akun untuk mengakses materi terstruktur dan menyimpan seluruh sesi belajar Anda.
                </p>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-white">
                    Rp 0
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    gratis untuk pengguna terdaftar
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenAuthModal("register")}
                    className="min-h-[42px] px-5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
                  >
                    Daftar Akun
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenAuthModal("login")}
                    className="min-h-[42px] px-4 rounded-lg border border-slate-200 dark:border-[#2c3446] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#161b26] cursor-pointer"
                  >
                    Masuk
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="md:col-span-7 space-y-2.5">
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Fasilitas Ruang Belajar
            </h3>
            <ul className="space-y-2.5">
              {ACCOUNT_BENEFITS.map((benefit, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                >
                  <Check
                    className="w-4 h-4 text-emerald-600 dark:text-[#34d399] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <ModuleDetailModal
        moduleItem={detailModalModule}
        open={Boolean(detailModalModule)}
        onClose={() => setDetailModalModule(null)}
        onStartLesson={onOpenLesson}
        isAuthenticated={isAuthenticated}
      />
    </div>
  );
}
