import React, { useEffect } from "react";
import { AlertCircle, RefreshCw, X } from "lucide-react";

export default function ModuleQuizModal({
  open,
  onClose,
  quizData,
  quizAnswers,
  onSelectAnswer,
  quizResult,
  isLoadingQuiz,
  isSubmittingQuiz,
  quizError,
  onRetryLoadQuiz,
  onSubmitQuiz,
  onResetQuiz,
}) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const questions = quizData?.questions || [];
  const canSubmit =
    !isSubmittingQuiz &&
    questions.length > 0 &&
    Object.keys(quizAnswers).length >= questions.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-title"
      className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-2.5 sm:p-4"
    >
      <div className="w-full max-w-2xl max-h-[90dvh] rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] flex flex-col overflow-hidden">
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 dark:border-[#242424] flex items-center justify-between gap-2">
          <div className="min-w-0">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#e3252f] font-semibold">
              Evaluasi Pemahaman Kurikulum
            </span>
            <h2
              id="quiz-modal-title"
              className="text-base sm:text-lg font-bold text-slate-900 dark:text-white truncate"
            >
              {quizData?.module?.title || "Kuis Modul Pembelajaran"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal kuis"
            className="w-10 h-10 shrink-0 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1c1c1c] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {isLoadingQuiz ? (
            <div className="py-12 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Memuat soal evaluasi modul...
            </div>
          ) : quizError ? (
            <div
              role="alert"
              className="p-4 rounded-xl bg-rose-50 dark:bg-[#2a0e12]/50 border border-rose-200 dark:border-[#4c151c] space-y-3"
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle
                  className="w-4 h-4 text-rose-600 dark:text-[#f87171] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <p className="text-xs sm:text-sm text-rose-800 dark:text-rose-200">
                  {quizError}
                </p>
              </div>
              <button
                type="button"
                onClick={onRetryLoadQuiz}
                className="min-h-[40px] px-3.5 rounded-lg bg-rose-600 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Coba Muat Ulang</span>
              </button>
            </div>
          ) : !questions.length ? (
            <div className="py-12 text-center text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Belum ada soal evaluasi pada modul ini.
            </div>
          ) : (
            <>
              {quizResult && (
                <div
                  className={`p-4 rounded-xl border space-y-2 ${
                    quizResult.passed
                      ? "bg-emerald-50 dark:bg-[#062c19]/60 border-emerald-200 dark:border-[#0e4429]"
                      : "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-200">
                      Skor Evaluasi Anda
                    </span>
                    <span className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {quizResult.scorePercentage ?? quizResult.score} / 100 (
                      {quizResult.correctCount}/{quizResult.totalQuestions} Benar)
                    </span>
                  </div>
                  {(quizResult.aiFeedback?.summary_narrative ||
                    quizResult.aiRecommendation) && (
                    <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {quizResult.aiFeedback?.summary_narrative ||
                        quizResult.aiRecommendation}
                    </p>
                  )}
                </div>
              )}

              {questions.map((q, qIdx) => {
                const selected = quizAnswers[q.id];
                const evalList =
                  quizResult?.evaluations || quizResult?.details || [];
                const detailFeedback = evalList.find((d) => d.questionId === q.id);

                return (
                  <div
                    key={q.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">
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
                        const optFromArray = Array.isArray(q.options)
                          ? q.options.find((o) => o.key === letter)?.text
                          : null;
                        const optionText =
                          optFromArray || q[`option${letter}`] || "";
                        const isChosen = selected === letter;

                        return (
                          <button
                            key={letter}
                            type="button"
                            disabled={Boolean(quizResult)}
                            onClick={() => onSelectAnswer(q.id, letter)}
                            aria-pressed={isChosen}
                            className={`w-full min-h-[44px] p-2.5 rounded-lg text-left text-xs flex items-center gap-2.5 border transition-colors cursor-pointer disabled:cursor-default ${
                              isChosen
                                ? "border-slate-900 dark:border-white bg-white dark:bg-[#1c1c1c] font-semibold text-slate-900 dark:text-white"
                                : "border-slate-200 dark:border-[#262626] bg-white/80 dark:bg-[#0c0c0c] text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            <span className="w-6 h-6 rounded bg-slate-100 dark:bg-[#222222] font-mono font-bold flex items-center justify-center shrink-0">
                              {letter}
                            </span>
                            <span>{optionText}</span>
                          </button>
                        );
                      })}
                    </div>

                    {detailFeedback && (
                      <div
                        className={`p-2.5 rounded-lg text-xs ${
                          detailFeedback.isCorrect
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300"
                            : "bg-rose-50 dark:bg-rose-950/40 text-rose-800 dark:text-rose-300"
                        }`}
                      >
                        <strong>
                          {detailFeedback.isCorrect
                            ? "Jawaban Tepat."
                            : `Kurang Tepat (Kunci: ${detailFeedback.correctKey || detailFeedback.correctOption}).`}
                        </strong>{" "}
                        {detailFeedback.explanationText ||
                          detailFeedback.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-slate-200 dark:border-[#242424] flex items-center justify-end gap-2 bg-slate-50/70 dark:bg-[#0c0c0c]">
          {quizResult ? (
            <button
              type="button"
              onClick={onResetQuiz}
              className="min-h-[42px] px-4 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-950 cursor-pointer"
            >
              Ulangi Evaluasi
            </button>
          ) : (
            <button
              type="button"
              disabled={!canSubmit}
              onClick={onSubmitQuiz}
              className="min-h-[42px] px-5 rounded-lg text-xs font-semibold bg-[#e3252f] hover:bg-[#c91f28] text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmittingQuiz ? "Menilai Jawaban..." : "Kirim Jawaban Evaluasi"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
