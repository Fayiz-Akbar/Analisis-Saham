import React, { useMemo, useState } from "react";
import { ArrowUpRight, HelpCircle, RefreshCw } from "lucide-react";
import {
  MACRO_FOCUS_PRESETS,
  formatSignedPct,
  formatWibTime,
  getDeltaTone,
  getSentimentBadgeClass,
} from "./marketFormatters";

export default function SectorRotationAndAiSection({
  sectors = [],
  synthesis,
  isAnalyzingAi = false,
  aiError = null,
  onRequestAiSynthesis,
  onOpenSectorScreener,
  onSelectStock,
}) {
  const [focusInput, setFocusInput] = useState("");
  const [showSectorTip, setShowSectorTip] = useState(false);

  const maxAbsSectorChange = useMemo(() => {
    const vals = sectors.map((s) => Math.abs(Number(s.avgChangePercent || 0)));
    return Math.max(...vals, 0.5);
  }, [sectors]);

  const handleSubmitSynthesis = (e) => {
    e.preventDefault();
    onRequestAiSynthesis?.(focusInput);
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* KIRI (6 KOLOM): ROTASI & KINERJA SEKTOR IDX80 */}
      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="relative flex items-start justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                Rotasi Sektor IDX80 Hari Ini
              </h2>
              <button
                type="button"
                aria-label="Penjelasan rotasi sektor"
                aria-expanded={showSectorTip}
                onClick={() => setShowSectorTip((v) => !v)}
                onBlur={() => setShowSectorTip(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer p-0.5 rounded"
              >
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Rata-rata perubahan harian tiap sektor. Klik sektor untuk menyaring daftar sahamnya.
            </p>
          </div>
          {showSectorTip && (
            <div
              role="tooltip"
              className="absolute left-0 top-full mt-1 z-30 w-72 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#151822] p-2.5 text-[11px] leading-relaxed text-slate-700 dark:text-slate-200 shadow-lg"
            >
              Rotasi sektor memperlihatkan aliran minat pasar antar industri di IDX80, membantu
              melihat sektor mana yang sedang memimpin penguatan atau mengalami tekanan hari ini.
            </div>
          )}
        </div>

        {sectors.length === 0 ? (
          <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400 my-auto">
            Data kinerja sektor belum tersedia.
          </div>
        ) : (
          <div className="space-y-2.5 my-auto">
            {sectors.slice(0, 9).map((sec) => {
              const avg = Number(sec.avgChangePercent || 0);
              const tone = getDeltaTone(avg);
              const barPct = Math.min(100, Math.max(4, (Math.abs(avg) / maxAbsSectorChange) * 100));
              const isPositive = avg >= 0;

              return (
                <div key={sec.sector} className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenSectorScreener?.(sec.sector)}
                        className="font-semibold text-slate-900 dark:text-slate-100 hover:underline inline-flex items-center gap-1 truncate cursor-pointer text-left"
                      >
                        <span className="truncate">{sec.sectorLabel}</span>
                        <ArrowUpRight className="w-3 h-3 text-slate-400 shrink-0" />
                      </button>
                      <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500 shrink-0">
                        ({sec.advancing} naik / {sec.declining} turun)
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 font-mono tabular-nums">
                      {sec.leaderSymbol && (
                        <button
                          type="button"
                          onClick={() => onSelectStock?.(sec.leaderSymbol)}
                          className="hidden sm:inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white cursor-pointer"
                          title={`Penggerak utama sektor ${sec.sectorLabel}`}
                        >
                          {sec.leaderSymbol} {formatSignedPct(sec.leaderChangePercent, 1)}
                        </button>
                      )}
                      <span className={`font-bold w-16 text-right ${tone.text}`}>
                        {formatSignedPct(avg)}
                      </span>
                    </div>
                  </div>

                  <div className="h-1.5 w-full rounded-sm bg-slate-100 dark:bg-white/[0.05] overflow-hidden">
                    <div
                      className={`h-full rounded-sm ${
                        isPositive
                          ? "bg-emerald-500 dark:bg-[#34d399]"
                          : "bg-rose-500 dark:bg-[#f87171]"
                      }`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* KANAN (6 KOLOM): SINTESIS SENTIMEN MAKRO (AI MACRO ASSISTANT) */}
      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
            <div>
              <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                Sintesis Sentimen Makro Harian
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Ringkasan faktual dari data IHSG, bursa global, komoditas, dan berita hari ini
                {synthesis?.generatedAt ? ` (${formatWibTime(synthesis.generatedAt)})` : ""}
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-md border text-xs font-semibold shrink-0 ${getSentimentBadgeClass(
                synthesis?.sentimentCode
              )}`}
            >
              Sentimen {synthesis?.sentiment || "Netral"}
            </span>
          </div>

          {synthesis ? (
            <div className="space-y-3">
              {synthesis.headline && (
                <p className="text-xs sm:text-[13px] font-semibold text-slate-950 dark:text-white leading-snug">
                  {synthesis.headline}
                </p>
              )}
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {synthesis.summary}
              </p>

              {Array.isArray(synthesis.mainFactors) && synthesis.mainFactors.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Faktor Pendorong Utama:
                  </p>
                  <ol className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-decimal pl-4">
                    {synthesis.mainFactors.map((factor, idx) => (
                      <li key={idx} className="leading-relaxed">
                        {factor}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400 py-6">
              Memuat ringkasan sentimen makroekonomi...
            </p>
          )}
        </div>

        {/* Form Interaktif Analisis Sentimen Fokus Spesifik */}
        <form
          onSubmit={handleSubmitSynthesis}
          className="pt-3 border-t border-slate-100 dark:border-white/[0.06] space-y-2.5"
        >
          <div className="flex flex-wrap gap-1.5">
            {MACRO_FOCUS_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setFocusInput(preset);
                  onRequestAiSynthesis?.(preset);
                }}
                disabled={isAnalyzingAi}
                className="px-2 py-1 rounded-md border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] hover:border-slate-300 dark:hover:border-white/20 text-[11px] text-slate-600 dark:text-slate-300 transition-colors cursor-pointer disabled:opacity-50 text-left"
              >
                {preset}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <label htmlFor="macro-focus-input" className="sr-only">
              Fokus analisis sentimen makro
            </label>
            <input
              id="macro-focus-input"
              type="text"
              maxLength={300}
              value={focusInput}
              onChange={(e) => setFocusInput(e.target.value)}
              placeholder="Tulis fokus makro opsional (mis. dampak batubara & kurs ke perbankan)..."
              className="flex-1 h-9 px-3 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50/70 dark:bg-black/30 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-slate-400 dark:focus:border-white/30"
            />
            <button
              type="submit"
              disabled={isAnalyzingAi}
              className="h-9 px-3.5 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-60 shrink-0"
            >
              {isAnalyzingAi && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>
                {isAnalyzingAi ? "Menganalisis..." : "Analisis Sentimen Hari Ini"}
              </span>
            </button>
          </div>

          {aiError && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400">{aiError}</p>
          )}

          <p className="text-[11px] text-slate-400 dark:text-slate-500 leading-relaxed">
            {synthesis?.disclaimer ||
              "Informasi edukatif berbasis data aktual hari ini, bukan prediksi indeks besok atau saran jual/beli."}
          </p>
        </form>
      </div>
    </section>
  );
}
