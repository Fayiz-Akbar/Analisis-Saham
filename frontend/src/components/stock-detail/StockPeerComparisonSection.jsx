import React, { useEffect, useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, GitCompareArrows, Plus, X } from "lucide-react";
import { fetchIdx80Catalog } from "../../lib/api";
import { stocksApi } from "@/services/apiClient";
import { SectionLoader } from "@/components/ui/InvestpediaLoader";
import {
  BAR_METRICS,
  COMPARISON_METRICS,
  SERIES_PALETTE,
  formatIdrPrice,
  formatPct,
  getMetricLeader,
} from "../views/comparisonUtils";

const DETAIL_COMPARE_METRIC_IDS = [
  "currentPrice",
  "periodReturn",
  "marketCap",
  "peRatio",
  "pbvRatio",
  "roe",
  "roa",
  "netProfitMargin",
  "der",
  "dividendYield",
];

export default function StockPeerComparisonSection({
  symbol,
  sector,
  onCompareFull,
  onSelectStock,
}) {
  const baseSymbol = String(symbol || "").trim().toUpperCase();
  const [peerSymbols, setPeerSymbols] = useState([]);
  const [compareData, setCompareData] = useState(null);
  const [availablePeers, setAvailablePeers] = useState([]);
  const [loadedKey, setLoadedKey] = useState("");
  const [activeBarId, setActiveBarId] = useState("roe");

  // 1. Cari 2-3 peer satu sektor secara otomatis saat simbol utama berubah
  useEffect(() => {
    if (!baseSymbol) return undefined;
    const controller = new AbortController();

    fetchIdx80Catalog({ signal: controller.signal })
      .then((list) => {
        if (controller.signal.aborted) return;
        const current = list.find((s) => s.symbol === baseSymbol);
        const targetSector = sector || current?.sector;

        const sameSector = list
          .filter((s) => s.symbol !== baseSymbol && (!targetSector || s.sector === targetSector))
          .sort(
            (a, b) =>
              Number(b.fundamentals?.marketCap || 0) - Number(a.fundamentals?.marketCap || 0)
          );

        const fallbackPool = list.filter((s) => s.symbol !== baseSymbol);
        const peersPool = sameSector.length >= 2 ? sameSector : fallbackPool;

        setAvailablePeers(peersPool.slice(0, 12));
        setPeerSymbols(peersPool.slice(0, 2).map((p) => p.symbol));
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        const fallback = ["BBCA", "BBRI", "BMRI"].filter((s) => s !== baseSymbol).slice(0, 2);
        setPeerSymbols(fallback);
      });

    return () => {
      controller.abort();
    };
  }, [baseSymbol, sector]);

  // 2. Muat data komparasi aktual untuk baseSymbol + peerSymbols
  const allSymbols = useMemo(
    () => [baseSymbol, ...peerSymbols.filter((s) => s !== baseSymbol)].slice(0, 4),
    [baseSymbol, peerSymbols]
  );
  const symbolsKey = allSymbols.join(",");
  const isLoading = allSymbols.length < 2 || loadedKey !== symbolsKey;

  useEffect(() => {
    if (!baseSymbol || allSymbols.length < 2) return undefined;
    const controller = new AbortController();

    stocksApi
      .compareStocks(symbolsKey, "1y", { signal: controller.signal })
      .then((json) => {
        if (!controller.signal.aborted && json?.success && json?.data) {
          setCompareData(json.data);
        }
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        // Biarkan UI menampilkan state kosong dengan tenang
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedKey(symbolsKey);
      });

    return () => {
      controller.abort();
    };
  }, [baseSymbol, symbolsKey, allSymbols.length]);

  const stocks = useMemo(() => compareData?.stocks || [], [compareData]);
  const summaryMetrics = useMemo(
    () => COMPARISON_METRICS.filter((m) => DETAIL_COMPARE_METRIC_IDS.includes(m.id)),
    []
  );
  const activeBarMetric = useMemo(
    () => BAR_METRICS.find((m) => m.id === activeBarId) || BAR_METRICS[0],
    [activeBarId]
  );

  const barRows = useMemo(() => {
    const vals = stocks.map((s) => {
      const raw = activeBarMetric.extract(s);
      const n = raw === null || raw === undefined ? null : Number(raw);
      return Number.isFinite(n) ? n : null;
    });
    const absMax = Math.max(...vals.filter((v) => v !== null).map((v) => Math.abs(v)), 0.01);
    const leader = getMetricLeader(stocks, activeBarMetric);

    return stocks.map((st, idx) => {
      const val = vals[idx];
      const pctWidth = val === null ? 0 : Math.max(4, Math.min(100, (Math.abs(val) / absMax) * 100));
      return {
        stock: st,
        val,
        formatted: activeBarMetric.format(val, st),
        pctWidth,
        isLeader: leader === st.symbol,
        palette: SERIES_PALETTE[idx % SERIES_PALETTE.length],
      };
    });
  }, [stocks, activeBarMetric]);

  const handleAddPeer = (sym) => {
    if (!sym || sym === baseSymbol || peerSymbols.includes(sym) || allSymbols.length >= 4) return;
    setPeerSymbols((prev) => [...prev, sym]);
  };

  const handleRemovePeer = (sym) => {
    if (peerSymbols.length <= 1) return;
    setPeerSymbols((prev) => prev.filter((p) => p !== sym));
  };

  const unselectedPeers = availablePeers.filter(
    (p) => p.symbol !== baseSymbol && !peerSymbols.includes(p.symbol)
  );

  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden">
      {/* Header Komparasi Sektor */}
      <div className="px-4 sm:px-6 py-4 border-b border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <GitCompareArrows className="w-4 h-4 text-slate-700 dark:text-slate-300" />
            <h2 className="text-base font-bold text-slate-950 dark:text-white">
              Komparasi {baseSymbol} dengan Emiten Sektor {sector || "Sejenis"}
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bandingkan rasio inti secara langsung atau tambahkan hingga 3 pembanding lain.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onCompareFull?.(allSymbols)}
          className="h-9 px-3.5 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer self-start sm:self-auto shrink-0"
        >
          <span>Komparasi Lengkap</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Bar Pemilih Peer Cepat */}
      <div className="px-4 sm:px-6 py-3 border-b border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center gap-2 text-xs">
        <span className="px-2.5 py-1 rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-semibold">
          {baseSymbol} (Utama)
        </span>

        {peerSymbols.map((sym) => (
          <span
            key={sym}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/[0.1] bg-slate-50 dark:bg-white/[0.04] font-semibold text-slate-800 dark:text-slate-200"
          >
            <span>{sym}</span>
            {peerSymbols.length > 1 && (
              <button
                type="button"
                onClick={() => handleRemovePeer(sym)}
                aria-label={`Hapus ${sym}`}
                className="text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </span>
        ))}

        {allSymbols.length < 4 && unselectedPeers.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 ml-1">
            <span className="text-[11px] text-slate-400">Tambah:</span>
            {unselectedPeers.slice(0, 4).map((p) => (
              <button
                key={p.symbol}
                type="button"
                onClick={() => handleAddPeer(p.symbol)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-dashed border-slate-300 dark:border-white/15 hover:border-slate-500 dark:hover:border-white/35 text-[11px] font-medium text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
              >
                <Plus className="w-3 h-3" />
                <span>{p.symbol}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {isLoading && stocks.length === 0 ? (
        <SectionLoader
          variant="compact"
          title="Membandingkan emiten sejenis"
          subtitle="Menyelaraskan metrik valuasi dan profitabilitas sektor."
          className="border-0 rounded-none"
        />
      ) : (
        stocks.length > 0 && (
          <div className="grid grid-cols-1 xl:grid-cols-12 divide-y xl:divide-y-0 xl:divide-x divide-slate-200 dark:divide-white/[0.08]">
            {/* Tabel Ringkas Side-by-Side (8 kolom) */}
            <div className="xl:col-span-8 overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[500px]">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-white/[0.08]">
                    <th className="sticky left-0 z-10 bg-white dark:bg-[#0c0e14] py-3 pl-4 sm:pl-6 pr-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Metrik Utama
                    </th>
                    {stocks.map((st) => {
                      const isPrimary = st.symbol === baseSymbol;
                      return (
                        <th key={st.symbol} className="py-3 px-3 sm:px-4 text-right">
                          <button
                            type="button"
                            onClick={() => !isPrimary && onSelectStock?.(st.symbol)}
                            className={`inline-flex items-center gap-1 text-xs font-bold ${
                              isPrimary
                                ? "text-slate-950 dark:text-white cursor-default"
                                : "text-slate-700 dark:text-slate-200 hover:underline cursor-pointer"
                            }`}
                          >
                            <span>{st.symbol}</span>
                            {!isPrimary && <ArrowUpRight className="w-3 h-3 text-slate-400" />}
                          </button>
                          <p className="text-[10px] font-mono text-slate-400 mt-0.5">
                            {formatIdrPrice(st.price?.current)}
                          </p>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
                  {summaryMetrics.map((metric) => {
                    const leader = getMetricLeader(stocks, metric);
                    return (
                      <tr
                        key={metric.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="sticky left-0 z-10 bg-white dark:bg-[#0c0e14] py-2.5 pl-4 sm:pl-6 pr-3 font-medium text-slate-700 dark:text-slate-300">
                          {metric.label}
                        </td>
                        {stocks.map((st) => {
                          const raw = metric.extract(st);
                          const formatted = metric.format(raw, st);
                          const isLeader = leader === st.symbol;
                          const numVal = raw === null || raw === undefined ? null : Number(raw);

                          let tone = "text-slate-700 dark:text-slate-300";
                          if (formatted === "-") tone = "text-slate-400 dark:text-slate-600";
                          else if (metric.isSignedDelta && numVal !== null) {
                            tone =
                              numVal > 0
                                ? "text-emerald-600 dark:text-emerald-400"
                                : numVal < 0
                                  ? "text-rose-600 dark:text-rose-400"
                                  : "text-slate-500";
                          } else if (isLeader) {
                            tone = "text-slate-950 dark:text-white";
                          }

                          return (
                            <td
                              key={st.symbol}
                              className="py-2.5 px-3 sm:px-4 text-right font-mono tabular-nums whitespace-nowrap"
                            >
                              <span
                                className={`${
                                  isLeader
                                    ? "font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.08]"
                                    : "font-medium"
                                } ${tone}`}
                              >
                                {formatted}
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Panel Bar Rasio Visual (4 kolom) */}
            <div className="xl:col-span-4 p-4 sm:p-5 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Perbandingan Cepat ({activeBarMetric.label.replace(/\s*\(.*?\)/g, "")})
                </p>
                <div className="flex flex-wrap gap-1">
                  {BAR_METRICS.slice(0, 6).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setActiveBarId(m.id)}
                      className={`px-2 py-1 rounded text-[10px] font-semibold border transition-colors cursor-pointer ${
                        activeBarId === m.id
                          ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                          : "bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/[0.08]"
                      }`}
                    >
                      {m.label.replace(/\s*\(.*?\)/g, "")}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3.5 py-1">
                {barRows.map((row) => (
                  <div key={row.stock.symbol} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {row.stock.symbol}
                        {row.stock.symbol === baseSymbol && (
                          <span className="ml-1.5 text-[10px] font-normal text-slate-400">
                            (saat ini)
                          </span>
                        )}
                      </span>
                      <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                        {row.formatted}
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-sm bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                      {row.val !== null && (
                        <div
                          className={`h-full rounded-sm transition-all duration-300 ${row.palette.barClass}`}
                          style={{ width: `${row.pctWidth}%` }}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span>
                  Return 1Y {baseSymbol}:{" "}
                  <strong className="font-mono text-slate-800 dark:text-slate-200">
                    {formatPct(
                      stocks.find((s) => s.symbol === baseSymbol)?.performance?.periodReturn,
                      { signed: true }
                    )}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => onCompareFull?.(allSymbols)}
                  className="font-semibold text-slate-900 dark:text-white hover:underline cursor-pointer"
                >
                  Grafik penuh →
                </button>
              </div>
            </div>
          </div>
        )
      )}
    </section>
  );
}
