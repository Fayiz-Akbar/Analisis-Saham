import React, { useEffect } from "react";
import {
  endLoadingTask,
  extendPageLoadGrace,
  startLoadingTask,
} from "@/lib/loadingBus";

const MARK_SIZES = {
  xs: { width: 16, height: 14 },
  sm: { width: 22, height: 18 },
  md: { width: 32, height: 26 },
  lg: { width: 40, height: 32 },
};

/**
 * Signature Investpedia Loading Motif:
 * Tiga batang candlestick OHLC presisi (2 monokrom + 1 aksen emerald finansial)
 * dengan gelombang skala vertikal halus berbasis GPU (transform + opacity).
 */
export function LoadingMark({
  size = "sm",
  paused = false,
  className = "",
}) {
  const dims = MARK_SIZES[size] || MARK_SIZES.sm;
  const barClass = paused ? "idx-candle-bar idx-candle-paused" : "idx-candle-bar";

  return (
    <svg
      width={dims.width}
      height={dims.height}
      viewBox="0 0 32 26"
      fill="none"
      aria-hidden="true"
      className={`shrink-0 text-slate-800 dark:text-zinc-100 ${className}`}
    >
      {/* Candle 1 (Monochrome neutral) */}
      <g className={`${barClass} idx-candle-1`}>
        <line
          x1="6"
          y1="3"
          x2="6"
          y2="23"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.38"
        />
        <rect
          x="3.5"
          y="9"
          width="5"
          height="10"
          rx="1.2"
          fill="currentColor"
          opacity="0.72"
        />
      </g>

      {/* Candle 2 (Deliberate Financial Emerald Accent) */}
      <g className={`${barClass} idx-candle-2`}>
        <line
          x1="16"
          y1="2"
          x2="16"
          y2="24"
          stroke="currentColor"
          className="text-emerald-600 dark:text-emerald-400"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.6"
        />
        <rect
          x="13.5"
          y="5.5"
          width="5"
          height="13.5"
          rx="1.2"
          fill="currentColor"
          className="text-emerald-600 dark:text-emerald-400"
        />
      </g>

      {/* Candle 3 (Monochrome primary) */}
      <g className={`${barClass} idx-candle-3`}>
        <line
          x1="26"
          y1="4"
          x2="26"
          y2="22"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.42"
        />
        <rect
          x="23.5"
          y="8"
          width="5"
          height="11"
          rx="1.2"
          fill="currentColor"
          opacity="0.88"
        />
      </g>
    </svg>
  );
}

/**
 * Indikator tunggu sebaris untuk tombol, baris tabel, modal kecil, dan pencarian.
 */
export function InlineLoader({
  label = "Memuat...",
  size = "xs",
  className = "",
}) {
  return (
    <span
      role="status"
      aria-live="polite"
      className={`inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-zinc-300 ${className}`}
    >
      <LoadingMark size={size} />
      {label ? <span>{label}</span> : null}
    </span>
  );
}

/**
 * Panel loading minimalis untuk menggantikan kotak pulse kosong di dalam halaman/bagian.
 * Menggunakan border hairline 1px dan rel progres presisi di sisi atas.
 */
export function SectionLoader({
  title = "Memuat data",
  subtitle = "",
  variant = "panel",
  minHeight = "",
  className = "",
}) {
  const isCompact = variant === "compact";
  const isTable = variant === "table";

  const surfaceClass =
    variant === "card"
      ? "rounded-2xl border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#101010]"
      : variant === "edusim"
        ? "edusim-paper"
        : "rounded-xl border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#101010]";

  const paddingClass = isCompact
    ? "px-4 py-5"
    : isTable
      ? "px-4 py-12"
      : "px-5 py-10 sm:py-12";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`relative overflow-hidden flex flex-col items-center justify-center text-center min-w-0 ${surfaceClass} ${paddingClass} ${minHeight} ${className}`}
    >
      <div className="idx-rail-track absolute inset-x-0 top-0 h-[2px] overflow-hidden bg-slate-100 dark:bg-white/[0.06]">
        <div className="idx-rail-bar h-full w-1/3 bg-slate-700 dark:bg-zinc-200" />
      </div>

      <LoadingMark size={isCompact ? "sm" : "md"} className="mb-3" />

      <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100 tracking-tight">
        {title}
      </p>

      {subtitle ? (
        <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
          {subtitle}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Fallback minimalis untuk pemuatan halaman penuh atau Suspense boundary antar-rute.
 */
export function PageLoader({
  title = "Memuat halaman",
  subtitle = "Menyiapkan tampilan dan data terbaru.",
  fullScreen = false,
  className = "",
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`w-full flex items-center justify-center px-4 ${
        fullScreen
          ? "min-h-dvh bg-slate-50 dark:bg-[#080808]"
          : "min-h-[320px] sm:min-h-[400px] py-10"
      } ${className}`}
    >
      <div className="relative overflow-hidden w-full max-w-sm rounded-2xl border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#101010] px-6 py-7 text-center">
        <div className="idx-rail-track absolute inset-x-0 top-0 h-[2px] overflow-hidden bg-slate-100 dark:bg-white/[0.06]">
          <div className="idx-rail-bar h-full w-1/3 bg-slate-800 dark:bg-zinc-100" />
        </div>

        <div className="flex justify-center mb-3.5">
          <LoadingMark size="md" />
        </div>

        <p className="text-sm font-semibold text-slate-900 dark:text-zinc-100 tracking-tight">
          {title}
        </p>

        {subtitle ? (
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
            {subtitle}
          </p>
        ) : null}
      </div>
    </div>
  );
}

/**
 * Jembatan React.Suspense -> loadingBus:
 * Menahan pop-up loading tetap aktif selama chunk rute sedang diunduh, lalu
 * memperpanjang masa tunggu singkat saat halaman termount agar fetch awal tersambung mulus.
 */
export function RouteSuspenseFallback({
  title = "Memuat halaman",
  subtitle = "Menyiapkan tampilan dan data terbaru.",
  fullScreen = false,
  className = "",
}) {
  useEffect(() => {
    const taskId = startLoadingTask({
      kind: "chunk",
      label: title,
      subtitle,
      scope: "floating",
    });

    return () => {
      extendPageLoadGrace();
      endLoadingTask(taskId);
    };
  }, [title, subtitle]);

  return (
    <PageLoader
      title={title}
      subtitle={subtitle}
      fullScreen={fullScreen}
      className={className}
    />
  );
}

export { LoadingPopup, GlobalLoadingPopup } from "./LoadingPopup";
