import React from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, RotateCcw } from "lucide-react";
import { InvestMascotIllustration } from "../edusim/EduSimAssets";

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
  onBackToMaterial = null,
  backLabel = "Kembali ke Materi",
}) {
  if (!quizResult) return null;

  const score = quizResult.scorePercentage ?? quizResult.score ?? 0;
  const clampedScore = Math.max(0, Math.min(100, Number(score) || 0));
  const threshold = quizResult.passingThreshold ?? 75;
  const clampedThreshold = Math.max(0, Math.min(100, Number(threshold) || 75));
  const passed = Boolean(quizResult.passed ?? score >= threshold);

  return (
    <section
      aria-label="Hasil skor evaluasi deterministik"
      className={`edusim-paper p-5 sm:p-7 space-y-5 ${
        passed
          ? "border-emerald-600/60 dark:border-emerald-500/40"
          : "border-amber-600/60 dark:border-white/25"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <InvestMascotIllustration
            variant={passed ? "trophy" : "scholar"}
            className="w-20 h-20 sm:w-24 sm:h-24"
          />
          <div className="space-y-1.5 min-w-0">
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

          <h2 className="edusim-display text-lg sm:text-xl font-extrabold text-[#182436] dark:text-white tracking-tight">
            Skor Evaluasi Sistem
          </h2>
          </div>
        </div>

        <div className="text-right">
          <div className="text-3xl sm:text-4xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white leading-none">
            {score}%
          </div>
          <div className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300 mt-1.5">
            {quizResult.correctCount}/{quizResult.totalQuestions} Benar
          </div>
        </div>
      </div>

      {/* Bar visual pencapaian skor terhadap batas kelulusan */}
      <div className="space-y-1.5">
        <div className="relative h-2.5 w-full rounded-full bg-slate-200/80 dark:bg-white/10 overflow-hidden">
          <div
            className={`h-full rounded-full transition-[width] duration-300 ${
              passed ? "bg-emerald-600 dark:bg-[#34d399]" : "bg-amber-500"
            }`}
            style={{ width: `${clampedScore}%` }}
          />
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-slate-900/70 dark:bg-white/80"
            style={{ left: `${clampedThreshold}%` }}
            aria-hidden="true"
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
          <span>0%</span>
          <span>Target Kelulusan: {threshold}%</span>
          <span>100%</span>
        </div>
      </div>

      {passed && quizResult.currentModuleLessonsCompleted === false && (
        <div className="px-3.5 py-2.5 rounded-xl bg-amber-100/80 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
          Nilai kuis sudah memenuhi syarat minimal {threshold}%. Selesaikan seluruh materi modul hingga akhir halaman untuk membuka modul berikutnya.
        </div>
      )}

      <div className="pt-4 border-t border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          Skor minimal {threshold}% diperlukan bersama penyelesaian seluruh materi untuk membuka modul berikutnya.
        </p>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onBackToMaterial && (
            <button
              type="button"
              onClick={onBackToMaterial}
              className="min-h-[42px] px-3.5 rounded-xl border border-slate-300 dark:border-white/15 bg-white/90 hover:bg-white dark:bg-[#0f172a] dark:hover:bg-[#162033] text-slate-800 dark:text-slate-200 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{backLabel}</span>
            </button>
          )}

          {passed &&
            quizResult.nextModuleUnlocked &&
            quizResult.nextModule &&
            onContinueNextModule && (
              <button
                type="button"
                onClick={() => onContinueNextModule(quizResult.nextModule)}
                className="min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
              >
                <span>Lanjut Modul Berikutnya</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}

          {onResetQuiz && (
            <button
              type="button"
              onClick={onResetQuiz}
              className="min-h-[42px] px-4 rounded-xl bg-slate-950 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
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
