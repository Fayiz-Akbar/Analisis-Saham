import React from "react";
import { ArrowRight, CheckCircle2, Clock, RotateCcw } from "lucide-react";

const formatDuration = (seconds = 0) => {
  const safe = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

export default function QuizResultCard({
  quizResult,
  elapsedSeconds = 0,
  onResetQuiz,
  onContinueNextModule = null,
}) {
  if (!quizResult) return null;

  const score = quizResult.scorePercentage ?? quizResult.score ?? 0;
  const threshold = quizResult.passingThreshold ?? 75;
  const passed = Boolean(quizResult.passed ?? score >= threshold);

  return (
    <section
      aria-label="Hasil skor evaluasi deterministik"
      className={`rounded-xl border p-4 sm:p-5 space-y-3.5 ${
        passed
          ? "bg-emerald-50/70 dark:bg-[#062c19]/50 border-emerald-200 dark:border-[#0e4429]"
          : "bg-amber-50/70 dark:bg-amber-950/35 border-amber-200 dark:border-amber-800/60"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-[11px] font-semibold ${
                passed
                  ? "bg-emerald-100 border-emerald-300 text-emerald-800 dark:bg-[#0a3c23] dark:border-[#145937] dark:text-[#34d399]"
                  : "bg-amber-100 border-amber-300 text-amber-900 dark:bg-amber-950/80 dark:border-amber-700/60 dark:text-amber-300"
              }`}
            >
              {passed && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{passed ? "Lulus Evaluasi" : "Perlu Penguatan"}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {formatDuration(elapsedSeconds)}
            </span>
          </div>

          <h3 className="text-sm sm:text-base font-bold text-slate-950 dark:text-white">
            Skor Evaluasi Sistem
          </h3>
        </div>

        <div className="text-right">
          <div className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white leading-none">
            {score}%
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 mt-1">
            {quizResult.correctCount}/{quizResult.totalQuestions} Benar
          </div>
        </div>
      </div>

      {passed && quizResult.currentModuleLessonsCompleted === false && (
        <div className="px-3 py-2 rounded-lg bg-amber-100/80 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200">
          Nilai kuis sudah memenuhi syarat minimal {threshold}%. Tandai seluruh materi modul selesai dibaca untuk membuka modul berikutnya.
        </div>
      )}

      <div className="pt-3 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <p className="text-xs text-slate-600 dark:text-slate-300">
          Skor minimal {threshold}% diperlukan bersama penyelesaian seluruh materi untuk membuka modul berikutnya.
        </p>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {passed &&
            quizResult.nextModuleUnlocked &&
            quizResult.nextModule &&
            onContinueNextModule && (
              <button
                type="button"
                onClick={() => onContinueNextModule(quizResult.nextModule)}
                className="min-h-[40px] px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <span>Lanjut Modul Berikutnya</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}

          {onResetQuiz && (
            <button
              type="button"
              onClick={onResetQuiz}
              className="min-h-[40px] px-3.5 rounded-lg bg-slate-950 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ulangi Evaluasi</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
