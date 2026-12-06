import React from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileQuestion,
  Loader2,
  Lock,
  Menu,
  MessageSquare,
  RefreshCw,
} from "lucide-react";
import {
  LEVEL_DETAILS,
  PASSING_SCORE_THRESHOLD,
  getDisplayLessonTitle,
} from "../../utils/learningHelpers";
import { getSafeExternalUrl } from "../../utils/safeUrl";
import StructuredLessonRenderer from "./StructuredLessonRenderer";

export default function LearningLessonReader({
  lessonDetail,
  lessonContext,
  effectiveStatus,
  isLoading,
  error,
  errorCode = null,
  lockDetails = null,
  onRetry,
  onBackToRoadmap,
  onSelectLesson,
  onToggleCompleted,
  isUpdatingProgress,
  progressFeedback,
  onOpenQuiz,
  onOpenTutor = null,
  onOpenMobileSidebar,
}) {
  if (isLoading) {
    return (
      <div
        className="flex-1 rounded-xl bg-white dark:bg-[#0e0e0e] border border-slate-200 dark:border-[#222222] p-6 sm:p-8 space-y-4 animate-pulse"
        aria-busy="true"
        aria-label="Memuat materi pembelajaran"
      >
        <div className="h-4 w-40 rounded bg-slate-200 dark:bg-[#222222]" />
        <div className="h-7 w-2/3 rounded bg-slate-200 dark:bg-[#222222]" />
        <div className="h-48 w-full rounded-lg bg-slate-100 dark:bg-[#161616]" />
      </div>
    );
  }

  if (error || !lessonDetail) {
    if (errorCode === "MODULE_LOCKED") {
      const prereq = lockDetails?.prerequisiteModule || null;
      const threshold =
        lockDetails?.passingThreshold ||
        prereq?.passingThreshold ||
        PASSING_SCORE_THRESHOLD;
      const prereqSlug = prereq?.firstLessonSlug || prereq?.slug || null;

      return (
        <div
          role="alert"
          className="flex-1 rounded-xl bg-white dark:bg-[#0e0e0e] border border-slate-200 dark:border-[#222222] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-[#181818] border border-slate-200 dark:border-[#272727] flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-slate-700 dark:text-slate-300" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Modul Terkunci
              </span>
              <h1 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                Selesaikan Modul Sebelumnya Terlebih Dahulu
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {error ||
                  `Selesaikan seluruh materi dan raih skor kuis minimal ${threshold}% pada modul sebelumnya untuk membuka modul ini.`}
              </p>
            </div>
          </div>

          {prereq && (
            <div className="rounded-lg bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] p-4 space-y-2.5">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Syarat pada modul: {prereq.title}
              </div>
              <ul className="space-y-1.5 text-xs">
                <li className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  {prereq.lessonsCompleted ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#34d399] shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    Selesaikan seluruh materi ({prereq.completedLessonsCount}/{prereq.totalLessonsCount})
                  </span>
                </li>
                {prereq.quizCount > 0 && (
                  <li className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                    {prereq.quizPassed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#34d399] shrink-0" aria-hidden="true" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      Lulus kuis evaluasi minimal {threshold}% (skor terbaik:{" "}
                      {prereq.bestQuizScore !== null && prereq.bestQuizScore !== undefined
                        ? `${Math.round(prereq.bestQuizScore)}%`
                        : "belum dikerjakan"}
                      )
                    </span>
                  </li>
                )}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5">
            {prereqSlug && (
              <button
                type="button"
                onClick={() => onSelectLesson(prereqSlug)}
                className="min-h-[42px] px-4 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Buka Modul Prasyarat</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <a
              href="/learn"
              onClick={(e) => {
                e.preventDefault();
                onBackToRoadmap();
              }}
              className="min-h-[42px] px-4 rounded-lg border border-slate-200 dark:border-[#272727] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kembali ke Roadmap</span>
            </a>
          </div>
        </div>
      );
    }

    return (
      <div
        role="alert"
        className="flex-1 rounded-xl bg-white dark:bg-[#0e0e0e] border border-slate-200 dark:border-[#222222] p-6 sm:p-8 space-y-4"
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle
            className="w-5 h-5 text-rose-600 dark:text-[#f87171] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h1 className="text-base font-bold text-slate-900 dark:text-white">
              Materi Tidak Dapat Dimuat
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {error || "Materi tidak ditemukan atau belum dipublikasikan."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[40px] px-4 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Muat Ulang</span>
          </button>
          <a
            href="/learn"
            onClick={(e) => {
              e.preventDefault();
              onBackToRoadmap();
            }}
            className="min-h-[40px] px-4 rounded-lg border border-slate-200 dark:border-[#272727] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali</span>
          </a>
        </div>
      </div>
    );
  }

  const level = lessonDetail.difficultyLevel || lessonDetail.level || "BEGINNER";
  const levelLabel = LEVEL_DETAILS[level]?.shortLabel || "Pemula";
  const readingMinutes =
    lessonDetail.estimatedDuration || lessonDetail.estimatedMinutes || 5;
  const displayTitle = getDisplayLessonTitle(lessonDetail, lessonContext?.module);
  const isCompleted = effectiveStatus === "COMPLETED";
  const quizCount =
    lessonDetail.quizCount || lessonContext?.module?.quizCount || 0;
  const prevLesson = lessonContext?.prevLesson || null;
  const nextLesson = lessonContext?.nextLesson || null;
  const currentModuleProgression = lessonContext?.currentModuleProgression || null;
  const isCrossModuleNext = Boolean(
    nextLesson && lessonContext?.isNextLessonDifferentModule
  );
  const passingThreshold =
    currentModuleProgression?.passingThreshold || PASSING_SCORE_THRESHOLD;
  const canMoveToNextModule =
    !isCrossModuleNext ||
    (Boolean(currentModuleProgression?.isModulePassed) &&
      lessonContext?.nextModule?.isUnlocked !== false);

  return (
    <article className="flex-1 min-w-0 rounded-xl bg-white dark:bg-[#0e0e0e] border border-slate-200 dark:border-[#222222]">
      {/* Top Bar Lengket dengan Akses Cepat Tanya Tutor */}
      <div className="sticky top-14 lg:top-16 z-20 rounded-t-xl px-5 sm:px-8 py-3 border-b border-slate-200/90 dark:border-[#22242d] bg-white/95 dark:bg-[#0e0e0e]/95 backdrop-blur-xs flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Buka daftar materi dan catatan"
            className="lg:hidden min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-[#272727] text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
            <span>Materi</span>
          </button>

          <nav
            aria-label="Breadcrumb materi"
            className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 min-w-0"
          >
            <a
              href="/learn"
              onClick={(e) => {
                e.preventDefault();
                onBackToRoadmap();
              }}
              className="hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              Kurikulum
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-slate-700 dark:text-slate-300 font-medium">
              {levelLabel}
            </span>
          </nav>
        </div>

        <div className="flex items-center gap-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
          <span>{readingMinutes} mnt baca</span>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-[#34d399] font-sans font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Selesai</span>
            </span>
          )}
          {onOpenTutor && (
            <button
              type="button"
              onClick={onOpenTutor}
              className="min-h-[36px] px-3.5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white font-sans text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Tanya Tutor</span>
            </button>
          )}
        </div>
      </div>

      {/* Isi Artikel */}
      <div className="p-5 sm:p-8 space-y-6">
        <header className="space-y-3 pb-5 border-b border-slate-100 dark:border-[#1c1c1c]">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white leading-snug">
            {displayTitle}
          </h1>

          {lessonDetail.summary && (
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {lessonDetail.summary}
            </p>
          )}

          {Array.isArray(lessonDetail.learningObjectives) &&
            lessonDetail.learningObjectives.length > 0 && (
              <div className="border-l-2 border-slate-300 dark:border-[#333333] pl-4 py-1 space-y-1.5">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Tujuan Pembelajaran
                </div>
                <ul className="space-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 list-disc pl-4">
                  {lessonDetail.learningObjectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>
            )}
        </header>

        <StructuredLessonRenderer
          contentBlocks={lessonDetail.contentBlocks}
          contentBody={lessonDetail.contentBody}
          onSelectRelatedSlug={onSelectLesson}
        />

        {Array.isArray(lessonDetail.references) &&
          lessonDetail.references.length > 0 && (
            <section
              aria-label="Referensi resmi"
              className="pt-4 border-t border-slate-100 dark:border-[#1c1c1c] space-y-2"
            >
              <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Referensi
              </h2>
              <ul className="space-y-1.5">
                {lessonDetail.references.map((ref, idx) => {
                  const safeHref = getSafeExternalUrl(ref?.url);
                  const titleText = ref?.title || safeHref || "Referensi Pasar Modal";
                  return (
                    <li key={idx} className="text-xs">
                      {safeHref ? (
                        <a
                          href={safeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200 hover:text-[#e3252f] dark:hover:text-white underline underline-offset-4 cursor-pointer"
                        >
                          <span>{titleText}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-slate-600 dark:text-slate-300">
                          {titleText}
                        </span>
                      )}
                      {ref?.source && (
                        <span className="ml-1.5 text-slate-400">
                          ({ref.source})
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

        {/* Footer Penyelesaian & Navigasi Berurutan */}
        <footer className="pt-6 border-t border-slate-100 dark:border-[#1c1c1c] space-y-4">
          {progressFeedback && (
            <div
              role="status"
              className={`px-3.5 py-2.5 rounded-lg border text-xs font-medium ${
                progressFeedback.type === "error"
                  ? "bg-rose-50 border-rose-200 text-rose-700 dark:bg-[#2a0e12] dark:border-[#4c151c] dark:text-rose-300"
                  : "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]"
              }`}
            >
              {progressFeedback.message}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isUpdatingProgress}
                onClick={() => onToggleCompleted(lessonDetail)}
                className={`min-h-[44px] px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                  isCompleted
                    ? "bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]"
                    : "bg-[#e3252f] hover:bg-[#c91f28] text-white"
                }`}
              >
                {isUpdatingProgress ? (
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {isCompleted ? "Selesai Dibaca" : "Tandai Selesai Dibaca"}
                </span>
              </button>

              {quizCount > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenQuiz(lessonDetail.moduleId)}
                  className="min-h-[44px] px-4 rounded-lg border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#141414] hover:bg-slate-50 dark:hover:bg-[#1c1c1c] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <FileQuestion className="w-4 h-4 text-[#e3252f]" aria-hidden="true" />
                  <span>Kuis ({quizCount} Soal)</span>
                </button>
              )}
            </div>

            <span className="text-xs text-slate-400 dark:text-slate-500">
              {quizCount > 0
                ? `Selesaikan materi & lulus kuis min. ${passingThreshold}% untuk lanjut modul berikutnya.`
                : "Selesaikan seluruh materi modul untuk membuka modul berikutnya."}
            </span>
          </div>

          {isCrossModuleNext && !canMoveToNextModule && currentModuleProgression && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Syarat Pindah ke Modul Berikutnya</span>
                </div>
                {quizCount > 0 && !currentModuleProgression.quizPassed && (
                  <button
                    type="button"
                    onClick={() => onOpenQuiz(lessonDetail.moduleId)}
                    className="min-h-[32px] px-3 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-[11px] font-semibold cursor-pointer"
                  >
                    Kerjakan Kuis Sekarang
                  </button>
                )}
              </div>

              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  {currentModuleProgression.lessonsCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-[#34d399] shrink-0" aria-hidden="true" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    Materi modul selesai dibaca ({currentModuleProgression.completedLessonsCount}/{currentModuleProgression.totalLessonsCount})
                  </span>
                </li>
                {quizCount > 0 && (
                  <li className="flex items-center gap-2">
                    {currentModuleProgression.quizPassed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-[#34d399] shrink-0" aria-hidden="true" />
                    ) : (
                      <Circle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
                    )}
                    <span>
                      Nilai kuis minimal {passingThreshold}% (skor terbaik:{" "}
                      {currentModuleProgression.bestQuizScore !== null
                        ? `${Math.round(currentModuleProgression.bestQuizScore)}%`
                        : "belum ada"}
                      )
                    </span>
                  </li>
                )}
              </ul>
            </div>
          )}

          {(prevLesson || nextLesson) && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-2">
              {prevLesson ? (
                <a
                  href={`/learn/${encodeURIComponent(prevLesson.slug)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectLesson(prevLesson.slug);
                  }}
                  className="min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#242424] hover:bg-slate-50 dark:hover:bg-[#141414] inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate max-w-[220px]">
                    {getDisplayLessonTitle(prevLesson)}
                  </span>
                </a>
              ) : (
                <div />
              )}

              {nextLesson &&
                (canMoveToNextModule ? (
                  <a
                    href={`/learn/${encodeURIComponent(nextLesson.slug)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectLesson(nextLesson.slug);
                    }}
                    className={`min-h-[44px] px-3.5 py-2 rounded-lg border inline-flex items-center justify-end gap-2 text-xs font-semibold cursor-pointer ${
                      isCrossModuleNext
                        ? "border-emerald-300 dark:border-[#0e4429] bg-emerald-50 dark:bg-[#062c19] text-emerald-800 dark:text-[#34d399] hover:bg-emerald-100 dark:hover:bg-[#0a3c23]"
                        : "border-slate-200 dark:border-[#242424] hover:bg-slate-50 dark:hover:bg-[#141414] text-slate-900 dark:text-white"
                    }`}
                  >
                    <span className="truncate max-w-[240px]">
                      {isCrossModuleNext
                        ? `Lanjut Modul: ${getDisplayLessonTitle(nextLesson)}`
                        : getDisplayLessonTitle(nextLesson)}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    title={
                      lessonContext?.nextModule?.lockReason ||
                      `Selesaikan materi dan kuis minimal ${passingThreshold}% untuk membuka modul berikutnya`
                    }
                    className="min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#242424] bg-slate-100 dark:bg-[#151515] inline-flex items-center justify-end gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500 cursor-not-allowed"
                  >
                    <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate max-w-[240px]">
                      Terkunci: {getDisplayLessonTitle(nextLesson)}
                    </span>
                  </button>
                ))}
            </div>
          )}
        </footer>
      </div>
    </article>
  );
}
