import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  History,
  Lock,
  RefreshCw,
} from "lucide-react";
import AiFeedbackNarrativeCard from "../AiFeedbackNarrativeCard";
import OfficialExplanationList from "../OfficialExplanationList";
import QuizResultCard from "../QuizResultCard";
import QuizHeaderBar from "./QuizHeaderBar";
import QuizNavigatorSidebar from "./QuizNavigatorSidebar";
import QuizQuestionCanvas from "./QuizQuestionCanvas";
import { SectionLoader } from "@/components/ui/InvestpediaLoader";

const formatAttemptDate = (iso) => {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
};

export default function ModuleQuizPage({
  quizData,
  quizAnswers = {},
  onSelectAnswer,
  quizResult = null,
  quizAttempts = [],
  isLoadingQuiz = false,
  isSubmittingQuiz = false,
  quizError = null,
  quizErrorCode = null,
  quizLockDetails = null,
  quizValidationError = null,
  onRetryLoadQuiz,
  onSubmitQuiz,
  onResetQuiz,
  onExitQuiz,
  onSelectRecommendedModule,
  onContinueNextModule,
  onOpenPrerequisiteModule = null,
  backLabel = "Kembali ke Materi",
  moduleLevel = null,
  darkMode = true,
  onToggleDarkMode = null,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const questions = useMemo(() => quizData?.questions || [], [quizData?.questions]);
  const totalQuestions = questions.length;
  const answeredCount = questions.filter((q) => Boolean(quizAnswers[q.id])).length;
  const passingThreshold = quizData?.module?.passingThreshold ?? 75;
  const isResultView = Boolean(quizResult);

  // Timer durasi pengerjaan selama kuis aktif
  useEffect(() => {
    if (isLoadingQuiz || isResultView || quizError || totalQuestions === 0) {
      return undefined;
    }
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isLoadingQuiz, isResultView, quizError, totalQuestions]);

  const handleSelectIndex = useCallback(
    (nextIdx) => {
      const clamped = Math.min(Math.max(0, nextIdx), Math.max(0, totalQuestions - 1));
      setActiveIndex(clamped);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [totalQuestions]
  );

  // Pintasan keyboard (A-D / 1-4 pilih opsi, Panah kiri/kanan navigasi soal)
  useEffect(() => {
    if (isLoadingQuiz || isResultView || quizError || totalQuestions === 0) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const currentQ = questions[activeIndex];
      if (!currentQ) return;

      const key = event.key.toUpperCase();
      const numberToLetter = { "1": "A", "2": "B", "3": "C", "4": "D" };
      const mappedLetter = numberToLetter[key] || (["A", "B", "C", "D"].includes(key) ? key : null);

      if (mappedLetter) {
        const hasOption = (currentQ.options || []).some((opt) => opt.key === mappedLetter);
        if (hasOption) {
          event.preventDefault();
          onSelectAnswer(currentQ.id, mappedLetter);
        }
        return;
      }

      if (event.key === "ArrowRight" && activeIndex < totalQuestions - 1) {
        event.preventDefault();
        setActiveIndex((prev) => Math.min(totalQuestions - 1, prev + 1));
      } else if (event.key === "ArrowLeft" && activeIndex > 0) {
        event.preventDefault();
        setActiveIndex((prev) => Math.max(0, prev - 1));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeIndex,
    isLoadingQuiz,
    isResultView,
    onSelectAnswer,
    questions,
    quizError,
    totalQuestions,
  ]);

  const handleResetAndFocus = () => {
    setActiveIndex(0);
    setElapsedSeconds(0);
    if (onResetQuiz) onResetQuiz();
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="min-h-screen edusim-scope flex flex-col">
      <QuizHeaderBar
        moduleTitle={quizData?.module?.title}
        moduleLevel={quizData?.module?.level || quizData?.module?.difficultyLevel || moduleLevel}
        answeredCount={answeredCount}
        totalQuestions={totalQuestions}
        elapsedSeconds={elapsedSeconds}
        isResultView={isResultView}
        onExitQuiz={onExitQuiz}
        backLabel={backLabel}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
      />

      <main className="flex-1 w-full">
        {/* State 1: Memuat soal */}
        {isLoadingQuiz && (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <SectionLoader
              variant="card"
              title="Memuat soal evaluasi modul"
              subtitle="Menyiapkan lembar soal dan navigator pengerjaan."
              minHeight="min-h-[300px]"
            />
          </div>
        )}

        {/* State 2: Error / Modul Terkunci */}
        {!isLoadingQuiz && quizError && (
          <div className="max-w-lg mx-auto px-4 py-16">
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-[#243247] p-7 sm:p-8 text-center space-y-5">
              <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-[#162033] border border-slate-200 dark:border-[#243247] flex items-center justify-center mx-auto">
                {quizErrorCode === "MODULE_LOCKED" ||
                quizErrorCode === "QUIZ_LOCKED_LESSONS_INCOMPLETE" ? (
                  <Lock className="w-5 h-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                )}
              </div>

              <div className="space-y-2">
                <h2 className="text-lg font-bold text-slate-950 dark:text-white">
                  {quizErrorCode === "QUIZ_LOCKED_LESSONS_INCOMPLETE"
                    ? "Selesaikan Materi Modul Terlebih Dahulu"
                    : quizErrorCode === "MODULE_LOCKED"
                      ? "Evaluasi Modul Belum Terbuka"
                      : "Gagal Memuat Evaluasi Kuis"}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {quizError}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                {(() => {
                  const incompleteSlug =
                    quizLockDetails?.firstIncompleteLessonSlug || null;
                  const prereqSlug =
                    quizLockDetails?.prerequisiteModule?.firstLessonSlug ||
                    quizLockDetails?.prerequisiteModule?.slug ||
                    quizLockDetails?.prerequisiteFirstLessonSlug ||
                    null;

                  if (
                    quizErrorCode === "QUIZ_LOCKED_LESSONS_INCOMPLETE" &&
                    incompleteSlug &&
                    onOpenPrerequisiteModule
                  ) {
                    return (
                      <button
                        type="button"
                        onClick={() => onOpenPrerequisiteModule(incompleteSlug)}
                        className="min-h-[42px] px-4 rounded-xl bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4" aria-hidden="true" />
                        <span>Baca Materi Sekarang</span>
                      </button>
                    );
                  }

                  if (
                    quizErrorCode === "MODULE_LOCKED" &&
                    prereqSlug &&
                    onOpenPrerequisiteModule
                  ) {
                    return (
                      <button
                        type="button"
                        onClick={() => onOpenPrerequisiteModule(prereqSlug)}
                        className="min-h-[42px] px-4 rounded-xl bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen className="w-4 h-4" aria-hidden="true" />
                        <span>Buka Modul Prasyarat</span>
                      </button>
                    );
                  }

                  if (onRetryLoadQuiz) {
                    return (
                      <button
                        type="button"
                        onClick={onRetryLoadQuiz}
                        className="min-h-[42px] px-4 rounded-xl bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className="w-4 h-4" aria-hidden="true" />
                        <span>Coba Muat Ulang</span>
                      </button>
                    );
                  }

                  return null;
                })()}

                <button
                  type="button"
                  onClick={onExitQuiz}
                  className="min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-[#243247] bg-slate-50 hover:bg-slate-100 dark:bg-[#162033] dark:hover:bg-[#162033] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>{backLabel}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* State 3: Kosong (belum ada soal) */}
        {!isLoadingQuiz && !quizError && totalQuestions === 0 && (
          <div className="max-w-lg mx-auto px-4 py-16">
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-[#243247] p-8 text-center space-y-4">
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                Belum Ada Soal Evaluasi
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Modul ini belum memiliki butir soal evaluasi yang dipublikasikan.
              </p>
              <button
                type="button"
                onClick={onExitQuiz}
                className="min-h-[42px] px-4 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{backLabel}</span>
              </button>
            </div>
          </div>
        )}

        {/* State 4: Pengerjaan kuis halaman penuh */}
        {!isLoadingQuiz && !quizError && totalQuestions > 0 && !isResultView && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 pb-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              <div className="lg:col-span-8 min-w-0">
                <QuizQuestionCanvas
                  questions={questions}
                  activeIndex={activeIndex}
                  quizAnswers={quizAnswers}
                  onSelectAnswer={onSelectAnswer}
                  onSelectIndex={handleSelectIndex}
                  onSubmitQuiz={onSubmitQuiz}
                  isSubmittingQuiz={isSubmittingQuiz}
                  validationError={quizValidationError}
                />
              </div>

              <div className="lg:col-span-4 min-w-0">
                <QuizNavigatorSidebar
                  questions={questions}
                  activeIndex={activeIndex}
                  quizAnswers={quizAnswers}
                  passingThreshold={passingThreshold}
                  userStats={quizData?.userStats}
                  quizAttempts={quizAttempts}
                  onSelectIndex={handleSelectIndex}
                  onSubmitQuiz={onSubmitQuiz}
                  isSubmittingQuiz={isSubmittingQuiz}
                />
              </div>
            </div>
          </div>
        )}

        {/* State 5: Hasil evaluasi & pembahasan halaman penuh */}
        {!isLoadingQuiz && !quizError && isResultView && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-10 pb-20 space-y-6">
            <QuizResultCard
              quizResult={quizResult}
              elapsedSeconds={elapsedSeconds}
              onResetQuiz={handleResetAndFocus}
              onContinueNextModule={onContinueNextModule}
              onBackToMaterial={onExitQuiz}
              backLabel={backLabel}
            />

            <AiFeedbackNarrativeCard
              aiFeedback={quizResult.aiFeedback}
              onSelectRecommendedModule={onSelectRecommendedModule}
            />

            <OfficialExplanationList evaluations={quizResult.evaluations || []} />

            {quizAttempts.length > 0 && (
              <section
                aria-label="Riwayat percobaan kuis"
                className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-[#243247] p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-slate-950 dark:text-white inline-flex items-center gap-2">
                    <History className="w-4 h-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                    <span>Riwayat Percobaan ({quizAttempts.length})</span>
                  </h3>
                  <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    Batas lulus: {passingThreshold}%
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {quizAttempts.map((att, idx) => {
                    const score = att.scorePercentage ?? att.score ?? 0;
                    const passed = Boolean(att.passed ?? score >= passingThreshold);
                    const dateLabel = formatAttemptDate(att.createdAt || att.completedAt);
                    const attemptNum = quizAttempts.length - idx;
                    return (
                      <div
                        key={att.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#0f172a] border border-slate-200/80 dark:border-[#243247] text-xs"
                      >
                        <span className="text-slate-600 dark:text-slate-300">
                          {dateLabel || `Percobaan #${attemptNum}`}
                        </span>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className="font-mono font-bold tabular-nums text-slate-950 dark:text-white">
                            {score}%
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              passed
                                ? "bg-emerald-50 text-emerald-700 dark:bg-[#062c19] dark:text-[#34d399]"
                                : "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                            }`}
                          >
                            {passed ? "Lulus" : "Perlu Penguatan"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
