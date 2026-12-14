import React from "react";
import { BarChart3, RefreshCw, TrendingDown, TrendingUp } from "lucide-react";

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

export default function VirtualAccountStrip({
  balanceData,
  isRefreshing = false,
  onRefresh,
  onOpenDcaSimulation = null,
}) {
  const cash = Number(balanceData?.virtualBalance ?? 0);
  const stockValue = Number(balanceData?.totalStockMarketValue ?? 0);
  const totalValue = Number(balanceData?.totalPortfolioValue ?? cash + stockValue);
  const initialCapital = Number(balanceData?.initialVirtualCapital ?? 10_000_000);
  const returnAmount = Number(balanceData?.totalReturnAmount ?? totalValue - initialCapital);
  const returnPct = Number(balanceData?.totalReturnPct ?? 0);
  const isGain = returnAmount >= 0;

  const equityPct = totalValue > 0 ? Math.min(100, Math.round((stockValue / totalValue) * 100)) : 0;
  const cashPct = Math.max(0, 100 - equityPct);

  return (
    <section
      aria-label="Ringkasan akun simulasi modal virtual"
      className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-semibold text-slate-900 dark:text-white">
            Portofolio Virtual
          </span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">/</span>
          <span className="text-slate-500 dark:text-slate-400">
            Modal Simulasi
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenDcaSimulation && (
            <button
              type="button"
              onClick={onOpenDcaSimulation}
              className="min-h-[38px] px-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 text-xs font-semibold text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Backtest DCA &amp; Historis</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRefresh}
            className="min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-[#272727] bg-slate-50 hover:bg-slate-100 dark:bg-[#151515] dark:hover:bg-[#1d1d1d] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Segarkan Harga</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-end pt-1">
        <div className="lg:col-span-5 space-y-1.5">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Nilai Portofolio Virtual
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

        <div className="lg:col-span-7 space-y-3">
          <div className="grid grid-cols-3 gap-3 sm:gap-5 pt-3 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-[#222222] lg:pl-6">
            <div className="min-w-0">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Kas Tersedia
              </div>
              <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-950 dark:text-white truncate mt-0.5">
                {formatRupiah(cash)}
              </div>
            </div>

            <div className="min-w-0">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Nilai Saham ({balanceData?.holdingsCount ?? 0})
              </div>
              <div className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-950 dark:text-white truncate mt-0.5">
                {formatRupiah(stockValue)}
              </div>
            </div>

            <div className="min-w-0">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Modal Awal
              </div>
              <div className="text-sm sm:text-base font-semibold font-mono tabular-nums text-slate-600 dark:text-slate-300 truncate mt-0.5">
                {formatRupiah(initialCapital)}
              </div>
            </div>
          </div>

          <div className="lg:pl-6 space-y-1">
            <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#1e1e1e] overflow-hidden flex">
              <div
                className="h-full bg-emerald-600 dark:bg-[#34d399]"
                style={{ width: `${equityPct}%` }}
                title={`Saham ${equityPct}%`}
              />
              <div
                className="h-full bg-slate-400 dark:bg-slate-600"
                style={{ width: `${cashPct}%` }}
                title={`Kas ${cashPct}%`}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
              <span>Alokasi Saham: {equityPct}%</span>
              <span>Kas Bebas: {cashPct}%</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
