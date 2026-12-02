import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  GitCompareArrows,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import ComparisonChartsPanel from "./ComparisonChartsPanel";
import ComparisonStatsPanel from "./ComparisonStatsPanel";
import {
  COMPARE_RANGES,
  COMPARISON_METRICS,
  COMPARISON_PRESETS,
  METRIC_CATEGORIES,
  SERIES_PALETTE,
  buildGroundedInsights,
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
  const dims = size === "md" ? "w-8 h-8 text-[11px]" : "w-6 h-6 text-[9px]";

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

  const [selectedSymbols, setSelectedSymbols] = useState(normalizedInitial);
  const [prevInitialKey, setPrevInitialKey] = useState(normalizedInitial.join(","));
  const [range, setRange] = useState("1y");
  const [activeCategory, setActiveCategory] = useState("all");
  const [highlightLeaders, setHighlightLeaders] = useState(true);

  const [compareData, setCompareData] = useState(null);
  const [loadedRequestKey, setLoadedRequestKey] = useState("");
  const [error, setError] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [catalog, setCatalog] = useState([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pickerRef = useRef(null);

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

  const summaryGridCols =
    stocks.length === 4
      ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
      : stocks.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-3";

  return (
    <div className="space-y-5">
      {/* ========================================================
          1. TOOLBAR TERPADU: PEMILIH EMITEN (2–4) & PRESET SEKTOR
          ======================================================== */}
      <section className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14]">
        <div className="px-4 py-3.5 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Kiri: Chip Emiten Terpilih + Tombol Tambah Emiten */}
          <div className="flex flex-wrap items-center gap-2">
            {selectedSymbols.map((sym, idx) => {
              const st = stocks.find((item) => item.symbol === sym);
              const seriesColor = SERIES_PALETTE[idx % SERIES_PALETTE.length];
              const accentHex = isDarkMode ? seriesColor.dark : seriesColor.light;
              return (
                <div
                  key={sym}
                  className="h-9 flex items-center gap-2 pl-2.5 pr-1.5 rounded-lg bg-slate-50 dark:bg-white/[0.03] border border-slate-200 dark:border-white/[0.09]"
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

                  {selectedSymbols.length > 2 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSymbol(sym)}
                      aria-label={`Hapus ${sym} dari perbandingan`}
                      className="w-6 h-6 rounded-md hover:bg-slate-200/70 dark:hover:bg-white/[0.08] flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })}

            {selectedSymbols.length < 4 && (
              <div ref={pickerRef} className="relative">
                <button
                  type="button"
                  onClick={() => setPickerOpen((prev) => !prev)}
                  className="h-9 px-3 rounded-lg border border-dashed border-slate-300 dark:border-white/20 hover:border-slate-500 dark:hover:border-white/40 bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah ({selectedSymbols.length}/4)</span>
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
                            e.preventDefault();
                            handleAddSymbol(searchQuery.trim().toUpperCase());
                          }
                        }}
                        placeholder="Cari ticker atau nama emiten BEI..."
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
                          <span className="text-[10px] text-slate-400 shrink-0">
                            {item.sector}
                          </span>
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

          {/* Kanan: Preset Sektor Cepat */}
          <div className="flex flex-wrap items-center gap-1.5 xl:justify-end">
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
                      : "bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20"
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Strip Saran Peer Sektor (Terintegrasi rapi di bawah toolbar) */}
        {suggestedPeers.length > 0 && selectedSymbols.length < 4 && (
          <div className="px-4 py-2.5 border-t border-slate-100 dark:border-white/[0.06] bg-slate-50/60 dark:bg-white/[0.015] rounded-b-xl flex flex-wrap items-center gap-1.5 text-[11px]">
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
      </section>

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
                    {/* Header Emiten */}
                    <div className="px-4 pt-3.5 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
                      <div className="flex items-start justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectStock?.(st.symbol)}
                          className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer"
                        >
                          <StockAvatar symbol={st.symbol} logoUrl={st.logoUrl} size="md" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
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
                      </div>

                      {/* Harga Terkini & Perubahan (%) */}
                      <div className="mt-3 flex items-baseline justify-between gap-2">
                        <span className="text-lg font-bold font-mono tabular-nums text-slate-950 dark:text-white">
                          {formatIdrPrice(st.price?.current)}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-mono tabular-nums font-semibold ${
                            isUp
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                              : isDown
                                ? "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400"
                                : "bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300"
                          }`}
                        >
                          {formatPct(chgPct, { signed: true })}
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
                  </article>
                );
              })}
            </section>

            {/* ========================================================
                3. GRAFIK MULTI-MODE: LINE, CANDLESTICK (OHLC), VOLUME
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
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
              </section>
            )}
          </>
        )
      )}
    </div>
  );
}
