import React, { useMemo, useState } from "react";
import { formatSignedPct, getDeltaTone } from "./marketFormatters";
import { EmptyFrame, FOCUS_RING, HAIRLINE, Segmented } from "./marketUi";

const SECTOR_PERIOD_OPTIONS = [
  { id: "1d", label: "1H", fullLabel: "1 hari" },
  { id: "1w", label: "1M", fullLabel: "1 minggu" },
  { id: "1m", label: "1B", fullLabel: "1 bulan" },
  { id: "3m", label: "3B", fullLabel: "3 bulan" },
  { id: "6m", label: "6B", fullLabel: "6 bulan" },
  { id: "1y", label: "12B", fullLabel: "12 bulan" },
];

/**
 * Batang menyimpang dari satu garis nol: ke kanan menguat, ke kiri melemah,
 * pada satu skala, sehingga arah dan besar perubahan terbaca bersamaan.
 * Nilai 0,00% tidak menggambar batang berwarna agar jujur mencerminkan kondisi datar.
 */
function SectorRow({ sector, maxAbs, onOpen }) {
  const avg = Number(sector.avgChangePercent || 0);
  const isFlat = Math.abs(avg) < 0.005;
  const tone = getDeltaTone(isFlat ? 0 : avg);
  const halfWidthPct = isFlat ? 0 : Math.min(50, Math.max(2, (Math.abs(avg) / maxAbs) * 50));
  const positive = avg > 0;

  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen?.(sector.sector)}
        title={`${sector.advancing} naik, ${sector.declining} turun (${sector.stockCount} saham IDX80)`}
        className={`w-full min-h-9 grid grid-cols-[minmax(0,9.5rem)_1fr_4.75rem] items-center gap-3 rounded-md px-2 -mx-2 text-left cursor-pointer hover:bg-slate-100/70 dark:hover:bg-white/[0.04] transition-colors ${FOCUS_RING}`}
      >
        <span className="truncate text-[13px] font-medium text-slate-900 dark:text-slate-100">
          {sector.sectorLabel}
        </span>
        <span className="relative h-3.5" aria-hidden="true">
          <span className="absolute inset-y-0 left-1/2 w-px bg-slate-300 dark:bg-white/20" />
          {!isFlat && (
            <span
              className={`absolute inset-y-0.5 ${
                positive
                  ? "left-1/2 rounded-r-sm bg-emerald-500 dark:bg-emerald-400"
                  : "right-1/2 rounded-l-sm bg-rose-500 dark:bg-rose-400"
              }`}
              style={{ width: `${halfWidthPct}%` }}
            />
          )}
        </span>
        <span className={`text-right font-mono tabular-nums text-[13px] font-semibold ${tone.text}`}>
          {formatSignedPct(isFlat ? 0 : avg)}
        </span>
      </button>
    </li>
  );
}

export default function SectorRotationAndAiSection({
  sectors = [],
  sectorRotationByPeriod = null,
  onOpenSectorScreener,
  partial = false,
}) {
  const [selectedPeriod, setSelectedPeriod] = useState("1d");

  const activePeriodMeta =
    SECTOR_PERIOD_OPTIONS.find((p) => p.id === selectedPeriod) || SECTOR_PERIOD_OPTIONS[0];

  const activeSectors = useMemo(() => {
    const byPeriod = sectorRotationByPeriod?.[selectedPeriod];
    if (Array.isArray(byPeriod) && byPeriod.length > 0) return byPeriod;
    if (selectedPeriod === "1d") return sectors;
    return [];
  }, [sectorRotationByPeriod, selectedPeriod, sectors]);

  const maxAbs = useMemo(() => {
    const vals = activeSectors.map((s) => Math.abs(Number(s.avgChangePercent || 0)));
    return Math.max(...vals, 0.5);
  }, [activeSectors]);

  return (
    <section
      aria-labelledby="sector-rotation-heading"
      className={`border-t ${HAIRLINE} pt-5 space-y-4`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2
            id="sector-rotation-heading"
            className="text-base font-bold tracking-tight text-slate-950 dark:text-white"
          >
            Rotasi sektor IDX80
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            {partial
              ? "Data sebagian belum tersedia"
              : `Rata-rata perubahan ${activePeriodMeta.fullLabel} tiap sektor. Pilih sektor untuk melihat sahamnya.`}
          </p>
        </div>

        <Segmented
          ariaLabel="Pilih rentang waktu rotasi sektor"
          options={SECTOR_PERIOD_OPTIONS}
          value={selectedPeriod}
          onChange={setSelectedPeriod}
          className="self-start sm:self-auto"
        />
      </div>

      {activeSectors.length === 0 ? (
        <EmptyFrame>
          Data performa sektor untuk rentang {activePeriodMeta.fullLabel} belum tersedia saat ini.
        </EmptyFrame>
      ) : (
        <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-1">
          {activeSectors.map((sec) => (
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
