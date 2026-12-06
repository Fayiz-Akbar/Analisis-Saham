import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  BarChart2,
  BookOpen,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  FileQuestion,
  Lock,
  Menu,
  MessageSquare,
  NotebookPen,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  LEVEL_DETAILS,
  LEVEL_ORDER,
  PASSING_SCORE_THRESHOLD,
  getEffectiveLessonStatus,
  getEffectiveModuleStatus,
} from "../../utils/learningHelpers";
import LearningLevelEmblem from "./LearningLevelEmblem";
import LearningRoadmapView from "./LearningRoadmapView";
import LearningWorkspaceSidebar from "./LearningWorkspaceSidebar";
import ModuleDetailModal from "./ModuleDetailModal";

const SECTION_TITLES = {
  beranda: "Beranda",
  progres: "Progres Belajar",
  modul: "Semua Modul",
  jalur: "Jalur Belajar",
  catatan: "Catatan Saya",
};

export default function LearningWorkspaceView({
  user,
  courses,
  stats,
  isLoading,
  error,
  onRetry,
  onOpenLesson,
  onToggleModuleCompleted,
  isUpdatingProgress,
  recommendedLesson,
  allNotes,
  isLoadingAllNotes,
  onDeleteNoteGlobal,
  onOpenTutor,
  onOpenQuiz = null,
  onBackToLanding = null,
}) {
  const [activeSection, setActiveSection] = useState("beranda");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [detailModalModule, setDetailModalModule] = useState(null);
  const [moduleLevelFilter, setModuleLevelFilter] = useState("ALL");
  const [moduleSearch, setModuleSearch] = useState("");
  const [progressStatusFilter, setProgressStatusFilter] = useState("ALL");

  const overall = stats?.overall || {
    totalLessons: 0,
    completedLessons: 0,
    totalModules: 0,
    completedModules: 0,
    percentage: 0,
  };

  // Kumpulkan seluruh modul beserta metrik progresnya dari data asli API
  const allModules = useMemo(() => {
    const items = [];
    for (const course of courses || []) {
      const courseLevel = course.learningLevel || course.level || "BEGINNER";
      for (const mod of course.modules || []) {
        const lessons = mod.lessons || [];
        const modLevel = mod.level || courseLevel;
        const status = getEffectiveModuleStatus(mod, true, {});
        const completedInMod = lessons.filter(
          (l) => getEffectiveLessonStatus(l, true, {}) === "COMPLETED"
        ).length;
        const percent =
          lessons.length > 0
            ? Math.round((completedInMod / lessons.length) * 100)
            : status === "COMPLETED"
              ? 100
              : 0;
        const totalMinutes =
          lessons.reduce(
            (sum, l) => sum + Number(l.estimatedDuration || l.estimatedMinutes || 5),
            0
          ) ||
          mod.estimatedMinutes ||
          5;
        const nextLesson =
          lessons.find(
            (l) => getEffectiveLessonStatus(l, true, {}) !== "COMPLETED"
          ) || lessons[0];

        const passingThreshold = Number(
          mod.passingThreshold || PASSING_SCORE_THRESHOLD
        );
        const isLocked = mod.isUnlocked === false;
        const quizPassed =
          mod.quizPassed !== undefined
            ? Boolean(mod.quizPassed)
            : (mod.quizCount || 0) === 0 ||
              (mod.bestQuizScore !== null &&
                mod.bestQuizScore !== undefined &&
                Number(mod.bestQuizScore) >= passingThreshold);

        items.push({
          ...mod,
          level: modLevel,
          courseTitle: course.title,
          status,
          isLocked,
          quizPassed,
          passingThreshold,
          completedInMod,
          totalInMod: lessons.length,
          percent,
          totalMinutes,
          targetSlug: nextLesson?.slug || mod.slug,
        });
      }
    }
    return items;
  }, [courses]);

  // Prioritaskan modul terbuka yang sedang dipelajari atau belum dimulai untuk bagian atas Beranda
  const featuredProgressModules = useMemo(() => {
    const priorityRank = { IN_PROGRESS: 0, NOT_STARTED: 1, COMPLETED: 2 };
    return [...allModules]
      .sort((a, b) => {
        if (a.isLocked !== b.isLocked) return Number(a.isLocked) - Number(b.isLocked);
        return priorityRank[a.status] - priorityRank[b.status];
      })
      .slice(0, 2);
  }, [allModules]);

  // Rekomendasi Modul pada Beranda: prioritaskan modul terbuka yang belum tuntas
  const recommendedModules = useMemo(() => {
    const unlockedIncomplete = allModules.filter(
      (m) => !m.isLocked && (m.status !== "COMPLETED" || !m.quizPassed)
    );
    const list =
      unlockedIncomplete.length > 0
        ? unlockedIncomplete
        : allModules.filter((m) => !m.isLocked);
    return (list.length > 0 ? list : allModules).slice(0, 4);
  }, [allModules]);

  const filteredCatalogModules = useMemo(() => {
    const q = moduleSearch.trim().toLowerCase();
    return allModules.filter((mod) => {
      const matchLevel =
        moduleLevelFilter === "ALL" || mod.level === moduleLevelFilter;
      const matchSearch =
        !q ||
        mod.title.toLowerCase().includes(q) ||
        (mod.summary || "").toLowerCase().includes(q);
      return matchLevel && matchSearch;
    });
  }, [allModules, moduleLevelFilter, moduleSearch]);

  const filteredProgressModules = useMemo(() => {
    if (progressStatusFilter === "ALL") return allModules;
    return allModules.filter((m) => m.status === progressStatusFilter);
  }, [allModules, progressStatusFilter]);

  const resumeSlug =
    recommendedLesson?.slug || allModules[0]?.targetSlug || null;

  const renderModuleActionLabel = (mod) => {
    if (mod?.isLocked) return "Terkunci";
    const status = typeof mod === "string" ? mod : mod?.status;
    if (status === "COMPLETED") return "Baca Ulang";
    if (status === "IN_PROGRESS") return "Lanjut Belajar";
    return "Mulai Belajar";
  };

  const renderModuleRowCard = (mod) => {
    const levelLabel = LEVEL_DETAILS[mod.level]?.shortLabel || "Pemula";
    const statusText = mod.isLocked
      ? "Terkunci"
      : mod.status === "COMPLETED" && mod.quizPassed
        ? "Selesai"
        : mod.status === "COMPLETED" && mod.quizCount > 0 && !mod.quizPassed
          ? `Kuis min. ${mod.passingThreshold}%`
          : mod.status === "IN_PROGRESS"
            ? `${mod.percent}%`
            : "Tersedia";
    const statusClass = mod.isLocked
      ? "bg-slate-100 border-slate-200 text-slate-500 dark:bg-[#171717] dark:border-[#262626] dark:text-slate-400"
      : mod.status === "COMPLETED" && mod.quizPassed
        ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]"
        : mod.status === "IN_PROGRESS" ||
            (mod.status === "COMPLETED" && mod.quizCount > 0 && !mod.quizPassed)
          ? "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/60 dark:border-amber-800/50 dark:text-amber-300"
          : "bg-slate-100 border-slate-200 text-slate-600 dark:bg-[#171b24] dark:border-[#272c3a] dark:text-slate-300";

    return (
      <article
        key={mod.id}
        className={`rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] p-4 sm:p-5 flex flex-col sm:flex-row items-start gap-4 ${
          mod.isLocked ? "opacity-80" : ""
        }`}
      >
        <LearningLevelEmblem level={mod.level} size="lg" />

        <div className="flex-1 min-w-0 w-full space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white leading-snug">
                {mod.title}
              </h3>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {mod.totalMinutes} menit
                </span>
                <span className="inline-flex items-center gap-1">
                  <BarChart2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Level {levelLabel}
                </span>
                {mod.quizCount > 0 && (
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <FileQuestion className="w-3.5 h-3.5" aria-hidden="true" />
                    {mod.quizCount} kuis (min. {mod.passingThreshold}%)
                  </span>
                )}
                {mod.bestQuizScore !== null && mod.bestQuizScore !== undefined && (
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      mod.quizPassed
                        ? "text-emerald-700 dark:text-[#34d399]"
                        : "text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    Skor terbaik {Math.round(mod.bestQuizScore)}%
                  </span>
                )}
              </div>
              {mod.isLocked && mod.lockReason && (
                <p className="text-xs text-slate-500 dark:text-slate-400 pt-0.5 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{mod.lockReason}</span>
                </p>
              )}
            </div>

            <span
              className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold border shrink-0 font-mono tabular-nums inline-flex items-center gap-1 ${statusClass}`}
            >
              {mod.isLocked && <Lock className="w-3 h-3" aria-hidden="true" />}
              <span>{statusText}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={mod.isLocked}
              onClick={() => onOpenLesson(mod.targetSlug)}
              className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                mod.isLocked
                  ? "bg-slate-100 border border-slate-200 text-slate-400 dark:bg-[#171717] dark:border-[#262626] dark:text-slate-500 cursor-not-allowed"
                  : "bg-[#0f172a] hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 cursor-pointer"
              }`}
            >
              {mod.isLocked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{renderModuleActionLabel(mod)}</span>
            </button>
            <button
              type="button"
              onClick={() => setDetailModalModule(mod)}
              className="min-h-[40px] px-4 rounded-lg border border-slate-200 dark:border-[#2a3040] bg-white dark:bg-[#141720] hover:bg-slate-50 dark:hover:bg-[#1b202d] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              Detail Modul
            </button>
            {mod.quizCount > 0 && onOpenQuiz && !mod.isLocked && (
              <button
                type="button"
                onClick={() => onOpenQuiz(mod.id)}
                className="min-h-[40px] px-3.5 rounded-lg border border-slate-200 dark:border-[#2a3040] bg-white dark:bg-[#141720] hover:bg-slate-50 dark:hover:bg-[#1b202d] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileQuestion className="w-3.5 h-3.5 text-[#e3252f]" aria-hidden="true" />
                <span>Kuis</span>
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 py-4 pb-24">
      {/* Bar Atas Mobile untuk Membuka Sidebar Ruang Belajar & Tanya Tutor */}
      <div className="lg:hidden mb-4 flex items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-[#222736]">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-[#272c3a] bg-white dark:bg-[#101218] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer"
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
          <span>Menu Belajar</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {SECTION_TITLES[activeSection]}
          </span>
          {onOpenTutor && (
            <button
              type="button"
              onClick={onOpenTutor}
              className="min-h-[36px] px-3 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tanya Tutor</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row items-start gap-6">
        <LearningWorkspaceSidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          onBackToLanding={onBackToLanding}
          userName={user?.name}
          overallPercent={overall.percentage}
          allNotesCount={allNotes.length}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
          onOpenTutor={onOpenTutor}
        />

        <div className="flex-1 min-w-0 w-full space-y-8">
          {/* Error Banner */}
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

          {/* ==============================================================
              VIEW 1: BERANDA (DICODING-INSPIRED WORKSPACE DASHBOARD)
              ============================================================== */}
          {activeSection === "beranda" && (
            <>
              {/* Top Section: Progres Belajar (2-Column Highlight Cards) */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    Progres Belajar
                  </h1>
                  <button
                    type="button"
                    onClick={() => setActiveSection("progres")}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                  >
                    Lihat semua
                  </button>
                </div>

                {isLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {[1, 2].map((n) => (
                      <div
                        key={n}
                        className="h-64 rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] animate-pulse"
                      />
                    ))}
                  </div>
                ) : featuredProgressModules.length === 0 ? (
                  <div className="rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] p-8 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    Belum ada modul pembelajaran yang tersedia.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {featuredProgressModules.map((mod) => (
                      <article
                        key={mod.id}
                        className="rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] p-6 flex flex-col justify-between"
                      >
                        <div className="flex flex-col items-center text-center">
                          <LearningLevelEmblem level={mod.level} size="lg" />
                          <h2 className="mt-4 text-base font-bold text-slate-900 dark:text-white leading-snug max-w-sm">
                            {mod.title}
                          </h2>
                          <p className="mt-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400 line-clamp-2 max-w-md leading-relaxed">
                            {mod.summary ||
                              "Pelajari konsep inti, perhitungan rasio, dan penerapannya pada bursa saham Indonesia."}
                          </p>
                        </div>

                        <div className="mt-6 space-y-3">
                          <div className="space-y-1.5">
                            <div
                              role="progressbar"
                              aria-label={`Progres ${mod.title}`}
                              aria-valuenow={mod.percent}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              className="h-2 w-full rounded-full bg-slate-100 dark:bg-[#1d2230] overflow-hidden"
                            >
                              <div
                                className="h-full bg-[#0f172a] dark:bg-emerald-500 transition-[width] duration-300"
                                style={{ width: `${mod.percent}%` }}
                              />
                            </div>
                            <div className="text-right text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                              {mod.percent}%
                            </div>
                          </div>

                          <div className="flex justify-end">
                            <button
                              type="button"
                              disabled={mod.isLocked}
                              onClick={() => onOpenLesson(mod.targetSlug)}
                              className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                                mod.isLocked
                                  ? "bg-slate-100 border border-slate-200 text-slate-400 dark:bg-[#171717] dark:border-[#262626] dark:text-slate-500 cursor-not-allowed"
                                  : "bg-[#0f172a] hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 cursor-pointer"
                              }`}
                            >
                              {mod.isLocked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                              <span>{renderModuleActionLabel(mod)}</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              {/* Bottom Asymmetric Row: Rekomendasi Modul (Left) + Ringkasan & Pendamping (Right) */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                <section className="xl:col-span-8 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                      Rekomendasi Modul
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveSection("modul")}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                    >
                      Lihat Semua
                    </button>
                  </div>

                  {isLoading ? (
                    <div className="space-y-3">
                      {[1, 2].map((n) => (
                        <div
                          key={n}
                          className="h-32 rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] animate-pulse"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="space-y-3.5">
                      {recommendedModules.map((mod) => renderModuleRowCard(mod))}
                    </div>
                  )}
                </section>

                <aside className="xl:col-span-4 space-y-4">
                  {/* Card 1: Ringkasan Belajar */}
                  <div className="rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                          Ringkasan Belajar
                        </h3>
                        <button
                          type="button"
                          onClick={() => setActiveSection("progres")}
                          className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white mt-0.5 cursor-pointer"
                        >
                          Lihat detail progres
                        </button>
                      </div>
                      <CalendarCheck2
                        className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0"
                        aria-hidden="true"
                      />
                    </div>

                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {overall.completedLessons} dari {overall.totalLessons} materi telah selesai dibaca ({overall.percentage}%). Selesaikan seluruh materi dan raih nilai kuis minimal {PASSING_SCORE_THRESHOLD}% untuk membuka modul berikutnya.
                    </p>

                    <div className="grid grid-cols-3 gap-2 pt-1">
                      {LEVEL_ORDER.map((lvl) => {
                        const b = stats?.byLevel?.[lvl] || {
                          completedLessons: 0,
                          totalLessons: 0,
                        };
                        return (
                          <div
                            key={lvl}
                            className="rounded-lg bg-slate-50 dark:bg-[#141720] border border-slate-200/80 dark:border-[#222736] px-2.5 py-2 text-center"
                          >
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {LEVEL_DETAILS[lvl].shortLabel}
                            </div>
                            <div className="text-xs font-mono tabular-nums font-bold text-slate-900 dark:text-white mt-0.5">
                              {b.completedLessons}/{b.totalLessons}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {resumeSlug && (
                      <button
                        type="button"
                        onClick={() => onOpenLesson(resumeSlug)}
                        className="w-full min-h-[42px] rounded-lg bg-[#0f172a] hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
                      >
                        Lanjutkan Belajar
                      </button>
                    )}
                  </div>

                  {/* Card 2: Pendamping Belajar */}
                  <div className="rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        Pendamping Belajar
                      </h3>
                      <NotebookPen
                        className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0"
                        aria-hidden="true"
                      />
                    </div>

                    <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                      <li className="flex items-center justify-between gap-2">
                        <span>Catatan belajar tersimpan</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                          {allNotes.length}
                        </span>
                      </li>
                      <li className="flex items-center justify-between gap-2">
                        <span>Modul diselesaikan</span>
                        <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                          {overall.completedModules}/{overall.totalModules}
                        </span>
                      </li>
                    </ul>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveSection("catatan")}
                        className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-[#2a3040] bg-white dark:bg-[#141720] hover:bg-slate-50 dark:hover:bg-[#1b202d] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        Buka Catatan
                      </button>
                      <button
                        type="button"
                        onClick={onOpenTutor}
                        className="min-h-[40px] px-3 rounded-lg bg-[#0f172a] hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tanya Tutor</span>
                      </button>
                    </div>
                  </div>
                </aside>
              </div>
            </>
          )}

          {/* ==============================================================
              VIEW 2: PROGRES BELAJAR
              ============================================================== */}
          {activeSection === "progres" && (
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    Progres Belajar
                  </h1>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {overall.completedLessons} dari {overall.totalLessons} materi selesai dibaca ({overall.percentage}%)
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Filter status progres"
                  className="flex flex-wrap items-center gap-1.5"
                >
                  {[
                    { id: "ALL", label: "Semua" },
                    { id: "IN_PROGRESS", label: "Sedang Dipelajari" },
                    { id: "COMPLETED", label: "Selesai" },
                    { id: "NOT_STARTED", label: "Belum Dimulai" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={progressStatusFilter === tab.id}
                      onClick={() => setProgressStatusFilter(tab.id)}
                      className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                        progressStatusFilter === tab.id
                          ? "bg-[#0f172a] text-white dark:bg-white dark:text-slate-950"
                          : "bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredProgressModules.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] p-8 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  Belum ada modul pada kategori status ini.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredProgressModules.map((mod) => (
                    <div
                      key={mod.id}
                      className="rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <LearningLevelEmblem level={mod.level} size="md" />
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {mod.title}
                            </h3>
                            <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400 shrink-0">
                              {mod.completedInMod}/{mod.totalInMod} ({mod.percent}%)
                            </span>
                          </div>
                          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#1d2230] overflow-hidden">
                            <div
                              className="h-full bg-[#0f172a] dark:bg-emerald-500 transition-[width] duration-300"
                              style={{ width: `${mod.percent}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isUpdatingProgress || mod.isLocked}
                          onClick={() => onToggleModuleCompleted(mod)}
                          className={`min-h-[38px] px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50 ${
                            mod.isLocked
                              ? "bg-slate-100 dark:bg-[#171717] border-slate-200 dark:border-[#262626] text-slate-400 cursor-not-allowed"
                              : mod.status === "COMPLETED"
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399] cursor-pointer"
                                : "bg-white dark:bg-[#141720] border-slate-200 dark:border-[#2a3040] text-slate-700 dark:text-slate-300 cursor-pointer"
                          }`}
                        >
                          {mod.isLocked ? (
                            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          <span>
                            {mod.isLocked
                              ? "Terkunci"
                              : mod.status === "COMPLETED"
                                ? "Selesai"
                                : "Tandai Selesai"}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={mod.isLocked}
                          onClick={() => onOpenLesson(mod.targetSlug)}
                          className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                            mod.isLocked
                              ? "bg-slate-100 border border-slate-200 text-slate-400 dark:bg-[#171717] dark:border-[#262626] dark:text-slate-500 cursor-not-allowed"
                              : "bg-[#0f172a] hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 cursor-pointer"
                          }`}
                        >
                          {mod.isLocked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                          <span>{renderModuleActionLabel(mod)}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* ==============================================================
              VIEW 3: SEMUA MODUL
              ============================================================== */}
          {activeSection === "modul" && (
            <section className="space-y-5">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Semua Modul
                </h1>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <div className="relative w-full sm:w-56">
                    <label htmlFor="workspace-module-search" className="sr-only">
                      Cari modul pembelajaran
                    </label>
                    <Search
                      className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="workspace-module-search"
                      type="search"
                      value={moduleSearch}
                      onChange={(e) => setModuleSearch(e.target.value)}
                      placeholder="Cari modul..."
                      className="w-full h-9 pl-8 pr-8 rounded-lg text-xs bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-500"
                    />
                    {moduleSearch && (
                      <button
                        type="button"
                        onClick={() => setModuleSearch("")}
                        aria-label="Hapus pencarian"
                        className="w-7 h-7 rounded flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 absolute right-1 top-1/2 -translate-y-1/2 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div
                    role="tablist"
                    aria-label="Filter level modul"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    {[
                      { id: "ALL", label: "Semua" },
                      { id: "BEGINNER", label: "Pemula" },
                      { id: "INTERMEDIATE", label: "Menengah" },
                      { id: "ADVANCED", label: "Mahir" },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={moduleLevelFilter === tab.id}
                        onClick={() => setModuleLevelFilter(tab.id)}
                        className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                          moduleLevelFilter === tab.id
                            ? "bg-[#0f172a] text-white dark:bg-white dark:text-slate-950"
                            : "bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] text-slate-600 dark:text-slate-300"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {filteredCatalogModules.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] p-8 text-center space-y-3">
                  <BookOpen
                    className="w-6 h-6 text-slate-400 mx-auto"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Tidak ada modul yang sesuai dengan filter.
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {filteredCatalogModules.map((mod) => renderModuleRowCard(mod))}
                </div>
              )}
            </section>
          )}

          {/* ==============================================================
              VIEW 4: JALUR BELAJAR (3-LEVEL ROADMAP TERINTEGRASI)
              ============================================================== */}
          {activeSection === "jalur" && (
            <LearningRoadmapView
              embedded={true}
              courses={courses}
              stats={stats}
              isAuthenticated={true}
              guestProgressMap={{}}
              isLoading={isLoading}
              error={error}
              onRetry={onRetry}
              onOpenLesson={onOpenLesson}
              onToggleModuleCompleted={onToggleModuleCompleted}
              isUpdatingProgress={isUpdatingProgress}
              recommendedLesson={recommendedLesson}
            />
          )}

          {/* ==============================================================
              VIEW 5: CATATAN SAYA
              ============================================================== */}
          {activeSection === "catatan" && (
            <section className="space-y-5">
              <div>
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                  Catatan Saya
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Seluruh catatan belajar yang Anda simpan saat membaca materi.
                </p>
              </div>

              {isLoadingAllNotes ? (
                <div className="space-y-3">
                  {[1, 2].map((n) => (
                    <div
                      key={n}
                      className="h-24 rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] animate-pulse"
                    />
                  ))}
                </div>
              ) : allNotes.length === 0 ? (
                <div className="rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] p-8 text-center space-y-3">
                  <NotebookPen
                    className="w-6 h-6 text-slate-400 mx-auto"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Anda belum menyimpan catatan belajar. Buka salah satu materi lalu gunakan tab Catatan pada sidebar reader.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {allNotes.map((note) => (
                    <article
                      key={note.id}
                      className="rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736] p-5 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          {note.lesson?.slug ? (
                            <a
                              href={`/learn/${encodeURIComponent(note.lesson.slug)}`}
                              onClick={(e) => {
                                e.preventDefault();
                                onOpenLesson(note.lesson.slug);
                              }}
                              className="text-xs font-bold text-slate-900 dark:text-white hover:text-[#e3252f] dark:hover:text-[#f87171] truncate cursor-pointer"
                            >
                              {note.lesson.title || note.title}
                            </a>
                          ) : (
                            <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                              {note.title}
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => onDeleteNoteGlobal(note.id)}
                            aria-label="Hapus catatan"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 shrink-0 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                          {note.content}
                        </p>
                      </div>

                      {note.updatedAt && (
                        <div className="text-[11px] font-mono text-slate-400">
                          Diperbarui{" "}
                          {new Date(note.updatedAt).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      <ModuleDetailModal
        moduleItem={detailModalModule}
        open={Boolean(detailModalModule)}
        onClose={() => setDetailModalModule(null)}
        onStartLesson={onOpenLesson}
        isAuthenticated={true}
      />
    </div>
  );
}
