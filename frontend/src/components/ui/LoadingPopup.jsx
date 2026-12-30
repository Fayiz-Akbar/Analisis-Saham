import React, { useEffect, useState, useSyncExternalStore } from "react";
import {
  dismissFloatingPopup,
  getLoadingSnapshot,
  subscribeLoading,
} from "@/lib/loadingBus";
import { LoadingMark } from "./InvestpediaLoader";

/**
 * Komponen Pop-up Menunggu Investpedia yang konsisten di seluruh halaman.
 * Posisi tetap di atas tengah tepat di bawah header (responsive 320px hingga >=1920px).
 * Dapat dipakai secara mandiri (terkontrol) maupun terhubung otomatis lewat GlobalLoadingPopup.
 */
export function LoadingPopup({
  open = false,
  exiting = false,
  title = "Memuat halaman",
  subtitle = "",
  activeCount = 0,
  blocking = false,
  hasHeader = true,
  isMotionPaused = false,
  showPauseToggle = false,
  onTogglePause = null,
  onDismiss = null,
}) {
  if (!open) return null;

  const extraCount = Math.max(0, activeCount - 1);
  const topOffsetClass = hasHeader
    ? "top-[64px] lg:top-[74px]"
    : "top-5";

  const animClass = exiting ? "idx-popup-exit" : "idx-popup-enter";

  return (
    <>
      {blocking ? (
        <div
          aria-hidden="true"
          className={`fixed inset-0 z-[114] bg-slate-950/25 dark:bg-black/45 backdrop-blur-[2px] transition-opacity duration-150 ${
            exiting ? "opacity-0" : "opacity-100"
          }`}
        />
      ) : null}

      <div
        role="status"
        aria-live={blocking ? "assertive" : "polite"}
        aria-busy="true"
        className={`pointer-events-none fixed inset-x-3 sm:inset-x-0 ${topOffsetClass} z-[115] flex justify-center`}
      >
        <div
          className={`pointer-events-auto ${animClass} relative overflow-hidden w-full max-w-[368px] sm:w-auto sm:min-w-[300px] sm:max-w-[430px] rounded-xl border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#101010] shadow-[0_14px_34px_-14px_rgba(15,23,42,0.18)] dark:shadow-[0_18px_42px_-14px_rgba(0,0,0,0.72)] pl-3.5 pr-2.5 py-2.5`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200/80 dark:border-[#272727] bg-slate-50 dark:bg-[#16181f]">
              <LoadingMark size="xs" paused={isMotionPaused} />
            </div>

            <div className="min-w-0 flex-1 text-left">
              <div className="flex items-center gap-2 min-w-0">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-zinc-100 leading-snug">
                  {title}
                </p>
                {extraCount > 0 ? (
                  <span className="shrink-0 font-mono tabular-nums text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300">
                    +{extraCount}
                  </span>
                ) : null}
              </div>

              {subtitle ? (
                <p className="truncate text-[11px] text-slate-500 dark:text-zinc-400 leading-snug mt-0.5">
                  {subtitle}
                </p>
              ) : null}
            </div>

            <div className="flex items-center gap-0.5 shrink-0">
              {showPauseToggle && onTogglePause ? (
                <button
                  type="button"
                  onClick={onTogglePause}
                  aria-label={
                    isMotionPaused
                      ? "Lanjutkan animasi memuat"
                      : "Jeda animasi memuat"
                  }
                  className="min-h-[32px] px-2 rounded-lg text-[11px] font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 dark:text-zinc-400 dark:hover:text-zinc-100 dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer"
                >
                  {isMotionPaused ? "Jalan" : "Jeda"}
                </button>
              ) : null}

              {!blocking && onDismiss ? (
                <button
                  type="button"
                  onClick={onDismiss}
                  aria-label="Sembunyikan pop-up memuat"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:text-zinc-500 dark:hover:text-zinc-200 dark:hover:bg-white/[0.06] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3.5 3.5L10.5 10.5M10.5 3.5L3.5 10.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </button>
              ) : null}
            </div>
          </div>

          <div className="idx-rail-track absolute inset-x-0 bottom-0 h-[2px] overflow-hidden bg-slate-100 dark:bg-white/[0.06]">
            <div
              className={`idx-rail-bar h-full w-1/3 bg-emerald-600 dark:bg-emerald-400 ${
                isMotionPaused ? "idx-candle-paused" : ""
              }`}
            />
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * Host Pop-up Global terhubung ke loadingBus.
 * Tetap aktif selama satu halaman sedang disiapkan (chunk + seluruh data awal)
 * lalu menghilang mulus begitu halaman selesai dimuat penuh.
 */
export function GlobalLoadingPopup({ hasHeader = true }) {
  const snapshot = useSyncExternalStore(
    subscribeLoading,
    getLoadingSnapshot,
    getLoadingSnapshot
  );

  const [pausedStartAt, setPausedStartAt] = useState(0);
  const [longRunningStartAt, setLongRunningStartAt] = useState(0);

  const isMotionPaused =
    snapshot.isRendered &&
    snapshot.startedAt > 0 &&
    pausedStartAt === snapshot.startedAt;

  const showPauseToggle =
    snapshot.isRendered &&
    snapshot.startedAt > 0 &&
    longRunningStartAt === snapshot.startedAt;

  // Tampilkan tombol jeda animasi bila proses tunggu berlangsung lebih dari 5 detik
  useEffect(() => {
    if (!snapshot.isRendered || !snapshot.startedAt) {
      return undefined;
    }

    const currentStart = snapshot.startedAt;
    const timer = setTimeout(() => {
      setLongRunningStartAt(currentStart);
    }, 5000);

    return () => clearTimeout(timer);
  }, [snapshot.isRendered, snapshot.startedAt]);

  // Izinkan tutup pop-up non-blocking dengan tombol Escape
  useEffect(() => {
    if (!snapshot.isRendered || snapshot.scope === "blocking") return undefined;

    function handleKeyDown(e) {
      if (e.key === "Escape") {
        dismissFloatingPopup();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [snapshot.isRendered, snapshot.scope]);

  const toggleMotionPause = () => {
    setPausedStartAt((prev) =>
      prev === snapshot.startedAt ? 0 : snapshot.startedAt
    );
  };

  return (
    <LoadingPopup
      open={snapshot.isRendered}
      exiting={snapshot.isExiting}
      title={snapshot.title}
      subtitle={snapshot.subtitle}
      activeCount={snapshot.activeCount}
      blocking={snapshot.scope === "blocking"}
      hasHeader={hasHeader}
      isMotionPaused={isMotionPaused}
      showPauseToggle={showPauseToggle}
      onTogglePause={toggleMotionPause}
      onDismiss={dismissFloatingPopup}
    />
  );
}

export default LoadingPopup;
