import React, { useState } from "react";

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(Math.round(num)).toLocaleString("id-ID")}`;
};

const formatSignedPct = (pct) => {
  const num = Number(pct) || 0;
  const sign = num > 0 ? "+" : num < 0 ? "-" : "";
  return `${sign}${Math.abs(num).toFixed(2)}%`;
};

const formatTxDate = (iso) => {
  if (!iso) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "-";
  }
};

export default function VirtualPortfolioTabs({
  holdings = [],
  transactions = [],
  onQuickTrade,
}) {
  const [activeTab, setActiveTab] = useState("holdings");

  return (
    <section
      aria-label="Kepemilikan aktif dan riwayat order virtual"
      className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] overflow-hidden"
    >
      <div
        role="tablist"
        aria-label="Tab portofolio simulasi"
        className="px-5 pt-3 border-b border-slate-200 dark:border-[#222222] flex items-center gap-5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "holdings"}
          onClick={() => setActiveTab("holdings")}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === "holdings"
              ? "border-slate-950 dark:border-white text-slate-950 dark:text-white"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Kepemilikan Aktif ({holdings.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "history"}
          onClick={() => setActiveTab("history")}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === "history"
              ? "border-slate-950 dark:border-white text-slate-950 dark:text-white"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Riwayat Order ({transactions.length})
        </button>
      </div>

      <div className="p-5">
        {activeTab === "holdings" ? (
          holdings.length === 0 ? (
            <div className="py-8 text-center space-y-1">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Belum ada posisi saham aktif
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pilih emiten di daftar Pasar IDX80 dan eksekusi order Beli untuk mulai membangun portofolio virtual.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {holdings.map((h) => (
                <div
                  key={h.id}
                  className="rounded-xl bg-slate-50 dark:bg-[#151515] border border-slate-200/80 dark:border-[#242424] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-extrabold font-mono text-slate-950 dark:text-white">
                        {h.symbol}
                      </span>
                      <span className="px-1.5 py-0.5 rounded bg-white dark:bg-[#1e1e1e] border border-slate-200 dark:border-[#2c2c2c] text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-300">
                        {h.lots} Lot
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {h.companyName}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      Avg {formatRupiah(h.avgBuyPrice)} • {h.shares.toLocaleString("id-ID")} lembar
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="text-left sm:text-right">
                      <div className="text-xs sm:text-sm font-mono font-bold tabular-nums text-slate-950 dark:text-white">
                        {formatRupiah(h.marketValue)}
                      </div>
                      <div
                        className={`text-[11px] font-mono font-semibold tabular-nums ${
                          h.unrealizedPnl >= 0
                            ? "text-emerald-700 dark:text-[#34d399]"
                            : "text-rose-600 dark:text-[#f87171]"
                        }`}
                      >
                        {h.unrealizedPnl >= 0 ? "+" : ""}
                        {formatRupiah(h.unrealizedPnl)} ({formatSignedPct(h.unrealizedPnlPct)})
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onQuickTrade(h.symbol, "BUY")}
                        className="min-h-[34px] px-3 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-[#062c19] dark:hover:bg-[#0a3c23] border border-emerald-200 dark:border-[#0e4429] text-xs font-semibold text-emerald-700 dark:text-[#34d399] cursor-pointer"
                      >
                        Beli
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickTrade(h.symbol, "SELL")}
                        className="min-h-[34px] px-3 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-[#2a0e12] dark:hover:bg-[#3d141a] border border-rose-200 dark:border-[#4c151c] text-xs font-semibold text-rose-700 dark:text-[#f87171] cursor-pointer"
                      >
                        Jual
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : transactions.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
            Belum ada riwayat transaksi virtual yang tercatat.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#222222] text-[11px] text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-3 font-semibold">Waktu & Emiten</th>
                  <th className="py-2 px-3 font-semibold">Tipe</th>
                  <th className="py-2 px-3 font-semibold text-right">Lot</th>
                  <th className="py-2 px-3 font-semibold text-right">Harga</th>
                  <th className="py-2 px-3 font-semibold text-right">Total</th>
                  <th className="py-2 pl-3 font-semibold text-right">Realized P/L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1c1c1c]">
                {transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <div className="font-mono font-bold text-slate-950 dark:text-white">
                        {tx.symbol}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {formatTxDate(tx.transactionDate)}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          tx.transactionType === "BUY"
                            ? "bg-emerald-50 text-emerald-700 dark:bg-[#062c19] dark:text-[#34d399]"
                            : "bg-rose-50 text-rose-700 dark:bg-[#2a0e12] dark:text-[#f87171]"
                        }`}
                      >
                        {tx.transactionType}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {tx.lots}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {formatRupiah(tx.pricePerShare)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-slate-950 dark:text-white whitespace-nowrap">
                      {formatRupiah(tx.totalAmount)}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono tabular-nums whitespace-nowrap">
                      {tx.realizedPnl === null || tx.realizedPnl === undefined ? (
                        <span className="text-slate-400">-</span>
                      ) : (
                        <span
                          className={`font-semibold ${
                            tx.realizedPnl >= 0
                              ? "text-emerald-700 dark:text-[#34d399]"
                              : "text-rose-600 dark:text-[#f87171]"
                          }`}
                        >
                          {tx.realizedPnl >= 0 ? "+" : ""}
                          {formatRupiah(tx.realizedPnl)}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
