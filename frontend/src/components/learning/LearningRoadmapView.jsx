import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Circle,
  Lock,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import {
  LEVEL_DETAILS,
  LEVEL_ORDER,
  getDisplayLessonTitle,
  getEffectiveLessonStatus,
  getEffectiveModuleStatus,
} from "../../utils/learningHelpers";
import ProgressBarWidget from "./ProgressBarWidget";

function StatusMarker({ status, locked }) {
  if (locked) {
    return (
      <Lock
        className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
        aria-hidden="true"
      />
    );
  }
  if (status === "COMPLETED") {
    return (
      <CheckCircle2
        className="w-4 h-4 text-emerald-600 dark:text-[#34d399] shrink-0"
        aria-hidden="true"
      />
    );
  }
  if (status === "IN_PROGRESS") {
    return (
      <span
        className="w-4 h-4 rounded-full border-2 border-[#e3252f] flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#e3252f]" />
      </span>
    );
  }
  return (
    <Circle
      className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0"
      aria-hidden="true"
    />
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
  onRequestLogin,
  embedded = false,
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
          lessons.some((l) =>
            getDisplayLessonTitle(l, mod).toLowerCase().includes(query)
          );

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
    <div
      className={
        embedded
          ? "w-full space-y-6"
          : "max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 pb-24 space-y-7"
      }
    >
      {/* Header Ringkas: Judul di Kiri + Progress / Login Prompt di Kanan */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Kurikulum
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            3 tingkat pembelajaran pasar modal Indonesia.
          </p>
        </div>

        <ProgressBarWidget
          stats={stats}
          isAuthenticated={isAuthenticated}
          onRequestLogin={onRequestLogin}
        />
      </div>

      {/* Bar Lanjutkan: hanya muncul untuk user login yang masih punya materi belum selesai */}
      {isAuthenticated && recommendedLesson && !isLoading && !error && (
        <div className="px-4 py-2.5 rounded-lg border border-slate-200 dark:border-[#242424] bg-white dark:bg-[#0e0e0e] flex items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 truncate">
            <span className="text-slate-400 dark:text-slate-500 mr-1.5">
              {recommendedLesson.progressStatus === "IN_PROGRESS"
                ? "Lanjutkan sesi:"
                : "Berikutnya:"}
            </span>
            <span className="font-semibold text-slate-900 dark:text-white">
              {recommendedLesson.title}
            </span>
          </div>
          <a
            href={`/learn/${encodeURIComponent(recommendedLesson.slug)}`}
            onClick={(e) => {
              e.preventDefault();
              onOpenLesson(recommendedLesson.slug);
            }}
            className="min-h-[36px] px-3 rounded-md text-xs font-semibold text-[#e3252f] hover:bg-[#e3252f]/10 inline-flex items-center shrink-0 cursor-pointer"
          >
            Buka Materi
          </a>
        </div>
      )}

      {/* Filter Tingkat + Pencarian Ringkas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-[#222222]">
        <div
          role="tablist"
          aria-label="Filter tingkat pembelajaran"
          className="flex items-center gap-5 overflow-x-auto"
        >
          {[
            { id: "ALL", label: "Semua", count: stats?.overall?.totalModules },
            {
              id: "BEGINNER",
              label: "Pemula",
              count: stats?.byLevel?.BEGINNER?.totalModules,
            },
            {
              id: "INTERMEDIATE",
              label: "Menengah",
              count: stats?.byLevel?.INTERMEDIATE?.totalModules,
            },
            {
              id: "ADVANCED",
              label: "Mahir",
              count: stats?.byLevel?.ADVANCED?.totalModules,
            },
          ].map((tab) => {
            const active = selectedLevel === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedLevel(tab.id)}
                className={`min-h-[44px] py-2 text-xs sm:text-sm font-medium border-b-2 -mb-px whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                  active
                    ? "border-slate-900 dark:border-white text-slate-900 dark:text-white font-semibold"
                    : "border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                <span>{tab.label}</span>
                {typeof tab.count === "number" && (
                  <span className="font-mono tabular-nums text-[11px] text-slate-400 dark:text-slate-500">
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-56 pb-2 sm:pb-1">
          <label htmlFor="roadmap-search-input" className="sr-only">
            Cari modul atau topik
          </label>
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 sm:-translate-y-[55%] pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="roadmap-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari topik..."
            className="w-full h-9 pl-8 pr-8 rounded-lg text-xs bg-white dark:bg-[#0e0e0e] border border-slate-200 dark:border-[#242424] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-500 dark:focus:border-slate-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Hapus pencarian"
              className="w-7 h-7 rounded flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 absolute right-1 top-1/2 -translate-y-1/2 sm:-translate-y-[55%] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-4" aria-busy="true" aria-label="Memuat kurikulum">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-20 rounded-xl bg-white dark:bg-[#0e0e0e] border border-slate-200 dark:border-[#222222] animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 dark:bg-[#2a0e12]/50 border border-rose-200 dark:border-[#4c151c] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="w-4 h-4 text-rose-600 dark:text-[#f87171] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm text-rose-800 dark:text-rose-200">
              {error}
            </p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[40px] px-3.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Muat Ulang</span>
          </button>
        </div>
      )}

      {/* Empty */}
      {!isLoading && !error && totalVisibleModules === 0 && (
        <div className="rounded-xl bg-white dark:bg-[#0e0e0e] border border-slate-200 dark:border-[#222222] p-8 text-center space-y-3">
          <BookOpen
            className="w-6 h-6 text-slate-400 mx-auto"
            aria-hidden="true"
          />
          <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
            {searchQuery || selectedLevel !== "ALL"
              ? "Tidak ada modul yang sesuai dengan filter."
              : "Belum ada modul pembelajaran yang dipublikasikan."}
          </p>
          {(searchQuery || selectedLevel !== "ALL") && (
            <button
              type="button"
              onClick={() => {
                setSelectedLevel("ALL");
                setSearchQuery("");
              }}
              className="min-h-[40px] px-4 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>
      )}

      {/* Daftar 3 Tingkat Kurikulum */}
      {!isLoading && !error && totalVisibleModules > 0 && (
        <div className="space-y-8">
          {groupedTracks.map((track) => (
            <section
              key={track.level}
              aria-labelledby={`track-heading-${track.level}`}
              className="space-y-2.5"
            >
              <div className="flex items-center justify-between px-1">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono tabular-nums text-xs text-slate-400 dark:text-slate-500">
                    {track.meta.trackNumber}
                  </span>
                  <h2
                    id={`track-heading-${track.level}`}
                    className="text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    {track.meta.title}
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {isAuthenticated
                    ? `${track.levelStats.completedModules}/${track.levelStats.totalModules} selesai`
                    : `${track.modules.length} modul`}
                </span>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-[#222222] bg-white dark:bg-[#0e0e0e] divide-y divide-slate-100 dark:divide-[#1a1a1a] overflow-hidden">
                {track.modules.map((mod) => {
                  const lessons = mod.lessons || [];
                  const isModuleUnlocked =
                    !isAuthenticated || mod.isUnlocked !== false;
                  const modStatus = isAuthenticated
                    ? getEffectiveModuleStatus(mod, true, guestProgressMap)
                    : "NOT_STARTED";
                  const targetLesson = isAuthenticated
                    ? lessons.find(
                        (l) =>
                          getEffectiveLessonStatus(l, true, guestProgressMap) !==
                          "COMPLETED"
                      ) || lessons[0]
                    : lessons[0];
                  const totalMins = lessons.reduce(
                    (acc, l) =>
                      acc + Number(l.estimatedDuration || l.estimatedMinutes || 5),
                    0
                  );

                  const metaParts = [
                    `${totalMins || mod.estimatedMinutes || 5} mnt`,
                  ];
                  if (lessons.length > 1) {
                    metaParts.push(`${lessons.length} materi`);
                  }
                  if (mod.quizCount > 0) {
                    metaParts.push(`${mod.quizCount} kuis`);
                  }

                  return (
                    <div key={mod.id} className={!isModuleUnlocked ? "opacity-75" : ""}>
                      <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-3.5 hover:bg-slate-50/90 dark:hover:bg-[#141414] transition-colors">
                        {isAuthenticated ? (
                          <button
                            type="button"
                            disabled={isUpdatingProgress || !isModuleUnlocked}
                            onClick={() => onToggleModuleCompleted(mod)}
                            aria-label={
                              !isModuleUnlocked
                                ? `${mod.title} terkunci`
                                : modStatus === "COMPLETED"
                                  ? `Batalkan tanda selesai ${mod.title}`
                                  : `Tandai selesai ${mod.title}`
                            }
                            title={
                              !isModuleUnlocked
                                ? mod.lockReason ||
                                  "Selesaikan modul sebelumnya dan lulus kuis minimal 75%"
                                : modStatus === "COMPLETED"
                                  ? "Selesai dibaca (klik untuk ubah)"
                                  : "Tandai selesai dibaca"
                            }
                            className="w-10 h-10 -ml-1.5 rounded-lg flex items-center justify-center shrink-0 hover:bg-slate-100 dark:hover:bg-[#1e1e1e] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                          >
                            <StatusMarker
                              status={modStatus}
                              locked={!isModuleUnlocked}
                            />
                          </button>
                        ) : (
                          <span className="w-7 h-10 flex items-center justify-center shrink-0">
                            <StatusMarker status="NOT_STARTED" locked={true} />
                          </span>
                        )}

                        {targetLesson && isModuleUnlocked ? (
                          <a
                            href={`/learn/${encodeURIComponent(targetLesson.slug)}`}
                            onClick={(e) => {
                              e.preventDefault();
                              onOpenLesson(targetLesson.slug);
                            }}
                            className="flex-1 min-w-0 flex items-center justify-between gap-4 py-0.5 cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] rounded"
                          >
                            <div className="min-w-0">
                              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 group-hover:text-[#e3252f] dark:group-hover:text-white transition-colors truncate">
                                {mod.title}
                              </h3>
                              {mod.summary && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                                  {mod.summary}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-2.5 shrink-0">
                              <span className="hidden sm:inline text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
                                {metaParts.join(" · ")}
                              </span>
                              {!isAuthenticated && (
                                <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 hidden sm:inline">
                                  Login untuk buka
                                </span>
                              )}
                              <ChevronRight
                                className="w-4 h-4 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors"
                                aria-hidden="true"
                              />
                            </div>
                          </a>
                        ) : (
                          <div className="flex-1 min-w-0 flex items-center justify-between gap-4 py-0.5">
                            <div className="min-w-0">
                              <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400 truncate">
                                {mod.title}
                              </h3>
                              <p className="text-xs text-slate-400 dark:text-slate-500 line-clamp-1 mt-0.5">
                                {(!isModuleUnlocked && mod.lockReason) || mod.summary}
                              </p>
                            </div>
                            {!isModuleUnlocked && (
                              <span className="px-2 py-0.5 rounded border border-slate-200 dark:border-[#272727] bg-slate-100 dark:bg-[#161616] text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0">
                                Terkunci
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {lessons.length > 1 && (
                        <div className="pl-12 pr-4 pb-2.5 space-y-1">
                          {lessons.map((lesson) => {
                            const lesStatus = isAuthenticated
                              ? getEffectiveLessonStatus(
                                  lesson,
                                  true,
                                  guestProgressMap
                                )
                              : "NOT_STARTED";
                            const displayTitle = getDisplayLessonTitle(
                              lesson,
                              mod
                            );

                            if (isAuthenticated && !isModuleUnlocked) {
                              return (
                                <div
                                  key={lesson.id}
                                  aria-disabled="true"
                                  className="min-h-[36px] px-2.5 py-1 rounded-md flex items-center justify-between gap-2 text-xs text-slate-400 dark:text-slate-500 cursor-not-allowed"
                                >
                                  <span className="flex items-center gap-2 min-w-0">
                                    <StatusMarker status={lesStatus} locked={true} />
                                    <span className="truncate">{displayTitle}</span>
                                  </span>
                                  <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                                    {lesson.estimatedDuration ||
                                      lesson.estimatedMinutes ||
                                      5}{" "}
                                    mnt
                                  </span>
                                </div>
                              );
                            }

                            return (
                              <a
                                key={lesson.id}
                                href={`/learn/${encodeURIComponent(lesson.slug)}`}
                                onClick={(e) => {
                                  e.preventDefault();
                                  onOpenLesson(lesson.slug);
                                }}
                                className="min-h-[36px] px-2.5 py-1 rounded-md flex items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#171717] hover:text-slate-900 dark:hover:text-white cursor-pointer"
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  <StatusMarker
                                    status={lesStatus}
                                    locked={!isAuthenticated}
                                  />
                                  <span className="truncate">{displayTitle}</span>
                                </span>
                                <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                                  {lesson.estimatedDuration ||
                                    lesson.estimatedMinutes ||
                                    5}{" "}
                                  mnt
                                </span>
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </div>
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
