import React, { useState, useEffect, useCallback } from "react";
import { Menu, Play, TrendingUp, TrendingDown } from "lucide-react";
import { simulationApi, stocksApi } from "../../services/apiClient";
import { LoadingMark, SectionLoader } from "@/components/ui/InvestpediaLoader";
import { IdxSkylineIllustration } from "../edusim/EduSimAssets";
import SimulationPassSidebar from "./SimulationPassSidebar";
import StockSymbolCombobox from "./StockSymbolCombobox";
import DcaAccumulationChart from "./DcaAccumulationChart";

const formatRp = (val) => {
  const num = Math.round(Number(val || 0));
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(num).toLocaleString("id-ID")}`;
};

const formatDateId = (iso) => {
  if (!iso) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(`${String(iso).slice(0, 10)}T00:00:00`));
  } catch {
    return String(iso).slice(0, 10);
  }
};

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
  const [mobilePassOpen, setMobilePassOpen] = useState(false);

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
    <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 pb-20">
      {/* Bar Mobile untuk Simulasi Pass */}
      <div className="lg:hidden mb-4 flex items-center justify-between gap-2 pb-3 border-b border-[#182436]/15 dark:border-white/15">
        <button
          type="button"
          onClick={() => setMobilePassOpen(true)}
          className="edusim-btn-secondary min-h-[42px] px-3 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
          <span>Simulasi Pass</span>
        </button>
        <span className="edusim-mono text-xs font-bold text-[#182436] dark:text-white">
          Backtest Historis
        </span>
      </div>

      <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-7">
        <SimulationPassSidebar
          activeTab="simulasi-historis"
          onNavigateTab={onNavigateTab}
          ticketTitle="Backtest Lump Sum"
          ticketMeta="Terisolasi dari kas virtual"
          mobileOpen={mobilePassOpen}
          onCloseMobile={() => setMobilePassOpen(false)}
        />

        <div className="flex-1 min-w-0 w-full space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
            <div className="space-y-1 min-w-0">
              <h1 className="edusim-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
                Backtest Historis.
              </h1>
              <p className="text-sm text-slate-500 dark:text-[#A1A1AA]">
                Uji imbal hasil Lump Sum berbasis data historis BEI.
              </p>
            </div>
            <IdxSkylineIllustration className="w-52 sm:w-60 h-auto self-end" />
          </header>

          {error && (
            <div className="edusim-paper border-rose-500/50 bg-rose-50 dark:bg-[#240b0f] px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <form
              onSubmit={handleSubmit}
              className="xl:col-span-4 edusim-paper p-4 sm:p-5 space-y-4 min-w-0"
            >
              <h2 className="edusim-heading text-sm font-bold text-[#182436] dark:text-white tracking-tight">
                Parameter Backtest Lump Sum
              </h2>

              <div className="space-y-1.5">
                <label
                  htmlFor="hist-symbol"
                  className="block text-xs font-medium text-[#52627A] dark:text-[#A1A1AA]"
                >
                  Kode Saham BEI
                </label>
                <StockSymbolCombobox
                  id="hist-symbol"
                  symbol={symbol}
                  onSelectSymbol={setSymbol}
                  stocksList={stocksList}
                  placeholder="Cari kode atau nama emiten BEI..."
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="hist-capital"
                  className="block text-xs font-medium text-[#52627A] dark:text-[#A1A1AA]"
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
                  className="w-full h-10 px-3 rounded-[6px] border-[1.5px] border-[#182436]/25 dark:border-white/20 bg-white dark:bg-[#162033] text-sm edusim-mono tabular-nums text-[#182436] dark:text-white focus:outline-none focus:border-[#1D4ED8] dark:focus:border-white/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="hist-start"
                    className="block text-xs font-medium text-[#52627A] dark:text-[#A1A1AA]"
                  >
                    Tanggal Mulai
                  </label>
                  <input
                    id="hist-start"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-[6px] border-[1.5px] border-[#182436]/25 dark:border-white/20 bg-white dark:bg-[#162033] text-xs edusim-mono text-[#182436] dark:text-white focus:outline-none focus:border-[#1D4ED8] dark:focus:border-white/50"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="hist-end"
                    className="block text-xs font-medium text-[#52627A] dark:text-[#A1A1AA]"
                  >
                    Tanggal Akhir
                  </label>
                  <input
                    id="hist-end"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-[6px] border-[1.5px] border-[#182436]/25 dark:border-white/20 bg-white dark:bg-[#162033] text-xs edusim-mono text-[#182436] dark:text-white focus:outline-none focus:border-[#1D4ED8] dark:focus:border-white/50"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="edusim-btn-primary w-full h-11 disabled:opacity-60 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <LoadingMark size="xs" className="text-current" />
                ) : (
                  <Play className="w-4 h-4" aria-hidden="true" />
                )}
                {loading ? "Menghitung Backtest..." : "Jalankan Backtest"}
              </button>
            </form>

            <div className="xl:col-span-8 space-y-5 min-w-0">
              {loading && !result && (
                <SectionLoader
                  variant="edusim"
                  title={`Menghitung backtest ${symbol}`}
                  subtitle="Memproses data historis harga, nilai akhir, dan drawdown."
                  minHeight="min-h-[260px]"
                />
              )}
              {result && (
                <div className="edusim-stagger grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="edusim-paper p-4 min-w-0 space-y-1">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                      Modal Awal
                    </p>
                    <p className="text-lg font-extrabold edusim-mono tabular-nums text-slate-900 dark:text-white leading-tight">
                      {formatRp(result.initialCapital)}
                    </p>
                    <p className="text-xs edusim-mono tabular-nums text-slate-500 dark:text-[#A1A1AA]">
                      Sisa kas: {formatRp(result.remainingCash)}
                    </p>
                  </div>

                  <div className="edusim-paper p-4 min-w-0 space-y-1">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                      Nilai Akhir
                    </p>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-lg font-extrabold edusim-mono tabular-nums text-slate-900 dark:text-white leading-tight">
                        {formatRp(result.endingTotalValue)}
                      </p>
                      <span
                        className={`text-xs edusim-mono tabular-nums font-bold inline-flex items-center gap-1 ${
                          isGain
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-rose-600 dark:text-rose-400"
                        }`}
                      >
                        {isGain ? (
                          <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        {isGain ? "+" : ""}
                        {result.totalReturnPct}%
                      </span>
                    </div>
                    <p className="text-xs edusim-mono tabular-nums text-slate-500 dark:text-[#A1A1AA]">
                      Selisih: {result.totalReturnAmount > 0 ? "+" : ""}
                      {formatRp(result.totalReturnAmount)}
                    </p>
                  </div>

                  <div className="edusim-paper p-4 min-w-0 space-y-1">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                      Lot Dibeli
                    </p>
                    <p className="text-lg font-extrabold edusim-mono tabular-nums text-slate-900 dark:text-white leading-tight">
                      {result.lotsPurchased} Lot
                    </p>
                    <p className="text-xs edusim-mono tabular-nums text-slate-500 dark:text-[#A1A1AA]">
                      {result.sharesPurchased?.toLocaleString("id-ID")} lembar saham
                    </p>
                  </div>

                  <div className="edusim-paper p-4 min-w-0 space-y-1">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                      Harga Entry → Exit
                    </p>
                    <p className="text-lg font-extrabold edusim-mono tabular-nums text-slate-900 dark:text-white leading-tight flex flex-wrap items-center gap-1.5">
                      <span>{formatRp(result.entryPrice)}</span>
                      <span className="text-slate-400 dark:text-[#71717A]" aria-hidden="true">
                        →
                      </span>
                      <span>{formatRp(result.exitPrice)}</span>
                    </p>
                    <p className="text-xs edusim-mono tabular-nums text-slate-500 dark:text-[#A1A1AA]">
                      {formatDateId(result.actualEntryDate)} – {formatDateId(result.actualExitDate)}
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
      </div>
    </div>
  );
}
