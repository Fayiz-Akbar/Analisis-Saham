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
      ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
      : stockCount === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-3";

  const rankSlots = Array.from({ length: Math.max(2, stockCount) }, (_, i) => i + 1);

  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden">
      <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            Skor Laporan &amp; Poin Peringkat
          </h2>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            Berbasis nilai laporan keuangan aktual — bukan rekomendasi beli/jual
          </span>
        </div>

        <button
          type="button"
          aria-expanded={showScoreDetail}
          onClick={() => setShowScoreDetail((prev) => !prev)}
          className="self-start sm:self-auto px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/[0.1] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/25 transition-colors cursor-pointer shrink-0"
        >
          {showScoreDetail ? "Tutup Rincian" : "Rincian Skor Laporan"}
        </button>
      </div>

      <div
        className={`grid ${gridCols} divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-white/[0.06]`}
      >
        {scoreboard.map((entry, idx) => {
          const pal = SERIES_PALETTE[idx % SERIES_PALETTE.length];
          const accent = isDarkMode ? pal.dark : pal.light;
          return (
            <div key={entry.symbol} className="px-4 sm:px-5 py-3.5 space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2.5 h-0.5 shrink-0" style={{ backgroundColor: accent }} />
                  <span className="text-xs font-bold text-slate-950 dark:text-white">
                    {entry.symbol}
                  </span>
                </div>
                <div
                  className="font-mono tabular-nums text-right"
                  title={`Skor laporan keuangan ${entry.symbol} (${entry.financialPeriod})`}
                >
                  <span className="text-[10px] font-sans text-slate-400 dark:text-slate-500 mr-1.5">
                    Laporan
                  </span>
                  <span className="text-base font-bold text-slate-950 dark:text-white">
                    {entry.reportScore > 0 ? entry.reportScore : "-"}
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500"> / 100</span>
                </div>
              </div>

              <div className="h-1.5 w-full rounded-sm bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                <div
                  className={`h-full rounded-sm transition-all duration-300 ${pal.barClass}`}
                  style={{ width: `${Math.min(100, Math.max(0, entry.reportScore))}%` }}
                />
              </div>

              <div className="space-y-1.5 text-[11px]">
                <div
                  className="flex items-center justify-between gap-2"
                  title={`Poin Borda lintas ${entry.evaluatedCount} indikator fundamental (#1=${stockCount} poin, #2=${Math.max(1, stockCount - 1)} poin, dst.)`}
                >
                  <span className="text-slate-500 dark:text-slate-400">Poin Peringkat</span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                    {entry.rankPoints} / {entry.maxRankPoints}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 font-mono tabular-nums text-[10px]">
                  {rankSlots.map((rk) => (
                    <span
                      key={rk}
                      title={
                        rk === 1 && entry.top1Metrics.length > 0
                          ? `Peringkat #1: ${entry.top1Metrics.join(", ")}`
                          : rk === 2 && entry.top2Metrics.length > 0
                            ? `Peringkat #2: ${entry.top2Metrics.join(", ")}`
                            : `Jumlah kali berada di peringkat #${rk}`
                      }
                      className={`px-1.5 py-0.5 rounded ${
                        rk === 1
                          ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-semibold"
                          : rk === 2
                            ? "bg-slate-200/80 text-slate-800 dark:bg-white/[0.12] dark:text-slate-200 font-semibold"
                            : "bg-slate-100 text-slate-500 dark:bg-white/[0.05] dark:text-slate-400"
                      }`}
                    >
                      #{rk}: {entry.rankCounts[rk] || 0}
                    </span>
                  ))}
                </div>

                {entry.topPillars.length > 0 && (
                  <p className="text-slate-500 dark:text-slate-400 truncate pt-0.5">
                    Kuat di:{" "}
                    <span className="text-slate-800 dark:text-slate-200 font-medium">
                      {entry.topPillars.map((p) => `${p.label} (${p.score})`).join(", ")}
                    </span>
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showScoreDetail && (
        <div className="border-t border-slate-200 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.015] px-4 sm:px-5 py-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-slate-500 dark:text-slate-400">
            <p>
              <strong className="text-slate-800 dark:text-slate-200">
                Skor Laporan (0–100)
              </strong>{" "}
              dihitung dari 4 pilar laporan keuangan aktual perusahaan (Valuasi, Profitabilitas,
              Solvabilitas, Pertumbuhan &amp; Skala).
            </p>
            <p className="shrink-0 font-mono">
              Poin Peringkat: #1={stockCount}, #2={Math.max(1, stockCount - 1)}
              {stockCount >= 3 ? `, #3=${Math.max(1, stockCount - 2)}` : ""}
              {stockCount >= 4 ? ", #4=1" : ""}
            </p>
          </div>

          <div className={`grid ${gridCols} gap-4 pt-1 text-[11px]`}>
            {scoreboard.map((entry) => (
              <div key={entry.symbol} className="space-y-1.5">
                <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-white pb-1 border-b border-slate-200/70 dark:border-white/[0.08]">
                  <span>{entry.symbol}</span>
                  <span className="text-[10px] font-normal text-slate-400">
                    {entry.financialPeriod}
                  </span>
                </div>
                {entry.pillarBreakdown.map((p) => (
                  <div key={p.id} className="space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-600 dark:text-slate-300">{p.label}</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                        {p.score > 0 ? p.score : "-"}
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                      {p.detail}
                    </p>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
