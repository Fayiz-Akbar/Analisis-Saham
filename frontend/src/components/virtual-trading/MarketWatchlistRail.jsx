import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";

const formatRupiahCompact = (amount) => {
  const num = Number(amount) || 0;
  return `Rp ${Math.round(num).toLocaleString("id-ID")}`;
};

const formatPct = (val) => {
  const num = Number(val) || 0;
  const sign = num > 0 ? "+" : num < 0 ? "-" : "";
  return `${sign}${Math.abs(num).toFixed(2)}%`;
};

export default function MarketWatchlistRail({
  stocks = [],
  holdings = [],
  selectedSymbol,
  onSelectSymbol,
}) {
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState("all");

  const holdingsMap = useMemo(() => {
    const map = new Map();
    for (const h of holdings) {
      map.set(h.symbol, h);
    }
    return map;
  }, [holdings]);

  const visibleStocks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return stocks.filter((s) => {
      if (filterTab === "owned" && !holdingsMap.has(s.symbol)) {
        return false;
      }
      if (!q) return true;
      return (
        String(s.symbol || "").toLowerCase().includes(q) ||
        String(s.companyName || "").toLowerCase().includes(q)
      );
    });
  }, [filterTab, holdingsMap, search, stocks]);

  return (
    <aside
      aria-label="Daftar emiten IDX80 untuk simulasi"
      className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] overflow-hidden flex flex-col lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6.5rem)]"
    >
      <div className="p-3.5 border-b border-slate-200 dark:border-[#202020] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Pasar IDX80
          </h2>
          <div className="inline-flex rounded-lg bg-slate-100 dark:bg-[#161616] p-0.5 border border-slate-200 dark:border-[#252525]">
            <button
              type="button"
              onClick={() => setFilterTab("all")}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                filterTab === "all"
                  ? "bg-white dark:bg-[#242424] text-slate-950 dark:text-white"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              Semua
            </button>
            <button
              type="button"
              onClick={() => setFilterTab("owned")}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                filterTab === "owned"
                  ? "bg-white dark:bg-[#242424] text-slate-950 dark:text-white"
                  : "text-slate-500 dark:text-slate-400"
              }`}
            >
              Dimiliki ({holdings.length})
            </button>
          </div>
        </div>

        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari ticker atau emiten..."
            aria-label="Cari emiten IDX80"
            className="w-full min-h-[38px] pl-8 pr-3 rounded-lg border border-slate-200 dark:border-[#262626] bg-slate-50 dark:bg-[#151515] text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-slate-500"
          />
        </div>
      </div>

      <div className="overflow-y-auto max-h-64 lg:max-h-none divide-y divide-slate-100 dark:divide-[#1a1a1a]">
        {visibleStocks.length === 0 ? (
          <p className="p-5 text-center text-xs text-slate-500 dark:text-slate-400">
            {filterTab === "owned"
              ? "Belum ada emiten yang dimiliki."
              : "Emiten tidak ditemukan."}
          </p>
        ) : (
          visibleStocks.map((st) => {
            const isSelected = st.symbol === selectedSymbol;
            const holding = holdingsMap.get(st.symbol);
            const price = st.closePrice ?? st.dailyPrice?.closePrice ?? 0;
            const changePct = st.changePercent ?? st.dailyPrice?.changePercent ?? 0;

            return (
              <button
                key={st.symbol}
                type="button"
                onClick={() => onSelectSymbol(st.symbol)}
                aria-current={isSelected ? "true" : undefined}
                className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#e3252f] ${
                  isSelected
                    ? "bg-slate-950/[0.05] dark:bg-white/[0.06] border-l-2 border-l-[#e3252f]"
                    : "hover:bg-slate-50 dark:hover:bg-[#161616] border-l-2 border-l-transparent"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-extrabold font-mono text-slate-950 dark:text-white">
                      {st.symbol}
                    </span>
                    {holding && (
                      <span className="px-1.5 py-0.2 rounded bg-emerald-50 dark:bg-[#062c19] text-[10px] font-mono font-semibold text-emerald-700 dark:text-[#34d399]">
                        {holding.lots}L
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {st.companyName}
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-mono font-bold tabular-nums text-slate-950 dark:text-white">
                    {price > 0 ? formatRupiahCompact(price) : "-"}
                  </div>
                  <div
                    className={`text-[11px] font-mono font-semibold tabular-nums ${
                      changePct > 0
                        ? "text-emerald-700 dark:text-[#34d399]"
                        : changePct < 0
                          ? "text-rose-600 dark:text-[#f87171]"
                          : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {formatPct(changePct)}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
