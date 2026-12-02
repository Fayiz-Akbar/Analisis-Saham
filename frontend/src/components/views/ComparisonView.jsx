import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Bookmark,
  Check,
  GitCompareArrows,
  HelpCircle,
  Plus,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useWatchlist } from "../../lib/watchlist";
import ComparisonChartsPanel from "./ComparisonChartsPanel";
import ComparisonStatsPanel from "./ComparisonStatsPanel";
import {
  COMPARE_RANGES,
  COMPARISON_METRICS,
  COMPARISON_PRESETS,
  METRIC_CATEGORIES,
  SERIES_PALETTE,
  buildGroundedInsights,
  computeComparisonScoreboard,
  formatCompactCurrency,
  formatIdrPrice,
  formatPct,
  formatRatioX,
  formatVolume,
  getMetricLeader,
} from "./comparisonUtils";

function StockAvatar({ symbol, logoUrl, size = "sm" }) {
  const [failed, setFailed] = useState(false);
  const src = logoUrl || `https://assets.stockbit.com/logos/companies/${symbol}.png`;
  const dims =
    size === "md"
      ? "w-8 h-8 text-[11px]"
      : size === "xs"
        ? "w-4 h-4 text-[7px] rounded"
        : "w-6 h-6 text-[9px]";

  if (failed) {
    return (
      <div
        className={`${dims} rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold flex items-center justify-center shrink-0`}
      >
        {String(symbol || "").slice(0, 4)}
      </div>
    );
  }

  return (
    <div
      className={`${dims} rounded-md bg-white border border-slate-200 dark:border-white/10 p-0.5 flex items-center justify-center shrink-0 overflow-hidden`}
    >
      <img
        src={src}
        alt={symbol}
        onError={() => setFailed(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
}

function MiniSparkline({ candles = [], periodReturn = null, isDarkMode = false }) {
  const gradId = useId();
  const closes = useMemo(
    () =>
      (Array.isArray(candles) ? candles : [])
        .map((c) => Number(c?.close))
        .filter((v) => Number.isFinite(v) && v > 0),
    [candles]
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
    return cleaned.length >= 2
      ? cleaned
      : cleaned.length === 1
        ? [cleaned[0], cleaned[0] === "BBCA" ? "BBRI" : "BBCA"]
        : ["BBCA", "BBRI", "BMRI"];
  }, [initialSymbols]);

  const { watchlistSymbols, toggleWatchlist } = useWatchlist();
  const [selectedSymbols, setSelectedSymbols] = useState(normalizedInitial);
  const [prevInitialKey, setPrevInitialKey] = useState(normalizedInitial.join(","));
  const [range, setRange] = useState("1y");
  const [activeCategory, setActiveCategory] = useState("all");
  const [highlightLeaders, setHighlightLeaders] = useState(true);
  const [validationMessage, setValidationMessage] = useState("");
  const [openTooltipId, setOpenTooltipId] = useState(null);
  const [showScoreDetail, setShowScoreDetail] = useState(false);

  const [compareData, setCompareData] = useState(null);
  const [loadedRequestKey, setLoadedRequestKey] = useState("");
  const [error, setError] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [catalog, setCatalog] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pickerRef = useRef(null);

  const [customOpen, setCustomOpen] = useState(false);
  const [customDraft, setCustomDraft] = useState([]);
  const [customSearch, setCustomSearch] = useState("");
  const [customValidation, setCustomValidation] = useState("");
  const customRef = useRef(null);

  // Sinkronkan ketika initialSymbols berubah dari Screener / Stock Detail / URL PopState
  const initialKey = normalizedInitial.join(",");
  if (initialKey !== prevInitialKey) {
    setPrevInitialKey(initialKey);
    if (selectedSymbols.join(",") !== initialKey) {
      setSelectedSymbols(normalizedInitial);
    }
  }

  useEffect(() => {
    function handleOutside(e) {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setPickerOpen(false);
      }
      if (customRef.current && !customRef.current.contains(e.target)) {
        setCustomOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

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

  const VALIDATION_RANGE_MSG = "Pilih minimal 2 dan maksimal 4 saham";

  const updateSymbols = (nextList) => {
    const cleaned = Array.from(
      new Set(nextList.map((s) => String(s || "").trim().toUpperCase()).filter(Boolean))
    );
    if (cleaned.length < 2 || cleaned.length > 4) {
      setValidationMessage(VALIDATION_RANGE_MSG);
      return;
    }
    setValidationMessage("");
    setSelectedSymbols(cleaned);
    if (onSymbolsChange) onSymbolsChange(cleaned);
  };

  const handleAddSymbol = (symbol) => {
    const sym = String(symbol || "").trim().toUpperCase();
    if (!sym || selectedSymbols.includes(sym)) return;
    if (selectedSymbols.length >= 4) {
      setValidationMessage(VALIDATION_RANGE_MSG);
      setPickerOpen(false);
      return;
    }
    // Batasi ketat pada emiten konstituen IDX80 jika katalog sudah dimuat
    if (catalog.length > 0 && !catalog.some((c) => c.symbol === sym)) {
      setValidationMessage(`Emiten ${sym} tidak terdaftar dalam indeks IDX80.`);
      return;
    }
    updateSymbols([...selectedSymbols, sym]);
    setSearchQuery("");
    setPickerOpen(false);
  };

  const handleRemoveSymbol = (symbol) => {
    if (selectedSymbols.length <= 2) {
      setValidationMessage(VALIDATION_RANGE_MSG);
      return;
    }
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

  const filteredCustomCatalog = useMemo(() => {
    const q = customSearch.trim().toLowerCase();
    if (!q) return catalog.slice(0, 16);
    return catalog
      .filter(
        (item) =>
          item.symbol.toLowerCase().includes(q) ||
          String(item.companyName || "").toLowerCase().includes(q) ||
          String(item.sector || "").toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [catalog, customSearch]);

  const isPresetMatch = useMemo(
    () => COMPARISON_PRESETS.some((p) => p.symbols.join(",") === symbolsKey),
    [symbolsKey]
  );

  const handleOpenCustom = () => {
    setCustomOpen((prev) => {
      const next = !prev;
      if (next) {
        setCustomDraft(selectedSymbols);
        setCustomSearch("");
        setCustomValidation("");
      }
      return next;
    });
  };

  const handleToggleDraftSymbol = (symbol) => {
    const sym = String(symbol || "").trim().toUpperCase();
    if (!sym) return;
    if (customDraft.includes(sym)) {
      setCustomValidation("");
      setCustomDraft((prev) => prev.filter((s) => s !== sym));
      return;
    }
    if (customDraft.length >= 4) {
      setCustomValidation(VALIDATION_RANGE_MSG);
      return;
    }
    setCustomValidation("");
    setCustomDraft((prev) => [...prev, sym]);
  };

  const handleApplyCustom = () => {
    if (customDraft.length < 2 || customDraft.length > 4) {
      setCustomValidation(VALIDATION_RANGE_MSG);
      return;
    }
    setCustomValidation("");
    updateSymbols(customDraft);
    setCustomOpen(false);
    setCustomSearch("");
  };

  const stocks = useMemo(() => compareData?.stocks || [], [compareData]);
  const chartSeries = useMemo(() => compareData?.chartSeries || [], [compareData]);
  const suggestedPeers = useMemo(() => compareData?.suggestedPeers || [], [compareData]);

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

  const scoreboard = useMemo(() => computeComparisonScoreboard(stocks), [stocks]);

  const scoreboardGridCols =
    stocks.length === 4
      ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
      : stocks.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-3";

  const summaryGridCols =
    stocks.length === 4
      ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
      : stocks.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-3";

  return (
    <div className="space-y-5">
      {/* ========================================================
          1. BAR PEMILIH EMITEN (2–4) & PRESET SEKTOR + CUSTOM
          ======================================================== */}
      <div className="space-y-2.5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Kiri: Chip Emiten Terpilih + Tombol Tambah Emiten */}
          <div className="flex flex-wrap items-center gap-2">
            {selectedSymbols.map((sym, idx) => {
              const st = stocks.find((item) => item.symbol === sym);
              const seriesColor = SERIES_PALETTE[idx % SERIES_PALETTE.length];
              const accentHex = isDarkMode ? seriesColor.dark : seriesColor.light;
              return (
                <div
                  key={sym}
                  className="h-9 flex items-center gap-2 pl-2.5 pr-1.5 rounded-lg bg-white dark:bg-[#0c0e14] border border-slate-200 dark:border-white/[0.09]"
                  style={{ borderLeftWidth: "3px", borderLeftColor: accentHex }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectStock?.(sym)}
                    className="flex items-center gap-2 text-left cursor-pointer group"
                    title={`Buka analisis detail ${sym}`}
                  >
                    <StockAvatar symbol={sym} logoUrl={st?.logoUrl} size="sm" />
                    <span className="text-xs font-bold text-slate-950 dark:text-white group-hover:underline">
                      {sym}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemoveSymbol(sym)}
                    aria-label={`Hapus ${sym} dari perbandingan`}
                    className="w-6 h-6 rounded-md hover:bg-slate-100 dark:hover:bg-white/[0.08] flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}

            <div ref={pickerRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  if (selectedSymbols.length >= 4) {
                    setValidationMessage(VALIDATION_RANGE_MSG);
                    return;
                  }
                  setValidationMessage("");
                  setPickerOpen((prev) => !prev);
                }}
                className="h-9 px-3 rounded-lg border border-dashed border-slate-300 dark:border-white/20 hover:border-slate-500 dark:hover:border-white/40 bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Saham ({selectedSymbols.length}/4)</span>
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
                        if (e.key === "Enter" && filteredCatalog.length > 0) {
                          e.preventDefault();
                          handleAddSymbol(filteredCatalog[0].symbol);
                        }
                      }}
                      placeholder="Cari ticker atau nama emiten IDX80..."
                      className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                      autoFocus
                    />
                  </div>

                  <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {filteredCatalog.map((item) => (
                      <button
                        key={item.symbol}
                        type="button"
                        onClick={() => handleAddSymbol(item.symbol)}
                        className="w-full px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-white/[0.05] flex items-center justify-between gap-2.5 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <StockAvatar symbol={item.symbol} logoUrl={item.logoUrl} size="sm" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {item.symbol}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {item.companyName}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {item.sector}
                        </span>
                      </button>
                    ))}

                    {filteredCatalog.length === 0 && (
                      <div className="px-3 py-4 text-center text-xs text-slate-400 dark:text-slate-500">
                        Emiten tidak ditemukan dalam indeks IDX80.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Kanan: Preset Sektor Cepat + Custom */}
          <div className="flex flex-wrap items-center gap-1.5 xl:justify-end">
            {COMPARISON_PRESETS.map((preset) => {
              const isCurrent = preset.symbols.join(",") === symbolsKey && !customOpen;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setCustomOpen(false);
                    updateSymbols(preset.symbols);
                  }}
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

            {/* Tombol Custom Multi-Pilih (2–4 Emiten Bebas) */}
            <div ref={customRef} className="relative">
              <button
                type="button"
                onClick={handleOpenCustom}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  !isPresetMatch || customOpen
                    ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                    : "bg-white dark:bg-[#0c0e14] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20"
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span>Custom</span>
              </button>

              {customOpen && (
                <div className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-32px))] rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11141c] shadow-lg z-40 overflow-hidden">
                  {/* Header Draft Pilihan */}
                  <div className="p-3 border-b border-slate-100 dark:border-white/[0.08] space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        Pilih 2–4 Emiten ({customDraft.length}/4)
                      </span>
                      {customDraft.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setCustomDraft([])}
                          className="text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                        >
                          Kosongkan
                        </button>
                      )}
                    </div>

                    {customDraft.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {customDraft.map((sym) => {
                          const catMatch = catalog.find((c) => c.symbol === sym);
                          return (
                            <span
                              key={sym}
                              className="inline-flex items-center gap-1.5 pl-1.5 pr-1 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.08] text-[11px] font-bold text-slate-900 dark:text-white"
                            >
                              <StockAvatar
                                symbol={sym}
                                logoUrl={catMatch?.logoUrl}
                                size="xs"
                              />
                              <span>{sym}</span>
                              <button
                                type="button"
                                onClick={() => handleToggleDraftSymbol(sym)}
                                aria-label={`Hapus ${sym} dari pilihan custom`}
                                className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-white/15 text-slate-500 dark:text-slate-300 cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-400">
                        Cari dan klik 2 hingga 4 ticker di bawah.
                      </p>
                    )}
                  </div>

                  {/* Pencarian Ticker IDX80 */}
                  <div className="px-3 py-2 border-b border-slate-100 dark:border-white/[0.08] flex items-center gap-2">
                    <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <input
                      type="text"
                      value={customSearch}
                      onChange={(e) => setCustomSearch(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && filteredCustomCatalog.length > 0) {
                          e.preventDefault();
                          handleToggleDraftSymbol(filteredCustomCatalog[0].symbol);
                          setCustomSearch("");
                        }
                      }}
                      placeholder="Cari ticker atau nama emiten IDX80..."
                      className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                      autoFocus
                    />
                  </div>

                  {/* Daftar Emiten Multi-Select IDX80 */}
                  <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.06]">
                    {filteredCustomCatalog.map((item) => {
                      const checked = customDraft.includes(item.symbol);
                      const atLimit = !checked && customDraft.length >= 4;
                      return (
                        <button
                          key={item.symbol}
                          type="button"
                          onClick={() => handleToggleDraftSymbol(item.symbol)}
                          className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                            atLimit
                              ? "opacity-55 hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                              : "hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <StockAvatar symbol={item.symbol} logoUrl={item.logoUrl} size="sm" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-slate-900 dark:text-white">
                                {item.symbol}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                {item.companyName}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                              checked
                                ? "bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-950"
                                : "border-slate-300 dark:border-white/20"
                            }`}
                          >
                            {checked && <Check className="w-3 h-3" />}
                          </span>
                        </button>
                      );
                    })}

                    {filteredCustomCatalog.length === 0 && (
                      <div className="px-3 py-4 text-center text-xs text-slate-400 dark:text-slate-500">
                        Emiten tidak ditemukan dalam indeks IDX80.
                      </div>
                    )}
                  </div>

                  {/* Footer Bandingkan + Validasi */}
                  <div className="px-3 py-2.5 border-t border-slate-100 dark:border-white/[0.08] flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-white/[0.02]">
                    <span
                      className={`text-[11px] ${
                        customValidation
                          ? "text-rose-600 dark:text-rose-400 font-medium"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {customValidation ||
                        (customDraft.length < 2
                          ? "Pilih minimal 2 saham"
                          : `${customDraft.length} emiten siap dibandingkan`)}
                    </span>
                    <button
                      type="button"
                      onClick={handleApplyCustom}
                      className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-950 hover:opacity-90 cursor-pointer shrink-0"
                    >
                      Bandingkan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pesan Validasi Jumlah Saham (Activity Diagram: 2–4 Saham) */}
        {validationMessage && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-amber-300/70 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-500/10 text-xs text-amber-800 dark:text-amber-300"
          >
            <div className="flex items-center gap-2">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="font-medium">{validationMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setValidationMessage("")}
              aria-label="Tutup pesan validasi"
              className="p-0.5 rounded hover:bg-amber-200/50 dark:hover:bg-amber-500/20 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Strip Saran Peer Sektor (Langsung tanpa box belakang) */}
        {suggestedPeers.length > 0 && selectedSymbols.length < 4 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
            <span className="text-slate-500 dark:text-slate-400 mr-1">
              Kompetitor {stocks[0]?.sector}:
            </span>
            {suggestedPeers.slice(0, 5).map((peer) => (
              <button
                key={peer.symbol}
                type="button"
                onClick={() => handleAddSymbol(peer.symbol)}
                className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] hover:border-slate-400 dark:hover:border-white/25 text-slate-700 dark:text-slate-300 font-medium cursor-pointer transition-colors"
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
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="h-[220px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
            <div className="h-[220px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
            <div className="h-[220px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
          </div>
          <div className="h-[390px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
        </div>
      ) : (
        stocks.length > 0 && (
          <>
            {/* ========================================================
                2. RINGKASAN INFORMASI EMITEN (7 METRIK INTI RAPI)
                ======================================================== */}
            <section className={`grid ${summaryGridCols} gap-4`}>
              {stocks.map((st, idx) => {
                const pal = SERIES_PALETTE[idx % SERIES_PALETTE.length];
                const accent = isDarkMode ? pal.dark : pal.light;
                const chgPct = st.price?.changePercent;
                const isUp = chgPct !== null && chgPct !== undefined && chgPct > 0;
                const isDown = chgPct !== null && chgPct !== undefined && chgPct < 0;
                const divYield = st.fundamentals?.dividendYield;
                const hasDividend = divYield !== null && divYield !== undefined && Number(divYield) > 0;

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

                        {/* Tombol Bookmark Watchlist */}
                        {(() => {
                          const isBookmarked = watchlistSymbols.includes(st.symbol);
                          return (
                            <button
                              type="button"
                              onClick={() => toggleWatchlist(st.symbol)}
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
                              <Bookmark
                                className="w-3.5 h-3.5"
                                fill={isBookmarked ? "currentColor" : "none"}
                              />
                            </button>
                          );
                        })()}
                      </div>

                      {/* Label Sektor Industri */}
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
                        <div
                          key={row.label}
                          className="py-1.5 flex items-center justify-between gap-3"
                        >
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

                    {/* Mini Sparkline Tren Periode Aktif */}
                    <div className="mt-auto px-4 pt-2.5 pb-3 border-t border-slate-100 dark:border-white/[0.06] space-y-1.5">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-400 dark:text-slate-500">
                          Tren {activeRangeLabel}
                        </span>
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
                      </div>
                      <MiniSparkline
                        candles={st.ohlcv}
                        periodReturn={st.performance?.periodReturn}
                        isDarkMode={isDarkMode}
                      />
                    </div>
                  </article>
                );
              })}
            </section>

            {/* ========================================================
                2B. RINGKASAN POIN & SKOR LAPORAN KEUANGAN PER EMITEN
                ======================================================== */}
            {scoreboard.length > 0 && (
              <section className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden">
                <div className="px-4 sm:px-5 py-3 border-b border-slate-100 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      Skor Laporan &amp; Poin Peringkat
                    </h2>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500">
                      Berbasis nilai laporan keuangan aktual — bukan rekomendasi beli/jual
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowScoreDetail((prev) => !prev)}
                    className="self-start sm:self-auto px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/[0.1] text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:border-slate-300 dark:hover:border-white/25 transition-colors cursor-pointer shrink-0"
                  >
                    {showScoreDetail ? "Tutup Rincian" : "Rincian Skor Laporan"}
                  </button>
                </div>

                {/* Strip Utama Skor Laporan + Poin Peringkat Multi-Rank */}
                <div
                  className={`grid ${scoreboardGridCols} divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-white/[0.06]`}
                >
                  {scoreboard.map((entry, idx) => {
                    const pal = SERIES_PALETTE[idx % SERIES_PALETTE.length];
                    const accent = isDarkMode ? pal.dark : pal.light;
                    const rankSlots = Array.from({ length: stocks.length }, (_, i) => i + 1);
                    return (
                      <div key={entry.symbol} className="px-4 sm:px-5 py-3.5 space-y-2.5">
                        <div className="flex items-baseline justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span
                              className="w-2.5 h-0.5 shrink-0"
                              style={{ backgroundColor: accent }}
                            />
                            <span className="text-xs font-bold text-slate-950 dark:text-white">
                              {entry.symbol}
                            </span>
                          </div>
                          <div
                            className="font-mono tabular-nums text-right"
                            title={`Skor laporan keuangan ${entry.symbol} (${entry.financialPeriod})`}
                          >
                            <span className="text-[10px] font-sans text-slate-400 dark:text-slate-500 mr-1.5">
                              Laporan
                            </span>
                            <span className="text-base font-bold text-slate-950 dark:text-white">
                              {entry.reportScore > 0 ? entry.reportScore : "-"}
                            </span>
                            <span className="text-[11px] text-slate-400 dark:text-slate-500">
                              {" "}
                              / 100
                            </span>
                          </div>
                        </div>

                        {/* Bar Skor Laporan Proporsional (Palet Modern Non-Hijau/Merah) */}
                        <div className="h-1.5 w-full rounded-sm bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                          <div
                            className={`h-full rounded-sm transition-all duration-300 ${pal.barClass}`}
                            style={{ width: `${Math.min(100, Math.max(0, entry.reportScore))}%` }}
                          />
                        </div>

                        {/* Poin Peringkat Multi-Rank (Top 1, Top 2, dst.) */}
                        <div className="space-y-1.5 text-[11px]">
                          <div
                            className="flex items-center justify-between gap-2"
                            title={`Poin Borda lintas ${entry.evaluatedCount} indikator fundamental (#1=${stocks.length} poin, #2=${Math.max(1, stocks.length - 1)} poin, dst.)`}
                          >
                            <span className="text-slate-500 dark:text-slate-400">
                              Poin Peringkat
                            </span>
                            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                              {entry.rankPoints} / {entry.maxRankPoints}
                            </span>
                          </div>

                          {/* Distribusi Peringkat #1, #2, #3, #4 */}
                          <div className="flex flex-wrap items-center gap-1.5 font-mono tabular-nums text-[10px]">
                            {rankSlots.map((rk) => (
                              <span
                                key={rk}
                                title={
                                  rk === 1 && entry.top1Metrics.length > 0
                                    ? `Peringkat #1: ${entry.top1Metrics.join(", ")}`
                                    : rk === 2 && entry.top2Metrics.length > 0
                                      ? `Peringkat #2: ${entry.top2Metrics.join(", ")}`
                                      : `Jumlah kali berada di peringkat #${rk}`
                                }
                                className={`px-1.5 py-0.5 rounded ${
                                  rk === 1
                                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-semibold"
                                    : rk === 2
                                      ? "bg-slate-200/80 text-slate-800 dark:bg-white/[0.12] dark:text-slate-200 font-semibold"
                                      : "bg-slate-100 text-slate-500 dark:bg-white/[0.05] dark:text-slate-400"
                                }`}
                              >
                                #{rk}: {entry.rankCounts[rk] || 0}
                              </span>
                            ))}
                          </div>

                          {entry.topPillars.length > 0 && (
                            <p className="text-slate-500 dark:text-slate-400 truncate pt-0.5">
                              Kuat di:{" "}
                              <span className="text-slate-800 dark:text-slate-200 font-medium">
                                {entry.topPillars
                                  .map((p) => `${p.label} (${p.score})`)
                                  .join(", ")}
                              </span>
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Panel Rincian Perhitungan Skor Laporan 4 Pilar (Expandable) */}
                {showScoreDetail && (
                  <div className="border-t border-slate-200 dark:border-white/[0.08] bg-slate-50/60 dark:bg-white/[0.015] px-4 sm:px-5 py-4 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <p>
                        <strong className="text-slate-800 dark:text-slate-200">
                          Skor Laporan (0–100)
                        </strong>{" "}
                        dihitung dari 4 pilar laporan keuangan aktual perusahaan (Valuasi, Profitabilitas, Solvabilitas, Pertumbuhan &amp; Skala).
                      </p>
                      <p className="shrink-0 font-mono">
                        Poin Peringkat: #1={stocks.length}, #2={Math.max(1, stocks.length - 1)}
                        {stocks.length >= 3 ? `, #3=${Math.max(1, stocks.length - 2)}` : ""}
                        {stocks.length >= 4 ? ", #4=1" : ""}
                      </p>
                    </div>

                    <div
                      className={`grid ${scoreboardGridCols} gap-4 pt-1 text-[11px]`}
                    >
                      {scoreboard.map((entry) => (
                        <div key={entry.symbol} className="space-y-1.5">
                          <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-white pb-1 border-b border-slate-200/70 dark:border-white/[0.08]">
                            <span>{entry.symbol}</span>
                            <span className="text-[10px] font-normal text-slate-400">
                              {entry.financialPeriod}
                            </span>
                          </div>
                          {entry.pillarBreakdown.map((p) => (
                            <div key={p.id} className="space-y-0.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-slate-600 dark:text-slate-300">
                                  {p.label}
                                </span>
                                <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                                  {p.score > 0 ? p.score : "-"}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                                {p.detail}
                              </p>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* ========================================================
                3. GRAFIK MULTI-MODE: HISTORICAL PRICE (LINE) & VOLUME
                ======================================================== */}
            <ComparisonChartsPanel
              stocks={stocks}
              chartSeries={chartSeries}
              range={range}
              onRangeChange={setRange}
              isDarkMode={isDarkMode}
              isLoading={isLoading}
            />

            {/* ========================================================
                4. ANALISIS STATISTIK: RADAR 6 PILAR + RASIO & SCATTER
                ======================================================== */}
            <ComparisonStatsPanel
              stocks={stocks}
              isDarkMode={isDarkMode}
              highlightLeaders={highlightLeaders}
              activeRangeLabel={activeRangeLabel}
            />

            {/* ========================================================
                5. TABEL MATRIKS INDIKATOR LENGKAP (7 KATEGORI)
                ======================================================== */}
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
                      <th className="sticky left-0 z-10 bg-white dark:bg-[#0c0e14] py-3.5 pl-4 sm:pl-5 pr-4 text-xs font-semibold text-slate-500 dark:text-slate-400 w-[240px]">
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
                            <div className="flex items-center gap-1.5">
                              <span className="font-medium text-slate-900 dark:text-slate-100">
                                {metric.label}
                              </span>
                              {metric.note && (
                                <span className="relative inline-flex items-center group/tip">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setOpenTooltipId((prev) =>
                                        prev === metric.id ? null : metric.id
                                      )
                                    }
                                    aria-label={`Penjelasan ${metric.label}`}
                                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 focus:outline-none cursor-pointer"
                                  >
                                    <HelpCircle className="w-3.5 h-3.5" />
                                  </button>
                                  <span
                                    role="tooltip"
                                    className={`pointer-events-none absolute left-1/2 -translate-x-1/2 sm:left-6 sm:translate-x-0 bottom-full mb-2 z-30 w-60 rounded-lg border border-slate-200 dark:border-white/15 bg-slate-950 dark:bg-[#171b26] px-2.5 py-2 text-[11px] font-normal leading-relaxed text-white shadow-lg transition-opacity duration-150 ${
                                      openTooltipId === metric.id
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
                            } else if (metric.isSignedDelta && numVal !== null && Number.isFinite(numVal)) {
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

            {/* ========================================================
                6. RINGKASAN PERBANDINGAN FAKTUAL (GROUNDED SUMMARY)
                ======================================================== */}
            {insights.length > 0 && (
              <section className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <GitCompareArrows className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                    <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                      Ringkasan Perbandingan Faktual ({stocks.map((s) => s.symbol).join(" vs ")})
                    </h2>
                  </div>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">
                    Disusun dari data aktual — bukan rekomendasi beli/jual
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                  {insights.map((item) => (
                    <div key={item.category} className="space-y-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {item.category}
                      </p>
                      <p className="text-xs sm:text-[13px] leading-relaxed text-slate-800 dark:text-slate-200">
                        {item.text}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )
      )}
    </div>
  );
}
