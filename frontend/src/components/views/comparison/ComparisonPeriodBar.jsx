import React from "react";
import { Calendar } from "lucide-react";

export default function ComparisonPeriodBar({
  availablePeriods,
  activePeriod,
  onSelectPeriod,
}) {
  if (!availablePeriods) return null;

  const { hasTtm = false, annual = [], quarterly = [] } = availablePeriods;
  if (!hasTtm && annual.length === 0 && quarterly.length === 0) return null;

  const currentMode =
    activePeriod === "TTM"
      ? "ttm"
      : quarterly.includes(activePeriod)
        ? "quarterly"
        : "annual";

  const handleModeClick = (mode) => {
    if (mode === "ttm" && hasTtm) {
      onSelectPeriod?.("TTM");
    } else if (mode === "annual" && annual.length > 0) {
      onSelectPeriod?.(annual[0]);
    } else if (mode === "quarterly" && quarterly.length > 0) {
      onSelectPeriod?.(quarterly[0]);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2 pt-0.5">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Calendar className="w-3.5 h-3.5 text-slate-400" />
        <span>Laporan:</span>
      </span>

      {/* Mode Switcher: TTM / Tahunan / Kuartalan */}
      <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-0.5">
        {hasTtm && (
          <button
            type="button"
            onClick={() => handleModeClick("ttm")}
            title="Akumulasi 4 kuartal terakhir (Trailing 12 Months)"
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
              currentMode === "ttm"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
            }`}
          >
            12 Bln (TTM)
          </button>
        )}
        {annual.length > 0 && (
          <button
            type="button"
            onClick={() => handleModeClick("annual")}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
              currentMode === "annual"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
            }`}
          >
            Tahunan
          </button>
        )}
        {quarterly.length > 0 && (
          <button
            type="button"
            onClick={() => handleModeClick("quarterly")}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
              currentMode === "quarterly"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
            }`}
          >
            Kuartalan
          </button>
        )}
      </div>

      {/* Pilihan Dinamis Tahun (FY2025, FY2024, dst.) atau 4 Kuartal Terakhir */}
      {currentMode === "annual" && annual.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          {annual.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => onSelectPeriod?.(yr)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                activePeriod === yr
                  ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                  : "bg-white dark:bg-[#0c0e14] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/25"
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
      )}

      {currentMode === "quarterly" && quarterly.length > 0 && (
        <div className="flex flex-wrap items-center gap-1">
          {quarterly.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => onSelectPeriod?.(q)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                activePeriod === q
                  ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                  : "bg-white dark:bg-[#0c0e14] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/25"
              }`}
            >
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
