import React from "react";
import { Activity, TrendingDown, TrendingUp } from "lucide-react";

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(Math.round(num)).toLocaleString("id-ID")}`;
};

const formatSignedPct = (pct, decimals = 2) => {
  if (pct === null || pct === undefined) return "Belum cukup data";
  const num = Number(pct) || 0;
  const sign = num > 0 ? "+" : num < 0 ? "-" : "";
  return `${sign}${Math.abs(num).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
};

export default function PerformanceVsRiskCard({ health }) {
  const roiPct = health?.roiPct ?? 0;
  const volatilityPct = health?.volatilityPct;
  const roiPositive = roiPct >= 0;

  return (
    <section
      aria-label="Perbandingan indikator performa ROI dan risiko volatilitas"
      className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#1c1c1c]">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          Transparansi Pembentuk Skor (ROI vs Volatilitas)
        </h2>
        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
          Bobot 50% Performa • 50% Risiko
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Pilar Performa: ROI */}
        <div className="rounded-xl bg-slate-50 dark:bg-[#151515] border border-slate-200/80 dark:border-[#242424] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Return on Investment (ROI)
            </span>
            <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1e1e1e] border border-slate-200 dark:border-[#2c2c2c] text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-300">
              Bobot 50%
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-extrabold font-mono tabular-nums inline-flex items-center gap-1.5 ${
                roiPositive
                  ? "text-emerald-700 dark:text-[#34d399]"
                  : "text-rose-600 dark:text-[#f87171]"
              }`}
            >
              {roiPositive ? (
                <TrendingUp className="w-5 h-5" aria-hidden="true" />
              ) : (
                <TrendingDown className="w-5 h-5" aria-hidden="true" />
              )}
              <span>{formatSignedPct(roiPct, 2)}</span>
            </span>
          </div>

          <div className="space-y-1 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-[#242424]">
            <div className="flex justify-between gap-2">
              <span>Modal Awal (V0)</span>
              <span className="text-slate-800 dark:text-slate-200">
                {formatRupiah(health?.initialCapital ?? 0)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Nilai Kini (Vt)</span>
              <span className="text-slate-800 dark:text-slate-200">
                {formatRupiah(health?.currentTotalValue ?? 0)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Skor Normalisasi ROI</span>
              <span className="font-bold text-slate-950 dark:text-white">
                {health?.roiNormalizedScore ?? 0} / 100
              </span>
            </div>
          </div>
        </div>

        {/* Pilar Risiko: Volatilitas Imbal Hasil (s) */}
        <div className="rounded-xl bg-slate-50 dark:bg-[#151515] border border-slate-200/80 dark:border-[#242424] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Volatilitas Imbal Hasil (s)
            </span>
            <span className="px-2 py-0.5 rounded bg-white dark:bg-[#1e1e1e] border border-slate-200 dark:border-[#2c2c2c] text-[10px] font-mono font-semibold text-slate-600 dark:text-slate-300">
              Bobot 50%
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white inline-flex items-center gap-1.5">
              <Activity className="w-5 h-5 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>
                {volatilityPct !== null && volatilityPct !== undefined
                  ? `${Number(volatilityPct).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 4,
                    })}%`
                  : "Menunggu n >= 2"}
              </span>
            </span>
          </div>

          <div className="space-y-1 text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400 pt-2 border-t border-slate-200/70 dark:border-[#242424]">
            <div className="flex justify-between gap-2">
              <span>Periode Imbal Hasil (n)</span>
              <span className="text-slate-800 dark:text-slate-200">
                {health?.periodReturnsCount ?? 0} periode
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Rata-rata r_t</span>
              <span className="text-slate-800 dark:text-slate-200">
                {health?.meanPeriodReturnPct !== null &&
                health?.meanPeriodReturnPct !== undefined
                  ? formatSignedPct(health.meanPeriodReturnPct, 2)
                  : "-"}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Skor Stabilitas Risiko</span>
              <span className="font-bold text-slate-950 dark:text-white">
                {health?.volatilityNormalizedScore !== null &&
                health?.volatilityNormalizedScore !== undefined
                  ? `${health.volatilityNormalizedScore} / 100`
                  : "-"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Ringkasan Rumus Matematis */}
      <div className="rounded-xl bg-slate-50/70 dark:bg-[#13151c] border border-slate-200/80 dark:border-[#232734] p-3.5 text-[11px] font-mono text-slate-600 dark:text-slate-300 space-y-1">
        <div>ROI = ((Vt - V0) / V0) x 100%</div>
        <div>r_t = ((Vt - Vt-1) / Vt-1) x 100% | s = sqrt( sum((r_t - r_bar)^2) / (n - 1) )</div>
      </div>
    </section>
  );
}
