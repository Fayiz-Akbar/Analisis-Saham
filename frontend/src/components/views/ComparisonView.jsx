import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  GitCompareArrows,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BAR_METRICS,
  COMPARE_RANGES,
  COMPARISON_METRICS,
  COMPARISON_PRESETS,
  METRIC_CATEGORIES,
  SERIES_PALETTE,
  buildGroundedInsights,
  formatCompactCurrency,
  formatIdrPrice,
  formatPct,
  getMetricLeader,
} from "./comparisonUtils";

function StockAvatar({ symbol, logoUrl }) {
  const [failed, setFailed] = useState(false);
  const src = logoUrl || `https://assets.stockbit.com/logos/companies/${symbol}.png`;

  if (failed) {
    return (
      <div className="w-7 h-7 rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-[10px] font-bold flex items-center justify-center shrink-0">
        {String(symbol || "").slice(0, 4)}
      </div>
    );
  }

  return (
    <div className="w-7 h-7 rounded-md bg-white border border-slate-200 dark:border-white/10 p-1 flex items-center justify-center shrink-0 overflow-hidden">
      <img
        src={src}
        alt={symbol}
        onError={() => setFailed(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
}

function CompareChartTooltip({ active, payload, label, stocks, isDarkMode }) {
  if (!active || !payload || payload.length === 0) return null;

  const dateText = (() => {
    if (!label) return "";
    const d = new Date(`${label}T00:00:00`);
    if (Number.isNaN(d.getTime())) return label;
    return d.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  })();

  const sorted = [...payload]
    .filter((entry) => entry.value !== null && entry.value !== undefined)
    .sort((a, b) => Number(b.value) - Number(a.value));

  return (
    <div className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#12151e] px-3 py-2.5 text-xs shadow-sm min-w-[190px]">
      <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 pb-1.5 mb-1.5 border-b border-slate-100 dark:border-white/[0.08]">
        {dateText}
      </p>
      <div className="space-y-1.5">
        {sorted.map((entry) => {
          const sym = entry.dataKey;
          const idx = stocks.findIndex((s) => s.symbol === sym);
          const color =
            SERIES_PALETTE[idx >= 0 ? idx % SERIES_PALETTE.length : 0][
              isDarkMode ? "dark" : "light"
            ];
          const priceVal = entry.payload?.[`${sym}_price`];
          const retNum = Number(entry.value);
          return (
            <div key={sym} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-0.5 shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="font-semibold text-slate-900 dark:text-white">{sym}</span>
              </div>
              <div className="text-right tabular-nums font-mono">
                <span
                  className={`font-semibold ${
                    retNum > 0
                      ? "text-emerald-600 dark:text-emerald-400"
                      : retNum < 0
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-slate-600 dark:text-slate-300"
                  }`}
                >
                  {formatPct(retNum, { signed: true })}
                </span>
                {priceVal ? (
                  <span className="ml-2 text-[10px] text-slate-400">
                    {formatIdrPrice(priceVal)}
                  </span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ComparisonView({
  initialSymbols = [],
  onSymbolsChange,
  onSelectStock,
  isDarkMode = true,
}) {
  const normalizedInitial = useMemo(() => {
    const cleaned = (Array.isArray(initialSymbols) ? initialSymbols : [])
      .map((s) => String(s || "").trim().toUpperCase())
      .filter(Boolean)
      .slice(0, 4);
    return cleaned.length >= 2 ? cleaned : cleaned.length === 1 ? [cleaned[0], cleaned[0] === "BBCA" ? "BBRI" : "BBCA"] : ["BBCA", "BBRI", "BMRI"];
  }, [initialSymbols]);

  const [selectedSymbols, setSelectedSymbols] = useState(normalizedInitial);
  const [prevInitialKey, setPrevInitialKey] = useState(normalizedInitial.join(","));
  const [range, setRange] = useState("1y");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeBarMetricId, setActiveBarMetricId] = useState("roe");
  const [highlightLeaders, setHighlightLeaders] = useState(true);

  // Data state dari GET /api/stocks/compare
  const [compareData, setCompareData] = useState(null);
  const [loadedRequestKey, setLoadedRequestKey] = useState("");
  const [error, setError] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  // Picker state (+ Tambah Emiten)
  const [catalog, setCatalog] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pickerRef = useRef(null);

  // Sinkronkan ketika initialSymbols berubah dari Screener / Stock Detail / URL PopState tanpa setState di effect
  const initialKey = normalizedInitial.join(",");
  if (initialKey !== prevInitialKey) {
    setPrevInitialKey(initialKey);
    if (selectedSymbols.join(",") !== initialKey) {
      setSelectedSymbols(normalizedInitial);
    }
  }

  // Tutup dropdown picker saat klik di luar
  useEffect(() => {
    function handleOutside(e) {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setPickerOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Muat katalog IDX80 sekali untuk pencarian cepat
  useEffect(() => {
    let active = true;
    fetch("http://localhost:5000/api/stocks?limit=80")
      .then((res) => res.json())
      .then((json) => {
        if (active && json?.success && Array.isArray(json.data)) {
          setCatalog(json.data);
        }
      })
      .catch(() => {
        // Abaikan jika gagal memuat katalog autocomplete
      });
    return () => {
      active = false;
    };
  }, []);

  // Muat data komparasi aktual dari backend
  const symbolsKey = selectedSymbols.join(",");
  const requestKey = `${symbolsKey}|${range}|${reloadNonce}`;
  const isLoading = Boolean(symbolsKey) && loadedRequestKey !== requestKey;

  useEffect(() => {
    if (!symbolsKey) return undefined;
    let active = true;

    fetch(
      `http://localhost:5000/api/stocks/compare?symbols=${encodeURIComponent(symbolsKey)}&range=${encodeURIComponent(range)}`
    )
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        if (!json?.success || !json?.data) {
          setError(json?.message || "Gagal memuat data perbandingan saham.");
        } else {
          setError(null);
          setCompareData(json.data);
        }
      })
      .catch(() => {
        if (active) {
          setError("Tidak dapat terhubung ke server backend untuk memuat komparasi.");
        }
      })
      .finally(() => {
        if (active) setLoadedRequestKey(requestKey);
      });

    return () => {
      active = false;
    };
  }, [symbolsKey, range, requestKey]);

  const updateSymbols = (nextList) => {
    const cleaned = Array.from(
      new Set(nextList.map((s) => String(s || "").trim().toUpperCase()).filter(Boolean))
    ).slice(0, 4);
    if (cleaned.length === 0) return;
    setSelectedSymbols(cleaned);
    if (onSymbolsChange) onSymbolsChange(cleaned);
  };

  const handleAddSymbol = (symbol) => {
    const sym = String(symbol || "").trim().toUpperCase();
    if (!sym || selectedSymbols.includes(sym) || selectedSymbols.length >= 4) return;
    updateSymbols([...selectedSymbols, sym]);
    setSearchQuery("");
    setPickerOpen(false);
  };

  const handleRemoveSymbol = (symbol) => {
    if (selectedSymbols.length <= 2) return;
    updateSymbols(selectedSymbols.filter((s) => s !== symbol));
  };

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const unselected = catalog.filter((item) => !selectedSymbols.includes(item.symbol));
    if (!q) return unselected.slice(0, 12);
    return unselected
      .filter(
        (item) =>
          item.symbol.toLowerCase().includes(q) ||
          String(item.companyName || "").toLowerCase().includes(q) ||
          String(item.sector || "").toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [catalog, searchQuery, selectedSymbols]);

  const stocks = useMemo(() => compareData?.stocks || [], [compareData]);
  const chartSeries = useMemo(() => compareData?.chartSeries || [], [compareData]);
  const suggestedPeers = useMemo(() => compareData?.suggestedPeers || [], [compareData]);

  const activeBarMetric = useMemo(
    () => BAR_METRICS.find((m) => m.id === activeBarMetricId) || BAR_METRICS[0],
    [activeBarMetricId]
  );

  const visibleMetrics = useMemo(
    () =>
      activeCategory === "all"
        ? COMPARISON_METRICS
        : COMPARISON_METRICS.filter((m) => m.group === activeCategory),
    [activeCategory]
  );

  const activeRangeLabel =
    COMPARE_RANGES.find((r) => r.id === range)?.label || range.toUpperCase();

  const insights = useMemo(
    () => buildGroundedInsights(stocks, activeRangeLabel),
    [stocks, activeRangeLabel]
  );

  // Hitung lebar proporsional bar chart untuk metrik aktif
  const barChartRows = useMemo(() => {
    const vals = stocks.map((s) => {
      const raw = activeBarMetric.extract(s);
      const n = raw === null || raw === undefined ? null : Number(raw);
      return Number.isFinite(n) ? n : null;
    });
    const absMax = Math.max(...vals.filter((v) => v !== null).map((v) => Math.abs(v)), 0.01);
    const leader = getMetricLeader(stocks, activeBarMetric);

    return stocks.map((stock, idx) => {
      const val = vals[idx];
      const pctWidth = val === null ? 0 : Math.max(4, Math.min(100, (Math.abs(val) / absMax) * 100));
      return {
        stock,
        val,
        formatted: activeBarMetric.format(val, stock),
        pctWidth,
        isLeader: leader === stock.symbol,
        palette: SERIES_PALETTE[idx % SERIES_PALETTE.length],
      };
    });
  }, [stocks, activeBarMetric]);

  const formatAxisDate = (iso) => {
    if (!iso) return "";
    const d = new Date(`${iso}T00:00:00`);
    if (Number.isNaN(d.getTime())) return iso;
    if (range === "3y" || range === "5y") {
      return d.toLocaleDateString("id-ID", { month: "short", year: "2-digit" });
    }
    return d.toLocaleDateString("id-ID", { day: "2-digit", month: "short" });
  };

  return (
    <div className="space-y-6">
      {/* ========================================================
          1. WORKSPACE SELECTOR BAR (2-4 EMITEN) & PRESET SEKTOR
          ======================================================== */}
      <div className="pb-5 border-b border-slate-200 dark:border-white/[0.08] space-y-3.5">
        {/* Preset Sektor Cepat */}
        <div className="flex flex-wrap items-center gap-1.5">
          {COMPARISON_PRESETS.map((preset) => {
            const isCurrent = preset.symbols.join(",") === symbolsKey;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => updateSymbols(preset.symbols)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  isCurrent
                    ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                    : "bg-white dark:bg-[#0c0e14] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Bar Chip Emiten Terpilih + Tombol Tambah Emiten */}
        <div className="flex flex-wrap items-center gap-2.5">
          {selectedSymbols.map((sym, idx) => {
            const st = stocks.find((item) => item.symbol === sym);
            const seriesColor = SERIES_PALETTE[idx % SERIES_PALETTE.length];
            const accentHex = isDarkMode ? seriesColor.dark : seriesColor.light;
            return (
              <div
                key={sym}
                className="flex items-center gap-2.5 pl-2.5 pr-2 py-1.5 rounded-lg bg-white dark:bg-[#0c0e14] border border-slate-200 dark:border-white/[0.1]"
                style={{ borderLeftWidth: "3px", borderLeftColor: accentHex }}
              >
                <button
                  type="button"
                  onClick={() => onSelectStock?.(sym)}
                  className="flex items-center gap-2 text-left cursor-pointer group"
                  title={`Buka analisis detail ${sym}`}
                >
                  <StockAvatar symbol={sym} logoUrl={st?.logoUrl} />
                  <div className="leading-tight">
                    <span className="text-xs font-bold text-slate-950 dark:text-white group-hover:underline">
                      {sym}
                    </span>
                    <span className="block text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {st?.price?.current ? formatIdrPrice(st.price.current) : "Memuat..."}
                    </span>
                  </div>
                </button>

                {selectedSymbols.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveSymbol(sym)}
                    aria-label={`Hapus ${sym} dari perbandingan`}
                    className="w-6 h-6 rounded-md hover:bg-slate-100 dark:hover:bg-white/[0.08] flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            );
          })}

          {/* Dropdown Tambah Emiten (Maksimal 4) */}
          {selectedSymbols.length < 4 && (
            <div ref={pickerRef} className="relative">
              <button
                type="button"
                onClick={() => setPickerOpen((prev) => !prev)}
                className="h-[42px] px-3.5 rounded-lg border border-dashed border-slate-300 dark:border-white/20 hover:border-slate-500 dark:hover:border-white/40 bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Emiten ({selectedSymbols.length}/4)</span>
              </button>

              {pickerOpen && (
                <div className="absolute left-0 mt-2 w-[min(20rem,calc(100vw-32px))] rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11141c] shadow-lg z-40 overflow-hidden">
                  <div className="p-2.5 border-b border-slate-100 dark:border-white/[0.08] flex items-center gap-2">
                    <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && searchQuery.trim().length >= 3) {
                          const topMatch = filteredCatalog[0]?.symbol || searchQuery.trim().toUpperCase();
                          handleAddSymbol(topMatch);
                        }
                      }}
                      placeholder="Cari kode atau nama emiten (mis. BBNI)..."
                      autoFocus
                      className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                    />
                  </div>

                  <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {filteredCatalog.map((item) => (
                      <button
                        key={item.symbol}
                        type="button"
                        onClick={() => handleAddSymbol(item.symbol)}
                        className="w-full px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-white/[0.05] flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {item.symbol}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {item.companyName}
                          </p>
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0">{item.sector}</span>
                      </button>
                    ))}

                    {filteredCatalog.length === 0 && searchQuery.trim().length >= 3 && (
                      <button
                        type="button"
                        onClick={() => handleAddSymbol(searchQuery.trim().toUpperCase())}
                        className="w-full px-3 py-2.5 text-left hover:bg-slate-50 dark:hover:bg-white/[0.05] text-xs font-semibold text-slate-900 dark:text-white cursor-pointer"
                      >
                        Tambahkan ticker &ldquo;{searchQuery.trim().toUpperCase()}&rdquo; (on-demand BEI)
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Saran Emiten Satu Sektor (jika tersedia dan slot < 4) */}
        {suggestedPeers.length > 0 && selectedSymbols.length < 4 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400 mr-1">
              Sektor {stocks[0]?.sector}:
            </span>
            {suggestedPeers.slice(0, 5).map((peer) => (
              <button
                key={peer.symbol}
                type="button"
                onClick={() => handleAddSymbol(peer.symbol)}
                className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.03] hover:bg-slate-100 dark:hover:bg-white/[0.08] text-slate-700 dark:text-slate-300 font-medium cursor-pointer transition-colors"
              >
                + {peer.symbol}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* State Error */}
      {error && (
        <div className="rounded-xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-[#0c0e14] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-950 dark:text-white">
              Gagal Memuat Data Perbandingan
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{error}</p>
          </div>
          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            className="h-9 px-3.5 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Muat Ulang</span>
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {isLoading && stocks.length === 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 h-[340px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
            <div className="lg:col-span-4 h-[340px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
          </div>
          <div className="h-[360px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
        </div>
      ) : (
        stocks.length > 0 && (
          <>
            {/* ========================================================
                2. BARIS VISUAL: PERFORMA HISTORIS (%) + BAR KOMPARASI RASIO
                ======================================================== */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Kiri (8 kolom): Grafik Performa Relatif Ternormalisasi (%) */}
              <div className="lg:col-span-8 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                      Performa Historis Relatif (%)
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Dinormalisasi dari 0% pada awal periode {activeRangeLabel} untuk perbandingan objektif.
                    </p>
                  </div>

                  <div className="flex items-center gap-1 bg-slate-100 dark:bg-white/[0.04] p-1 rounded-lg border border-slate-200/70 dark:border-white/[0.06] self-start">
                    {COMPARE_RANGES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setRange(r.id)}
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

                {/* Legenda Seri & Return Periode */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                  {stocks.map((st, idx) => {
                    const color =
                      SERIES_PALETTE[idx % SERIES_PALETTE.length][isDarkMode ? "dark" : "light"];
                    const ret = st.performance?.periodReturn;
                    return (
                      <div key={st.symbol} className="flex items-center gap-2">
                        <span
                          className="w-3.5 h-0.5 shrink-0"
                          style={{ backgroundColor: color }}
                        />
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

                {/* Line Chart Recharts */}
                <div className={`w-full h-[260px] sm:h-[290px] ${isLoading ? "opacity-60" : ""}`}>
                  {chartSeries.length > 1 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={chartSeries}
                        margin={{ top: 8, right: 12, left: 0, bottom: 4 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke={isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.07)"}
                        />
                        <XAxis
                          dataKey="date"
                          tickFormatter={formatAxisDate}
                          minTickGap={34}
                          tick={{
                            fontSize: 11,
                            fill: isDarkMode ? "#94a3b8" : "#64748b",
                          }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          orientation="right"
                          width={54}
                          tickFormatter={(v) => `${v > 0 ? "+" : ""}${Number(v).toFixed(0)}%`}
                          tick={{
                            fontSize: 11,
                            fill: isDarkMode ? "#94a3b8" : "#64748b",
                          }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <ReferenceLine
                          y={0}
                          stroke={isDarkMode ? "rgba(255,255,255,0.22)" : "rgba(15,23,42,0.22)"}
                          strokeDasharray="4 4"
                        />
                        <Tooltip
                          content={
                            <CompareChartTooltip stocks={stocks} isDarkMode={isDarkMode} />
                          }
                        />
                        {stocks.map((st, idx) => (
                          <Line
                            key={st.symbol}
                            type="monotone"
                            dataKey={st.symbol}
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
                      Data historis tidak mencukupi untuk rentang ini.
                    </div>
                  )}
                </div>
              </div>

              {/* Kanan (4 kolom): Perbandingan Visual Batang Proporsional per Metrik */}
              <div className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-4 sm:p-5 flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                      Komparasi Rasio Visual
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {activeBarMetric.note}
                    </p>
                  </div>

                  {/* Pilihan Metrik Bar */}
                  <div className="flex flex-wrap gap-1.5">
                    {BAR_METRICS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setActiveBarMetricId(m.id)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                          activeBarMetricId === m.id
                            ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                            : "bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20"
                        }`}
                      >
                        {m.label.replace(/\s*\(.*?\)/g, "")}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Batang Proporsional */}
                <div className="space-y-4 my-auto py-2">
                  {barChartRows.map((row) => (
                    <div key={row.stock.symbol} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-bold text-slate-950 dark:text-white">
                            {row.stock.symbol}
                          </span>
                          {row.isLeader && highlightLeaders && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200">
                              Unggul
                            </span>
                          )}
                        </div>
                        <span
                          className={`font-mono tabular-nums font-semibold ${
                            row.val === null
                              ? "text-slate-400"
                              : row.isLeader && highlightLeaders
                                ? "text-slate-950 dark:text-white"
                                : "text-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {row.formatted}
                        </span>
                      </div>

                      <div className="h-2.5 w-full rounded-sm bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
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

                <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] text-[11px] text-slate-500 dark:text-slate-400">
                  Sumber: Laporan audit & statistik aktual IDX ({stocks[0]?.fundamentals?.financialPeriod || "FY Audit"}).
                </div>
              </div>
            </div>

            {/* ========================================================
                3. TABEL MATRIKS PERBANDINGAN LENGKAP (7 KATEGORI PRD)
                ======================================================== */}
            <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden">
              <div className="px-4 sm:px-5 py-4 border-b border-slate-200 dark:border-white/[0.08] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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
                    onChange={(e) => setHighlightLeaders(e.target.checked)}
                    className="rounded border-slate-300 dark:border-white/20 accent-slate-900 dark:accent-white cursor-pointer"
                  />
                  <span>Sorot angka unggul per baris</span>
                </label>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[640px]">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-white/[0.08]">
                      <th className="sticky left-0 z-10 bg-white dark:bg-[#0c0e14] py-3.5 pl-4 sm:pl-5 pr-4 text-xs font-semibold text-slate-500 dark:text-slate-400 w-[230px]">
                        Indikator
                      </th>
                      {stocks.map((st, idx) => {
                        const color =
                          SERIES_PALETTE[idx % SERIES_PALETTE.length][
                            isDarkMode ? "dark" : "light"
                          ];
                        return (
                          <th key={st.symbol} className="py-3.5 px-4 text-right align-top">
                            <button
                              type="button"
                              onClick={() => onSelectStock?.(st.symbol)}
                              className="inline-flex flex-col items-end gap-0.5 group cursor-pointer"
                            >
                              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-950 dark:text-white group-hover:underline">
                                <span
                                  className="w-2.5 h-0.5 shrink-0"
                                  style={{ backgroundColor: color }}
                                />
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
                      return (
                        <tr
                          key={metric.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                        >
                          <td className="sticky left-0 z-10 bg-white dark:bg-[#0c0e14] py-3 pl-4 sm:pl-5 pr-4">
                            <p className="font-medium text-slate-900 dark:text-slate-100">
                              {metric.label}
                            </p>
                            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5 hidden sm:block">
                              {metric.note}
                            </p>
                          </td>

                          {stocks.map((st) => {
                            const raw = metric.extract(st);
                            const formatted = metric.format(raw, st);
                            const isLeader = leaderSym === st.symbol;
                            const numVal = raw === null || raw === undefined ? null : Number(raw);

                            let valueTone = "text-slate-700 dark:text-slate-300";
                            if (formatted === "-") {
                              valueTone = "text-slate-400 dark:text-slate-600";
                            } else if (metric.isSignedDelta && numVal !== null) {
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
            </div>

            {/* ========================================================
                4. RINGKASAN PERBANDINGAN FAKTUAL (GROUNDED SUMMARY)
                ======================================================== */}
            {insights.length > 0 && (
              <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <GitCompareArrows className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                    <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                      Ringkasan Perbandingan Faktual ({stocks.map((s) => s.symbol).join(" vs ")})
                    </h2>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Disusun otomatis dari data aktual — bukan rekomendasi beli/jual
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {insights.map((item) => (
                    <div
                      key={item.category}
                      className="rounded-lg border border-slate-100 dark:border-white/[0.06] bg-slate-50/60 dark:bg-white/[0.02] p-3.5 space-y-1"
                    >
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {item.category}
                      </p>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-slate-800 dark:text-slate-200">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Strip Skala Keuangan Singkat */}
                <div className="pt-2 border-t border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] text-slate-500 dark:text-slate-400">
                  {stocks.map((st) => (
                    <span key={st.symbol} className="font-mono tabular-nums">
                      <strong className="text-slate-800 dark:text-slate-200">{st.symbol}</strong>{" "}
                      Cap {formatCompactCurrency(st.fundamentals?.marketCap, "IDR")}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </>
        )
      )}
    </div>
  );
}
