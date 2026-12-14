import React from "react";
import { Activity, ArrowRightLeft, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(Math.round(num)).toLocaleString("id-ID")}`;
};

const formatSignedPct = (pct) => {
  const num = Number(pct) || 0;
  const sign = num > 0 ? "+" : num < 0 ? "-" : "";
  return `${sign}${Math.abs(num).toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
};

export default function PortfolioMetricStrip({
  summary,
  isRefreshing = false,
  onRefresh,
  onOpenSimulation = null,
  onOpenHealthScore = null,
}) {
  const totalValue = Number(summary?.totalPortfolioValue ?? 0);
  const cashBalance = Number(summary?.cashBalance ?? 0);
  const stockValue = Number(summary?.totalStockMarketValue ?? 0);
  const unrealizedPnl = Number(summary?.totalUnrealizedPnl ?? 0);
  const unrealizedPct = Number(summary?.totalUnrealizedPnlPct ?? 0);
  const realizedPnl = Number(summary?.totalRealizedPnl ?? 0);
  const returnAmount = Number(summary?.totalReturnAmount ?? 0);
  const returnPct = Number(summary?.totalReturnPct ?? 0);
  const isGain = returnAmount >= 0;

  return (
    <section
      aria-label="Ringkasan nilai portofolio virtual"
      className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-900 dark:text-white">
            Portofolio Virtual
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">/</span>
          <span className="text-slate-500 dark:text-slate-400">
            Ringkasan & Riwayat
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            className="min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-[#272727] bg-slate-50 hover:bg-slate-100 dark:bg-[#151515] dark:hover:bg-[#1d1d1d] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Segarkan</span>
          </button>

          {onOpenHealthScore && (
            <button
              type="button"
              onClick={onOpenHealthScore}
              className="min-h-[38px] px-3.5 rounded-lg border border-slate-200 dark:border-[#272727] bg-white hover:bg-slate-50 dark:bg-[#141414] dark:hover:bg-[#1d1d1d] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Activity className="w-3.5 h-3.5 text-[#e3252f]" aria-hidden="true" />
              <span>Audit Health Score</span>
            </button>
          )}

          {onOpenSimulation && (
            <button
              type="button"
              onClick={onOpenSimulation}
              className="min-h-[38px] px-3.5 rounded-lg bg-slate-950 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Transaksi Virtual</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end">
        <div className="lg:col-span-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Nilai Portofolio (Kas + Saham)
          </div>
          <div className="flex flex-wrap items-baseline gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums tracking-tight text-slate-950 dark:text-white leading-none">
              {formatRupiah(totalValue)}
            </h1>
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-xs font-mono font-semibold tabular-nums ${
                isGain
                  ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]"
                  : "bg-rose-50 border-rose-200 text-rose-700 dark:bg-[#2a0e12] dark:border-[#4c151c] dark:text-[#f87171]"
              }`}
            >
              {isGain ? (
                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {isGain ? "+" : ""}
                {formatRupiah(returnAmount)} ({formatSignedPct(returnPct)})
              </span>
            </span>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-[#222222] lg:pl-6">
          <div className="min-w-0">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Kas Virtual
            </div>
            <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-950 dark:text-white truncate mt-0.5">
              {formatRupiah(cashBalance)}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Nilai Saham ({summary?.holdingsCount ?? 0})
            </div>
            <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-950 dark:text-white truncate mt-0.5">
              {formatRupiah(stockValue)}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Unrealized P/L
            </div>
            <div
              className={`text-sm sm:text-base font-bold font-mono tabular-nums truncate mt-0.5 ${
                unrealizedPnl >= 0
                  ? "text-emerald-700 dark:text-[#34d399]"
                  : "text-rose-600 dark:text-[#f87171]"
              }`}
            >
              {unrealizedPnl >= 0 ? "+" : ""}
              {formatRupiah(unrealizedPnl)}
            </div>
            <div className="text-[10px] font-mono tabular-nums text-slate-400">
              {formatSignedPct(unrealizedPct)}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Realized P/L
            </div>
            <div
              className={`text-sm sm:text-base font-bold font-mono tabular-nums truncate mt-0.5 ${
                realizedPnl >= 0
                  ? "text-emerald-700 dark:text-[#34d399]"
                  : "text-rose-600 dark:text-[#f87171]"
              }`}
            >
              {realizedPnl >= 0 ? "+" : ""}
              {formatRupiah(realizedPnl)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
