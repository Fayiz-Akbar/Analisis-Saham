import React, { useId, useMemo } from "react";
import { ArrowUpRight, Bookmark } from "lucide-react";
import {
  SERIES_PALETTE,
  formatCompactCurrency,
  formatIdrPrice,
  formatPct,
  formatRatioX,
  formatVolume,
} from "../comparisonUtils";
import StockAvatar from "./StockAvatar";

function MiniSparkline({ prices = [], periodReturn = null, isDarkMode = false }) {
  const gradId = useId();
  const closes = useMemo(
    () =>
      (Array.isArray(prices) ? prices : [])
        .map((v) => Number(v))
        .filter((v) => Number.isFinite(v) && v > 0),
    [prices]
  );

  if (closes.length < 2) {
    return (
      <div className="h-10 flex items-center justify-center text-[10px] text-slate-400">
        Data tren belum tersedia
      </div>
    );
  }

  const width = 220;
  const height = 40;
  const padY = 4;
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const span = max - min || 1;

  const coords = closes.map((val, idx) => {
    const x = (idx / (closes.length - 1)) * width;
    const y = padY + (1 - (val - min) / span) * (height - padY * 2);
    return { x, y };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${width},${height} L0,${height} Z`;

  const isPositive = periodReturn !== null && periodReturn !== undefined && periodReturn > 0;
  const isNegative = periodReturn !== null && periodReturn !== undefined && periodReturn < 0;
  const strokeColor = isPositive
    ? isDarkMode
      ? "#34d399"
      : "#16a34a"
    : isNegative
      ? isDarkMode
        ? "#fb7185"
        : "#e11d48"
      : isDarkMode
        ? "#94a3b8"
        : "#64748b";

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className="w-full h-10 overflow-visible block"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity={isDarkMode ? 0.24 : 0.16} />
          <stop offset="100%" stopColor={strokeColor} stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={areaPath} fill={`url(#${gradId})`} />
      <path
        d={linePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth={1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ComparisonSummaryCards({
  stocks = [],
  chartSeries = [],
  activeRangeLabel = "1Y",
  watchlistSymbols = [],
  onToggleWatchlist,
  onSelectStock,
  isDarkMode = true,
}) {
  const gridCols =
    stocks.length === 4
      ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
      : stocks.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-3";

  const priceSeriesBySymbol = useMemo(() => {
    const map = {};
    for (const st of stocks) {
      map[st.symbol] = chartSeries
        .map((row) => row?.[`${st.symbol}_price`])
        .filter((v) => v !== null && v !== undefined);
    }
    return map;
  }, [stocks, chartSeries]);

  return (
    <section className={`grid ${gridCols} gap-4`}>
      {stocks.map((st, idx) => {
        const pal = SERIES_PALETTE[idx % SERIES_PALETTE.length];
        const accent = isDarkMode ? pal.dark : pal.light;
        const chgPct = st.price?.changePercent;
        const isUp = chgPct !== null && chgPct !== undefined && chgPct > 0;
        const isDown = chgPct !== null && chgPct !== undefined && chgPct < 0;
        const divYield = st.fundamentals?.dividendYield;
        const hasDividend =
          divYield !== null && divYield !== undefined && Number(divYield) > 0;
        const isBookmarked = watchlistSymbols.includes(st.symbol);

        const keyRows = [
          {
            label: "Market Cap",
            value: formatCompactCurrency(st.fundamentals?.marketCap, "IDR"),
          },
          {
            label: "Volume Perdagangan",
            value: formatVolume(st.price?.volume),
          },
          {
            label: "PER",
            value: formatRatioX(st.fundamentals?.peRatio),
          },
          {
            label: "PBV",
            value: formatRatioX(st.fundamentals?.pbvRatio),
          },
          {
            label: "Dividend Yield",
            value: hasDividend ? formatPct(divYield) : "-",
          },
        ];

        return (
          <article
            key={st.symbol}
            className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden flex flex-col"
            style={{ borderTopWidth: "2px", borderTopColor: accent }}
          >
            {/* Header Emiten: Identitas, Sektor & Aksi Cepat Watchlist */}
            <div className="px-4 pt-3.5 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectStock?.(st.symbol)}
                  className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer"
                  title={`Buka Stock Detail ${st.symbol}`}
                >
                  <StockAvatar symbol={st.symbol} logoUrl={st.logoUrl} size="md" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-slate-950 dark:text-white group-hover:underline">
                        {st.symbol}
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white shrink-0" />
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {st.companyName}
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleWatchlist?.(st.symbol)}
                  aria-label={
                    isBookmarked
                      ? `Hapus ${st.symbol} dari Watchlist`
                      : `Tambahkan ${st.symbol} ke Watchlist`
                  }
                  title={
                    isBookmarked
                      ? "Tersimpan di Watchlist (klik untuk hapus)"
                      : "Tambahkan ke Watchlist"
                  }
                  className={`w-7 h-7 rounded-md border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                    isBookmarked
                      ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950"
                      : "border-slate-200 dark:border-white/[0.1] text-slate-400 hover:text-slate-900 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/25"
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" fill={isBookmarked ? "currentColor" : "none"} />
                </button>
              </div>

              <div className="mt-2">
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
                  {st.sector || "Lainnya"}
                </span>
              </div>

              {/* Harga Terkini & Perubahan Harian (1H) */}
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-white">
                  {formatIdrPrice(st.price?.current)}
                </span>
                <span
                  title="Perubahan harga 1 hari bursa terakhir terhadap penutupan sebelumnya"
                  className={`inline-flex items-baseline gap-1 px-2 py-0.5 rounded-md text-[11px] font-mono tabular-nums font-semibold ${
                    isUp
                      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                      : isDown
                        ? "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400"
                        : "bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300"
                  }`}
                >
                  <span>{formatPct(chgPct, { signed: true })}</span>
                  <span className="text-[9px] font-sans font-medium opacity-70">1H</span>
                </span>
              </div>
            </div>

            {/* 5 Metrik Utama Rata Kanan */}
            <dl className="px-4 py-2.5 divide-y divide-slate-100 dark:divide-white/[0.05] text-xs">
              {keyRows.map((row) => (
                <div key={row.label} className="py-1.5 flex items-center justify-between gap-3">
                  <dt className="text-slate-500 dark:text-slate-400">{row.label}</dt>
                  <dd
                    className={`font-mono tabular-nums font-semibold ${
                      row.value === "-"
                        ? "text-slate-400 dark:text-slate-600"
                        : "text-slate-900 dark:text-slate-100"
                    }`}
                  >
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            {/* Mini Sparkline Tren Periode Aktif (Hijau/Merah arah tren) */}
            <div className="mt-auto px-4 pt-2.5 pb-3 border-t border-slate-100 dark:border-white/[0.06] space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-400 dark:text-slate-500">
                  Tren {activeRangeLabel}
                </span>
                {st.isPending ? (
                  <span className="text-[10px] font-medium text-slate-400 dark:text-slate-500 animate-pulse">
                    Memuat...
                  </span>
                ) : (
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      st.performance?.periodReturn > 0
                        ? "text-emerald-600 dark:text-emerald-400"
                        : st.performance?.periodReturn < 0
                          ? "text-rose-600 dark:text-rose-400"
                          : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {formatPct(st.performance?.periodReturn, { signed: true })}
                  </span>
                )}
              </div>
              {st.isPending ? (
                <div className="h-10 rounded-md bg-slate-100 dark:bg-white/[0.05] animate-pulse" />
              ) : (
                <MiniSparkline
                  prices={priceSeriesBySymbol[st.symbol]}
                  periodReturn={st.performance?.periodReturn}
                  isDarkMode={isDarkMode}
                />
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
