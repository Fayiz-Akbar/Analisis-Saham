import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
} from "recharts";
import { createChart, CandlestickSeries, ColorType } from "lightweight-charts";
import { TrendingUp, CandlestickChart as CandlestickIcon, BarChart3 } from "lucide-react";
import {
  SERIES_PALETTE,
  COMPARE_RANGES,
  formatIdrPrice,
  formatPct,
  formatVolume,
} from "./comparisonUtils";

const CHART_MODES = [
  { id: "line", label: "Historical Price", hint: "Line Chart", icon: TrendingUp },
  { id: "candlestick", label: "Candlestick", hint: "OHLC", icon: CandlestickIcon },
  { id: "volume", label: "Trading Volume", hint: "Bar Chart", icon: BarChart3 },
];

const formatDateLabel = (iso, range) => {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  if (range === "3y" || range === "5y") {
    return d.toLocaleDateString("id-ID", { month: "short", year: "2-digit" });
  }
  return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
};

function LineChartTooltip({ active, payload, label, stocks, isDarkMode, lineUnit }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload || {};

  return (
    <div className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11141c] px-3 py-2.5 shadow-md text-xs min-w-[200px]">
      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mb-2 pb-1.5 border-b border-slate-100 dark:border-white/[0.08]">
        {label}
      </p>
      <div className="space-y-1.5">
        {stocks.map((st, idx) => {
          const retVal = row[st.symbol];
          const priceVal = row[`${st.symbol}_price`];
          const color =
            SERIES_PALETTE[idx % SERIES_PALETTE.length][isDarkMode ? "dark" : "light"];
          return (
            <div key={st.symbol} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-0.5 shrink-0" style={{ backgroundColor: color }} />
                <span className="font-semibold text-slate-900 dark:text-white">{st.symbol}</span>
              </div>
              <div className="text-right font-mono tabular-nums">
                {lineUnit === "pct" ? (
                  <>
                    <span
                      className={`font-semibold ${
                        retVal > 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : retVal < 0
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {formatPct(retVal, { signed: true })}
                    </span>
                    {priceVal ? (
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 ml-1.5">
                        {formatIdrPrice(priceVal)}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <>
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {formatIdrPrice(priceVal)}
                    </span>
                    {retVal !== null && retVal !== undefined ? (
                      <span
                        className={`text-[11px] ml-1.5 ${
                          retVal > 0
                            ? "text-emerald-600 dark:text-emerald-400"
                            : retVal < 0
                              ? "text-rose-600 dark:text-rose-400"
                              : "text-slate-400"
                        }`}
                      >
                        ({formatPct(retVal, { signed: true })})
                      </span>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function VolumeBarTooltip({ active, payload, label, visibleStocks, allStocks, isDarkMode }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload || {};

  return (
    <div className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11141c] px-3 py-2.5 shadow-md text-xs min-w-[190px]">
      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 mb-2 pb-1.5 border-b border-slate-100 dark:border-white/[0.08]">
        {label}
      </p>
      <div className="space-y-1.5">
        {visibleStocks.map((st) => {
          const origIdx = allStocks.findIndex((s) => s.symbol === st.symbol);
          const color =
            SERIES_PALETTE[Math.max(0, origIdx) % SERIES_PALETTE.length][
              isDarkMode ? "dark" : "light"
            ];
          const vol = row[`${st.symbol}_volume`];
          return (
            <div key={st.symbol} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2 rounded-[1px] shrink-0" style={{ backgroundColor: color }} />
                <span className="font-semibold text-slate-900 dark:text-white">{st.symbol}</span>
              </div>
              <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-100">
                {formatVolume(vol)} lbr
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OhlcCandlestickCanvas({ candles, isDarkMode, onHoverCandle }) {
  const containerRef = useRef(null);
  const hoverCbRef = useRef(onHoverCandle);

  useEffect(() => {
    hoverCbRef.current = onHoverCandle;
  }, [onHoverCandle]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || !Array.isArray(candles) || candles.length === 0) return undefined;

    const chart = createChart(el, {
      layout: {
        background: { type: ColorType.Solid, color: "transparent" },
        textColor: isDarkMode ? "#94a3b8" : "#64748b",
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { visible: false },
        horzLines: {
          color: isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.06)",
        },
      },
      rightPriceScale: {
        borderVisible: false,
      },
      timeScale: {
        borderVisible: false,
        timeVisible: false,
      },
      crosshair: {
        vertLine: {
          color: isDarkMode ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.22)",
          labelBackgroundColor: isDarkMode ? "#1e293b" : "#0f172a",
        },
        horzLine: {
          color: isDarkMode ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.22)",
          labelBackgroundColor: isDarkMode ? "#1e293b" : "#0f172a",
        },
      },
      width: el.clientWidth,
      height: el.clientHeight || 300,
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: isDarkMode ? "#34d399" : "#15803d",
      downColor: isDarkMode ? "#fb7185" : "#e11d48",
      borderUpColor: isDarkMode ? "#34d399" : "#15803d",
      borderDownColor: isDarkMode ? "#fb7185" : "#e11d48",
      wickUpColor: isDarkMode ? "#34d399" : "#15803d",
      wickDownColor: isDarkMode ? "#fb7185" : "#e11d48",
    });

    const byDate = new Map();
    const formatted = candles.map((c) => {
      byDate.set(c.date, c);
      return {
        time: c.date,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      };
    });

    candleSeries.setData(formatted);
    chart.timeScale().fitContent();

    chart.subscribeCrosshairMove((param) => {
      if (!param || !param.time) {
        hoverCbRef.current?.(null);
        return;
      }
      const key =
        typeof param.time === "string"
          ? param.time
          : `${param.time.year}-${String(param.time.month).padStart(2, "0")}-${String(
              param.time.day
            ).padStart(2, "0")}`;
      hoverCbRef.current?.(byDate.get(key) || null);
    });

    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect && rect.width > 0) {
        chart.applyOptions({ width: Math.floor(rect.width), height: Math.floor(rect.height) });
      }
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      chart.remove();
    };
  }, [candles, isDarkMode]);

  return <div ref={containerRef} className="w-full h-[300px] sm:h-[320px]" />;
}

export default function ComparisonChartsPanel({
  stocks = [],
  chartSeries = [],
  range = "1y",
  onRangeChange,
  isDarkMode = false,
  isLoading = false,
}) {
  const [chartMode, setChartMode] = useState("line"); // "line" | "candlestick" | "volume"
  const [lineUnit, setLineUnit] = useState("pct"); // "pct" | "price"
  const [selectedCandleSym, setSelectedCandleSym] = useState(null);
  const [volumeFilter, setVolumeFilter] = useState("all"); // "all" | symbol
  const [hoveredCandle, setHoveredCandle] = useState(null);

  const activeCandleStock = useMemo(() => {
    if (stocks.length === 0) return null;
    const found = stocks.find((s) => s.symbol === selectedCandleSym);
    return found || stocks[0];
  }, [stocks, selectedCandleSym]);

  const activeVolumeFilter = useMemo(() => {
    if (volumeFilter === "all") return "all";
    return stocks.some((s) => s.symbol === volumeFilter) ? volumeFilter : "all";
  }, [stocks, volumeFilter]);

  const visibleVolumeStocks = useMemo(() => {
    if (activeVolumeFilter === "all") return stocks;
    return stocks.filter((s) => s.symbol === activeVolumeFilter);
  }, [stocks, activeVolumeFilter]);

  const activeCandles = useMemo(() => activeCandleStock?.ohlcv || [], [activeCandleStock]);
  const displayCandle = hoveredCandle || activeCandles[activeCandles.length - 1] || null;

  const activeRangeLabel =
    COMPARE_RANGES.find((r) => r.id === range)?.label || range.toUpperCase();

  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden">
      {/* Header Bar: Chart Mode Tabs (Kiri) + Timeframe Switcher (Kanan) */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CHART_MODES.map((mode) => {
            const Icon = mode.icon;
            const active = chartMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => {
                  setChartMode(mode.id);
                  setHoveredCandle(null);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-950 dark:hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{mode.label}</span>
              </button>
            );
          })}
        </div>

        {/* Timeframe Segmented Control */}
        <div className="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.04] p-1 rounded-lg border border-slate-200/70 dark:border-white/[0.06] self-start md:self-auto">
          {COMPARE_RANGES.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => onRangeChange?.(r.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                range === r.id
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sub-Control Bar per Chart Mode */}
      <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-white/[0.06] bg-slate-50/60 dark:bg-white/[0.015] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
        {chartMode === "line" && (
          <>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              {stocks.map((st, idx) => {
                const color =
                  SERIES_PALETTE[idx % SERIES_PALETTE.length][isDarkMode ? "dark" : "light"];
                const ret = st.performance?.periodReturn;
                return (
                  <div key={st.symbol} className="flex items-center gap-2">
                    <span className="w-3.5 h-0.5 shrink-0" style={{ backgroundColor: color }} />
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {st.symbol}
                    </span>
                    <span
                      className={`font-mono tabular-nums font-semibold ${
                        ret > 0
                          ? "text-emerald-600 dark:text-emerald-400"
                          : ret < 0
                            ? "text-rose-600 dark:text-rose-400"
                            : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {formatPct(ret, { signed: true })}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-0.5 self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => setLineUnit("pct")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  lineUnit === "pct"
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Relatif (%)
              </button>
              <button
                type="button"
                onClick={() => setLineUnit("price")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  lineUnit === "price"
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                }`}
              >
                Harga (Rp)
              </button>
            </div>
          </>
        )}

        {chartMode === "candlestick" && (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              {stocks.map((st, idx) => {
                const isSelected = activeCandleStock?.symbol === st.symbol;
                const accent =
                  SERIES_PALETTE[idx % SERIES_PALETTE.length][isDarkMode ? "dark" : "light"];
                return (
                  <button
                    key={st.symbol}
                    type="button"
                    onClick={() => {
                      setSelectedCandleSym(st.symbol);
                      setHoveredCandle(null);
                    }}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                        : "bg-white dark:bg-[#0c0e14] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300"
                    }`}
                  >
                    <span className="w-2 h-0.5 shrink-0" style={{ backgroundColor: accent }} />
                    <span>{st.symbol}</span>
                  </button>
                );
              })}
            </div>

            {displayCandle && (
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 font-mono tabular-nums text-[11px]">
                <span className="text-slate-500 dark:text-slate-400">{displayCandle.date}</span>
                <span>
                  <span className="text-slate-400 mr-1">O</span>
                  <strong className="text-slate-900 dark:text-white">
                    {formatIdrPrice(displayCandle.open)}
                  </strong>
                </span>
                <span>
                  <span className="text-slate-400 mr-1">H</span>
                  <strong className="text-emerald-600 dark:text-emerald-400">
                    {formatIdrPrice(displayCandle.high)}
                  </strong>
                </span>
                <span>
                  <span className="text-slate-400 mr-1">L</span>
                  <strong className="text-rose-600 dark:text-rose-400">
                    {formatIdrPrice(displayCandle.low)}
                  </strong>
                </span>
                <span>
                  <span className="text-slate-400 mr-1">C</span>
                  <strong className="text-slate-900 dark:text-white">
                    {formatIdrPrice(displayCandle.close)}
                  </strong>
                </span>
                <span>
                  <span className="text-slate-400 mr-1">Vol</span>
                  <strong className="text-slate-700 dark:text-slate-300">
                    {formatVolume(displayCandle.volume)}
                  </strong>
                </span>
              </div>
            )}
          </>
        )}

        {chartMode === "volume" && (
          <>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setVolumeFilter("all")}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                  activeVolumeFilter === "all"
                    ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                    : "bg-white dark:bg-[#0c0e14] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]"
                }`}
              >
                Semua Emiten
              </button>
              {stocks.map((st, idx) => {
                const isSelected = activeVolumeFilter === st.symbol;
                const color =
                  SERIES_PALETTE[idx % SERIES_PALETTE.length][isDarkMode ? "dark" : "light"];
                return (
                  <button
                    key={st.symbol}
                    type="button"
                    onClick={() => setVolumeFilter(st.symbol)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                        : "bg-white dark:bg-[#0c0e14] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08]"
                    }`}
                  >
                    <span className="w-2 h-2 rounded-[1px] shrink-0" style={{ backgroundColor: color }} />
                    <span>{st.symbol}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
              {visibleVolumeStocks.map((st) => (
                <span key={st.symbol}>
                  <strong className="text-slate-900 dark:text-white">{st.symbol}</strong> Avg{" "}
                  {formatVolume(st.price?.avgVolume)}
                </span>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Main Chart Canvas */}
      <div className={`p-4 sm:p-5 ${isLoading ? "opacity-60 transition-opacity" : ""}`}>
        {chartMode === "line" && (
          <div className="w-full h-[300px] sm:h-[320px]">
            {chartSeries.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartSeries} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.07)"}
                  />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(iso) => formatDateLabel(iso, range)}
                    minTickGap={38}
                    tick={{ fontSize: 11, fill: isDarkMode ? "#94a3b8" : "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    orientation="right"
                    width={lineUnit === "pct" ? 56 : 72}
                    tickFormatter={(v) =>
                      lineUnit === "pct"
                        ? `${v > 0 ? "+" : ""}${Number(v).toFixed(0)}%`
                        : Number(v).toLocaleString("id-ID")
                    }
                    tick={{ fontSize: 11, fill: isDarkMode ? "#94a3b8" : "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  {lineUnit === "pct" && (
                    <ReferenceLine
                      y={0}
                      stroke={isDarkMode ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.22)"}
                      strokeDasharray="4 4"
                    />
                  )}
                  <Tooltip
                    content={
                      <LineChartTooltip
                        stocks={stocks}
                        isDarkMode={isDarkMode}
                        lineUnit={lineUnit}
                      />
                    }
                  />
                  {stocks.map((st, idx) => (
                    <Line
                      key={st.symbol}
                      type="monotone"
                      dataKey={lineUnit === "pct" ? st.symbol : `${st.symbol}_price`}
                      stroke={
                        SERIES_PALETTE[idx % SERIES_PALETTE.length][
                          isDarkMode ? "dark" : "light"
                        ]
                      }
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 3.5, strokeWidth: 0 }}
                      connectNulls
                      isAnimationActive={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                Data historis tidak mencukupi untuk rentang {activeRangeLabel}.
              </div>
            )}
          </div>
        )}

        {chartMode === "candlestick" && (
          activeCandles.length > 1 ? (
            <OhlcCandlestickCanvas
              candles={activeCandles}
              isDarkMode={isDarkMode}
              onHoverCandle={setHoveredCandle}
            />
          ) : (
            <div className="h-[300px] sm:h-[320px] flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
              Data candlestick OHLC untuk {activeCandleStock?.symbol || "emiten"} belum tersedia.
            </div>
          )
        )}

        {chartMode === "volume" && (
          <div className="w-full h-[300px] sm:h-[320px]">
            {chartSeries.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartSeries} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.07)"}
                  />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(iso) => formatDateLabel(iso, range)}
                    minTickGap={38}
                    tick={{ fontSize: 11, fill: isDarkMode ? "#94a3b8" : "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    orientation="right"
                    width={64}
                    tickFormatter={(v) => formatVolume(v)}
                    tick={{ fontSize: 11, fill: isDarkMode ? "#94a3b8" : "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{
                      fill: isDarkMode ? "rgba(255,255,255,0.04)" : "rgba(15,23,42,0.04)",
                    }}
                    content={
                      <VolumeBarTooltip
                        visibleStocks={visibleVolumeStocks}
                        allStocks={stocks}
                        isDarkMode={isDarkMode}
                      />
                    }
                  />
                  {visibleVolumeStocks.map((st) => {
                    const origIdx = stocks.findIndex((s) => s.symbol === st.symbol);
                    const color =
                      SERIES_PALETTE[Math.max(0, origIdx) % SERIES_PALETTE.length][
                        isDarkMode ? "dark" : "light"
                      ];
                    return (
                      <Bar
                        key={st.symbol}
                        dataKey={`${st.symbol}_volume`}
                        fill={color}
                        fillOpacity={activeVolumeFilter === "all" ? 0.78 : 0.88}
                        radius={[2, 2, 0, 0]}
                        maxBarSize={14}
                        isAnimationActive={false}
                      />
                    );
                  })}
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                Data volume perdagangan belum tersedia untuk rentang {activeRangeLabel}.
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
