import React from "react";
import { ArrowLeft, Clock, LayoutList, Moon, Square, Sun } from "lucide-react";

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
  viewMode = "focus",
  onChangeViewMode,
  onExitQuiz,
  backLabel = "Kembali ke Materi",
  darkMode = true,
  onToggleDarkMode = null,
}) {
  const progressPct =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;
  const levelText = LEVEL_LABEL_MAP[moduleLevel] || "Kurikulum";

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0b0b0b]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#222222]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
        {/* Kiri: Tombol kembali dan identitas modul */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExitQuiz}
            className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-[#272727] bg-slate-50 hover:bg-slate-100 dark:bg-[#141414] dark:hover:bg-[#1c1c1c] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">{backLabel}</span>
            <span className="sm:hidden">Kembali</span>
          </button>

          <div
            className="hidden sm:block h-6 w-px bg-slate-200 dark:bg-[#242424] shrink-0"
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

        {/* Kanan: Kontrol mode tampilan, timer, dan tema */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {!isResultView && totalQuestions > 0 && onChangeViewMode && (
            <div
              role="group"
              aria-label="Mode tampilan soal"
              className="hidden md:inline-flex items-center p-0.5 rounded-lg bg-slate-100 dark:bg-[#151515] border border-slate-200 dark:border-[#262626]"
            >
              <button
                type="button"
                aria-pressed={viewMode === "focus"}
                onClick={() => onChangeViewMode("focus")}
                className={`min-h-[34px] px-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                  viewMode === "focus"
                    ? "bg-white dark:bg-[#242424] text-slate-950 dark:text-white border border-slate-200 dark:border-[#333333]"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-transparent"
                }`}
              >
                <Square className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Fokus</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "all"}
                onClick={() => onChangeViewMode("all")}
                className={`min-h-[34px] px-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                  viewMode === "all"
                    ? "bg-white dark:bg-[#242424] text-slate-950 dark:text-white border border-slate-200 dark:border-[#333333]"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-transparent"
                }`}
              >
                <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Semua Soal</span>
              </button>
            </div>
          )}

          {totalQuestions > 0 && (
            <div
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 min-h-[38px] rounded-lg bg-slate-100 dark:bg-[#141414] border border-slate-200 dark:border-[#262626] text-xs font-mono tabular-nums text-slate-700 dark:text-slate-300"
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
              className="w-10 h-10 rounded-lg border border-slate-200 dark:border-[#272727] bg-slate-50 hover:bg-slate-100 dark:bg-[#141414] dark:hover:bg-[#1c1c1c] text-slate-700 dark:text-slate-200 inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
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
          className="h-[3px] w-full bg-slate-200/80 dark:bg-[#1b1b1b]"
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
                  : "bg-[#e3252f]"
            }`}
            style={{ width: `${isResultView ? 100 : progressPct}%` }}
          />
        </div>
      )}
    </header>
  );
}
