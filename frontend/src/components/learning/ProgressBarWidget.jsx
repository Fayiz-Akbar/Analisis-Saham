import React from "react";
import { LEVEL_DETAILS, LEVEL_ORDER } from "../../utils/learningHelpers";

export default function ProgressBarWidget({
  stats,
  compact = false,
  isAuthenticated = false,
}) {
  const overall = stats?.overall || {
    totalLessons: 0,
    completedLessons: 0,
    totalModules: 0,
    completedModules: 0,
    percentage: 0,
  };
  const byLevel = stats?.byLevel || {};

  if (compact) {
    return (
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-slate-600 dark:text-slate-400">
            Progres Kurikulum
          </span>
          <span className="font-mono tabular-nums font-bold text-slate-900 dark:text-white">
            {overall.completedLessons}/{overall.totalLessons} ({overall.percentage}%)
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Progres penyelesaian seluruh kurikulum"
          aria-valuenow={overall.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-2 w-full rounded-full bg-slate-200 dark:bg-[#1f1f1f] overflow-hidden"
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
    <section
      aria-label="Ringkasan Progres Kurikulum"
      className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] p-5 space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Progres Kurikulum
          </span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {overall.percentage}%
            </span>
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
              {overall.completedLessons} / {overall.totalLessons} materi selesai
            </span>
          </div>
        </div>
        <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-mono tabular-nums font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]">
          {overall.completedModules}/{overall.totalModules} modul
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Progres penyelesaian seluruh kurikulum"
        aria-valuenow={overall.percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-[#1a1a1a] border border-slate-200/70 dark:border-[#272727] overflow-hidden"
      >
        <div
          className="h-full bg-emerald-600 dark:bg-emerald-500 transition-[width] duration-300"
          style={{ width: `${overall.percentage}%` }}
        />
      </div>

      <div className="grid grid-cols-3 gap-2 pt-1">
        {LEVEL_ORDER.map((lvl) => {
          const meta = LEVEL_DETAILS[lvl];
          const item = byLevel[lvl] || {
            completedLessons: 0,
            totalLessons: 0,
            percentage: 0,
          };
          return (
            <div
              key={lvl}
              className="rounded-lg bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] px-3 py-2 space-y-1"
            >
              <div className="flex items-center justify-between gap-1 text-[11px]">
                <span className="font-semibold text-slate-700 dark:text-slate-200 truncate">
                  {meta.shortLabel}
                </span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {item.completedLessons}/{item.totalLessons}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#222222] overflow-hidden">
                <div
                  className="h-full bg-slate-800 dark:bg-slate-200 transition-[width] duration-300"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-[#1f1f1f]">
        Progres baca tercatat mandiri dan tidak dibatasi oleh skor kuis.
        {!isAuthenticated &&
          " Masuk akun agar status belajar tersimpan permanen di server."}
      </p>
    </section>
  );
}
