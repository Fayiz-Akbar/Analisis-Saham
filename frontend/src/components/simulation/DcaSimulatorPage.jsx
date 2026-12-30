import React, { useState, useEffect, useCallback } from "react";
import { Menu, TrendingUp, TrendingDown } from "lucide-react";
import { simulationApi, stocksApi } from "../../services/apiClient";
import { SectionLoader } from "@/components/ui/InvestpediaLoader";
import { IdxSkylineIllustration } from "../edusim/EduSimAssets";
import SimulationPassSidebar from "./SimulationPassSidebar";
import DcaParametersForm from "./DcaParametersForm";
import DcaAccumulationChart from "./DcaAccumulationChart";
import DcaMonthlyBreakdownTable from "./DcaMonthlyBreakdownTable";

const formatRp = (val) => {
  const num = Math.round(Number(val || 0));
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(num).toLocaleString("id-ID")}`;
};

/**
 * Halaman Simulasi Dollar Cost Averaging (DCA) berbasis data historis BEI.
 */
export default function DcaSimulatorPage({ onNavigateTab }) {
  const [symbol, setSymbol] = useState("BBCA");
  const [monthlyAmount, setMonthlyAmount] = useState(1000000);
  const [periodMonths, setPeriodMonths] = useState(12);
  const [executionDay, setExecutionDay] = useState(1);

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

  const runSimulation = useCallback(async (params) => {
    setLoading(true);
    setError("");
    try {
      const res = await simulationApi.runDca({
        symbol: params.symbol,
        monthlyAmount: params.monthlyAmount,
        periodMonths: params.periodMonths,
        executionDay: params.executionDay,
      });
      setResult(res?.data || null);
    } catch (err) {
      setError(err?.message || "Gagal menjalankan simulasi DCA.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runSimulation({ symbol: "BBCA", monthlyAmount: 1000000, periodMonths: 12, executionDay: 1 });
  }, [runSimulation]);

  const handleSubmit = () => {
    runSimulation({ symbol, monthlyAmount, periodMonths, executionDay });
  };

  const summary = result?.summary;
  const lumpSum = result?.lumpSumComparison;
  const isGain = (summary?.totalReturnAmount ?? 0) >= 0;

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
          Simulasi DCA
        </span>
      </div>

      <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-7">
        <SimulationPassSidebar
          activeTab="simulasi-dca"
          onNavigateTab={onNavigateTab}
          ticketTitle="Realistic Lot Mode"
          ticketMeta="Terisolasi dari kas virtual"
          mobileOpen={mobilePassOpen}
          onCloseMobile={() => setMobilePassOpen(false)}
        />

        <div className="flex-1 min-w-0 w-full space-y-6">
          {/* Header Ringkas + Skyline Modern BEI */}
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
            <div className="space-y-1 min-w-0">
              <h1 className="edusim-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
                Simulator DCA.
              </h1>
              <p className="text-sm text-slate-500 dark:text-[#A1A1AA]">
                Akumulasi rutin per lot &amp; rollover kas bulanan.
              </p>
            </div>
            <IdxSkylineIllustration className="w-52 sm:w-60 h-auto self-end" />
          </header>

          {error && (
            <div className="edusim-paper border-rose-500/50 bg-rose-50 dark:bg-[#240b0f] px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          {/* Main Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="xl:col-span-4 min-w-0">
              <DcaParametersForm
                symbol={symbol}
                onSymbolChange={setSymbol}
                monthlyAmount={monthlyAmount}
                onMonthlyAmountChange={setMonthlyAmount}
                periodMonths={periodMonths}
                onPeriodMonthsChange={setPeriodMonths}
                executionDay={executionDay}
                onExecutionDayChange={setExecutionDay}
                onSubmit={handleSubmit}
                loading={loading}
                stocksList={stocksList}
              />
            </div>

            <div className="xl:col-span-8 space-y-5 min-w-0">
              {loading && !summary && (
                <SectionLoader
                  variant="edusim"
                  title={`Menghitung simulasi DCA ${symbol}`}
                  subtitle="Memproses harga historis bulanan, pembelian lot, dan rollover kas."
                  minHeight="min-h-[260px]"
                />
              )}

              {/* KPI Summary Strip */}
              {summary && (
                <div className="edusim-stagger grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="edusim-paper p-4 min-w-0 space-y-1">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                      Total Modal Disetor
                    </p>
                    <p className="text-lg font-extrabold edusim-mono tabular-nums text-slate-900 dark:text-white leading-tight">
                      {formatRp(summary.totalDeposited)}
                    </p>
                    <p className="text-xs edusim-mono tabular-nums text-slate-500 dark:text-[#A1A1AA]">
                      Sisa rollover: {formatRp(summary.endingRolloverCash)}
                    </p>
                  </div>

                  <div className="edusim-paper p-4 min-w-0 space-y-1">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                      Nilai Akhir Portofolio
                    </p>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-lg font-extrabold edusim-mono tabular-nums text-slate-900 dark:text-white leading-tight">
                        {formatRp(summary.endingTotalValue)}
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
                        {summary.totalReturnPct}%
                      </span>
                    </div>
                    <p className="text-xs edusim-mono tabular-nums text-slate-500 dark:text-[#A1A1AA]">
                      Imbal hasil: {summary.totalReturnAmount > 0 ? "+" : ""}
                      {formatRp(summary.totalReturnAmount)}
                    </p>
                  </div>

                  <div className="edusim-paper p-4 min-w-0 space-y-1">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                      Akumulasi Lot BEI
                    </p>
                    <p className="text-lg font-extrabold edusim-mono tabular-nums text-slate-900 dark:text-white leading-tight">
                      {summary.totalLots} Lot
                    </p>
                    <p className="text-xs edusim-mono tabular-nums text-slate-500 dark:text-[#A1A1AA]">
                      Harga rata-rata {formatRp(summary.averageCostPerShare)}/lbr
                    </p>
                  </div>

                  <div className="edusim-paper p-4 min-w-0 space-y-1">
                    <p className="text-[11px] font-medium text-slate-500 dark:text-[#A1A1AA]">
                      vs Lump Sum Awal
                    </p>
                    <p className="text-lg font-extrabold edusim-mono tabular-nums text-slate-900 dark:text-white leading-tight">
                      {formatRp(lumpSum?.endingTotalValue)}
                    </p>
                    <p
                      className={`text-xs edusim-mono tabular-nums font-semibold ${
                        (lumpSum?.dcaAdvantageAmount ?? 0) >= 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      Selisih DCA: {(lumpSum?.dcaAdvantageAmount ?? 0) > 0 ? "+" : ""}
                      {formatRp(lumpSum?.dcaAdvantageAmount)}
                    </p>
                  </div>
                </div>
              )}

              <DcaAccumulationChart
                data={result?.breakdown || []}
                title={`Pertumbuhan DCA ${result?.symbol || symbol} (${result?.periodMonths || periodMonths} Bulan)`}
              />

              <DcaMonthlyBreakdownTable breakdown={result?.breakdown || []} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
