import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, Play, ShieldCheck, TrendingUp, TrendingDown } from "lucide-react";
import { simulationApi, stocksApi } from "../../services/apiClient";
import DcaAccumulationChart from "./DcaAccumulationChart";

const formatRp = (val) => `Rp ${Math.round(Number(val || 0)).toLocaleString("id-ID")}`;

const defaultDates = () => {
  const end = new Date();
  const start = new Date();
  start.setFullYear(end.getFullYear() - 1);
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
};

/**
 * Halaman Backtest Investasi Historis (Lump Sum Skenario) berbasis harga penutupan BEI.
 */
export default function HistoricalSimulatorPage({ onNavigateTab }) {
  const initialRange = defaultDates();
  const [symbol, setSymbol] = useState("BBCA");
  const [initialCapital, setInitialCapital] = useState(10000000);
  const [startDate, setStartDate] = useState(initialRange.startDate);
  const [endDate, setEndDate] = useState(initialRange.endDate);

  const [stocksList, setStocksList] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    stocksApi
      .listStocks({ limit: 80 }, { signal: controller.signal })
      .then((res) => {
        if (Array.isArray(res?.data)) setStocksList(res.data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const runBacktest = useCallback(async (params) => {
    setLoading(true);
    setError("");
    try {
      const res = await simulationApi.runHistorical({
        symbol: params.symbol,
        initialCapital: params.initialCapital,
        startDate: params.startDate,
        endDate: params.endDate,
      });
      setResult(res?.data || null);
    } catch (err) {
      setError(err?.message || "Gagal menjalankan backtesting historis.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runBacktest({
      symbol: "BBCA",
      initialCapital: 10000000,
      startDate: initialRange.startDate,
      endDate: initialRange.endDate,
    });
  }, [runBacktest, initialRange.startDate, initialRange.endDate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    runBacktest({ symbol, initialCapital, startDate, endDate });
  };

  const isGain = (result?.totalReturnAmount ?? 0) >= 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#8E8E93]">
            <button
              type="button"
              onClick={() => onNavigateTab?.("simulasi")}
              className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Transaksi Virtual
            </button>
            <span>/</span>
            <span className="text-slate-900 dark:text-white font-medium">Backtest Historis</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Backtest Investasi Historis (Lump Sum)
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-medium">
            <ShieldCheck className="w-3.5 h-3.5" />
            Terisolasi dari Kas Virtual
          </span>
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-[#141416] p-1">
            <button
              type="button"
              onClick={() => onNavigateTab?.("simulasi-dca")}
              className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 dark:text-[#A1A1AA] hover:text-slate-900 dark:hover:text-white cursor-pointer"
            >
              DCA Bulanan
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.("simulasi-historis")}
              className="px-3 py-1.5 rounded-md text-xs font-semibold bg-white dark:bg-[#27272A] text-slate-900 dark:text-white shadow-sm cursor-pointer"
            >
              Backtest Historis
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#101010] p-4 sm:p-5 space-y-4 min-w-0"
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white tracking-tight">
            Parameter Backtest Lump Sum
          </h2>

          <div className="space-y-1.5">
            <label
              htmlFor="hist-symbol"
              className="block text-xs font-medium text-slate-600 dark:text-[#8E8E93]"
            >
              Kode Saham BEI
            </label>
            <input
              id="hist-symbol"
              type="text"
              list="hist-idx-stocks"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#18181B] text-sm font-mono uppercase text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
            <datalist id="hist-idx-stocks">
              {stocksList.map((item) => (
                <option key={item.symbol} value={item.symbol}>
                  {item.name || item.symbol}
                </option>
              ))}
            </datalist>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="hist-capital"
              className="block text-xs font-medium text-slate-600 dark:text-[#8E8E93]"
            >
              Modal Awal (Rp)
            </label>
            <input
              id="hist-capital"
              type="number"
              min={100000}
              step={100000}
              value={initialCapital}
              onChange={(e) => setInitialCapital(Number(e.target.value) || 0)}
              className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#18181B] text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="hist-start"
                className="block text-xs font-medium text-slate-600 dark:text-[#8E8E93]"
              >
                Tanggal Mulai
              </label>
              <input
                id="hist-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#18181B] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="hist-end"
                className="block text-xs font-medium text-slate-600 dark:text-[#8E8E93]"
              >
                Tanggal Akhir
              </label>
              <input
                id="hist-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#18181B] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Play className="w-4 h-4" />
            {loading ? "Menghitung Backtest..." : "Jalankan Backtest"}
          </button>
        </form>

        <div className="lg:col-span-8 space-y-5 min-w-0">
          {result && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#101010] p-3.5 min-w-0">
                <p className="text-[11px] text-slate-500 dark:text-[#8E8E93]">Modal Awal</p>
                <p className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1 truncate">
                  {formatRp(result.initialCapital)}
                </p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#8E8E93] mt-0.5">
                  Sisa kas: {formatRp(result.remainingCash)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#101010] p-3.5 min-w-0">
                <p className="text-[11px] text-slate-500 dark:text-[#8E8E93]">Nilai Akhir</p>
                <p className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1 truncate">
                  {formatRp(result.endingTotalValue)}
                </p>
                <p
                  className={`text-[11px] font-mono tabular-nums font-medium mt-0.5 inline-flex items-center gap-1 ${
                    isGain ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {isGain ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {isGain ? "+" : ""}
                  {result.totalReturnPct}%
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#101010] p-3.5 min-w-0">
                <p className="text-[11px] text-slate-500 dark:text-[#8E8E93]">Lot Dibeli</p>
                <p className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {result.lotsPurchased} Lot
                </p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#8E8E93] mt-0.5">
                  {result.sharesPurchased?.toLocaleString("id-ID")} lbr
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#101010] p-3.5 min-w-0">
                <p className="text-[11px] text-slate-500 dark:text-[#8E8E93]">Harga Entry -&gt; Exit</p>
                <p className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1 truncate">
                  {formatRp(result.entryPrice)} -&gt; {formatRp(result.exitPrice)}
                </p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#8E8E93] mt-0.5">
                  {result.actualEntryDate} s/d {result.actualExitDate}
                </p>
              </div>
            </div>
          )}

          <DcaAccumulationChart
            data={result?.timeline || []}
            title={`Performa Backtest ${result?.symbol || symbol} (${result?.actualEntryDate || startDate} s/d ${result?.actualExitDate || endDate})`}
            dateKey="date"
            depositedKey="investedModal"
            portfolioKey="portfolioValue"
            accentColor="#3B82F6"
          />
        </div>
      </div>
    </div>
  );
}
