import React, { useMemo, useState } from "react";
import { ArrowUpRight, HelpCircle } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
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
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden">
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
        <table className="w-full text-left border-collapse min-w-[460px] sm:min-w-[640px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-white/[0.08]">
              <th className="sticky left-0 z-10 bg-white dark:bg-[#0c0e14] py-3.5 pl-3 sm:pl-5 pr-2.5 sm:pr-4 text-xs font-semibold text-slate-500 dark:text-slate-400 w-[138px] max-w-[138px] sm:w-[210px] sm:max-w-[210px] md:w-[240px] md:max-w-[240px] border-r border-slate-100 dark:border-white/[0.06]">
                Indikator
              </th>
              {stocks.map((st, idx) => {
                const color =
                  SERIES_PALETTE[idx % SERIES_PALETTE.length][isDarkMode ? "dark" : "light"];
                return (
                  <th key={st.symbol} className="py-3.5 px-3 sm:px-4 text-right align-top">
                    <button
                      type="button"
                      onClick={() => onSelectStock?.(st.symbol)}
                      className="inline-flex flex-col items-end gap-0.5 group cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-950 dark:text-white group-hover:underline">
                        <span className="w-2.5 h-0.5 shrink-0" style={{ backgroundColor: color }} />
                        <span>{st.symbol}</span>
                        <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white" />
                      </span>
                      <span className="text-[10.5px] sm:text-[11px] font-normal text-slate-500 dark:text-slate-400 max-w-[100px] sm:max-w-[140px] truncate">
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
              return (
                <tr
                  key={metric.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <td className="sticky left-0 z-10 bg-white dark:bg-[#0c0e14] py-2.5 sm:py-3 pl-3 sm:pl-5 pr-2 sm:pr-4 w-[138px] max-w-[138px] sm:w-[210px] sm:max-w-[210px] md:w-[240px] md:max-w-[240px] border-r border-slate-100 dark:border-white/[0.06]">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="font-medium text-[11px] sm:text-xs text-slate-900 dark:text-slate-100 leading-snug break-words">
                        {metric.label}
                      </span>
                      {metric.note && (
                        <Popover>
                          <PopoverTrigger asChild>
                            <button
                              type="button"
                              aria-label={`Penjelasan ${metric.label}`}
                              className="inline-flex items-center justify-center w-6 h-6 -my-1 rounded text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-400"
                            >
                              <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </PopoverTrigger>
                          <PopoverContent
                            align="start"
                            side="top"
                            className="w-64 p-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141720] text-xs leading-relaxed text-slate-700 dark:text-slate-200 shadow-lg"
                          >
                            <p className="font-semibold text-slate-950 dark:text-white mb-1">
                              {metric.label}
                            </p>
                            <p>{metric.note}</p>
                          </PopoverContent>
                        </Popover>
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
                        className="py-2.5 sm:py-3 px-3 sm:px-4 text-right font-mono tabular-nums whitespace-nowrap text-[11px] sm:text-xs"
                      >
                        <span
                          className={`inline-flex items-center justify-end gap-1.5 ${
                            isLeader
                              ? "font-bold px-1.5 sm:px-2 py-0.5 rounded bg-slate-100 dark:bg-white/[0.08]"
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
