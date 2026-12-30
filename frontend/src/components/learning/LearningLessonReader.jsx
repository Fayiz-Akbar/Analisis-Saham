import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  ExternalLink,
  FileQuestion,
  ListTree,
  Lock,
  Menu,
  MessageSquare,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { LoadingMark, SectionLoader } from "@/components/ui/InvestpediaLoader";
import {
  LEVEL_DETAILS,
  PASSING_SCORE_THRESHOLD,
  getDisplayLessonTitle,
} from "../../utils/learningHelpers";
import { getSafeExternalUrl } from "../../utils/safeUrl";
import StructuredLessonRenderer from "./StructuredLessonRenderer";

const AUTHORITY_TIER_BADGE = {
  TIER_1_REGULATOR: {
    label: "Regulator & Otoritas RI",
    className:
      "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]",
  },
  TIER_2_ACADEMIC: {
    label: "Literatur Akademik & Profesi",
    className:
      "bg-slate-100 border-slate-200 text-slate-700 dark:bg-[#162033] dark:border-[#243247] dark:text-slate-300",
  },
  TIER_3_PRIMARY_DATA: {
    label: "Data Primer Emiten",
    className:
      "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-800/60 dark:text-amber-300",
  },
};

function formatIndonesianDateShort(rawDate) {
  if (!rawDate) return null;
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return String(rawDate);
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(parsed);
  } catch {
    return String(rawDate).slice(0, 10);
  }
}

export default function LearningLessonReader({
  lessonDetail,
  lessonContext,
  effectiveStatus,
  isAuthenticated = true,
  isLoading,
  error,
  errorCode = null,
  lockDetails = null,
  onRetry,
  onBackToRoadmap,
  onSelectLesson,
  onAutoCompleteLesson,
  isUpdatingProgress,
  progressFeedback,
  onOpenQuiz,
  onOpenTutor = null,
  onRequestLogin = null,
  onNavigateAppTarget = null,
  onOpenMobileSidebar,
}) {
  const [readProgressPct, setReadProgressPct] = useState(0);
  const [hasReachedBottom, setHasReachedBottom] = useState(false);
  const [answeredCheckMap, setAnsweredCheckMap] = useState({});
  const bottomSentinelRef = useRef(null);
  const autoCompleteRequestedRef = useRef(null);

  const isCompletedStatus = effectiveStatus === "COMPLETED";

  const requiredQuizChecks = useMemo(() => {
    const blocks = Array.isArray(lessonDetail?.contentBlocks?.blocks)
      ? lessonDetail.contentBlocks.blocks
      : [];
    return blocks
      .map((block, index) => ({
        block,
        key: block?.id || `block-${index}`,
      }))
      .filter((entry) => entry.block && entry.block.type === "interactive_quiz")
      .map((entry) => ({
        id: entry.key,
        domId: `interactive-quiz-${entry.key}`,
      }));
  }, [lessonDetail]);

  const answeredChecksCount = useMemo(
    () =>
      requiredQuizChecks.reduce(
        (count, check) => count + (answeredCheckMap[check.id] ? 1 : 0),
        0
      ),
    [answeredCheckMap, requiredQuizChecks]
  );

  const allChecksAnswered =
    requiredQuizChecks.length === 0 ||
    answeredChecksCount >= requiredQuizChecks.length;

  const firstUnansweredCheck = useMemo(
    () => requiredQuizChecks.find((check) => !answeredCheckMap[check.id]) || null,
    [answeredCheckMap, requiredQuizChecks]
  );

  const handleInteractiveQuizCompleted = useCallback((blockKey) => {
    if (!blockKey) return;
    setAnsweredCheckMap((prev) =>
      prev[blockKey] ? prev : { ...prev, [blockKey]: true }
    );
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || isLoading || !lessonDetail?.id) {
      return undefined;
    }

    let armed = false;
    const armTimer = window.setTimeout(() => {
      armed = true;
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      if (maxScroll <= 32 || scrollTop >= maxScroll - 64) {
        setReadProgressPct(100);
        setHasReachedBottom(true);
      }
    }, 350);

    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollTop = window.scrollY || doc.scrollTop || 0;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(100, Math.round((scrollTop / maxScroll) * 100)));
      setReadProgressPct(pct);
      if (armed && (pct >= 96 || scrollTop + window.innerHeight >= doc.scrollHeight - 64)) {
        setHasReachedBottom(true);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    let observer = null;
    if (typeof IntersectionObserver !== "undefined" && bottomSentinelRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          if (!armed) return;
          if (entries.some((entry) => entry.isIntersecting)) {
            setHasReachedBottom(true);
            setReadProgressPct((prev) => Math.max(prev, 100));
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(bottomSentinelRef.current);
    }

    return () => {
      window.clearTimeout(armTimer);
      window.removeEventListener("scroll", handleScroll);
      if (observer) observer.disconnect();
    };
  }, [isLoading, lessonDetail?.id]);

  // Selesaikan materi otomatis saat user login sudah menggulir ke bawah dan mengisi semua Uji Pemahaman Singkat
  useEffect(() => {
    if (
      !isAuthenticated ||
      isLoading ||
      !lessonDetail?.id ||
      isCompletedStatus ||
      !hasReachedBottom ||
      !allChecksAnswered ||
      !onAutoCompleteLesson
    ) {
      return;
    }

    if (autoCompleteRequestedRef.current === lessonDetail.id) {
      return;
    }

    autoCompleteRequestedRef.current = lessonDetail.id;
    onAutoCompleteLesson(lessonDetail);
  }, [
    allChecksAnswered,
    hasReachedBottom,
    isAuthenticated,
    isCompletedStatus,
    isLoading,
    lessonDetail,
    onAutoCompleteLesson,
  ]);

  const tableOfContents = useMemo(() => {
    const blocks = Array.isArray(lessonDetail?.contentBlocks?.blocks)
      ? lessonDetail.contentBlocks.blocks
      : [];
    return blocks
      .filter((b) => b && b.type === "heading" && Number(b.level || 2) <= 2 && (b.content || b.text))
      .map((b, idx) => ({
        id: b.id || `block-${idx}`,
        label: b.content || b.text,
      }));
  }, [lessonDetail]);
  if (isLoading) {
    return (
      <SectionLoader
        variant="card"
        title="Memuat materi pembelajaran"
        subtitle="Menyiapkan struktur bacaan, formula, dan catatan modul."
        className="flex-1 min-h-[320px]"
      />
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
          className="flex-1 rounded-xl bg-white dark:bg-[#0b111b] border border-slate-200 dark:border-[#243247] p-6 sm:p-8 space-y-5"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-[#162033] border border-slate-200 dark:border-[#243247] flex items-center justify-center shrink-0">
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
            <div className="rounded-lg bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-[#243247] p-4 space-y-2.5">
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
              className="min-h-[42px] px-4 rounded-lg border border-slate-200 dark:border-[#243247] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer"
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
        className="flex-1 rounded-xl bg-white dark:bg-[#0b111b] border border-slate-200 dark:border-[#243247] p-6 sm:p-8 space-y-4"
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
            className="min-h-[40px] px-4 rounded-lg border border-slate-200 dark:border-[#243247] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer"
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
  const allModuleLessonsCompleted = Boolean(
    currentModuleProgression?.lessonsCompleted
  );
  const canOpenModuleQuiz = Boolean(
    isAuthenticated && quizCount > 0 && allModuleLessonsCompleted
  );
  const canMoveToNextLesson =
    !isAuthenticated || (isCrossModuleNext
      ? Boolean(currentModuleProgression?.isModulePassed) &&
        lessonContext?.nextModule?.isUnlocked !== false
      : isCompleted);
  const canMoveToNextModule =
    !isCrossModuleNext ||
    (Boolean(currentModuleProgression?.isModulePassed) &&
      lessonContext?.nextModule?.isUnlocked !== false);
  const editorialMeta = lessonDetail?.contentBlocks?.meta || null;
  const verifiedDateLabel = formatIndonesianDateShort(
    editorialMeta?.verifiedAt || lessonDetail?.publishedAt || lessonDetail?.updatedAt
  );
  const isGuestPreviewMode = !isAuthenticated && Boolean(lessonDetail?.isGuestPreview);

  return (
    <article className="flex-1 min-w-0 edusim-paper">
      {/* Top Bar Lengket dengan Progress Baca & Akses Cepat Tanya Tutor */}
      <div className="sticky top-14 lg:top-16 z-20 rounded-t-[10px] border-b border-[#182436]/15 dark:border-white/15 bg-[#FFFDF7]/95 dark:bg-[#0f172a]/95 backdrop-blur-xs overflow-hidden">
        <div className="px-5 sm:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={onOpenMobileSidebar}
              aria-label="Buka daftar materi dan catatan"
              className="lg:hidden min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-[#243247] text-xs font-medium text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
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
            {isGuestPreviewMode && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-sans font-semibold bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]">
                <BookOpen className="w-3 h-3" aria-hidden="true" />
                <span>Pratinjau Gratis</span>
              </span>
            )}
            {isAuthenticated && isCompleted && (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-[#34d399] font-sans font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Selesai</span>
              </span>
            )}
            {onOpenTutor ? (
              <button
                type="button"
                onClick={onOpenTutor}
                className="edusim-btn-primary min-h-[36px] px-3.5 font-sans text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tanya Tutor</span>
              </button>
            ) : (
              isGuestPreviewMode &&
              onRequestLogin && (
                <button
                  type="button"
                  onClick={() => onRequestLogin("login")}
                  className="min-h-[36px] px-3.5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white font-sans text-xs font-semibold cursor-pointer"
                >
                  Masuk Akun
                </button>
              )
            )}
          </div>
        </div>
        {/* Indikator Progres Scroll Tipis */}
        <div className="h-[2px] w-full bg-slate-200/70 dark:bg-[#1e293b]" aria-hidden="true">
          <div
            className="h-full bg-[#e3252f] transition-[width] duration-150 ease-out"
            style={{ width: `${readProgressPct}%` }}
          />
        </div>
      </div>

      {/* Isi Artikel */}
      <div className="p-5 sm:p-8 space-y-6">
        {/* Banner Pratinjau Gratis untuk Pengguna Tamu */}
        {isGuestPreviewMode && (
          <div className="p-4 rounded-xl border border-emerald-200 dark:border-[#0e4429] bg-emerald-50/70 dark:bg-[#062c19]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900 dark:text-[#34d399]">
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Pratinjau Gratis Tanpa Login</span>
              </div>
              <p className="text-xs text-emerald-900/80 dark:text-emerald-200/90 leading-relaxed">
                Anda sedang membaca pelajaran pertama level {levelLabel}. Masuk akun gratis untuk membuka seluruh materi, menyimpan progres, mengerjakan kuis evaluasi, dan berdiskusi dengan AI Tutor.
              </p>
            </div>
            {onRequestLogin && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onRequestLogin("register")}
                  className="min-h-[40px] px-3.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 dark:bg-[#008a4b] dark:hover:bg-[#00733e] text-white text-xs font-semibold cursor-pointer"
                >
                  Daftar Gratis
                </button>
              </div>
            )}
          </div>
        )}

        <header className="space-y-3.5 pb-5 border-b border-[#182436]/15 dark:border-white/15">
          <h1 className="edusim-display text-xl sm:text-2xl font-extrabold text-[#182436] dark:text-white leading-snug">
            {displayTitle}
          </h1>

          {/* Editorial Trust Strip Ringkas: Verifikasi & Acuan Sumber (klik untuk lompat ke referensi) */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-emerald-200 dark:border-[#0e4429] bg-emerald-50 dark:bg-[#062c19] text-emerald-800 dark:text-[#34d399] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {verifiedDateLabel
                  ? `Diverifikasi ${verifiedDateLabel}`
                  : "Materi Terkurasi"}
              </span>
            </span>

            {editorialMeta?.regulatoryBasis &&
              (Array.isArray(lessonDetail.references) &&
              lessonDetail.references.length > 0 ? (
                <a
                  href="#referensi-sumber-otoritatif"
                  onClick={(e) => {
                    e.preventDefault();
                    const el = document.getElementById(
                      "referensi-sumber-otoritatif"
                    );
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }
                  }}
                  title="Lihat daftar referensi & sumber otoritatif"
                  className="inline-flex items-center px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-[#243247] bg-slate-50 dark:bg-[#0f172a] hover:border-slate-400 dark:hover:border-slate-500 text-slate-700 dark:text-slate-300 font-medium transition-colors cursor-pointer"
                >
                  Acuan: {editorialMeta.regulatoryBasis}
                </a>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-[#243247] bg-slate-50 dark:bg-[#0f172a] text-slate-700 dark:text-slate-300 font-medium">
                  Acuan: {editorialMeta.regulatoryBasis}
                </span>
              ))}
          </div>

          {lessonDetail.summary && (
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {lessonDetail.summary}
            </p>
          )}

          {Array.isArray(lessonDetail.learningObjectives) &&
            lessonDetail.learningObjectives.length > 0 && (
              <div className="border-l-2 border-slate-300 dark:border-[#334155] pl-4 py-1 space-y-1.5">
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

          {/* Mini Table of Contents otomatis dari sub-bab H2 */}
          {tableOfContents.length >= 2 && (
            <nav
              aria-label="Daftar bagian materi"
              className="pt-2 space-y-2"
            >
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <ListTree className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Daftar Bagian Materi</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {tableOfContents.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById(item.id);
                      if (el) {
                        el.scrollIntoView({ behavior: "smooth", block: "start" });
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#243247] bg-slate-50 dark:bg-[#0f172a] hover:border-slate-400 dark:hover:border-slate-500 text-xs text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            </nav>
          )}
        </header>

        <StructuredLessonRenderer
          contentBlocks={lessonDetail.contentBlocks}
          contentBody={lessonDetail.contentBody}
          onSelectRelatedSlug={onSelectLesson}
          onNavigateAppTarget={onNavigateAppTarget}
          completedInteractiveQuizIds={isCompleted ? Object.fromEntries(requiredQuizChecks.map((c) => [c.id, true])) : answeredCheckMap}
          onInteractiveQuizCompleted={
            isAuthenticated ? handleInteractiveQuizCompleted : null
          }
        />

        {/* Referensi Resmi Terstruktur Berbasis Tier Otoritas */}
        {Array.isArray(lessonDetail.references) &&
          lessonDetail.references.length > 0 && (
            <section
              id="referensi-sumber-otoritatif"
              aria-label="Referensi resmi terverifikasi"
              className="pt-5 border-t border-slate-200/80 dark:border-[#243247] space-y-3 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck
                    className="w-4 h-4 text-emerald-600 dark:text-[#34d399] shrink-0"
                    aria-hidden="true"
                  />
                  <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    Referensi & Sumber Otoritatif
                  </h2>
                </div>
                {editorialMeta?.reviewedBy && (
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Kurator: {editorialMeta.reviewedBy}
                  </span>
                )}
              </div>

              <ul className="grid grid-cols-1 gap-2.5">
                {lessonDetail.references.map((ref, idx) => {
                  const safeHref = getSafeExternalUrl(ref?.url);
                  const titleText = ref?.title || safeHref || "Referensi Pasar Modal";
                  const tierMeta = ref?.authorityTier
                    ? AUTHORITY_TIER_BADGE[ref.authorityTier]
                    : null;

                  return (
                    <li
                      key={ref?.id || idx}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-[#243247] bg-slate-50/70 dark:bg-[#0f172a] space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {tierMeta && (
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-semibold ${tierMeta.className}`}
                            >
                              {tierMeta.label}
                            </span>
                          )}
                          {ref?.documentCode && (
                            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                              {ref.documentCode}
                              {ref.publishedYear ? ` (${ref.publishedYear})` : ""}
                            </span>
                          )}
                        </div>
                        {ref?.verifiedAt && (
                          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                            Cek: {formatIndonesianDateShort(ref.verifiedAt)}
                          </span>
                        )}
                      </div>

                      <div className="text-xs sm:text-sm">
                        {safeHref ? (
                          <a
                            href={safeHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100 hover:text-[#e3252f] dark:hover:text-[#f87171] underline underline-offset-4 cursor-pointer"
                          >
                            <span>{titleText}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          </a>
                        ) : (
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {titleText}
                          </span>
                        )}
                        {ref?.source && (
                          <span className="ml-1.5 text-xs text-slate-500 dark:text-slate-400">
                            ({ref.source})
                          </span>
                        )}
                      </div>

                      {ref?.scopeNote && (
                        <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                          {ref.scopeNote}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

        {/* Sentinel Akhir Bacaan untuk Deteksi Scroll Sampai Bawah */}
        <div
          ref={bottomSentinelRef}
          aria-hidden="true"
          className="h-1 w-full"
        />

        {/* Footer Penyelesaian Otomatis & Navigasi Berurutan */}
        <footer className="pt-6 border-t border-slate-100 dark:border-[#1e293b] space-y-4">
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

          {isGuestPreviewMode ? (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onRequestLogin && onRequestLogin("login")}
                className="min-h-[44px] px-4 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
              >
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Masuk untuk Simpan Progres & Lanjut Belajar</span>
              </button>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                Pratinjau gratis aktif untuk pelajaran pertama di tiap tingkat.
              </span>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-[#243247] bg-slate-50/70 dark:bg-[#0f172a] p-4 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  {isCompleted ? (
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-[#34d399]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Materi selesai dipelajari secara otomatis</span>
                    </div>
                  ) : isUpdatingProgress ? (
                    <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                      <LoadingMark size="xs" className="text-current" />
                      <span>Menyimpan progres belajar otomatis...</span>
                    </div>
                  ) : (
                    <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      Penyelesaian Otomatis Materi
                    </div>
                  )}

                  {!isCompleted && (
                    <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300 pt-1">
                      <li className="flex items-center gap-2">
                        {hasReachedBottom ? (
                          <CheckCircle2
                            className="w-3.5 h-3.5 text-emerald-600 dark:text-[#34d399] shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="w-3.5 h-3.5 text-slate-400 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span>
                          Baca dan gulir halaman hingga bagian bawah ({readProgressPct}%)
                        </span>
                      </li>

                      {requiredQuizChecks.length > 0 && (
                        <li className="flex flex-wrap items-center gap-2">
                          {allChecksAnswered ? (
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-emerald-600 dark:text-[#34d399] shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <Circle
                              className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span>
                            Isi Uji Pemahaman Singkat ({answeredChecksCount}/{requiredQuizChecks.length})
                          </span>
                          {firstUnansweredCheck && (
                            <button
                              type="button"
                              onClick={() => {
                                const el = document.getElementById(
                                  firstUnansweredCheck.domId
                                );
                                if (el) {
                                  el.scrollIntoView({
                                    behavior: "smooth",
                                    block: "center",
                                  });
                                }
                              }}
                              className="text-[11px] font-semibold text-[#e3252f] hover:underline cursor-pointer"
                            >
                              Ke Uji Pemahaman
                            </button>
                          )}
                        </li>
                      )}
                    </ul>
                  )}
                </div>

                {quizCount > 0 && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {canOpenModuleQuiz ? (
                      <button
                        type="button"
                        onClick={() => onOpenQuiz(lessonDetail.moduleId)}
                        className={`min-h-[42px] px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                          currentModuleProgression?.quizPassed
                            ? "border border-slate-200 dark:border-[#243247] bg-white dark:bg-[#0b111b] hover:bg-slate-50 dark:hover:bg-[#162033] text-slate-800 dark:text-slate-200"
                            : "bg-[#e3252f] hover:bg-[#c91f28] text-white"
                        }`}
                      >
                        <FileQuestion className="w-4 h-4" aria-hidden="true" />
                        <span>
                          {currentModuleProgression?.quizPassed
                            ? `Ulangi Kuis (${quizCount} Soal)`
                            : `Kerjakan Kuis Modul (${quizCount} Soal)`}
                        </span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        title={`Selesaikan seluruh materi modul (${currentModuleProgression?.completedLessonsCount ?? 0}/${currentModuleProgression?.totalLessonsCount ?? 0}) untuk membuka kuis`}
                        className="min-h-[42px] px-4 rounded-lg border border-slate-200 dark:border-[#243247] bg-slate-100 dark:bg-[#162033] text-xs font-semibold text-slate-400 dark:text-slate-500 inline-flex items-center justify-center gap-2 cursor-not-allowed"
                      >
                        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          Kuis Terkunci ({currentModuleProgression?.completedLessonsCount ?? 0}/{currentModuleProgression?.totalLessonsCount ?? 0} materi)
                        </span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {isCompleted &&
                !allModuleLessonsCompleted &&
                (isCrossModuleNext || !nextLesson) &&
                currentModuleProgression?.firstIncompleteLessonSlug &&
                currentModuleProgression.firstIncompleteLessonSlug !==
                  lessonDetail.slug && (
                  <div className="pt-2 border-t border-slate-200/80 dark:border-[#243247] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 dark:text-slate-300">
                      Masih ada materi lain pada modul ini yang belum selesai dibaca sebelum kuis terbuka.
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        onSelectLesson(
                          currentModuleProgression.firstIncompleteLessonSlug
                        )
                      }
                      className="min-h-[34px] px-3 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-[11px] font-semibold cursor-pointer"
                    >
                      Buka Materi yang Belum Dibaca
                    </button>
                  </div>
                )}
            </div>
          )}

          {isCrossModuleNext && !canMoveToNextModule && currentModuleProgression && (
            <div className="rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/30 p-3.5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-amber-900 dark:text-amber-200">
                  <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Syarat Pindah ke Modul Berikutnya</span>
                </div>
                {canOpenModuleQuiz && !currentModuleProgression.quizPassed && (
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
                    Seluruh materi modul selesai dibaca ({currentModuleProgression.completedLessonsCount}/{currentModuleProgression.totalLessonsCount})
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
                  className="min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#243247] hover:bg-slate-50 dark:hover:bg-[#141414] inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer"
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
                (canMoveToNextLesson ? (
                  <a
                    href={`/learn/${encodeURIComponent(nextLesson.slug)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectLesson(nextLesson.slug);
                    }}
                    className={`min-h-[44px] px-3.5 py-2 rounded-lg border inline-flex items-center justify-end gap-2 text-xs font-semibold cursor-pointer ${
                      isCrossModuleNext
                        ? "border-emerald-300 dark:border-[#0e4429] bg-emerald-50 dark:bg-[#062c19] text-emerald-800 dark:text-[#34d399] hover:bg-emerald-100 dark:hover:bg-[#0a3c23]"
                        : "border-slate-200 dark:border-[#243247] hover:bg-slate-50 dark:hover:bg-[#141414] text-slate-900 dark:text-white"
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
                      isCrossModuleNext
                        ? lessonContext?.nextModule?.lockReason ||
                          `Selesaikan materi dan kuis minimal ${passingThreshold}% untuk membuka modul berikutnya`
                        : "Baca materi sampai bawah dan isi Uji Pemahaman Singkat untuk lanjut ke materi berikutnya"
                    }
                    className="min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#243247] bg-slate-100 dark:bg-[#0f172a] inline-flex items-center justify-end gap-2 text-xs font-semibold text-slate-400 dark:text-slate-500 cursor-not-allowed"
                  >
                    <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate max-w-[240px]">
                      {isCrossModuleNext
                        ? `Terkunci: ${getDisplayLessonTitle(nextLesson)}`
                        : `Selesaikan materi ini untuk lanjut`}
                    </span>
                  </button>
                ))}
            </div>
          )}
          <p className="pt-3 border-t border-slate-100 dark:border-[#1e293b] text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
            Disclaimer Edukasi: Seluruh materi pembelajaran, ilustrasi numerik, dan studi kasus pada Investpedia disusun untuk meningkatkan literasi pasar modal berdasarkan regulasi dan literatur keuangan resmi, bukan merupakan saran jual/beli saham maupun jasa Penasihat Investasi berizin OJK.
          </p>
        </footer>
      </div>
    </article>
  );
}
