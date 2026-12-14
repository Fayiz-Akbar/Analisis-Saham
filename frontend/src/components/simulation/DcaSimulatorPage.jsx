import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, ShieldCheck, TrendingUp, TrendingDown } from "lucide-react";
import { simulationApi, stocksApi } from "../../services/apiClient";
import DcaParametersForm from "./DcaParametersForm";
import DcaAccumulationChart from "./DcaAccumulationChart";
import DcaMonthlyBreakdownTable from "./DcaMonthlyBreakdownTable";

const formatRp = (val) => `Rp ${Math.round(Number(val || 0)).toLocaleString("id-ID")}`;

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header + Mode Switcher */}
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
            <span className="text-slate-900 dark:text-white font-medium">Simulasi DCA</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Simulator Dollar Cost Averaging (DCA)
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
              className="px-3 py-1.5 rounded-md text-xs font-semibold bg-white dark:bg-[#27272A] text-slate-900 dark:text-white shadow-sm cursor-pointer"
            >
              DCA Bulanan
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.("simulasi-historis")}
              className="px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 dark:text-[#A1A1AA] hover:text-slate-900 dark:hover:text-white cursor-pointer"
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 min-w-0">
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

        <div className="lg:col-span-8 space-y-5 min-w-0">
          {/* KPI Summary Strip */}
          {summary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#101010] p-3.5 min-w-0">
                <p className="text-[11px] text-slate-500 dark:text-[#8E8E93]">Total Modal Disetor</p>
                <p className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1 truncate">
                  {formatRp(summary.totalDeposited)}
                </p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#8E8E93] mt-0.5">
                  Rollover: {formatRp(summary.endingRolloverCash)}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#101010] p-3.5 min-w-0">
                <p className="text-[11px] text-slate-500 dark:text-[#8E8E93]">Nilai Akhir Portofolio</p>
                <p className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1 truncate">
                  {formatRp(summary.endingTotalValue)}
                </p>
                <p
                  className={`text-[11px] font-mono tabular-nums font-medium mt-0.5 inline-flex items-center gap-1 ${
                    isGain ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {isGain ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {isGain ? "+" : ""}
                  {summary.totalReturnPct}%
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#101010] p-3.5 min-w-0">
                <p className="text-[11px] text-slate-500 dark:text-[#8E8E93]">Akumulasi Lot BEI</p>
                <p className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1">
                  {summary.totalLots} Lot
                </p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-[#8E8E93] mt-0.5">
                  Avg {formatRp(summary.averageCostPerShare)}/lbr
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#101010] p-3.5 min-w-0">
                <p className="text-[11px] text-slate-500 dark:text-[#8E8E93]">vs Lump Sum Awal</p>
                <p className="text-sm sm:text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-1 truncate">
                  {formatRp(lumpSum?.endingTotalValue)}
                </p>
                <p
                  className={`text-[11px] font-mono tabular-nums mt-0.5 ${
                    (lumpSum?.dcaAdvantageAmount ?? 0) >= 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-amber-600 dark:text-amber-400"
                  }`}
                >
                  Selisih DCA:{" "}
                  {(lumpSum?.dcaAdvantageAmount ?? 0) >= 0 ? "+" : ""}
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
  );
}
