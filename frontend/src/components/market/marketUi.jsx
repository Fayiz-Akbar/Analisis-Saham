import React from "react";
import { getRegimeTone } from "./marketFormatters";

export const PANEL_CLASS =
  "rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden";

export const HAIRLINE = "border-slate-200 dark:border-white/[0.08]";

const FOCUS_RING =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 dark:focus-visible:outline-slate-300";

/**
 * Kontrol segmen: satu kelompok pilihan, satu pilihan aktif.
 * Aktif memakai isian gelap seperti filter di halaman lain aplikasi.
 */
export function Segmented({ options, value, onChange, ariaLabel, className = "" }) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex items-center rounded-lg bg-slate-100 dark:bg-white/[0.06] p-0.5 ${className}`}
    >
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange?.(opt.id)}
            className={`h-7 max-sm:h-9 px-3 rounded-md text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${FOCUS_RING} ${
              active
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                : "text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            {opt.label}
            {opt.count != null && (
              <span className={`ml-1.5 font-mono tabular-nums ${active ? "opacity-80" : ""}`}>
                {opt.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Peringatan data parsial sebagai teks biasa di kepala bagian, tanpa kapsul.
 */
export function PartialNote({ show }) {
  if (!show) return null;
  return (
    <span className="text-xs font-medium text-amber-800 dark:text-amber-300">
      Data sebagian belum tersedia
    </span>
  );
}

/**
 * Kotak kosong dalam bingkai: menjelaskan penyebab dan langkah berikutnya.
 */
export function EmptyFrame({ children, className = "" }) {
  return (
    <div
      className={`flex items-center justify-center rounded-lg border border-dashed border-slate-300 dark:border-white/15 px-4 py-8 text-center text-sm text-slate-600 dark:text-slate-400 ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Skala 0-100 dengan tiga zona (Bearish < 35, Netral 35-65, Bullish > 65) dan satu penanda skor.
 * Dua skala yang ditumpuk memakai ambang yang sama, sehingga selisih penanda terbaca langsung.
 */
export function ScaleTrack({ score, label, thin = false }) {
  const available = Number.isFinite(Number(score));
  const clamped = available ? Math.max(0, Math.min(100, Number(score))) : 0;
  const height = thin ? "h-1.5" : "h-2";

  return (
    <div
      role="img"
      aria-label={available ? `${label}: skor ${clamped} dari 100` : `${label}: belum tersedia`}
      className={`relative flex ${height} w-full`}
    >
      <div
        className="rounded-l-sm bg-rose-200 dark:bg-rose-500/30"
        style={{ flex: "35 1 0%" }}
      />
      <div className="bg-slate-200 dark:bg-white/[0.12]" style={{ flex: "30 1 0%" }} />
      <div
        className="rounded-r-sm bg-emerald-200 dark:bg-emerald-500/30"
        style={{ flex: "35 1 0%" }}
      />
      {available && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -bottom-1 w-[3px] -translate-x-1/2 rounded-sm bg-slate-950 dark:bg-white"
          style={{ left: `${clamped}%` }}
        />
      )}
    </div>
  );
}

/**
 * Satu indikator pada skala: nama, skor, zona, dan rincian dari mana skor itu datang.
 */
export function ScaleRow({ label, score, regime, detail }) {
  const available = Number.isFinite(Number(score));
  const tone = getRegimeTone(regime);
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-medium text-slate-900 dark:text-slate-100">
          {label}
        </span>
        {available ? (
          <span className="font-mono tabular-nums text-[13px] text-slate-950 dark:text-white">
            <span className="font-bold">{score}</span>
            <span className={`ml-2 font-sans font-semibold ${tone.text}`}>{regime}</span>
          </span>
        ) : (
          <span className="text-xs text-slate-500 dark:text-slate-400">Belum tersedia</span>
        )}
      </div>
      <ScaleTrack score={score} label={label} thin />
      {detail && <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">{detail}</p>}
    </div>
  );
}

export { FOCUS_RING };
