import React, { useEffect, useState } from "react";
import { AlertCircle, ChevronDown, Clock, RefreshCw, X } from "lucide-react";
import AiFeedbackNarrativeCard from "./AiFeedbackNarrativeCard";
import OfficialExplanationList from "./OfficialExplanationList";
import QuizResultCard from "./QuizResultCard";

const formatClock = (seconds = 0) => {
  const safe = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

export default function ModuleQuizModal({
  open,
  onClose,
  quizData,
  quizAnswers,
  onSelectAnswer,
  quizResult,
  quizAttempts = [],
  quizSessionSeq = 0,
  isLoadingQuiz,
  isSubmittingQuiz,
  quizError,
  quizValidationError = null,
  onRetryLoadQuiz,
  onSubmitQuiz,
  onResetQuiz,
  onSelectRecommendedModule,
  onContinueNextModule = null,
}) {
  const sessionKey = `${quizData?.module?.id || "none"}-${quizSessionSeq}`;
  const [timerState, setTimerState] = useState({ key: sessionKey, seconds: 0 });
  const [showHistory, setShowHistory] = useState(false);

  const elapsedSeconds = timerState.key === sessionKey ? timerState.seconds : 0;

  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    const hasQuestions = Boolean(quizData?.questions?.length);
    if (!open || isLoadingQuiz || quizError || !hasQuestions || quizResult) {
      return undefined;
    }
    const intervalId = window.setInterval(() => {
      setTimerState((prev) => ({
        key: sessionKey,
        seconds: (prev.key === sessionKey ? prev.seconds : 0) + 1,
      }));
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [open, isLoadingQuiz, quizError, quizData, quizResult, sessionKey]);

  if (!open) return null;

  const questions = quizData?.questions || [];
  const answeredCount = questions.filter((q) => Boolean(quizAnswers[q.id])).length;
  const userStats = quizData?.userStats || null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="quiz-modal-title" className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-2xl max-h-[90dvh] rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] flex flex-col overflow-hidden">
        {/* Header Modal + Timer Edukatif */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 dark:border-[#242424] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <span className="text-[11px] font-mono font-semibold text-[#e3252f]">
              Evaluasi Pemahaman Kurikulum
            </span>
            <h2 id="quiz-modal-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate">
              {quizData?.module?.title || "Kuis Modul Pembelajaran"}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {questions.length > 0 && !isLoadingQuiz && (
              <span aria-label="Waktu pengerjaan kuis" className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-[#272b36] bg-slate-50 dark:bg-[#161922] text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300 inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                {formatClock(elapsedSeconds)}
              </span>
            )}
            <button type="button" onClick={onClose} aria-label="Tutup modal kuis" className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1c1c1c] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]">
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {isLoadingQuiz ? (
            <div className="py-12 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Memuat soal evaluasi modul...
            </div>
          ) : quizError ? (
            <div role="alert" className="p-4 rounded-xl bg-rose-50 dark:bg-[#2a0e12]/50 border border-rose-200 dark:border-[#4c151c] space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 dark:text-[#f87171] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs sm:text-sm text-rose-800 dark:text-rose-200">{quizError}</p>
              </div>
              <button type="button" onClick={onRetryLoadQuiz} className="min-h-[40px] px-3.5 rounded-lg bg-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Coba Muat Ulang</span>
              </button>
            </div>
          ) : !questions.length ? (
            <div className="py-12 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Belum ada soal evaluasi pada modul ini.
            </div>
          ) : quizResult ? (
            <>
              <QuizResultCard
                quizResult={quizResult}
                elapsedSeconds={elapsedSeconds}
                onResetQuiz={onResetQuiz}
                onContinueNextModule={onContinueNextModule}
              />
              <AiFeedbackNarrativeCard aiFeedback={quizResult.aiFeedback} onSelectRecommendedModule={onSelectRecommendedModule} />
              <OfficialExplanationList evaluations={quizResult.evaluations || []} />
            </>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-[#1e2028] text-xs">
                <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  Terjawab {answeredCount} / {questions.length} soal
                </span>
                {userStats?.attemptCount > 0 && (
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    Skor terbaik: {Math.round(userStats.bestScore ?? 0)}% ({userStats.attemptCount}x percobaan)
                  </span>
                )}
              </div>

              {quizValidationError && (
                <div role="alert" className="p-3 rounded-lg bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-xs font-medium text-amber-900 dark:text-amber-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{quizValidationError}</span>
                </div>
              )}

              {questions.map((q, qIdx) => {
                const selected = quizAnswers[q.id];
                return (
                  <div key={q.id} className="p-4 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white leading-snug">
                        {qIdx + 1}. {q.questionText}
                      </span>
                      {(q.indicatorConcept || q.indicatorTag) && (
                        <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-200/70 dark:bg-[#222222] text-slate-700 dark:text-slate-300 shrink-0">
                          {q.indicatorConcept || q.indicatorTag}
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      {["A", "B", "C", "D"].map((letter) => {
                        const optFromArray = Array.isArray(q.options) ? q.options.find((o) => o.key === letter)?.text : null;
                        const optionText = optFromArray || q[`option${letter}`] || "";
                        const isChosen = selected === letter;
                        return (
                          <button
                            key={letter}
                            type="button"
                            onClick={() => onSelectAnswer(q.id, letter)}
                            aria-pressed={isChosen}
                            className={`w-full min-h-[44px] p-2.5 rounded-lg text-left text-xs flex items-center gap-2.5 border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                              isChosen
                                ? "border-slate-950 dark:border-white bg-white dark:bg-[#1c1f27] font-semibold text-slate-950 dark:text-white"
                                : "border-slate-200 dark:border-[#262626] bg-white/80 dark:bg-[#0c0c0c] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
                            }`}
                          >
                            <span className={`w-6 h-6 rounded font-mono font-bold flex items-center justify-center shrink-0 ${isChosen ? "bg-[#e3252f] text-white" : "bg-slate-100 dark:bg-[#222222] text-slate-700 dark:text-slate-300"}`}>
                              {letter}
                            </span>
                            <span>{optionText}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {quizAttempts.length > 0 && (
                <div className="pt-2 border-t border-slate-200 dark:border-[#242424] space-y-2">
                  <button type="button" aria-expanded={showHistory} onClick={() => setShowHistory((v) => !v)} className="min-h-[36px] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white inline-flex items-center gap-1.5 cursor-pointer">
                    <span>Riwayat Percobaan ({quizAttempts.length})</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform motion-reduce:transition-none ${showHistory ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>

                  {showHistory && (
                    <div className="rounded-lg border border-slate-200 dark:border-[#242834] divide-y divide-slate-100 dark:divide-[#1f222a] overflow-hidden">
                      {quizAttempts.map((att) => (
                        <div key={att.id} className="px-3 py-2 bg-slate-50/70 dark:bg-[#13151c] flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                            {new Date(att.createdAt).toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}
                          </span>
                          <span className={`font-mono tabular-nums font-bold ${att.passed ? "text-emerald-700 dark:text-[#34d399]" : "text-amber-700 dark:text-amber-300"}`}>
                            {att.scorePercentage}%
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-slate-200 dark:border-[#242424] flex items-center justify-end gap-2 bg-slate-50/70 dark:bg-[#0c0c0c]">
          <button type="button" onClick={onClose} className="min-h-[40px] px-4 rounded-lg border border-slate-200 dark:border-[#272727] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#181818] cursor-pointer">
            Tutup
          </button>

          {quizResult ? (
            <button type="button" onClick={onResetQuiz} className="min-h-[40px] px-4 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-950 cursor-pointer">
              Ulangi Evaluasi
            </button>
          ) : questions.length > 0 && !isLoadingQuiz && !quizError ? (
            <button type="button" disabled={isSubmittingQuiz} onClick={onSubmitQuiz} className="min-h-[40px] px-5 rounded-lg text-xs font-semibold bg-[#e3252f] hover:bg-[#c91f28] text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed">
              {isSubmittingQuiz ? "Menilai Jawaban..." : "Kirim Jawaban Evaluasi"}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
