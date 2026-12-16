import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, ExternalLink, GitCompareArrows, Loader2, Trash2 } from "lucide-react";
import { stocksApi } from "@/services/apiClient";
import {
  formatCandleTime,
  formatChangeIDR,
  formatMarketCapIDR,
  formatPercentage,
  formatPriceIDR,
  formatRatioMultiple,
  formatVolumeShares,
} from "./watchlistFormatters";

const useElementSize = () => {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    const update = () => {
      setSize({ width: node.clientWidth, height: node.clientHeight });
    };
    update();

    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(update);
      ro.observe(node);
    } else {
      window.addEventListener("resize", update);
    }

    return () => {
      if (ro) ro.disconnect();
      else window.removeEventListener("resize", update);
    };
  }, []);

  return [ref, size];
};

const StockLogo = ({ symbol, logoUrl }) => {
  const [hasError, setHasError] = useState(false);
  const src = logoUrl || `https://assets.stockbit.com/logos/companies/${symbol}.png`;

  return (
    <div className="relative w-10 h-10 shrink-0 rounded-xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/10 p-1 flex items-center justify-center overflow-hidden">
      {!hasError ? (
        <img
          src={src}
          alt={symbol}
          className="w-full h-full object-contain"
          onError={() => setHasError(true)}
          loading="lazy"
        />
      ) : (
        <span className="font-mono font-bold text-xs text-slate-700 dark:text-zinc-200">
          {symbol.slice(0, 4)}
        </span>
      )}
    </div>
  );
};

const WatchlistMiniChart = ({ data = [], fallbackPrice = null, positive = true }) => {
  const uid = useId().replace(/:/g, "");
  const [containerRef, { width }] = useElementSize();
  const [hoverIdx, setHoverIdx] = useState(null);
  const [isPointer, setIsPointer] = useState(false);

  const desiredHeight = 136;
  const padding = { top: 14, right: 10, bottom: 18, left: 46 };
  const innerW = Math.max(0, width - padding.left - padding.right);
  const innerH = Math.max(0, desiredHeight - padding.top - padding.bottom);

  const validPoints = useMemo(() => {
    if (Array.isArray(data) && data.length >= 2) {
      return data
        .map((d) => ({
          price: Number(typeof d === "number" ? d : d?.price),
          time: typeof d === "object" ? d?.time ?? null : null,
        }))
        .filter((d) => Number.isFinite(d.price));
    }
    return [];
  }, [data]);

  const hasIntradaySeries = validPoints.length >= 2;
  const prices = useMemo(() => {
    if (hasIntradaySeries) return validPoints.map((d) => d.price);
    const base = Number.isFinite(Number(fallbackPrice)) && Number(fallbackPrice) > 0
      ? Number(fallbackPrice)
      : 1000;
    return [base, base];
  }, [hasIntradaySeries, validPoints, fallbackPrice]);

  const minV = Math.min(...prices);
  const maxV = Math.max(...prices);
  const rawRange = maxV - minV;
  const effectiveMin = rawRange === 0 ? minV * 0.992 : minV;
  const effectiveMax = rawRange === 0 ? maxV * 1.008 : maxV;
  const range = effectiveMax - effectiveMin || 1;

  const padV = range * 0.08;
  const domainMin = effectiveMin - padV;
  const domainMax = effectiveMax + padV;
  const domainRange = domainMax - domainMin || 1;

  const xFor = useCallback(
    (i) => (prices.length <= 1 ? 0 : (i / (prices.length - 1)) * innerW),
    [prices.length, innerW]
  );
  const yFor = useCallback(
    (v) => innerH - ((v - domainMin) / domainRange) * innerH,
    [innerH, domainMin, domainRange]
  );

  const coords = useMemo(
    () => prices.map((v, i) => [xFor(i), yFor(v)]),
    [prices, xFor, yFor]
  );

  const dPath = useMemo(() => {
    if (!coords.length) return "";
    return coords
      .map((p, i) =>
        i === 0 ? `M ${p[0].toFixed(1)} ${p[1].toFixed(1)}` : `L ${p[0].toFixed(1)} ${p[1].toFixed(1)}`
      )
      .join(" ");
  }, [coords]);

  const gridYVals = [effectiveMin, (effectiveMin + effectiveMax) / 2, effectiveMax];

  const handlePointer = (clientX) => {
    if (!hasIntradaySeries) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || innerW <= 0) return;
    const x = clientX - rect.left - padding.left;
    if (x < 0 || x > innerW) {
      setHoverIdx(null);
      return;
    }
    const idx = Math.max(
      0,
      Math.min(prices.length - 1, Math.round((x / innerW) * (prices.length - 1)))
    );
    setHoverIdx(idx);
  };

  const hoveredPrice = hoverIdx !== null ? prices[hoverIdx] : null;
  const hoveredTime =
    hoverIdx !== null && validPoints[hoverIdx]?.time
      ? formatCandleTime(validPoints[hoverIdx].time)
      : null;

  const strokeColor = positive ? "#10b981" : "#ef4444";
  const gradId = `wl-grad-${uid}`;

  return (
    <div
      ref={containerRef}
      className="relative w-full select-none cursor-crosshair"
      style={{ height: desiredHeight }}
      onMouseMove={(e) => {
        setIsPointer(true);
        handlePointer(e.clientX);
      }}
      onMouseLeave={() => {
        setIsPointer(false);
        setHoverIdx(null);
      }}
      onTouchStart={(e) => {
        setIsPointer(true);
        if (e.touches[0]) handlePointer(e.touches[0].clientX);
      }}
      onTouchMove={(e) => {
        if (e.touches[0]) handlePointer(e.touches[0].clientX);
      }}
      onTouchEnd={() => {
        setIsPointer(false);
        setHoverIdx(null);
      }}
    >
      <svg width={width} height={desiredHeight} className="overflow-visible">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.22" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.00" />
          </linearGradient>
        </defs>

        <g transform={`translate(${padding.left},${padding.top})`}>
          {gridYVals.map((gy, i) => {
            const y = yFor(gy);
            return (
              <g key={i}>
                <line
                  x1={0}
                  y1={y}
                  x2={innerW}
                  y2={y}
                  className="stroke-slate-200/80 dark:stroke-zinc-800/80"
                  strokeDasharray="2 3"
                  strokeWidth="1"
                />
                <text
                  x={-8}
                  y={y}
                  textAnchor="end"
                  alignmentBaseline="middle"
                  className="fill-slate-500 dark:fill-zinc-400 text-[9px] font-mono select-none"
                >
                  {gy >= 1000 ? Math.round(gy) : gy.toFixed(1)}
                </text>
              </g>
            );
          })}

          {coords.length > 1 && (
            <path
              d={`${dPath} L ${innerW} ${innerH} L 0 ${innerH} Z`}
              fill={`url(#${gradId})`}
              stroke="none"
            />
          )}

          <path
            d={dPath}
            fill="none"
            stroke={strokeColor}
            strokeWidth={2}
          />

          {isPointer && hoverIdx !== null && coords[hoverIdx] && (
            <>
              <line
                x1={coords[hoverIdx][0]}
                y1={0}
                x2={coords[hoverIdx][0]}
                y2={innerH}
                className="stroke-blue-500/75 dark:stroke-blue-400/75"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <circle
                cx={coords[hoverIdx][0]}
                cy={coords[hoverIdx][1]}
                r={3.5}
                className="fill-white dark:fill-zinc-950 stroke-blue-500 dark:stroke-blue-400"
                strokeWidth={2}
              />
            </>
          )}
        </g>
      </svg>

      {isPointer && hoverIdx !== null && hoveredPrice !== null && (
        <div
          className="absolute pointer-events-none rounded-lg border border-slate-200 dark:border-white/[0.14] bg-white dark:bg-[#12151e] px-2.5 py-1 text-[11px] shadow-sm z-20"
          style={{
            top: Math.max(4, padding.top + (coords[hoverIdx]?.[1] ?? 0) - 42),
            left: Math.min(
              Math.max(padding.left + (coords[hoverIdx]?.[0] ?? 0) - 58, 8),
              Math.max(8, (width || 0) - 130)
            ),
            width: 120,
          }}
        >
          <div className="font-mono font-bold text-slate-900 dark:text-white">
            {formatPriceIDR(hoveredPrice)}
          </div>
          <div className="font-mono text-[10px] text-slate-500 dark:text-zinc-400">
            {hoveredTime || `Titik ${hoverIdx + 1}`}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * Kartu Saham Terpantau (Watchlist Card) dengan PE, PBV, Hapus, Detail, & Pilih Komparasi.
 */
export default function WatchlistStockCard({
  stock,
  isSelectedForCompare = false,
  compareLimitReached = false,
  isPendingRemove = false,
  onToggleWatchlist,
  onToggleCompare,
  onSelectStock,
  delay = 0,
}) {
  const [fetchedCandles, setFetchedCandles] = useState([]);

  const initialSparkline = useMemo(
    () => (Array.isArray(stock.sparkline) ? stock.sparkline : []),
    [stock.sparkline]
  );

  // Hanya fetch intraday history apabila backend batch api_cache belum menyediakannya
  useEffect(() => {
    if (initialSparkline.length >= 2) return undefined;

    const controller = new AbortController();
    stocksApi
      .getHistory(stock.symbol, "intraday", {
        interval: "5m",
        signal: controller.signal,
      })
      .then((json) => {
        if (
          !controller.signal.aborted &&
          json?.success &&
          Array.isArray(json.data?.candles) &&
          json.data.candles.length > 0
        ) {
          setFetchedCandles(
            json.data.candles.map((c) => ({
              price: Number(c.close),
              time: c.time,
            }))
          );
        }
      })
      .catch(() => {
        // Biarkan chart fallback datar berbasis harga penutupan
      });

    return () => controller.abort();
  }, [initialSparkline.length, stock.symbol]);

  const activeCandles = initialSparkline.length >= 2 ? initialSparkline : fetchedCandles;

  const currentPrice = stock.price ?? stock.dailyPrice?.closePrice ?? null;
  const changeAmount = stock.change ?? stock.dailyPrice?.changeAmount ?? null;
  const changePercent = stock.changePercent ?? stock.dailyPrice?.changePercent ?? 0;
  const high24h = stock.highPrice ?? stock.dailyPrice?.highPrice ?? currentPrice;
  const low24h = stock.lowPrice ?? stock.dailyPrice?.lowPrice ?? currentPrice;
  const volume24h = stock.volume ?? stock.dailyPrice?.volume ?? null;
  const marketCap = stock.marketCap ?? stock.fundamentals?.marketCap ?? null;
  const peRatio = stock.peRatio ?? stock.fundamentals?.peRatio ?? null;
  const pbvRatio = stock.pbvRatio ?? stock.fundamentals?.pbvRatio ?? null;

  const isPositive = Number(changePercent) >= 0;
  const formattedDelta = formatChangeIDR(changeAmount);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.94, y: -10 }}
      transition={{ duration: 0.2, delay: Math.min(delay, 0.24) }}
      className={`rounded-2xl border bg-white dark:bg-[#0c0e14] p-4 sm:p-5 flex flex-col justify-between gap-3.5 transition-colors ${
        isSelectedForCompare
          ? "border-slate-900 dark:border-white/50 ring-1 ring-slate-900/20 dark:ring-white/25"
          : "border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20"
      }`}
    >
      {/* Header Kartu: Identitas, Harga & Tombol Hapus */}
      <div className="flex items-start justify-between gap-2.5">
        <div
          onClick={() => onSelectStock?.(stock.symbol)}
          className="flex items-center gap-3 min-w-0 cursor-pointer group"
        >
          <StockLogo symbol={stock.symbol} logoUrl={stock.logoUrl} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-mono font-bold text-base text-slate-900 dark:text-white group-hover:underline">
                {stock.symbol}
              </h3>
              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.07] text-slate-600 dark:text-zinc-300">
                {stock.exchange || "IDX"}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 truncate max-w-[165px]">
              {stock.companyName}
            </p>
            {stock.sector && (
              <p className="text-[10px] font-medium text-slate-500 dark:text-zinc-400 truncate mt-0.5">
                {stock.sector}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-start gap-2 shrink-0">
          <div className="text-right font-mono tabular-nums">
            <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {formatPriceIDR(currentPrice)}
            </div>
            <div
              className={`inline-flex items-center justify-end gap-1 text-xs font-semibold ${
                isPositive
                  ? "text-emerald-700 dark:text-[#34d399]"
                  : "text-rose-700 dark:text-[#f87171]"
              }`}
            >
              <span aria-hidden="true">{isPositive ? "↗" : "↘"}</span>
              <span>{formatPercentage(changePercent)}</span>
            </div>
            {formattedDelta && (
              <div className="text-[10px] text-slate-500 dark:text-zinc-400">
                {formattedDelta}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={isPendingRemove}
            onClick={(e) => {
              e.stopPropagation();
              onToggleWatchlist?.(stock.symbol);
            }}
            aria-label={`Hapus ${stock.symbol} dari watchlist`}
            title="Hapus dari Watchlist"
            className="w-9 h-9 flex items-center justify-center rounded-xl border border-slate-200 dark:border-white/[0.1] text-slate-500 hover:text-rose-700 hover:border-rose-300 hover:bg-rose-50 dark:text-zinc-400 dark:hover:text-[#f87171] dark:hover:border-rose-500/40 dark:hover:bg-[#2a0e12] transition-colors cursor-pointer disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
          >
            {isPendingRemove ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Grafik Intraday */}
      <div
        onClick={() => onSelectStock?.(stock.symbol)}
        className="rounded-xl border border-slate-200/80 dark:border-white/[0.06] bg-slate-50/60 dark:bg-[#080a0f] overflow-hidden cursor-pointer"
      >
        <WatchlistMiniChart
          data={activeCandles}
          fallbackPrice={currentPrice}
          positive={isPositive}
        />
      </div>

      {/* 6 Metrik Fundamental & Perdagangan (termasuk PE & PBV sesuai FR-WCH-003) */}
      <div className="grid grid-cols-3 gap-x-3 gap-y-2.5 pt-2.5 border-t border-slate-100 dark:border-white/[0.06]">
        <div>
          <div className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
            PER
          </div>
          <div className="font-mono tabular-nums font-bold text-xs text-slate-900 dark:text-white mt-0.5">
            {formatRatioMultiple(peRatio)}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
            PBV
          </div>
          <div className="font-mono tabular-nums font-bold text-xs text-slate-900 dark:text-white mt-0.5">
            {formatRatioMultiple(pbvRatio)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
            Kap. Pasar
          </div>
          <div className="font-mono tabular-nums font-bold text-xs text-slate-900 dark:text-white truncate mt-0.5">
            {formatMarketCapIDR(marketCap)}
          </div>
        </div>

        <div>
          <div className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
            Volume
          </div>
          <div className="font-mono tabular-nums font-semibold text-xs text-slate-800 dark:text-zinc-200 truncate mt-0.5">
            {formatVolumeShares(volume24h)}
          </div>
        </div>
        <div>
          <div className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
            High
          </div>
          <div className="font-mono tabular-nums font-semibold text-xs text-emerald-700 dark:text-[#34d399] truncate mt-0.5">
            {formatPriceIDR(high24h)}
          </div>
        </div>
        <div className="text-right">
          <div className="text-[10px] font-semibold text-slate-500 dark:text-zinc-400 uppercase tracking-wider">
            Low
          </div>
          <div className="font-mono tabular-nums font-semibold text-xs text-rose-700 dark:text-[#f87171] truncate mt-0.5">
            {formatPriceIDR(low24h)}
          </div>
        </div>
      </div>

      {/* Footer Aksi Kartu (FR-WCH-005): Lihat Detail & Pilih untuk Komparasi */}
      <div className="grid grid-cols-2 gap-2 pt-2.5 border-t border-slate-100 dark:border-white/[0.06]">
        <button
          type="button"
          onClick={() => onToggleCompare?.(stock.symbol)}
          disabled={!isSelectedForCompare && compareLimitReached}
          aria-pressed={isSelectedForCompare}
          className={`h-9 px-2.5 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
            isSelectedForCompare
              ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
              : "bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-white/[0.1] hover:border-slate-300 dark:hover:border-white/25"
          }`}
        >
          {isSelectedForCompare ? (
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <GitCompareArrows className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>{isSelectedForCompare ? "Terpilih" : "Komparasi"}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectStock?.(stock.symbol)}
          className="h-9 px-2.5 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#12151e] hover:bg-slate-50 dark:hover:bg-white/[0.06] text-xs font-semibold text-slate-900 dark:text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
        >
          <span>Lihat Detail</span>
          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}
