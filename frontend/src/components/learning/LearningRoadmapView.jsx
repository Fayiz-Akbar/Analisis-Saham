import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import {
  LEVEL_DETAILS,
  LEVEL_ORDER,
  PROGRESS_META,
  getEffectiveLessonStatus,
  getEffectiveModuleStatus,
} from "../../utils/learningHelpers";
import ProgressBarWidget from "./ProgressBarWidget";

function ModuleStatusBadge({ status }) {
  const meta = PROGRESS_META[status] || PROGRESS_META.NOT_STARTED;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium border ${meta.badgeClass}`}
    >
      {meta.status === "COMPLETED" && (
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      )}
      {meta.label}
    </span>
  );
}

export default function LearningRoadmapView({
  courses,
  stats,
  isAuthenticated,
  guestProgressMap,
  isLoading,
  error,
  onRetry,
  onOpenLesson,
  onToggleModuleCompleted,
  isUpdatingProgress,
  recommendedLesson,
}) {
  const [selectedLevel, setSelectedLevel] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const groupedTracks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const groups = {
      BEGINNER: [],
      INTERMEDIATE: [],
      ADVANCED: [],
    };

    for (const course of courses || []) {
      const courseLevel = course.learningLevel || course.level || "BEGINNER";
      for (const mod of course.modules || []) {
        const modLevel = mod.level || courseLevel;
        if (!groups[modLevel]) continue;

        const lessons = mod.lessons || [];
        const matchesQuery =
          !query ||
          mod.title.toLowerCase().includes(query) ||
          (mod.summary || "").toLowerCase().includes(query) ||
          course.title.toLowerCase().includes(query) ||
          lessons.some((l) => l.title.toLowerCase().includes(query));

        if (matchesQuery) {
          groups[modLevel].push({
            ...mod,
            courseTitle: course.title,
            courseSlug: course.slug,
          });
        }
      }
    }

    return LEVEL_ORDER.filter(
      (lvl) => selectedLevel === "ALL" || selectedLevel === lvl
    )
      .map((lvl) => ({
        level: lvl,
        meta: LEVEL_DETAILS[lvl],
        levelStats: stats?.byLevel?.[lvl] || {
          completedModules: 0,
          totalModules: 0,
          completedLessons: 0,
          totalLessons: 0,
          percentage: 0,
        },
        modules: groups[lvl] || [],
      }))
      .filter(
        (track) =>
          track.modules.length > 0 ||
          (selectedLevel === track.level && !query)
      );
  }, [courses, searchQuery, selectedLevel, stats]);

  const totalVisibleModules = groupedTracks.reduce(
    (sum, t) => sum + t.modules.length,
    0
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-28 space-y-8">
      {/* Header Roadmap Asimetris (RHYTHM 2: Narasi Kiri + Progress Widget Kanan) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Pusat Edukasi Pasar Modal IDX
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Kurikulum Investasi Saham
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              Pelajari mekanisme Bursa Efek Indonesia, analisis laporan keuangan 4 pilar, dan manajemen risiko portofolio melalui jalur terstruktur tiga tingkat.
            </p>
          </div>

          {recommendedLesson && !isLoading && !error && (
            <div className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0 space-y-1">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#e3252f] font-semibold">
                  {recommendedLesson.progressStatus === "IN_PROGRESS"
                    ? "Lanjutkan Materi Terakhir"
                    : "Langkah Belajar Berikutnya"}
                </span>
                <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {recommendedLesson.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {recommendedLesson.moduleTitle} ({LEVEL_DETAILS[recommendedLesson.level]?.shortLabel || "Pemula"})
                </div>
              </div>
              <a
                href={`/learn/${encodeURIComponent(recommendedLesson.slug)}`}
                onClick={(e) => {
                  e.preventDefault();
                  onOpenLesson(recommendedLesson.slug);
                }}
                className="min-h-[44px] px-4 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#080808]"
              >
                <span>
                  {recommendedLesson.progressStatus === "IN_PROGRESS"
                    ? "Lanjutkan Belajar"
                    : "Mulai Materi"}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <ProgressBarWidget stats={stats} isAuthenticated={isAuthenticated} />
        </div>
      </div>

      {/* Filter Tingkat & Pencarian Materi */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-[#272727]">
        <div
          role="tablist"
          aria-label="Filter tingkat pembelajaran"
          className="flex flex-wrap items-center gap-2"
        >
          {[
            { id: "ALL", label: "Semua Tingkat" },
            { id: "BEGINNER", label: "Pemula" },
            { id: "INTERMEDIATE", label: "Menengah" },
            { id: "ADVANCED", label: "Mahir" },
          ].map((tab) => {
            const active = selectedLevel === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedLevel(tab.id)}
                className={`min-h-[44px] px-4 rounded-lg text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                  active
                    ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 dark:bg-[#101010] dark:text-slate-300 dark:border-[#272727] dark:hover:bg-[#181818]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <label htmlFor="roadmap-search-input" className="sr-only">
            Cari modul atau topik materi
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="roadmap-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari modul atau topik materi..."
            className="w-full min-h-[44px] pl-10 pr-10 rounded-lg text-xs sm:text-sm bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus pencarian"
              className="w-8 h-8 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* State 1: Loading */}
      {isLoading && (
        <div className="space-y-6" aria-busy="true" aria-label="Memuat kurikulum">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] p-6 space-y-4 animate-pulse"
            >
              <div className="h-5 w-48 rounded bg-slate-200 dark:bg-[#222222]" />
              <div className="h-4 w-3/4 rounded bg-slate-100 dark:bg-[#191919]" />
              <div className="h-24 w-full rounded-lg bg-slate-100 dark:bg-[#161616]" />
            </div>
          ))}
        </div>
      )}

      {/* State 2: Error */}
      {!isLoading && error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 dark:bg-[#2a0e12]/50 border border-rose-200 dark:border-[#4c151c] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-5 h-5 text-rose-600 dark:text-[#f87171] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-rose-900 dark:text-rose-200">
                Kurikulum Tidak Dapat Dimuat
              </h2>
              <p className="text-xs text-rose-700 dark:text-rose-300">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Muat Ulang Kurikulum</span>
          </button>
        </div>
      )}

      {/* State 3: Empty */}
      {!isLoading && !error && totalVisibleModules === 0 && (
        <div className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] p-10 text-center space-y-3">
          <BookOpen
            className="w-8 h-8 text-slate-400 mx-auto"
            aria-hidden="true"
          />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Tidak Ada Modul yang Cocok
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            {searchQuery || selectedLevel !== "ALL"
              ? "Coba ubah kata kunci pencarian atau pilih tab Semua Tingkat untuk melihat seluruh kurikulum."
              : "Belum ada modul pembelajaran yang dipublikasikan oleh Administrator."}
          </p>
          {(searchQuery || selectedLevel !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSelectedLevel("ALL");
                setSearchQuery("");
              }}
              className="min-h-[44px] px-4 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold inline-flex items-center justify-center cursor-pointer"
            >
              Reset Filter Kurikulum
            </button>
          )}
        </div>
      )}

      {/* Jalur Kurikulum 3 Tingkat */}
      {!isLoading && !error && totalVisibleModules > 0 && (
        <div className="space-y-10">
          {groupedTracks.map((track) => (
            <section
              key={track.level}
              aria-labelledby={`track-heading-${track.level}`}
              className="space-y-4"
            >
              {/* Header Jalur */}
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                <div className="space-y-1 max-w-3xl">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#18181b] border border-slate-200 dark:border-[#272727] font-mono tabular-nums text-xs font-bold text-slate-800 dark:text-slate-200">
                      TINGKAT {track.meta.trackNumber}
                    </span>
                    <h2
                      id={`track-heading-${track.level}`}
                      className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
                    >
                      {track.meta.title}
                    </h2>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    {track.meta.subtitle}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  <span>
                    {track.levelStats.completedModules}/{track.levelStats.totalModules} modul
                  </span>
                  <span aria-hidden="true">|</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {track.levelStats.percentage}%
                  </span>
                </div>
              </div>

              {/* Daftar Modul pada Tingkat Ini */}
              <div className="space-y-3">
                {track.modules.map((mod, mIdx) => {
                  const lessons = mod.lessons || [];
                  const modStatus = getEffectiveModuleStatus(
                    mod,
                    isAuthenticated,
                    guestProgressMap
                  );
                  const primaryLesson = lessons[0];
                  const nextUnreadLesson =
                    lessons.find(
                      (l) =>
                        getEffectiveLessonStatus(
                          l,
                          isAuthenticated,
                          guestProgressMap
                        ) !== "COMPLETED"
                    ) || primaryLesson;
                  const totalMins = lessons.reduce(
                    (acc, l) =>
                      acc + Number(l.estimatedDuration || l.estimatedMinutes || 5),
                    0
                  );

                  return (
                    <article
                      key={mod.id}
                      className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] overflow-hidden"
                    >
                      <div className="p-5 flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                        <div className="space-y-2 flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-mono tabular-nums font-semibold text-slate-500 dark:text-slate-400">
                              Modul {mIdx + 1}
                            </span>
                            <ModuleStatusBadge status={modStatus} />
                            <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                              {totalMins || mod.estimatedMinutes || 5} menit
                            </span>
                            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              {lessons.length} materi
                            </span>
                            {mod.quizCount > 0 && (
                              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                                {mod.quizCount} soal kuis
                              </span>
                            )}
                          </div>

                          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                            {mod.title}
                          </h3>
                          {mod.summary && (
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                              {mod.summary}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {nextUnreadLesson && (
                            <a
                              href={`/learn/${encodeURIComponent(nextUnreadLesson.slug)}`}
                              onClick={(e) => {
                                e.preventDefault();
                                onOpenLesson(nextUnreadLesson.slug);
                              }}
                              className="min-h-[44px] px-4 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                            >
                              <span>
                                {modStatus === "COMPLETED"
                                  ? "Baca Ulang Modul"
                                  : modStatus === "IN_PROGRESS"
                                    ? "Lanjutkan Modul"
                                    : "Buka Modul"}
                              </span>
                              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </a>
                          )}

                          <button
                            type="button"
                            disabled={isUpdatingProgress}
                            onClick={() => onToggleModuleCompleted(mod)}
                            className={`min-h-[44px] px-3.5 rounded-lg text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                              modStatus === "COMPLETED"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]"
                                : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 dark:bg-[#141414] dark:border-[#272727] dark:text-slate-200 dark:hover:bg-[#1c1c1c]"
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            <span>
                              {modStatus === "COMPLETED"
                                ? "Selesai Dibaca"
                                : "Tandai Modul Selesai"}
                            </span>
                          </button>
                        </div>
                      </div>

                      {/* Daftar Materi di Dalam Modul */}
                      {lessons.length > 0 && (
                        <div className="border-t border-slate-100 dark:border-[#1f1f1f] bg-slate-50/70 dark:bg-[#0c0c0c] divide-y divide-slate-100 dark:divide-[#1a1a1a]">
                          {lessons.map((lesson, lIdx) => {
                            const lesStatus = getEffectiveLessonStatus(
                              lesson,
                              isAuthenticated,
                              guestProgressMap
                            );
                            return (
                              <a
                                key={lesson.id}
                                href={`/learn/${encodeURIComponent(lesson.slug)}`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  onOpenLesson(lesson.slug);
                                }}
                                className="min-h-[44px] px-5 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-100/80 dark:hover:bg-[#151515] transition-colors cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#e3252f]"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  {lesStatus === "COMPLETED" ? (
                                    <CheckCircle2
                                      className="w-4 h-4 text-emerald-600 dark:text-[#34d399] shrink-0"
                                      aria-hidden="true"
                                    />
                                  ) : lesStatus === "IN_PROGRESS" ? (
                                    <span
                                      className="w-4 h-4 rounded-full border-2 border-[#e3252f] flex items-center justify-center shrink-0"
                                      aria-hidden="true"
                                    >
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#e3252f]" />
                                    </span>
                                  ) : (
                                    <Circle
                                      className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0"
                                      aria-hidden="true"
                                    />
                                  )}
                                  <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                                    {mIdx + 1}.{lIdx + 1}
                                  </span>
                                  <span className="text-xs sm:text-sm font-medium text-slate-800 dark:text-slate-200 group-hover:text-slate-950 dark:group-hover:text-white truncate">
                                    {lesson.title}
                                  </span>
                                </div>
                                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                                  {lesson.estimatedDuration || lesson.estimatedMinutes || 5} mnt
                                </span>
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
