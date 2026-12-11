import React, { useMemo, useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";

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

export default function HoldingsTable({
  holdings = [],
  onQuickTrade,
  onSelectStock = null,
}) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return holdings;
    return holdings.filter(
      (h) =>
        String(h.symbol || "").toLowerCase().includes(q) ||
        String(h.companyName || "").toLowerCase().includes(q) ||
        String(h.sector || "").toLowerCase().includes(q)
    );
  }, [holdings, search]);

  return (
    <section
      aria-label="Tabel kepemilikan saham aktif"
      className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          Kepemilikan Aktif ({holdings.length})
        </h2>

        {holdings.length > 0 && (
          <div className="relative w-full sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter ticker atau sektor..."
              aria-label="Filter kepemilikan saham"
              className="w-full min-h-[36px] pl-8 pr-3 rounded-lg border border-slate-200 dark:border-[#262626] bg-slate-50 dark:bg-[#151515] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-slate-500"
            />
          </div>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="py-10 text-center space-y-1">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            {holdings.length === 0
              ? "Belum ada kepemilikan saham"
              : "Tidak ada emiten yang cocok"}
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {holdings.length === 0
              ? "Lakukan transaksi beli virtual pada halaman Simulasi untuk mengisi portofolio."
              : "Ubah kata kunci pencarian Anda."}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#222222] text-[11px] text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-3 font-semibold">Emiten</th>
                <th className="py-2.5 px-3 font-semibold text-right">Lot (Lembar)</th>
                <th className="py-2.5 px-3 font-semibold text-right">Avg Price</th>
                <th className="py-2.5 px-3 font-semibold text-right">Harga Pasar</th>
                <th className="py-2.5 px-3 font-semibold text-right">Nilai Modal</th>
                <th className="py-2.5 px-3 font-semibold text-right">Nilai Pasar</th>
                <th className="py-2.5 px-3 font-semibold text-right">Floating P/L</th>
                <th className="py-2.5 px-3 font-semibold text-right">Bobot</th>
                <th className="py-2.5 pl-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#1c1c1c]">
              {filtered.map((h) => (
                <tr
                  key={h.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-[#151515] transition-colors"
                >
                  <td className="py-3 pr-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onSelectStock && onSelectStock(h.symbol)}
                        className="font-mono font-extrabold text-slate-950 dark:text-white hover:underline inline-flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>{h.symbol}</span>
                        {onSelectStock && (
                          <ArrowUpRight className="w-3 h-3 text-slate-400" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[160px]">
                      {h.companyName}
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                    <div className="font-bold text-slate-900 dark:text-white">
                      {h.lots.toLocaleString("id-ID")} Lot
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {h.shares.toLocaleString("id-ID")} lbr
                    </div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {formatRupiah(h.avgBuyPrice)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-900 dark:text-white whitespace-nowrap">
                    {formatRupiah(h.currentPrice)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                    {formatRupiah(h.investedAmount)}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-slate-950 dark:text-white whitespace-nowrap">
                    {formatRupiah(h.marketValue)}
                  </td>
                  <td
                    className={`py-3 px-3 text-right font-mono font-semibold tabular-nums whitespace-nowrap ${
                      h.unrealizedPnl >= 0
                        ? "text-emerald-700 dark:text-[#34d399]"
                        : "text-rose-600 dark:text-[#f87171]"
                    }`}
                  >
                    <div>
                      {h.unrealizedPnl >= 0 ? "+" : ""}
                      {formatRupiah(h.unrealizedPnl)}
                    </div>
                    <div className="text-[10px]">{formatSignedPct(h.unrealizedPnlPct)}</div>
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {Number(h.weightPct || 0).toFixed(1)}%
                  </td>
                  <td className="py-3 pl-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onQuickTrade(h.symbol, "BUY")}
                        className="min-h-[30px] px-2.5 rounded-md bg-emerald-50 hover:bg-emerald-100 dark:bg-[#062c19] dark:hover:bg-[#0a3c23] border border-emerald-200 dark:border-[#0e4429] text-[11px] font-semibold text-emerald-700 dark:text-[#34d399] cursor-pointer"
                      >
                        Beli
                      </button>
                      <button
                        type="button"
                        onClick={() => onQuickTrade(h.symbol, "SELL")}
                        className="min-h-[30px] px-2.5 rounded-md bg-rose-50 hover:bg-rose-100 dark:bg-[#2a0e12] dark:hover:bg-[#3d141a] border border-rose-200 dark:border-[#4c151c] text-[11px] font-semibold text-rose-700 dark:text-[#f87171] cursor-pointer"
                      >
                        Jual
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
