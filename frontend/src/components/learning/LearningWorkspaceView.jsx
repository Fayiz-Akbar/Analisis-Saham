import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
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
  IdxSkylineIllustration,
  InvestMascotIllustration,
  ModuleProgressOrbit,
} from "../edusim/EduSimAssets";
import {
  LEVEL_DETAILS,
  LEVEL_ORDER,
  PASSING_SCORE_THRESHOLD,
  computeActiveLearningLevel,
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
      ? "bg-slate-100 border-slate-200 text-slate-500 dark:bg-[#162033] dark:border-[#243247] dark:text-slate-400"
      : mod.status === "COMPLETED" && mod.quizPassed
        ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]"
        : mod.status === "IN_PROGRESS" ||
            (mod.status === "COMPLETED" && mod.quizCount > 0 && !mod.quizPassed)
          ? "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/60 dark:border-amber-800/50 dark:text-amber-300"
          : "bg-slate-100 border-slate-200 text-slate-600 dark:bg-[#171b24] dark:border-[#272c3a] dark:text-slate-300";

    return (
      <article
        key={mod.id}
        className={`edusim-paper edusim-card-interactive p-4 sm:p-5 flex flex-col sm:flex-row items-start gap-4 ${
          mod.isLocked ? "opacity-75" : ""
        }`}
      >
        <LearningLevelEmblem level={mod.level} size="lg" />

        <div className="flex-1 min-w-0 w-full space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <h3 className="edusim-heading text-sm sm:text-base font-bold text-[#182436] dark:text-white leading-snug">
                {mod.title}
              </h3>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#52627A] dark:text-[#A1A1AA]">
                <span className="inline-flex items-center gap-1 edusim-mono tabular-nums">
                  <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                  {mod.totalMinutes} menit
                </span>
                <span className="inline-flex items-center gap-1">
                  <BarChart2 className="w-3.5 h-3.5" aria-hidden="true" />
                  Level {levelLabel}
                </span>
                {mod.quizCount > 0 && (
                  <span className="inline-flex items-center gap-1 edusim-mono tabular-nums">
                    <FileQuestion className="w-3.5 h-3.5" aria-hidden="true" />
                    {mod.quizCount} kuis (min. {mod.passingThreshold}%)
                  </span>
                )}
                {mod.bestQuizScore !== null && mod.bestQuizScore !== undefined && (
                  <span
                    className={`edusim-mono tabular-nums font-semibold ${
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
                <p className="text-xs text-[#52627A] dark:text-[#A1A1AA] pt-0.5 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{mod.lockReason}</span>
                </p>
              )}
            </div>

            <span
              className={`px-2.5 py-0.5 rounded-[4px] text-[11px] font-bold border shrink-0 edusim-mono tabular-nums inline-flex items-center gap-1 ${statusClass}`}
            >
              {mod.isLocked && <Lock className="w-3 h-3" aria-hidden="true" />}
              <span>{statusText}</span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={mod.isLocked}
              onClick={() => onOpenLesson(mod.targetSlug)}
              className={`min-h-[40px] px-4 text-xs font-bold inline-flex items-center gap-1.5 ${
                mod.isLocked
                  ? "rounded-[6px] bg-slate-100 border border-slate-300 text-slate-400 dark:bg-[#162033] dark:border-[#243247] dark:text-slate-500 cursor-not-allowed"
                  : "edusim-btn-primary cursor-pointer"
              }`}
            >
              {mod.isLocked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{renderModuleActionLabel(mod)}</span>
              {!mod.isLocked && <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
            </button>
            <button
              type="button"
              onClick={() => setDetailModalModule(mod)}
              className="edusim-btn-secondary min-h-[40px] px-4 text-xs font-semibold cursor-pointer"
            >
              Detail Modul
            </button>
            {mod.quizCount > 0 && onOpenQuiz && !mod.isLocked && (
              <button
                type="button"
                onClick={() => onOpenQuiz(mod.id)}
                className="edusim-btn-secondary min-h-[40px] px-3.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <FileQuestion className="w-3.5 h-3.5 text-[#E3252F]" aria-hidden="true" />
                <span>Kuis</span>
              </button>
            )}
          </div>
        </div>
      </article>
    );
  };

  const firstName = String(user?.name || "Investor").trim().split(/\s+/)[0] || "Investor";
  const nextStepModule = featuredProgressModules[0] || recommendedModules[0] || null;
  const activeLearningLevel = useMemo(
    () => computeActiveLearningLevel(allModules),
    [allModules]
  );

  return (
    <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24">
      {/* Bar Atas Mobile untuk Membuka Investor Pass & Tanya Tutor */}
      <div className="lg:hidden mb-5 flex items-center justify-between gap-2 pb-3 border-b border-[#182436]/15 dark:border-white/15">
        <button
          type="button"
          onClick={() => setMobileNavOpen(true)}
          className="edusim-btn-secondary min-h-[42px] px-3 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
          <span>Investor Pass</span>
        </button>
        <div className="flex items-center gap-2">
          <span className="edusim-mono text-xs font-bold text-[#182436] dark:text-white">
            {SECTION_TITLES[activeSection]}
          </span>
          {onOpenTutor && (
            <button
              type="button"
              onClick={onOpenTutor}
              className="edusim-btn-primary min-h-[38px] px-3 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tutor</span>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-8">
        <LearningWorkspaceSidebar
          activeSection={activeSection}
          onSelectSection={setActiveSection}
          onBackToLanding={onBackToLanding}
          userName={user?.name}
          currentLevelLabel={activeLearningLevel.label}
          overallPercent={overall.percentage}
          completedModules={overall.completedModules}
          totalModules={overall.totalModules}
          nextModuleTitle={nextStepModule?.title || ""}
          allNotesCount={allNotes.length}
          mobileOpen={mobileNavOpen}
          onCloseMobile={() => setMobileNavOpen(false)}
          onOpenTutor={onOpenTutor}
        />

        <div
          key={activeSection}
          className="edusim-page-enter flex-1 min-w-0 w-full space-y-7"
        >
          {/* Error Banner */}
          {!isLoading && error && (
            <div
              role="alert"
              className="edusim-paper border-rose-500/50 bg-rose-50 dark:bg-[#240b0f] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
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
                className="edusim-btn-primary min-h-[40px] px-3.5 text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Muat Ulang</span>
              </button>
            </div>
          )}

          {/* ==============================================================
              VIEW 1: BERANDA (BLUEPRINT EDITORIAL WORKSPACE)
              ============================================================== */}
          {activeSection === "beranda" && (
            <>
              {/* Header Sapaan Ringkas + Skyline Modern BEI */}
              <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
                <div className="space-y-1.5 min-w-0">
                  <h1 className="edusim-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
                    Halo, {firstName}.
                  </h1>
                  <p className="text-sm text-slate-500 dark:text-[#A1A1AA]">
                    Progres belajar, materi kurikulum, dan evaluasi kuismu ada di sini.
                  </p>
                </div>
                <IdxSkylineIllustration className="w-56 sm:w-64 h-auto self-end" />
              </header>

              {/* Kartu Utama LANGKAH BERIKUTNYA (3-Zona Horizontal sesuai referensi) */}
              {isLoading ? (
                <div className="edusim-paper h-48 animate-pulse" />
              ) : nextStepModule ? (
                <section
                  aria-label="Langkah belajar berikutnya"
                  className="edusim-paper p-5 sm:p-6 flex flex-col xl:flex-row xl:items-center justify-between gap-6"
                >
                  <div className="space-y-3 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full bg-rose-50 dark:bg-sky-500/15 text-[#E3252F] dark:text-sky-300 text-[10px] font-bold uppercase tracking-wider">
                        Langkah Berikutnya
                      </span>
                      <span className="edusim-mono text-xs text-slate-400 dark:text-[#A1A1AA]">
                        {nextStepModule.totalMinutes} mnt · {nextStepModule.quizCount} Kuis
                      </span>
                    </div>

                    <h2 className="edusim-heading text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                      {nextStepModule.title}
                    </h2>

                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <span className="px-3 py-1 rounded-full bg-sky-50 dark:bg-indigo-500/15 text-sky-700 dark:text-indigo-300 edusim-mono text-xs font-semibold">
                        Materi {nextStepModule.completedInMod}/{nextStepModule.totalInMod}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 edusim-mono text-xs font-semibold">
                        Syarat Lulus {nextStepModule.passingThreshold}%
                      </span>
                    </div>
                  </div>

                  {/* Cincin Progres Interaktif Ringan di Tengah */}
                  <div className="hidden md:flex items-center justify-center shrink-0 px-2">
                    <ModuleProgressOrbit
                      percent={nextStepModule.percent}
                      bestQuizScore={nextStepModule.bestQuizScore}
                      passingThreshold={nextStepModule.passingThreshold}
                      className="w-24 h-24"
                    />
                  </div>

                  {/* Aksi Utama di Kanan */}
                  <div className="flex flex-col sm:flex-row xl:flex-col items-stretch sm:items-center xl:items-end gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={nextStepModule.isLocked}
                      onClick={() => onOpenLesson(nextStepModule.targetSlug)}
                      className="edusim-btn-primary min-h-[46px] px-6 text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                      <span>Lanjutkan Belajar</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>

                    {nextStepModule.quizCount > 0 && onOpenQuiz && !nextStepModule.isLocked && (
                      <button
                        type="button"
                        onClick={() => onOpenQuiz(nextStepModule.id)}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-900 dark:text-[#A1A1AA] dark:hover:text-white cursor-pointer py-1"
                      >
                        Langsung kerjakan kuis
                      </button>
                    )}
                  </div>
                </section>
              ) : null}

              {/* Grid 2 Kolom Ringkas: Status Tingkat Kurikulum + Pendamping */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                {/* Status Tingkat Kurikulum dengan Progress Bar Halus */}
                <section className="xl:col-span-8 edusim-paper p-5 sm:p-6 space-y-4 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <h2 className="edusim-heading text-sm font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
                        Status Kurikulum
                      </h2>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 edusim-mono text-[11px] font-bold">
                        {overall.percentage}%
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSection("progres")}
                      className="text-xs font-semibold text-[#3B82F6] dark:text-sky-400 hover:underline cursor-pointer"
                    >
                      Lihat semua
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {LEVEL_ORDER.map((lvl, idx) => {
                      const b = stats?.byLevel?.[lvl] || {
                        completedLessons: 0,
                        totalLessons: 0,
                      };
                      const pct =
                        b.totalLessons > 0
                          ? Math.round((b.completedLessons / b.totalLessons) * 100)
                          : 0;
                      const barColors = [
                        "bg-sky-400 dark:bg-sky-400",
                        "bg-emerald-400 dark:bg-emerald-400",
                        "bg-amber-400 dark:bg-amber-400",
                      ];
                      return (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => {
                            setModuleLevelFilter(lvl);
                            setActiveSection("modul");
                          }}
                          className="w-full text-left group space-y-1.5 cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-slate-800 dark:text-white group-hover:text-[#3B82F6] dark:group-hover:text-sky-300 transition-colors">
                              Tingkat {LEVEL_DETAILS[lvl].shortLabel}
                            </span>
                            <span className="edusim-mono tabular-nums text-[11px] font-semibold text-slate-500 dark:text-[#A1A1AA]">
                              {b.completedLessons}/{b.totalLessons} materi · {pct}%
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-white/[0.08] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-[width] duration-300 ${barColors[idx % barColors.length]}`}
                              style={{ width: `${Math.max(pct, 4)}%` }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Pendamping Belajar Ringkas */}
                <aside className="xl:col-span-4 edusim-paper p-5 space-y-4 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="edusim-heading text-sm font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
                      Pendamping
                    </h3>
                    <CalendarCheck2
                      className="w-4 h-4 text-slate-400 dark:text-sky-400"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="flex items-center gap-4">
                    <InvestMascotIllustration variant="scholar" className="w-16 h-16" />
                    <div className="space-y-1 text-xs min-w-0">
                      <p className="text-slate-600 dark:text-[#A1A1AA]">
                        Modul tuntas:{" "}
                        <strong className="edusim-mono text-slate-900 dark:text-white">
                          {overall.completedModules}/{overall.totalModules}
                        </strong>
                      </p>
                      <p className="text-slate-600 dark:text-[#A1A1AA]">
                        Catatan:{" "}
                        <strong className="edusim-mono text-slate-900 dark:text-white">
                          {allNotes.length}
                        </strong>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveSection("catatan")}
                      className="edusim-btn-secondary min-h-[38px] px-3 text-xs font-bold cursor-pointer"
                    >
                      Catatan
                    </button>
                    <button
                      type="button"
                      onClick={onOpenTutor}
                      className="edusim-btn-cobalt min-h-[38px] px-3 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Tutor AI</span>
                    </button>
                  </div>
                </aside>
              </div>

              {/* Rekomendasi Modul */}
              <section className="space-y-3.5">
                <div className="flex items-center justify-between">
                  <h2 className="edusim-heading text-sm font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
                    Rekomendasi Modul
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveSection("modul")}
                    className="text-xs font-semibold text-[#3B82F6] dark:text-white hover:underline cursor-pointer"
                  >
                    Lihat semua
                  </button>
                </div>

                {isLoading ? (
                  <div className="space-y-3">
                    {[1, 2].map((n) => (
                      <div key={n} className="edusim-paper h-28 animate-pulse" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {recommendedModules.map((mod) => renderModuleRowCard(mod))}
                  </div>
                )}
              </section>
            </>
          )}

          {/* ==============================================================
              VIEW 2: PROGRES BELAJAR
              ============================================================== */}
          {activeSection === "progres" && (
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h1 className="edusim-display text-2xl sm:text-3xl font-extrabold text-[#182436] dark:text-white">
                    Progres Belajar
                  </h1>
                  <p className="text-xs text-[#52627A] dark:text-[#A1A1AA] mt-0.5">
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
                      className={`min-h-[38px] px-3 rounded-[6px] text-xs font-bold cursor-pointer border-[1.5px] transition-colors ${
                        progressStatusFilter === tab.id
                          ? "bg-slate-700 border-slate-700 text-white dark:bg-zinc-100 dark:border-zinc-100 dark:text-zinc-900"
                          : "bg-[#FFFDF7] border-[#182436]/25 text-[#182436] dark:bg-[#0f172a] dark:border-white/20 dark:text-[#D4D4D8]"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredProgressModules.length === 0 ? (
                <div className="edusim-paper p-8 text-center text-xs sm:text-sm text-[#52627A] dark:text-[#A1A1AA]">
                  Belum ada modul pada kategori status ini.
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredProgressModules.map((mod) => (
                    <div
                      key={mod.id}
                      className="edusim-paper p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <LearningLevelEmblem level={mod.level} size="md" />
                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="edusim-heading text-sm font-bold text-[#182436] dark:text-white truncate">
                              {mod.title}
                            </h3>
                            <span className="edusim-mono tabular-nums text-xs text-[#52627A] dark:text-[#A1A1AA] shrink-0">
                              {mod.completedInMod}/{mod.totalInMod} ({mod.percent}%)
                            </span>
                          </div>
                          <div className="h-2 w-full rounded-[3px] bg-[#DCE8FC] dark:bg-[#162033] overflow-hidden border border-[#182436]/15 dark:border-white/10">
                            <div
                              className="h-full bg-[#1D4ED8] dark:bg-sky-400 transition-[width] duration-300"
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
                          className={`min-h-[38px] px-3 rounded-[6px] border-[1.5px] text-xs font-bold inline-flex items-center gap-1.5 disabled:opacity-50 ${
                            mod.isLocked
                              ? "bg-slate-100 dark:bg-[#162033] border-slate-300 dark:border-[#243247] text-slate-400 cursor-not-allowed"
                              : mod.status === "COMPLETED"
                                ? "bg-emerald-50 border-emerald-600 text-emerald-800 dark:bg-[#062c19] dark:border-[#34d399] dark:text-[#34d399] cursor-pointer"
                                : "edusim-btn-secondary cursor-pointer"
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
                          className={`min-h-[38px] px-3.5 text-xs font-bold inline-flex items-center gap-1.5 ${
                            mod.isLocked
                              ? "rounded-[6px] bg-slate-100 border border-slate-300 text-slate-400 dark:bg-[#162033] dark:border-[#243247] dark:text-slate-500 cursor-not-allowed"
                              : "edusim-btn-primary cursor-pointer"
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
                <h1 className="edusim-display text-2xl sm:text-3xl font-extrabold text-[#182436] dark:text-white">
                  Semua Modul
                </h1>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                  <div className="relative w-full sm:w-56">
                    <label htmlFor="workspace-module-search" className="sr-only">
                      Cari modul pembelajaran
                    </label>
                    <Search
                      className="w-3.5 h-3.5 text-[#52627A] dark:text-[#A1A1AA] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="workspace-module-search"
                      type="search"
                      value={moduleSearch}
                      onChange={(e) => setModuleSearch(e.target.value)}
                      placeholder="Cari modul..."
                      className="w-full h-10 pl-8 pr-8 rounded-[6px] text-xs bg-[#FFFDF7] dark:bg-[#0f172a] border-[1.5px] border-[#182436]/30 dark:border-white/25 text-[#182436] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#1D4ED8] dark:focus:border-white/50"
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
                        className={`min-h-[38px] px-3 rounded-[6px] border-[1.5px] text-xs font-bold cursor-pointer transition-colors ${
                          moduleLevelFilter === tab.id
                            ? "bg-slate-700 border-slate-700 text-white dark:bg-zinc-100 dark:border-zinc-100 dark:text-zinc-900"
                            : "bg-[#FFFDF7] border-[#182436]/25 text-[#182436] dark:bg-[#0f172a] dark:border-white/20 dark:text-[#D4D4D8]"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {filteredCatalogModules.length === 0 ? (
                <div className="edusim-paper p-8 text-center space-y-3">
                  <BookOpen
                    className="w-6 h-6 text-[#52627A] mx-auto"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-[#52627A] dark:text-[#A1A1AA]">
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
                <h1 className="edusim-display text-2xl sm:text-3xl font-extrabold text-[#182436] dark:text-white">
                  Catatan Saya
                </h1>
                <p className="text-xs text-[#52627A] dark:text-[#A1A1AA] mt-0.5">
                  Seluruh catatan belajar yang Anda simpan saat membaca materi.
                </p>
              </div>

              {isLoadingAllNotes ? (
                <div className="space-y-3">
                  {[1, 2].map((n) => (
                    <div key={n} className="h-24 edusim-paper animate-pulse" />
                  ))}
                </div>
              ) : allNotes.length === 0 ? (
                <div className="edusim-paper p-8 text-center space-y-3">
                  <NotebookPen
                    className="w-6 h-6 text-[#52627A] mx-auto"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-[#52627A] dark:text-[#A1A1AA]">
                    Anda belum menyimpan catatan belajar. Buka salah satu materi lalu gunakan tab Catatan pada sidebar reader.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {allNotes.map((note) => (
                    <article
                      key={note.id}
                      className="edusim-paper p-5 flex flex-col justify-between gap-3"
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
