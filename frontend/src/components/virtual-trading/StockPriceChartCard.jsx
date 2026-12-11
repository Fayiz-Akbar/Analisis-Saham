import React, { useEffect, useState } from "react";
import { ArrowUpRight, TrendingDown, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { stocksApi } from "../../services/apiClient";
import MarketPriceReferenceBadge from "./MarketPriceReferenceBadge";

const RANGES = [
  { id: "1mo", label: "1B" },
  { id: "3mo", label: "3B" },
  { id: "1y", label: "1T" },
];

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

function PriceTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  return (
    <div className="rounded-lg bg-slate-950 text-white px-3 py-2 text-xs border border-slate-800">
      <div className="text-[10px] text-slate-400 font-mono">{point.date}</div>
      <div className="font-mono font-bold tabular-nums">
        {formatRupiah(point.close)}
      </div>
    </div>
  );
}

export default function StockPriceChartCard({
  symbol,
  quote,
  isLoadingQuote = false,
  onSelectStock = null,
}) {
  const [range, setRange] = useState("1mo");
  const [series, setSeries] = useState([]);
  const [isLoadingChart, setIsLoadingChart] = useState(false);

  useEffect(() => {
    if (!symbol) return undefined;
    const controller = new AbortController();
    let active = true;

    async function fetchCandles() {
      setIsLoadingChart(true);
      try {
        const res = await stocksApi.getHistory(symbol, range, {
          signal: controller.signal,
        });
        if (!active) return;
        const raw = res?.data?.candles || [];
        const points = raw
          .map((c) => ({
            date: String(c.time || c.date || "").slice(0, 10),
            close: Number(c.close ?? c.value ?? 0),
          }))
          .filter((p) => p.close > 0);
        setSeries(points);
      } catch {
        if (active) setSeries([]);
      } finally {
        if (active) setIsLoadingChart(false);
      }
    }

    fetchCandles();
    return () => {
      active = false;
      controller.abort();
    };
  }, [range, symbol]);

  const isUp = (quote?.changeAmount ?? 0) >= 0;
  const strokeColor = isUp ? "#10B981" : "#F43F5E";

  return (
    <section
      aria-label={`Grafik harga acuan ${symbol}`}
      className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 dark:border-[#2b2b2b] p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
            <img
              src={
                quote?.logoUrl ||
                `https://assets.stockbit.com/logos/companies/${symbol}.png`
              }
              alt={symbol}
              className="w-full h-full object-contain"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold font-mono text-slate-950 dark:text-white leading-none">
                {symbol}
              </h2>
              <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1a1a1a] border border-slate-200 dark:border-[#2a2a2a] text-[10px] font-semibold text-slate-600 dark:text-slate-300">
                {quote?.sector || "IDX80"}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-1">
              {quote?.companyName || "Memuat informasi emiten..."}
            </p>
          </div>
        </div>

        {onSelectStock && (
          <button
            type="button"
            onClick={() => onSelectStock(symbol)}
            className="min-h-[36px] px-3 rounded-lg border border-slate-200 dark:border-[#272727] bg-slate-50 hover:bg-slate-100 dark:bg-[#161616] dark:hover:bg-[#1f1f1f] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>Analisis Fundamental</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-end justify-between gap-3">
        {isLoadingQuote && !quote ? (
          <div className="h-9 w-44 rounded-lg bg-slate-200 dark:bg-[#1d1d1d] animate-pulse" />
        ) : (
          <div className="space-y-1">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white leading-none">
                {formatRupiah(quote?.pricePerShare ?? 0)}
              </span>
              <span
                className={`inline-flex items-center gap-1 text-xs font-mono font-semibold tabular-nums ${
                  isUp
                    ? "text-emerald-700 dark:text-[#34d399]"
                    : "text-rose-600 dark:text-[#f87171]"
                }`}
              >
                {isUp ? (
                  <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {isUp ? "+" : ""}
                  {formatRupiah(quote?.changeAmount ?? 0)} (
                  {formatSignedPct(quote?.changePercent ?? 0)})
                </span>
              </span>
            </div>
            <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Nilai 1 Lot (100 lembar): {formatRupiah(quote?.pricePerLot ?? 0)}
            </div>
          </div>
        )}

        <div
          role="group"
          aria-label="Rentang waktu grafik"
          className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#161616] border border-slate-200 dark:border-[#262626]"
        >
          {RANGES.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={range === item.id}
              onClick={() => setRange(item.id)}
              className={`min-h-[30px] px-2.5 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                range === item.id
                  ? "bg-white dark:bg-[#262626] text-slate-950 dark:text-white"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-52 w-full">
        {isLoadingChart ? (
          <div className="h-full w-full rounded-xl bg-slate-100 dark:bg-[#161616] animate-pulse" />
        ) : series.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={series} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`vtGrad-${symbol}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={strokeColor} stopOpacity={0.22} />
                  <stop offset="95%" stopColor={strokeColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" hide />
              <YAxis domain={["auto", "auto"]} hide />
              <Tooltip content={<PriceTooltip />} />
              <Area
                type="monotone"
                dataKey="close"
                stroke={strokeColor}
                strokeWidth={2}
                fill={`url(#vtGrad-${symbol})`}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full w-full rounded-xl border border-dashed border-slate-200 dark:border-[#262626] flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
            Data historis grafik sedang tidak tersedia untuk {symbol}.
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-[#1c1c1c]">
        <MarketPriceReferenceBadge
          priceSource={quote?.priceSource}
          priceTimestamp={quote?.priceTimestamp}
        />
      </div>
    </section>
  );
}
