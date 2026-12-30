import React, { useEffect, useState } from "react";
import { fetchTickerTape } from "@/lib/api";

const DEFAULT_TAPE_ITEMS = [
  { symbol: "AMMN", price: 10650, changePercent: 5.45 },
  { symbol: "GOTO", price: 68, changePercent: -4.22 },
  { symbol: "AMRT", price: 3180, changePercent: 3.58 },
  { symbol: "UNVR", price: 2310, changePercent: -3.75 },
  { symbol: "BBNI", price: 5450, changePercent: -2.5 },
  { symbol: "TOWR", price: 815, changePercent: -2.39 },
  { symbol: "MDKA", price: 2460, changePercent: -2.18 },
  { symbol: "BBRI", price: 4980, changePercent: 3.11 },
  { symbol: "BBCA", price: 10250, changePercent: 0.74 },
  { symbol: "TLKM", price: 2940, changePercent: 1.03 },
  { symbol: "ASII", price: 4880, changePercent: -1.41 },
  { symbol: "BMRI", price: 6800, changePercent: 1.87 },
  { symbol: "ICBP", price: 11950, changePercent: 0.84 },
  { symbol: "ADRO", price: 3720, changePercent: 2.48 },
  { symbol: "BREN", price: 6850, changePercent: -2.14 },
  { symbol: "PTBA", price: 2890, changePercent: 0.35 },
  { symbol: "ANTM", price: 1580, changePercent: 3.27 },
  { symbol: "INCO", price: 4120, changePercent: -0.96 },
  { symbol: "BRPT", price: 1060, changePercent: 1.92 },
  { symbol: "CPIN", price: 5150, changePercent: -1.44 },
];

export const Idx80TickerTapeBar = React.memo(function Idx80TickerTapeBar({
  className = "",
}) {
  const [tapeItems, setTapeItems] = useState(DEFAULT_TAPE_ITEMS);

  useEffect(() => {
    const controller = new AbortController();
    fetchTickerTape({ signal: controller.signal })
      .then((list) => {
        if (!controller.signal.aborted && Array.isArray(list) && list.length > 0) {
          setTapeItems(
            list.map((item) => ({
              symbol: item.symbol,
              price: item.price,
              changePercent: item.changePercent,
            }))
          );
        }
      })
      .catch(() => {
        // Fallback ke DEFAULT_TAPE_ITEMS jika offline
      });
    return () => controller.abort();
  }, []);

  return (
    <div
      className={`w-full overflow-hidden bg-slate-100 dark:bg-[#0a0d14] border-b border-slate-200 dark:border-white/[0.08] flex items-center h-10 select-none ${className}`}
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
    >
      <div className="z-20 flex-shrink-0 flex items-center px-2.5 sm:px-4 h-full bg-slate-200 dark:bg-[#0e121c] border-r border-slate-300 dark:border-white/[0.08] shadow-xs dark:shadow-md">
        <span className="text-[10px] sm:text-[11px] font-black tracking-widest text-slate-800 dark:text-slate-100 uppercase">
          IDX80 TAPE
        </span>
      </div>

      <div className="relative flex-1 overflow-hidden h-full flex items-center">
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-slate-100 dark:from-[#0a0d14] to-transparent z-10" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-slate-100 dark:from-[#0a0d14] to-transparent z-10" />

        <div className="animate-tape-scroll flex items-center gap-7 pl-6 pr-6 cursor-default">
          {[...tapeItems, ...tapeItems].map((item, idx) => {
            const chg = Number(item.changePercent || 0);
            const isFlat = Math.abs(chg) < 0.005;
            const isUp = chg > 0;
            return (
              <div
                key={`${item.symbol}-${idx}`}
                className="flex items-center gap-2 text-xs flex-shrink-0 whitespace-nowrap group transition-opacity hover:opacity-80"
              >
                <span className="font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {item.symbol}
                </span>
                <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300 font-semibold">
                  {item.price ? Number(item.price).toLocaleString("id-ID") : "-"}
                </span>
                <span
                  className={`font-mono tabular-nums text-[11px] font-bold ${
                    isFlat
                      ? "text-slate-500 dark:text-slate-400"
                      : isUp
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {isFlat ? "0.00%" : isUp ? `+${chg.toFixed(2)}%` : `${chg.toFixed(2)}%`}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
});

export default Idx80TickerTapeBar;
