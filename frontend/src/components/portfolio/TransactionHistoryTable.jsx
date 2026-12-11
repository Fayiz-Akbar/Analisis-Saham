import React from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(Math.round(num)).toLocaleString("id-ID")}`;
};

const formatDateTime = (iso) => {
  if (!iso) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "-";
  }
};

export default function TransactionHistoryTable({
  transactions = [],
  pagination = { page: 1, totalPages: 1, total: 0 },
  typeFilter = "ALL",
  onChangeTypeFilter,
  symbolFilter = "",
  onChangeSymbolFilter,
  onChangePage,
  isLoading = false,
}) {
  return (
    <section
      aria-label="Tabel riwayat transaksi virtual kronologis"
      className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          Riwayat Transaksi ({pagination.total ?? transactions.length})
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter tipe transaksi"
            className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#161616] border border-slate-200 dark:border-[#262626]"
          >
            {[
              { id: "ALL", label: "Semua" },
              { id: "BUY", label: "BUY" },
              { id: "SELL", label: "SELL" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={typeFilter === item.id}
                onClick={() => onChangeTypeFilter(item.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  typeFilter === item.id
                    ? "bg-white dark:bg-[#242424] text-slate-950 dark:text-white"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-44">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={symbolFilter}
              onChange={(e) => onChangeSymbolFilter(e.target.value.toUpperCase())}
              placeholder="Ticker (cth: BBCA)"
              aria-label="Filter riwayat berdasarkan ticker"
              className="w-full min-h-[34px] pl-8 pr-3 rounded-lg border border-slate-200 dark:border-[#262626] bg-slate-50 dark:bg-[#151515] text-xs font-mono uppercase text-slate-900 dark:text-white placeholder:normal-case placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:border-slate-500"
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-2 animate-pulse">
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="h-11 rounded-lg bg-slate-100 dark:bg-[#171717]"
            />
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
          Belum ada riwayat transaksi yang sesuai filter.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#222222] text-[11px] text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-3 font-semibold">Waktu</th>
                <th className="py-2.5 px-3 font-semibold">Emiten</th>
                <th className="py-2.5 px-3 font-semibold">Tipe</th>
                <th className="py-2.5 px-3 font-semibold text-right">Lot (Lembar)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Harga</th>
                <th className="py-2.5 px-3 font-semibold text-right">Nominal Total</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Realized P/L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#1c1c1c]">
              {transactions.map((tx) => (
                <tr
                  key={tx.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-[#151515] transition-colors"
                >
                  <td className="py-3 pr-3 font-mono text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                    {formatDateTime(tx.transactionDate)}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="font-mono font-bold text-slate-950 dark:text-white">
                      {tx.symbol}
                    </div>
                    <div className="text-[10px] text-slate-400 truncate max-w-[140px]">
                      {tx.companyName}
                    </div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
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
                  <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {tx.lots}
                    </span>{" "}
                    <span className="text-[10px] text-slate-400">
                      ({tx.shares.toLocaleString("id-ID")})
                    </span>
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

      {pagination.totalPages > 1 && (
        <div className="pt-3 border-t border-slate-100 dark:border-[#1c1c1c] flex items-center justify-between gap-3 text-xs">
          <span className="font-mono text-slate-500 dark:text-slate-400">
            Halaman {pagination.page} dari {pagination.totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => onChangePage(pagination.page - 1)}
              className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-[#272727] bg-slate-50 dark:bg-[#161616] text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => onChangePage(pagination.page + 1)}
              className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-[#272727] bg-slate-50 dark:bg-[#161616] text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
