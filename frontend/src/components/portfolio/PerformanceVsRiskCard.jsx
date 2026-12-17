import React, { useState } from "react";
import { Activity, Sigma, TrendingDown, TrendingUp } from "lucide-react";

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(Math.round(num)).toLocaleString("id-ID")}`;
};

const formatSignedPct = (pct, decimals = 2) => {
  if (pct === null || pct === undefined) return "—";
  const num = Number(pct) || 0;
  const sign = num > 0 ? "+" : num < 0 ? "-" : "";
  return `${sign}${Math.abs(num).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
};

const FORMULA_TABS = [
  { id: "roi", label: "ROI" },
  { id: "return", label: "Return (rₜ)" },
  { id: "volatility", label: "Volatilitas (s)" },
  { id: "phs", label: "Skor PHS" },
];

/**
 * Komponen pecahan matematis bertumpuk (pembilang di atas garis bagi, penyebut di bawah).
 */
function MathFraction({ numerator, denominator }) {
  return (
    <span className="inline-flex flex-col items-center align-middle mx-1.5 leading-none">
      <span className="px-1.5 pb-1 border-b-[1.5px] border-slate-700 dark:border-white/80 whitespace-nowrap">
        {numerator}
      </span>
      <span className="px-1.5 pt-1 whitespace-nowrap">{denominator}</span>
    </span>
  );
}

/**
 * Tampilan rumus matematis akurat dan mudah dibaca, lengkap dengan substitusi nilai riil pengguna.
 */
function FormulaExplorer({ health }) {
  const [activeFormula, setActiveFormula] = useState("roi");

  const v0 = health?.initialCapital ?? 10_000_000;
  const vt = health?.currentTotalValue ?? v0;
  const roiPct = health?.roiPct ?? 0;
  const roiScore = health?.roiNormalizedScore ?? 0;
  const volPct = health?.volatilityPct;
  const volScore = health?.volatilityNormalizedScore;
  const meanRt = health?.meanPeriodReturnPct;
  const n = health?.periodReturnsCount ?? 0;
  const phsScore = health?.phsScore;

  return (
    <div className="rounded-2xl bg-slate-50/85 dark:bg-white/[0.03] border border-slate-200/75 dark:border-white/[0.08] p-4 space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-white">
          <Sigma className="w-3.5 h-3.5 text-[#3B82F6] dark:text-white" aria-hidden="true" />
          <span>Rumus &amp; Perhitungan</span>
        </div>

        <div
          role="tablist"
          aria-label="Pilih rumus kesehatan portofolio"
          className="inline-flex flex-wrap gap-1 p-0.5 rounded-xl bg-white/85 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/10"
        >
          {FORMULA_TABS.map((tab) => {
            const active = activeFormula === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveFormula(tab.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-slate-700 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-xs"
                    : "text-slate-500 dark:text-[#A1A1AA] hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Blok Persamaan Matematis Bertumpuk */}
      <div
        key={activeFormula}
        className="edusim-page-enter rounded-xl bg-white/95 dark:bg-[#0E0E10] border border-slate-200/70 dark:border-white/10 px-4 py-4 space-y-3"
      >
        {activeFormula === "roi" && (
          <>
            <div className="overflow-x-auto py-1 flex items-center justify-center text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
              <span className="italic font-serif">ROI</span>
              <span className="mx-2">=</span>
              <MathFraction
                numerator={
                  <span>
                    <i className="font-serif">V</i>
                    <sub className="text-[10px]">t</sub> − <i className="font-serif">V</i>
                    <sub className="text-[10px]">0</sub>
                  </span>
                }
                denominator={
                  <span>
                    <i className="font-serif">V</i>
                    <sub className="text-[10px]">0</sub>
                  </span>
                }
              />
              <span className="ml-1.5">× 100%</span>
            </div>

            <div className="pt-2.5 border-t border-slate-100 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-[#A1A1AA]">
                Hitungan saat ini:
              </span>
              <span className="edusim-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                ({formatRupiah(vt)} − {formatRupiah(v0)}) / {formatRupiah(v0)} × 100% ={" "}
                <strong className={roiPct >= 0 ? "text-emerald-600 dark:text-[#34d399]" : "text-rose-600 dark:text-[#f87171]"}>
                  {formatSignedPct(roiPct, 2)}
                </strong>
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-[#A1A1AA]">
              <strong className="text-slate-700 dark:text-white">Vₜ</strong> = Total nilai portofolio kini ·{" "}
              <strong className="text-slate-700 dark:text-white">V₀</strong> = Modal awal virtual.
            </p>
          </>
        )}

        {activeFormula === "return" && (
          <>
            <div className="overflow-x-auto py-1 flex items-center justify-center text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
              <span>
                <i className="font-serif">r</i>
                <sub className="text-[10px]">t</sub>
              </span>
              <span className="mx-2">=</span>
              <MathFraction
                numerator={
                  <span>
                    <i className="font-serif">V</i>
                    <sub className="text-[10px]">t</sub> − <i className="font-serif">V</i>
                    <sub className="text-[10px]">t−1</sub>
                  </span>
                }
                denominator={
                  <span>
                    <i className="font-serif">V</i>
                    <sub className="text-[10px]">t−1</sub>
                  </span>
                }
              />
              <span className="ml-1.5">× 100%</span>
            </div>

            <div className="pt-2.5 border-t border-slate-100 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-[#A1A1AA]">
                Rata-rata imbal hasil (r̄):
              </span>
              <span className="edusim-mono tabular-nums font-bold text-slate-900 dark:text-white">
                {meanRt !== null && meanRt !== undefined
                  ? `${formatSignedPct(meanRt, 2)} (${n} periode)`
                  : `Tersedia setelah 2 snapshot (${n} periode)`}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-[#A1A1AA]">
              <strong className="text-slate-700 dark:text-white">rₜ</strong> = Perubahan nilai portofolio antar dua tanggal snapshot berurutan (Vₜ terhadap Vₜ₋₁).
            </p>
          </>
        )}

        {activeFormula === "volatility" && (
          <>
            <div className="overflow-x-auto py-1 flex items-center justify-center text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
              <i className="font-serif mr-2">s</i>
              <span className="mr-2">=</span>
              {/* Akar kuadrat vektor presisi yang menyambung mulus dengan garis atas (vinculum) */}
              <span className="inline-flex items-stretch">
                <svg
                  viewBox="0 0 18 56"
                  preserveAspectRatio="none"
                  className="w-[15px] h-auto shrink-0 text-slate-700 dark:text-white/85 -mr-[1px]"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M1 34 L5.5 34 L10.5 53 L17.5 1"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="border-t-[1.7px] border-slate-700 dark:border-white/85 pt-2 pb-1 px-1.5 inline-flex items-center">
                  <MathFraction
                    numerator={
                      <span className="inline-flex items-center gap-1">
                        <span className="inline-flex flex-col items-center leading-none text-[9px] mr-0.5">
                          <span>n</span>
                          <span className="text-base font-normal leading-none">∑</span>
                          <span>t=1</span>
                        </span>
                        <span>
                          (<i className="font-serif">r</i>
                          <sub className="text-[10px]">t</sub> −{" "}
                          <span className="overline italic font-serif">r</span>)
                          <sup className="text-[10px]">2</sup>
                        </span>
                      </span>
                    }
                    denominator={
                      <span>
                        <i className="font-serif">n</i> − 1
                      </span>
                    }
                  />
                </span>
              </span>
            </div>

            <div className="pt-2.5 border-t border-slate-100 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-[#A1A1AA]">
                Simpangan baku sampel (s):
              </span>
              <span className="edusim-mono tabular-nums font-bold text-slate-900 dark:text-white">
                {volPct !== null && volPct !== undefined
                  ? `${Number(volPct).toFixed(2)}% (Skor Risiko ${volScore}/100)`
                  : `Membutuhkan minimal n ≥ 2 (saat ini n = ${n})`}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-[#A1A1AA]">
              Semakin kecil <strong className="text-slate-700 dark:text-white">s</strong>, semakin stabil fluktuasi portofolio. Skor risiko = 100 − (10 × s).
            </p>
          </>
        )}

        {activeFormula === "phs" && (
          <>
            <div className="overflow-x-auto py-1 flex items-center justify-center text-sm sm:text-base font-semibold text-slate-900 dark:text-white whitespace-nowrap">
              <span className="font-bold">PHS</span>
              <span className="mx-2">=</span>
              <span>
                0,5 × Skor<sub className="text-[10px]">ROI</sub>
              </span>
              <span className="mx-2">+</span>
              <span>
                0,5 × Skor<sub className="text-[10px]">Risiko</sub>
              </span>
            </div>

            <div className="pt-2.5 border-t border-slate-100 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-500 dark:text-[#A1A1AA]">
                Komposisi saat ini:
              </span>
              <span className="edusim-mono tabular-nums font-bold text-slate-900 dark:text-white">
                {phsScore !== null && phsScore !== undefined
                  ? `0,5(${roiScore}) + 0,5(${volScore}) = ${phsScore} / 100`
                  : `0,5(${roiScore}) + 0,5(Menunggu s)`}
              </span>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-[#A1A1AA]">
              Bobot seimbang 50% performa pertumbuhan dan 50% kestabilan volatilitas pada skala 0–100.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function PerformanceVsRiskCard({ health }) {
  const roiPct = health?.roiPct ?? 0;
  const roiScore = health?.roiNormalizedScore ?? 0;
  const volatilityPct = health?.volatilityPct;
  const volScore = health?.volatilityNormalizedScore;
  const hasVol = volatilityPct !== null && volatilityPct !== undefined;
  const roiPositive = roiPct >= 0;

  return (
    <section
      aria-label="Perbandingan indikator performa ROI dan risiko volatilitas"
      className="edusim-paper p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="edusim-heading text-sm font-extrabold text-slate-900 dark:text-white">
          Komponen Skor (Performa vs Risiko)
        </h2>
        <span className="px-2.5 py-0.5 rounded-full bg-slate-100/90 dark:bg-white/[0.08] edusim-mono text-[11px] font-semibold text-slate-500 dark:text-[#A1A1AA]">
          50% ROI · 50% Risiko
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Pilar Performa: ROI */}
        <div className="rounded-2xl bg-slate-50/85 dark:bg-white/[0.03] border border-slate-200/75 dark:border-white/[0.08] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Return on Investment
            </span>
            <span className="px-2 py-0.5 rounded-full bg-sky-50 dark:bg-white/10 text-sky-700 dark:text-white edusim-mono text-[10px] font-bold">
              {roiScore}/100
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span
              className={`text-2xl font-extrabold edusim-mono tabular-nums inline-flex items-center gap-1.5 ${
                roiPositive
                  ? "text-emerald-600 dark:text-[#34d399]"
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

          <div className="h-1.5 w-full rounded-full bg-slate-200/75 dark:bg-white/10 overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] duration-500 ${
                roiPositive ? "bg-emerald-500" : "bg-[#F06055] dark:bg-rose-400"
              }`}
              style={{ width: `${Math.max(4, Math.min(100, roiScore))}%` }}
            />
          </div>

          <div className="space-y-1 text-[11px] edusim-mono tabular-nums text-slate-500 dark:text-[#A1A1AA] pt-1">
            <div className="flex justify-between gap-2">
              <span>Modal Awal (V₀)</span>
              <span className="text-slate-800 dark:text-slate-200 font-semibold">
                {formatRupiah(health?.initialCapital ?? 0)}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Nilai Kini (Vₜ)</span>
              <span className="text-slate-800 dark:text-slate-200 font-semibold">
                {formatRupiah(health?.currentTotalValue ?? 0)}
              </span>
            </div>
          </div>
        </div>

        {/* Pilar Risiko: Volatilitas Imbal Hasil (s) */}
        <div className="rounded-2xl bg-slate-50/85 dark:bg-white/[0.03] border border-slate-200/75 dark:border-white/[0.08] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
              Stabilitas Risiko (s)
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-white/10 text-emerald-700 dark:text-white edusim-mono text-[10px] font-bold">
              {hasVol ? `${volScore}/100` : "Menunggu"}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-extrabold edusim-mono tabular-nums text-slate-900 dark:text-white inline-flex items-center gap-1.5">
              <Activity className="w-5 h-5 text-amber-500 dark:text-white" aria-hidden="true" />
              <span>
                {hasVol
                  ? `${Number(volatilityPct).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}%`
                  : `${health?.periodReturnsCount ?? 0}/2 Periode`}
              </span>
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-slate-200/75 dark:bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-amber-400 dark:bg-amber-400 transition-[width] duration-500"
              style={{
                width: hasVol
                  ? `${Math.max(4, Math.min(100, volScore ?? 0))}%`
                  : `${Math.min(100, ((health?.periodReturnsCount ?? 0) / 2) * 100)}%`,
              }}
            />
          </div>

          <div className="space-y-1 text-[11px] edusim-mono tabular-nums text-slate-500 dark:text-[#A1A1AA] pt-1">
            <div className="flex justify-between gap-2">
              <span>Periode (n)</span>
              <span className="text-slate-800 dark:text-slate-200 font-semibold">
                {health?.periodReturnsCount ?? 0} periode
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span>Rata-rata (r̄)</span>
              <span className="text-slate-800 dark:text-slate-200 font-semibold">
                {formatSignedPct(health?.meanPeriodReturnPct, 2)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Penjelajah Rumus Matematis Interaktif */}
      <FormulaExplorer health={health} />
    </section>
  );
}
