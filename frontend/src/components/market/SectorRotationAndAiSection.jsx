import React, { useMemo } from "react";
import { formatSignedPct, getDeltaTone } from "./marketFormatters";
import { EmptyFrame, FOCUS_RING, PANEL_CLASS } from "./marketUi";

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
        className={`w-full min-h-9 grid grid-cols-[minmax(0,9rem)_1fr_4.25rem] items-center gap-3 rounded-md px-2 -mx-2 text-left cursor-pointer hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors ${FOCUS_RING}`}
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

export default function SectorRotationAndAiSection({
  sectors = [],
  onOpenSectorScreener,
  partial = false,
}) {
  const maxAbs = useMemo(() => {
    const vals = sectors.map((s) => Math.abs(Number(s.avgChangePercent || 0)));
    return Math.max(...vals, 0.5);
  }, [sectors]);

  return (
    <section aria-labelledby="sector-rotation-heading" className={`${PANEL_CLASS} p-5 sm:p-6 space-y-4`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h2 id="sector-rotation-heading" className="text-sm font-semibold text-slate-950 dark:text-white">
            Rotasi sektor IDX80
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            {partial
              ? "Data sebagian belum tersedia"
              : "Rata-rata perubahan harian tiap sektor. Pilih sektor untuk melihat sahamnya."}
          </p>
        </div>
      </div>

      {sectors.length === 0 ? (
        <EmptyFrame>Kinerja sektor belum tersedia. Muat ulang untuk mencoba lagi.</EmptyFrame>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-1">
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
    </section>
  );
}
