import React, { useMemo, useState } from "react";
import {
  MACRO_FOCUS_PRESETS,
  formatSignedPct,
  formatWibTime,
  getDeltaTone,
} from "./marketFormatters";
import { EmptyFrame, FOCUS_RING, HAIRLINE, PANEL_CLASS } from "./marketUi";

/**
 * Batang menyimpang dari satu garis nol: ke kanan menguat, ke kiri melemah,
 * pada satu skala, sehingga arah dan besar perubahan terbaca bersamaan.
 */
function SectorRow({ sector, maxAbs, onOpen }) {
  const avg = Number(sector.avgChangePercent || 0);
  const tone = getDeltaTone(avg);
  const halfWidthPct = Math.min(50, Math.max(2, (Math.abs(avg) / maxAbs) * 50));
  const positive = avg >= 0;

  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen?.(sector.sector)}
        title={`${sector.advancing} saham naik, ${sector.declining} turun`}
        className={`w-full min-h-9 grid grid-cols-[minmax(0,8rem)_1fr_4.25rem] items-center gap-3 rounded-md px-2 -mx-2 text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors ${FOCUS_RING}`}
      >
        <span className="truncate text-[13px] font-medium text-slate-900 dark:text-slate-100">
          {sector.sectorLabel}
        </span>
        <span className="relative h-3.5" aria-hidden="true">
          <span className="absolute inset-y-0 left-1/2 w-px bg-slate-300 dark:bg-white/20" />
          <span
            className={`absolute inset-y-0.5 ${
              positive
                ? "left-1/2 rounded-r-sm bg-emerald-500 dark:bg-emerald-400"
                : "right-1/2 rounded-l-sm bg-rose-500 dark:bg-rose-400"
            }`}
            style={{ width: `${halfWidthPct}%` }}
          />
        </span>
        <span className={`text-right font-mono tabular-nums text-[13px] font-semibold ${tone.text}`}>
          {formatSignedPct(avg)}
        </span>
      </button>
    </li>
  );
}

function SectorRotation({ sectors, partial, onOpenSectorScreener }) {
  const maxAbs = useMemo(() => {
    const vals = sectors.map((s) => Math.abs(Number(s.avgChangePercent || 0)));
    return Math.max(...vals, 0.5);
  }, [sectors]);

  return (
    <div
      className={`lg:col-span-5 p-5 sm:p-6 flex flex-col gap-4 border-t lg:border-t-0 lg:border-l ${HAIRLINE}`}
    >
      <div>
        <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
          Rotasi sektor IDX80
        </h2>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
          {partial
            ? "Data sebagian belum tersedia"
            : "Rata-rata perubahan harian tiap sektor. Pilih sektor untuk melihat sahamnya."}
        </p>
      </div>

      {sectors.length === 0 ? (
        <EmptyFrame>Kinerja sektor belum tersedia. Muat ulang untuk mencoba lagi.</EmptyFrame>
      ) : (
        <ul className="space-y-0.5">
          {sectors.map((sec) => (
            <SectorRow
              key={sec.sector}
              sector={sec}
              maxAbs={maxAbs}
              onOpen={onOpenSectorScreener}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function MacroNarrative({ synthesis, isAnalyzingAi, aiError, onRequestAiSynthesis }) {
  const [focusInput, setFocusInput] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    onRequestAiSynthesis?.(focusInput);
  };

  const sourceNote =
    synthesis?.source === "gemini"
      ? "Disusun oleh Gemini dari data di halaman ini"
      : "Disusun langsung dari data di halaman ini";

  return (
    <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
          Ringkasan kondisi pasar
        </h2>
        {synthesis?.generatedAt && (
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {sourceNote}, {formatWibTime(synthesis.generatedAt)}
          </span>
        )}
      </div>

      {synthesis ? (
        <div className="space-y-4">
          {synthesis.headline && (
            <p className="text-base font-semibold leading-snug text-slate-950 dark:text-white">
              {synthesis.headline}
            </p>
          )}
          <p className="max-w-prose text-sm leading-relaxed text-slate-800 dark:text-slate-200">
            {synthesis.summary}
          </p>

          {Array.isArray(synthesis.mainFactors) && synthesis.mainFactors.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-[13px] font-semibold text-slate-950 dark:text-white">
                Faktor pendorong
              </h3>
              <ol className="max-w-prose list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-800 dark:text-slate-200 marker:text-slate-500 dark:marker:text-slate-400 marker:font-mono marker:text-xs">
                {synthesis.mainFactors.map((factor, idx) => (
                  <li key={idx}>{factor}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      ) : (
        <EmptyFrame>Ringkasan belum tersedia karena data pasar belum lengkap.</EmptyFrame>
      )}

      <form
        onSubmit={handleSubmit}
        className={`mt-auto pt-5 border-t ${HAIRLINE} space-y-3`}
      >
        <div>
          <label
            htmlFor="macro-focus-input"
            className="text-[13px] font-semibold text-slate-950 dark:text-white"
          >
            Tanya fokus tertentu
          </label>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Opsional. Jawaban tetap hanya memakai data pasar di halaman ini.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {MACRO_FOCUS_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              disabled={isAnalyzingAi}
              onClick={() => {
                setFocusInput(preset);
                onRequestAiSynthesis?.(preset);
              }}
              className={`rounded-md bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200 dark:hover:bg-white/[0.12] px-2.5 py-1.5 max-sm:py-2.5 text-xs text-left text-slate-800 dark:text-slate-200 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`}
            >
              {preset}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            id="macro-focus-input"
            type="text"
            maxLength={300}
            value={focusInput}
            onChange={(e) => setFocusInput(e.target.value)}
            placeholder="Contoh: dampak batubara dan kurs ke perbankan"
            className="flex-1 h-10 sm:h-9 px-3 rounded-lg border border-slate-300 dark:border-white/[0.14] bg-white dark:bg-black/30 text-sm text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus-visible:border-slate-900 dark:focus-visible:border-white focus-visible:ring-2 focus-visible:ring-slate-900/15 dark:focus-visible:ring-white/20"
          />
          <button
            type="submit"
            disabled={isAnalyzingAi}
            className={`h-10 sm:h-9 px-4 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 shrink-0 ${FOCUS_RING}`}
          >
            {isAnalyzingAi ? "Menyusun ringkasan" : "Susun ringkasan"}
          </button>
        </div>

        {aiError && (
          <p role="alert" className="text-xs text-rose-700 dark:text-rose-300">
            {aiError}
          </p>
        )}

        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          {synthesis?.disclaimer ||
            "Informasi edukatif dari data aktual, bukan prediksi indeks besok atau saran jual dan beli."}
        </p>
      </form>
    </div>
  );
}

export default function SectorRotationAndAiSection({
  sectors = [],
  synthesis,
  isAnalyzingAi = false,
  aiError = null,
  onRequestAiSynthesis,
  onOpenSectorScreener,
  partial = false,
}) {
  return (
    <section aria-label="Ringkasan kondisi pasar dan rotasi sektor" className={PANEL_CLASS}>
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <MacroNarrative
          synthesis={synthesis}
          isAnalyzingAi={isAnalyzingAi}
          aiError={aiError}
          onRequestAiSynthesis={onRequestAiSynthesis}
        />
        <SectorRotation
          sectors={sectors}
          partial={partial}
          onOpenSectorScreener={onOpenSectorScreener}
        />
      </div>
    </section>
  );
}
