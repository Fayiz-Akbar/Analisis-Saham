import React from "react";
import { ArrowLeft, Clock, Moon, Sun } from "lucide-react";

const LEVEL_LABEL_MAP = {
  BEGINNER: "Pemula",
  INTERMEDIATE: "Menengah",
  ADVANCED: "Mahir",
  PEMULA: "Pemula",
  MENENGAH: "Menengah",
  MAHIR: "Mahir",
};

const formatTimer = (seconds = 0) => {
  const safe = Math.max(0, Number(seconds) || 0);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

export default function QuizHeaderBar({
  moduleTitle,
  moduleLevel,
  answeredCount = 0,
  totalQuestions = 0,
  elapsedSeconds = 0,
  isResultView = false,
  onExitQuiz,
  backLabel = "Kembali ke Materi",
  darkMode = true,
  onToggleDarkMode = null,
}) {
  const progressPct =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const levelText = LEVEL_LABEL_MAP[moduleLevel] || "Kurikulum";

  return (
    <header className="sticky top-0 z-30 bg-[#FFFDF7]/95 dark:bg-[#0b111b]/95 backdrop-blur-md border-b-[1.5px] border-[#182436]/20 dark:border-white/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Kiri: Tombol kembali dan identitas modul */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExitQuiz}
            className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-[#243247] bg-slate-50 hover:bg-slate-100 dark:bg-[#0f172a] dark:hover:bg-[#162033] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{backLabel}</span>
            <span className="sm:hidden">Kembali</span>
          </button>

          <div
            className="hidden sm:block h-6 w-px bg-slate-200 dark:bg-[#1e293b] shrink-0"
            aria-hidden="true"
          />

          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-[#e3252f]">Evaluasi Modul</span>
              <span aria-hidden="true">/</span>
              <span className="truncate">{levelText}</span>
            </div>
            <h1 className="text-sm sm:text-base font-bold text-slate-950 dark:text-white truncate">
              {moduleTitle || "Evaluasi Pemahaman Kurikulum"}
            </h1>
          </div>
        </div>

        {/* Kanan: Timer dan tema */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {totalQuestions > 0 && (
            <div
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 min-h-[38px] rounded-lg bg-slate-100 dark:bg-[#0f172a] border border-slate-200 dark:border-[#243247] text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300"
              aria-label={`Durasi pengerjaan ${formatTimer(elapsedSeconds)}`}
            >
              <Clock className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
              <span>{formatTimer(elapsedSeconds)}</span>
            </div>
          )}

          {onToggleDarkMode && (
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? "Ubah ke mode terang" : "Ubah ke mode gelap"}
              title={darkMode ? "Mode Terang" : "Mode Gelap"}
              className="w-10 h-10 rounded-lg border border-slate-200 dark:border-[#243247] bg-slate-50 hover:bg-slate-100 dark:bg-[#0f172a] dark:hover:bg-[#162033] text-slate-700 dark:text-slate-200 inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
            >
              {darkMode ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Garis progres tipis penuh di dasar header */}
      {totalQuestions > 0 && (
        <div
          className="h-[3px] w-full bg-slate-200/80 dark:bg-[#162033]"
          role="progressbar"
          aria-label="Progres pengisian soal kuis"
          aria-valuemin={0}
          aria-valuemax={totalQuestions}
          aria-valuenow={isResultView ? totalQuestions : answeredCount}
        >
          <div
            className={`h-full transition-[width] duration-200 ${
              isResultView
                ? "bg-emerald-500"
                : progressPct === 100
                  ? "bg-emerald-500"
                  : "bg-[#1D4ED8] dark:bg-sky-400"
            }`}
            style={{ width: `${isResultView ? 100 : progressPct}%` }}
          />
        </div>
      )}
    </header>
  );
}
