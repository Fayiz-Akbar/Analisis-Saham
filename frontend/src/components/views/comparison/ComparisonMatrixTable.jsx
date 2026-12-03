import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, HelpCircle } from "lucide-react";
import {
  COMPARISON_METRICS,
  METRIC_CATEGORIES,
  SERIES_PALETTE,
  getMetricLeader,
} from "../comparisonUtils";

export default function ComparisonMatrixTable({
  stocks = [],
  highlightLeaders = true,
  onToggleHighlightLeaders,
  onSelectStock,
  isDarkMode = true,
}) {
  const [activeCategory, setActiveCategory] = useState("core");
  const [openTooltipId, setOpenTooltipId] = useState(null);
  const tableRef = useRef(null);

  useEffect(() => {
    if (!openTooltipId) return undefined;
    function handleOutside(e) {
      if (tableRef.current && !tableRef.current.contains(e.target)) {
        setOpenTooltipId(null);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") setOpenTooltipId(null);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openTooltipId]);

  const visibleMetrics = useMemo(
    () =>
      activeCategory === "all"
        ? COMPARISON_METRICS
        : activeCategory === "core"
          ? COMPARISON_METRICS.filter((m) => m.core)
          : COMPARISON_METRICS.filter((m) => m.group === activeCategory),
    [activeCategory]
  );

  return (
    <section
      ref={tableRef}
      className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden"
    >
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {METRIC_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                activeCategory === cat.id
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-950 dark:hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer select-none shrink-0">
          <input
            type="checkbox"
            checked={highlightLeaders}
            onChange={(e) => onToggleHighlightLeaders?.(e.target.checked)}
            className="rounded border-slate-300 dark:border-white/20 accent-slate-900 dark:accent-white cursor-pointer"
          />
          <span>Sorot yang unggul</span>
        </label>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-white/[0.08]">
              <th className="sticky left-0 z-10 bg-white dark:bg-[#0c0e14] py-3.5 pl-4 sm:pl-5 pr-4 text-xs font-semibold text-slate-500 dark:text-slate-400 w-[240px]">
                Indikator
              </th>
              {stocks.map((st, idx) => {
                const color =
                  SERIES_PALETTE[idx % SERIES_PALETTE.length][isDarkMode ? "dark" : "light"];
                return (
                  <th key={st.symbol} className="py-3.5 px-4 text-right align-top">
                    <button
                      type="button"
                      onClick={() => onSelectStock?.(st.symbol)}
                      className="inline-flex flex-col items-end gap-0.5 group cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-950 dark:text-white group-hover:underline">
                        <span className="w-2.5 h-0.5 shrink-0" style={{ backgroundColor: color }} />
                        <span>{st.symbol}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white" />
                      </span>
                      <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400 max-w-[140px] truncate">
                        {st.sector}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
            {visibleMetrics.map((metric) => {
              const leaderSym = highlightLeaders ? getMetricLeader(stocks, metric) : null;
              const isOpen = openTooltipId === metric.id;
              return (
                <tr
                  key={metric.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <td
                    className={`sticky left-0 bg-white dark:bg-[#0c0e14] py-3 pl-4 sm:pl-5 pr-4 ${
                      isOpen ? "z-30" : "z-10"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-slate-900 dark:text-slate-100">
                        {metric.label}
                      </span>
                      {metric.note && (
                        <span className="relative inline-flex items-center group/tip">
                          <button
                            type="button"
                            aria-expanded={isOpen}
                            onClick={() =>
                              setOpenTooltipId((prev) => (prev === metric.id ? null : metric.id))
                            }
                            aria-label={`Penjelasan ${metric.label}`}
                            className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 focus:outline-none cursor-pointer"
                          >
                            <HelpCircle className="w-3.5 h-3.5" />
                          </button>
                          <span
                            role="tooltip"
                            className={`pointer-events-none absolute left-0 sm:left-6 bottom-full mb-2 z-40 w-[min(15rem,calc(100vw-48px))] rounded-lg border border-slate-200 dark:border-white/15 bg-slate-950 dark:bg-[#171b26] px-2.5 py-2 text-[11px] font-normal leading-relaxed text-white shadow-lg transition-opacity duration-150 ${
                              isOpen
                                ? "opacity-100"
                                : "opacity-0 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100"
                            }`}
                          >
                            {metric.note}
                          </span>
                        </span>
                      )}
                    </div>
                  </td>

                  {stocks.map((st) => {
                    const raw = metric.extract(st);
                    const formatted = metric.format(raw, st);
                    const isLeader = leaderSym === st.symbol;
                    const numVal = raw === null || raw === undefined ? null : Number(raw);

                    let valueTone = "text-slate-700 dark:text-slate-300";
                    if (formatted === "-") {
                      valueTone = "text-slate-400 dark:text-slate-600";
                    } else if (
                      metric.isSignedDelta &&
                      numVal !== null &&
                      Number.isFinite(numVal)
                    ) {
                      valueTone =
                        numVal > 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : numVal < 0
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-slate-600 dark:text-slate-300";
                    } else if (isLeader) {
                      valueTone = "text-slate-950 dark:text-white";
                    }

                    return (
                      <td
                        key={st.symbol}
                        className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap"
                      >
                        <span
                          className={`inline-flex items-center justify-end gap-1.5 ${
                            isLeader
                              ? "font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.08]"
                              : "font-medium"
                          } ${valueTone}`}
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
    </section>
  );
}
