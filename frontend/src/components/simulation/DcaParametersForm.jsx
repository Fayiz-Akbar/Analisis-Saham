import React from "react";
import { Play, Calendar, Coins, Layers } from "lucide-react";

const POPULAR_IDX_TICKERS = ["BBCA", "BBRI", "BMRI", "TLKM", "ASII", "ADRO", "ICBP", "UNVR"];
const PERIOD_PRESETS = [6, 12, 24, 36];

/**
 * Form parameter simulasi Dollar Cost Averaging (DCA) berbasis aturan lot BEI.
 */
export default function DcaParametersForm({
  symbol,
  onSymbolChange,
  monthlyAmount,
  onMonthlyAmountChange,
  periodMonths,
  onPeriodMonthsChange,
  executionDay,
  onExecutionDayChange,
  onSubmit,
  loading,
  stocksList = [],
}) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#101010] p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white tracking-tight">
          Parameter DCA Bulanan
        </h2>
        <span className="text-[11px] font-mono text-slate-500 dark:text-[#8E8E93]">
          1 Lot = 100 lbr
        </span>
      </div>

      {/* Pilihan Emiten */}
      <div className="space-y-2">
        <label
          htmlFor="dca-symbol-input"
          className="block text-xs font-medium text-slate-600 dark:text-[#8E8E93]"
        >
          Kode Saham BEI
        </label>
        <input
          id="dca-symbol-input"
          type="text"
          list="dca-idx-stocks"
          value={symbol}
          onChange={(e) => onSymbolChange(e.target.value.toUpperCase())}
          placeholder="Contoh: BBCA"
          maxLength={10}
          className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#18181B] text-sm font-mono uppercase text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        />
        <datalist id="dca-idx-stocks">
          {stocksList.map((item) => (
            <option key={item.symbol} value={item.symbol}>
              {item.name || item.symbol}
            </option>
          ))}
        </datalist>

        <div className="flex flex-wrap gap-1.5">
          {POPULAR_IDX_TICKERS.map((ticker) => {
            const active = symbol === ticker;
            return (
              <button
                key={ticker}
                type="button"
                onClick={() => onSymbolChange(ticker)}
                className={`px-2 py-1 rounded text-[11px] font-mono transition-colors ${
                  active
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-semibold"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-[#A1A1AA] dark:hover:bg-white/[0.12]"
                }`}
              >
                {ticker}
              </button>
            );
          })}
        </div>
      </div>

      {/* Budget Bulanan */}
      <div className="space-y-1.5">
        <label
          htmlFor="dca-monthly-amount"
          className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-[#8E8E93]"
        >
          <Coins className="w-3.5 h-3.5" />
          Budget Rutin per Bulan (Rp)
        </label>
        <input
          id="dca-monthly-amount"
          type="number"
          min={50000}
          step={50000}
          value={monthlyAmount}
          onChange={(e) => onMonthlyAmountChange(Number(e.target.value) || 0)}
          className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#18181B] text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
        />
        <div className="flex flex-wrap gap-1.5">
          {[500000, 1000000, 2500000, 5000000].map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => onMonthlyAmountChange(preset)}
              className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums transition-colors ${
                Number(monthlyAmount) === preset
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-white/[0.06] dark:text-[#A1A1AA] dark:hover:bg-white/[0.12]"
              }`}
            >
              Rp {(preset / 1000000 >= 1 ? `${preset / 1000000} Jt` : `${preset / 1000} Rb`)}
            </button>
          ))}
        </div>
      </div>

      {/* Durasi & Tanggal Eksekusi */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label
            htmlFor="dca-period-months"
            className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-[#8E8E93]"
          >
            <Layers className="w-3.5 h-3.5" />
            Durasi (Bulan)
          </label>
          <input
            id="dca-period-months"
            type="number"
            min={2}
            max={60}
            value={periodMonths}
            onChange={(e) => onPeriodMonthsChange(Number(e.target.value) || 12)}
            className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#18181B] text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          <div className="flex flex-wrap gap-1">
            {PERIOD_PRESETS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => onPeriodMonthsChange(m)}
                className={`px-2 py-0.5 rounded text-[11px] font-mono transition-colors ${
                  Number(periodMonths) === m
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                    : "bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-[#8E8E93]"
                }`}
              >
                {m} Bln
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="dca-execution-day"
            className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-[#8E8E93]"
          >
            <Calendar className="w-3.5 h-3.5" />
            Tanggal Beli (1-28)
          </label>
          <input
            id="dca-execution-day"
            type="number"
            min={1}
            max={28}
            value={executionDay}
            onChange={(e) =>
              onExecutionDayChange(Math.min(28, Math.max(1, Number(e.target.value) || 1)))
            }
            className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-[#18181B] text-sm font-mono tabular-nums text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500/40"
          />
          <p className="text-[11px] text-slate-500 dark:text-[#8E8E93]">
            Hari libur bursa otomatis bergeser ke hari bursa berikutnya.
          </p>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full h-11 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <Play className="w-4 h-4" />
        {loading ? "Menjalankan Simulasi..." : "Jalankan Simulasi DCA"}
      </button>
    </form>
  );
}
