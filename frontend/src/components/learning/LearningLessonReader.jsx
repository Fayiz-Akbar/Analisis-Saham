import React from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileQuestion,
  Loader2,
  Menu,
  RefreshCw,
} from "lucide-react";
import { LevelBadge } from "../admin/adminConstants";
import { LEVEL_DETAILS, PROGRESS_META } from "../../utils/learningHelpers";
import { getSafeExternalUrl } from "../../utils/safeUrl";
import StructuredLessonRenderer from "./StructuredLessonRenderer";

export default function LearningLessonReader({
  lessonDetail,
  lessonContext,
  effectiveStatus,
  isLoading,
  error,
  onRetry,
  onBackToRoadmap,
  onSelectLesson,
  onToggleCompleted,
  isUpdatingProgress,
  progressFeedback,
  onOpenQuiz,
  onOpenMobileSidebar,
}) {
  if (isLoading) {
    return (
      <div
        className="flex-1 rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] p-6 sm:p-8 space-y-5 animate-pulse"
        aria-busy="true"
        aria-label="Memuat materi pembelajaran"
      >
        <div className="h-4 w-52 rounded bg-slate-200 dark:bg-[#222222]" />
        <div className="h-8 w-3/4 rounded bg-slate-200 dark:bg-[#222222]" />
        <div className="h-4 w-full rounded bg-slate-100 dark:bg-[#181818]" />
        <div className="h-48 w-full rounded-xl bg-slate-100 dark:bg-[#161616]" />
      </div>
    );
  }

  if (error || !lessonDetail) {
    return (
      <div
        role="alert"
        className="flex-1 rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] p-6 sm:p-10 space-y-4"
      >
        <div className="flex items-start gap-3">
          <AlertCircle
            className="w-5 h-5 text-rose-600 dark:text-[#f87171] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-1">
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              Materi Tidak Dapat Dimuat
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              {error || "Materi pembelajaran tidak ditemukan atau belum dipublikasikan."}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-2">
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[44px] px-4 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Muat Ulang Materi</span>
          </button>
          <a
            href="/learn"
            onClick={(e) => {
              e.preventDefault();
              onBackToRoadmap();
            }}
            className="min-h-[44px] px-4 rounded-lg border border-slate-200 dark:border-[#272727] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Kembali ke Roadmap</span>
          </a>
        </div>
      </div>
    );
  }

  const level = lessonDetail.difficultyLevel || lessonDetail.level || "BEGINNER";
  const levelLabel = LEVEL_DETAILS[level]?.shortLabel || "Pemula";
  const readingMinutes =
    lessonDetail.estimatedDuration || lessonDetail.estimatedMinutes || 5;
  const isCompleted = effectiveStatus === "COMPLETED";
  const statusMeta = PROGRESS_META[effectiveStatus] || PROGRESS_META.NOT_STARTED;
  const quizCount =
    lessonDetail.quizCount || lessonContext?.module?.quizCount || 0;
  const prevLesson = lessonContext?.prevLesson || null;
  const nextLesson = lessonContext?.nextLesson || null;

  return (
    <article className="flex-1 min-w-0 rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] overflow-hidden">
      {/* Top Bar Reader & Breadcrumb */}
      <div className="px-5 sm:px-8 py-4 border-b border-slate-200 dark:border-[#242424] flex flex-wrap items-center justify-between gap-3 bg-slate-50/70 dark:bg-[#0c0c0c]">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            aria-label="Buka daftar materi dan catatan"
            className="lg:hidden min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#141414] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
            <span>Daftar Materi</span>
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
              className="hover:text-slate-900 dark:hover:text-white underline-offset-4 hover:underline cursor-pointer"
            >
              Kurikulum
            </a>
            <span aria-hidden="true">/</span>
            <span>{levelLabel}</span>
            {lessonDetail.moduleTitle && (
              <>
                <span aria-hidden="true">/</span>
                <span className="truncate max-w-[200px]">
                  {lessonDetail.moduleTitle}
                </span>
              </>
            )}
          </nav>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${statusMeta.badgeClass}`}
        >
          {isCompleted && (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          {statusMeta.label}
        </span>
      </div>

      {/* Header Artikel Materi */}
      <div className="p-5 sm:p-8 space-y-6">
        <header className="space-y-4 pb-6 border-b border-slate-200 dark:border-[#242424]">
          <div className="flex flex-wrap items-center gap-2.5">
            <LevelBadge level={level} />
            <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              Estimasi baca {readingMinutes} menit
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            {lessonDetail.title}
          </h1>

          {lessonDetail.summary && (
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {lessonDetail.summary}
            </p>
          )}

          {Array.isArray(lessonDetail.learningObjectives) &&
            lessonDetail.learningObjectives.length > 0 && (
              <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                  <BookmarkCheck className="w-4 h-4 text-[#e3252f]" aria-hidden="true" />
                  <span>Tujuan Pembelajaran</span>
                </div>
                <ul className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 list-disc pl-5">
                  {lessonDetail.learningObjectives.map((obj, idx) => (
                    <li key={idx}>{obj}</li>
                  ))}
                </ul>
              </div>
            )}
        </header>

        {/* Isi Terstruktur Artikel */}
        <StructuredLessonRenderer
          contentBlocks={lessonDetail.contentBlocks}
          contentBody={lessonDetail.contentBody}
          onSelectRelatedSlug={onSelectLesson}
        />

        {/* Daftar Referensi Resmi (Sanitized URL) */}
        {Array.isArray(lessonDetail.references) &&
          lessonDetail.references.length > 0 && (
            <section
              aria-label="Referensi resmi"
              className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] p-4 space-y-2.5"
            >
              <h2 className="text-xs font-mono uppercase tracking-wider font-bold text-slate-700 dark:text-slate-300">
                Referensi Resmi & Bacaan Lanjutan
              </h2>
              <ul className="space-y-2">
                {lessonDetail.references.map((ref, idx) => {
                  const safeHref = getSafeExternalUrl(ref?.url);
                  const titleText = ref?.title || safeHref || "Referensi Pasar Modal";
                  return (
                    <li key={idx} className="text-xs sm:text-sm">
                      {safeHref ? (
                        <a
                          href={safeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium text-slate-900 dark:text-slate-100 hover:text-[#e3252f] dark:hover:text-[#f87171] underline underline-offset-4 cursor-pointer"
                        >
                          <span>{titleText}</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <span className="text-slate-700 dark:text-slate-300">
                          {titleText}
                        </span>
                      )}
                      {ref?.source && (
                        <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                          ({ref.source})
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

        {/* Footer Penyelesaian Materi & Navigasi */}
        <footer className="pt-6 border-t border-slate-200 dark:border-[#242424] space-y-4">
          {progressFeedback && (
            <div
              role="status"
              className={`p-3 rounded-lg border text-xs font-medium ${
                progressFeedback.type === "error"
                  ? "bg-rose-50 border-rose-200 text-rose-700 dark:bg-[#2a0e12] dark:border-[#4c151c] dark:text-rose-300"
                  : "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]"
              }`}
            >
              {progressFeedback.message}
            </div>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isUpdatingProgress}
                  onClick={() => onToggleCompleted(lessonDetail)}
                  className={`min-h-[44px] px-5 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                    isCompleted
                      ? "bg-[#008a4b] hover:bg-[#00743f] text-white"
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
                    className="min-h-[44px] px-4 rounded-lg border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#141414] hover:bg-slate-50 dark:hover:bg-[#1a1a1a] text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileQuestion className="w-4 h-4 text-[#e3252f]" aria-hidden="true" />
                    <span>Kerjakan Kuis ({quizCount} Soal)</span>
                  </button>
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Status selesai membaca tersimpan langsung di akun Anda, terpisah dari nilai kuis.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
            {prevLesson ? (
              <a
                href={`/learn/${encodeURIComponent(prevLesson.slug)}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectLesson(prevLesson.slug);
                }}
                className="min-h-[44px] px-4 py-2 rounded-lg border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#141414] hover:bg-slate-50 dark:hover:bg-[#1a1a1a] inline-flex items-center gap-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <div className="text-left min-w-0">
                  <div className="text-[11px] font-normal text-slate-500 dark:text-slate-400">
                    Materi Sebelumnya
                  </div>
                  <div className="truncate max-w-[220px]">{prevLesson.title}</div>
                </div>
              </a>
            ) : (
              <div />
            )}

            {nextLesson && (
              <a
                href={`/learn/${encodeURIComponent(nextLesson.slug)}`}
                onClick={(e) => {
                  e.preventDefault();
                  onSelectLesson(nextLesson.slug);
                }}
                className="min-h-[44px] px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 inline-flex items-center justify-between sm:justify-end gap-2.5 text-xs font-semibold cursor-pointer"
              >
                <div className="text-left sm:text-right min-w-0">
                  <div className="text-[11px] font-normal opacity-80">
                    Materi Selanjutnya
                  </div>
                  <div className="truncate max-w-[220px]">{nextLesson.title}</div>
                </div>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            )}
          </div>
        </footer>
      </div>
    </article>
  );
}
