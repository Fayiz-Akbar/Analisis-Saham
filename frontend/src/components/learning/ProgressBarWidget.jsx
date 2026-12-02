import React from "react";

export default function ProgressBarWidget({
  stats,
  compact = false,
  isAuthenticated = false,
}) {
  const overall = stats?.overall || {
    totalLessons: 0,
    completedLessons: 0,
    percentage: 0,
  };

  if (compact) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-slate-400">Progres</span>
          <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100">
            {overall.completedLessons}/{overall.totalLessons} ({overall.percentage}%)
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Progres penyelesaian kurikulum"
          aria-valuenow={overall.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#1f1f1f] overflow-hidden"
        >
          <div
            className="h-full bg-emerald-600 dark:bg-emerald-500 transition-[width] duration-300"
            style={{ width: `${overall.percentage}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      aria-label="Ringkasan progres belajar"
      className="flex flex-col sm:items-end gap-1.5 w-full sm:w-56 shrink-0"
    >
      <div className="flex items-center justify-between sm:justify-end gap-2 w-full text-xs">
        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
          {overall.completedLessons}/{overall.totalLessons} selesai
        </span>
        <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
          {overall.percentage}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Progres penyelesaian seluruh kurikulum"
        aria-valuenow={overall.percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#1f1f1f] overflow-hidden"
      >
        <div
          className="h-full bg-emerald-600 dark:bg-emerald-500 transition-[width] duration-300"
          style={{ width: `${overall.percentage}%` }}
        />
      </div>

      {!isAuthenticated && (
        <p className="text-[11px] text-slate-500 dark:text-slate-400 sm:text-right">
          Masuk akun agar progres tersimpan permanen.
        </p>
      )}
    </div>
  );
}
