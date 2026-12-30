import React, { useState } from "react";
import { SERIES_PALETTE } from "../comparisonUtils";

export default function ComparisonScoreboard({
  scoreboard = [],
  stockCount = 0,
  isDarkMode = true,
}) {
  const [showScoreDetail, setShowScoreDetail] = useState(false);

  if (!Array.isArray(scoreboard) || scoreboard.length === 0) return null;

  const gridCols =
    stockCount === 4
      ? "grid-cols-2 xl:grid-cols-4"
      : stockCount === 2
        ? "grid-cols-2"
        : "grid-cols-3";

  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden">
      <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
          Skor Laporan Keuangan
        </h2>

        <button
          type="button"
          aria-expanded={showScoreDetail}
          onClick={() => setShowScoreDetail((prev) => !prev)}
          className="px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/[0.1] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/25 transition-colors cursor-pointer shrink-0"
        >
          {showScoreDetail ? "Tutup Rincian" : "Lihat Rincian"}
        </button>
      </div>

      <div className="overflow-hidden">
        <div className={`-mr-px -mb-px grid ${gridCols}`}>
          {scoreboard.map((entry, idx) => {
            const pal = SERIES_PALETTE[idx % SERIES_PALETTE.length];
            const accent = isDarkMode ? pal.dark : pal.light;
            const top1 = entry.rankCounts[1] || 0;
            const top2 = entry.rankCounts[2] || 0;
            const rankSummary =
              top1 > 0 && top2 > 0
                ? `Unggul di ${top1} metrik, ke-2 di ${top2} metrik`
                : top1 > 0
                  ? `Unggul di ${top1} metrik`
                  : top2 > 0
                    ? `Posisi ke-2 di ${top2} metrik`
                    : `Dinilai dari ${entry.evaluatedCount} metrik`;
            const compactRankSummary =
              top1 > 0 && top2 > 0
                ? `#1: ${top1} · #2: ${top2}`
                : top1 > 0
                  ? `#1 di ${top1} metrik`
                  : top2 > 0
                    ? `#2 di ${top2} metrik`
                    : `${entry.evaluatedCount} metrik`;

            return (
              <div
                key={entry.symbol}
                className="min-w-0 border-r border-b border-slate-100 dark:border-white/[0.06] px-2.5 sm:px-5 py-3 sm:py-3.5 space-y-2 sm:space-y-2.5"
              >
                <div className="flex items-baseline justify-between gap-1 sm:gap-2">
                  <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
                    <span className="w-2 sm:w-2.5 h-0.5 shrink-0" style={{ backgroundColor: accent }} />
                    <span className="text-[11px] sm:text-xs font-bold text-slate-950 dark:text-white truncate">
                      {entry.symbol}
                    </span>
                  </div>
                  <div
                    className="font-mono tabular-nums text-right shrink-0"
                    title={`Skor laporan keuangan ${entry.symbol} (${entry.financialPeriod})`}
                  >
                    <span className="text-sm sm:text-base font-bold text-slate-950 dark:text-white">
                      {entry.reportScore > 0 ? entry.reportScore : "-"}
                    </span>
                    <span className="text-[10px] sm:text-[11px] text-slate-400 dark:text-slate-500">
                      <span className="max-sm:hidden"> </span>/100
                    </span>
                  </div>
                </div>

                <div className="h-1.5 w-full rounded-sm bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                  <div
                    className={`h-full rounded-sm transition-all duration-300 ${pal.barClass}`}
                    style={{ width: `${Math.min(100, Math.max(0, entry.reportScore))}%` }}
                  />
                </div>

                <div className="space-y-1 text-[10px] sm:text-[11px]">
                  <div
                    className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 sm:gap-2"
                    title={`Poin peringkat dari ${entry.evaluatedCount} indikator (#1=${stockCount} poin, #2=${Math.max(1, stockCount - 1)} poin, dst.)`}
                  >
                    <span className="sm:hidden text-slate-600 dark:text-slate-300 truncate">
                      {compactRankSummary}
                    </span>
                    <span className="hidden sm:inline text-slate-600 dark:text-slate-300 truncate">
                      {rankSummary}
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 shrink-0">
                      {entry.rankPoints}/{entry.maxRankPoints} poin
                    </span>
                  </div>

                  {entry.topPillars.length > 0 && (
                    <p className="text-slate-500 dark:text-slate-400 truncate">
                      <span className="max-sm:hidden">Kuat di </span>
                      <span className="text-slate-800 dark:text-slate-200 font-medium">
                        {entry.topPillars.map((p) => p.label).join(" & ")}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showScoreDetail && (
        <div className="border-t border-slate-200 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.015]">
          <p className="px-4 sm:px-5 pt-3.5 pb-3 text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed border-b border-slate-200/70 dark:border-white/[0.06]">
            Skor 0 sampai 100 dihitung dari 4 bagian laporan keuangan (Valuasi, Profitabilitas,
            Utang, dan Pertumbuhan). Poin peringkat memberi nilai lebih besar untuk posisi #1
            ({stockCount} poin) hingga #{stockCount} (1 poin).
          </p>

          <div className="overflow-hidden">
            <div className={`-mr-px -mb-px grid ${gridCols} text-[11px]`}>
              {scoreboard.map((entry, idx) => {
                const pal = SERIES_PALETTE[idx % SERIES_PALETTE.length];
                const accent = isDarkMode ? pal.dark : pal.light;
                return (
                  <div
                    key={entry.symbol}
                    className="min-w-0 border-r border-b border-slate-200/70 dark:border-white/[0.06] px-2.5 sm:px-5 py-3.5 space-y-2.5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 pb-2 border-b border-slate-200/70 dark:border-white/[0.08]">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="w-2 h-0.5 shrink-0" style={{ backgroundColor: accent }} />
                        <span className="font-bold text-slate-950 dark:text-white truncate">
                          {entry.symbol}
                        </span>
                      </div>
                      <span
                        className="text-[9.5px] sm:text-[10px] font-normal text-slate-500 dark:text-slate-400 truncate"
                        title={entry.financialPeriod}
                      >
                        {entry.financialPeriod}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {entry.pillarBreakdown.map((p) => {
                        const shortLabel = p.label.startsWith("Pertumbuhan")
                          ? "Pertumbuhan"
                          : p.label;
                        return (
                          <div key={p.id} className="space-y-0.5">
                            <div className="flex items-baseline justify-between gap-1.5">
                              <span
                                className="text-[10.5px] sm:text-[11px] font-medium text-slate-700 dark:text-slate-300 truncate"
                                title={p.label}
                              >
                                <span className="sm:hidden">{shortLabel}</span>
                                <span className="hidden sm:inline">{p.label}</span>
                              </span>
                              <span className="font-mono tabular-nums text-[11px] font-bold text-slate-950 dark:text-white shrink-0">
                                {p.score > 0 ? p.score : "-"}
                              </span>
                            </div>
                            <p
                              className="text-[9.5px] sm:text-[10px] text-slate-500 dark:text-slate-400 leading-snug line-clamp-2 break-words"
                              title={p.detail}
                            >
                              {p.detail}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
