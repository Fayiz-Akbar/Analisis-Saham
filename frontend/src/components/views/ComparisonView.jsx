import React, { useEffect, useMemo, useState } from "react";
import { GitCompareArrows, RefreshCw } from "lucide-react";
import { fetchIdx80Catalog, fetchStockComparison } from "../../lib/api";
import { useWatchlist } from "../../lib/watchlist";
import ComparisonChartsPanel from "./ComparisonChartsPanel";
import ComparisonStatsPanel from "./ComparisonStatsPanel";
import ComparisonSelectorBar from "./comparison/ComparisonSelectorBar";
import ComparisonSummaryCards from "./comparison/ComparisonSummaryCards";
import ComparisonPeriodBar from "./comparison/ComparisonPeriodBar";
import ComparisonScoreboard from "./comparison/ComparisonScoreboard";
import ComparisonMatrixTable from "./comparison/ComparisonMatrixTable";
import ComparisonSentimentPanel from "./comparison/ComparisonSentimentPanel";
import {
  COMPARE_RANGES,
  applyFinancialPeriod,
  buildGroundedInsights,
  computeComparisonScoreboard,
} from "./comparisonUtils";

const VALIDATION_RANGE_MSG = "Pilih minimal 2 dan maksimal 4 saham";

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
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [highlightLeaders, setHighlightLeaders] = useState(true);
  const [validationMessage, setValidationMessage] = useState("");

  const [catalog, setCatalog] = useState([]);
  const [compareData, setCompareData] = useState(null);
  const [loadedRequestKey, setLoadedRequestKey] = useState("");
  const [error, setError] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  // Sinkronkan ketika initialSymbols berubah dari Screener / Stock Detail / URL PopState
  const initialKey = normalizedInitial.join(",");
  if (initialKey !== prevInitialKey) {
    setPrevInitialKey(initialKey);
    if (selectedSymbols.join(",") !== initialKey) {
      setSelectedSymbols(normalizedInitial);
    }
  }

  // Muat katalog IDX80 sekali (dengan cache memori 5 menit)
  useEffect(() => {
    const controller = new AbortController();
    fetchIdx80Catalog({ signal: controller.signal })
      .then((list) => {
        if (!controller.signal.aborted) setCatalog(list);
      })
      .catch(() => {
        // Abaikan jika gagal/dibatalkan
      });
    return () => controller.abort();
  }, []);

  const symbolsKey = selectedSymbols.join(",");
  const requestKey = `${symbolsKey}|${range}|${reloadNonce}`;
  const isLoading = Boolean(symbolsKey) && loadedRequestKey !== requestKey;

  // Muat data komparasi aktual via apiClient terpusat + cache memori + AbortController
  useEffect(() => {
    if (!symbolsKey) return undefined;
    const controller = new AbortController();
    let bgTimer = null;

    fetchStockComparison(symbolsKey, range, {
      forceRefresh: reloadNonce > 0,
      signal: controller.signal,
    })
      .then((data) => {
        if (controller.signal.aborted) return;
        setError(null);
        setCompareData(data);

        // Jika ada emiten baru yang laporan historis/beritanya masih dihangatkan di background backend,
        // perbarui diam-diam 4 detik kemudian tanpa menampilkan skeleton ulang.
        if (
          Array.isArray(data?.pendingEnrichmentSymbols) &&
          data.pendingEnrichmentSymbols.length > 0
        ) {
          bgTimer = setTimeout(() => {
            if (controller.signal.aborted) return;
            fetchStockComparison(symbolsKey, range, {
              forceRefresh: true,
              signal: controller.signal,
            })
              .then((upgraded) => {
                if (!controller.signal.aborted && upgraded) {
                  setCompareData(upgraded);
                }
              })
              .catch(() => {});
          }, 4000);
        }
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setError(err?.message || "Tidak dapat terhubung ke server backend untuk memuat komparasi.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadedRequestKey(requestKey);
      });

    return () => {
      if (bgTimer) clearTimeout(bgTimer);
      controller.abort();
    };
  }, [symbolsKey, range, reloadNonce, requestKey]);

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
      return;
    }
    if (catalog.length > 0 && !catalog.some((c) => c.symbol === sym)) {
      setValidationMessage(`Emiten ${sym} tidak terdaftar dalam indeks IDX80.`);
      return;
    }
    updateSymbols([...selectedSymbols, sym]);
  };

  const handleRemoveSymbol = (symbol) => {
    if (selectedSymbols.length <= 2) {
      setValidationMessage(VALIDATION_RANGE_MSG);
      return;
    }
    updateSymbols(selectedSymbols.filter((s) => s !== symbol));
  };

  const catalogBySymbol = useMemo(() => {
    const map = new Map();
    for (const c of catalog) {
      if (c?.symbol) map.set(String(c.symbol).toUpperCase(), c);
    }
    return map;
  }, [catalog]);

  // Sinkronisasi instan (0ms): saat menghapus saham langsung potong dari daftar,
  // saat menambah saham langsung tampilkan kartu pratinjau dari katalog sambil menunggu data grafik masuk.
  const stocks = useMemo(() => {
    const fetchedBySymbol = new Map(
      (compareData?.stocks || []).map((st) => [String(st.symbol || "").toUpperCase(), st])
    );

    if (fetchedBySymbol.size === 0) return [];

    return selectedSymbols
      .map((sym) => {
        const existing = fetchedBySymbol.get(sym);
        if (existing) return existing;

        const cat = catalogBySymbol.get(sym);
        if (!cat) return null;
        const dp = cat.dailyPrice || {};
        const f = cat.fundamentals || {};
        return {
          symbol: cat.symbol,
          companyName: cat.companyName || cat.symbol,
          sector: cat.sector || "Lainnya",
          industry: cat.industry || "-",
          exchange: cat.exchange || "IDX",
          logoUrl: cat.logoUrl || `https://assets.stockbit.com/logos/companies/${cat.symbol}.png`,
          isPending: true,
          price: {
            current: dp.closePrice != null ? Number(dp.closePrice) : null,
            changeAmount: dp.changeAmount != null ? Number(dp.changeAmount) : null,
            changePercent: dp.changePercent != null ? Number(dp.changePercent) : null,
            volume: dp.volume != null ? Number(dp.volume) : null,
            avgVolume: null,
            periodHigh: dp.highPrice != null ? Number(dp.highPrice) : null,
            periodLow: dp.lowPrice != null ? Number(dp.lowPrice) : null,
          },
          performance: {
            range,
            periodReturn: null,
            annualizedVolatility: null,
            maxDrawdown: null,
            dataPoints: 0,
          },
          fundamentals: {
            marketCap: f.marketCap != null ? Number(f.marketCap) : null,
            peRatio: f.peRatio != null ? Number(f.peRatio) : null,
            pbvRatio: f.pbvRatio != null ? Number(f.pbvRatio) : null,
            roe: f.roe != null ? Number(f.roe) : null,
            roa: f.roa != null ? Number(f.roa) : null,
            netProfitMargin: f.netProfitMargin != null ? Number(f.netProfitMargin) : null,
            der: f.der != null ? Number(f.der) : null,
            eps: f.eps != null ? Number(f.eps) : null,
            dividendYield: f.dividendYield != null ? Number(f.dividendYield) : null,
            revenue: f.revenue != null ? Number(f.revenue) : null,
            netIncome: f.netIncome != null ? Number(f.netIncome) : null,
            totalAssets: f.totalAssets != null ? Number(f.totalAssets) : null,
            totalEquity: f.totalEquity != null ? Number(f.totalEquity) : null,
            totalLiabilities: f.totalLiabilities != null ? Number(f.totalLiabilities) : null,
            cashEquivalents: f.cashEquivalents != null ? Number(f.cashEquivalents) : null,
            revenueGrowth: f.revenueGrowth != null ? Number(f.revenueGrowth) : null,
            netIncomeGrowth: f.netIncomeGrowth != null ? Number(f.netIncomeGrowth) : null,
            financialPeriod: f.financialPeriod || "FY Audit",
            financialCurrency: "IDR",
          },
          financialPeriods: {},
          newsSentiment: null,
        };
      })
      .filter(Boolean);
  }, [compareData, selectedSymbols, catalogBySymbol, range]);
  const chartSeries = useMemo(() => compareData?.chartSeries || [], [compareData]);
  const suggestedPeers = useMemo(() => compareData?.suggestedPeers || [], [compareData]);
  const availablePeriods = compareData?.availableFinancialPeriods || null;

  // Resolusi periode laporan aktif secara aman tanpa setState di effect
  const activePeriod = useMemo(() => {
    if (!availablePeriods) return "LATEST";
    const allValid = [
      ...(availablePeriods.hasTtm ? ["TTM"] : []),
      ...(availablePeriods.annual || []),
      ...(availablePeriods.quarterly || []),
    ];
    if (selectedPeriod && allValid.includes(selectedPeriod)) {
      return selectedPeriod;
    }
    return availablePeriods.defaultPeriod || allValid[0] || "LATEST";
  }, [availablePeriods, selectedPeriod]);

  const activeStocks = useMemo(
    () => applyFinancialPeriod(stocks, activePeriod),
    [stocks, activePeriod]
  );

  const activeRangeLabel =
    COMPARE_RANGES.find((r) => r.id === range)?.label || range.toUpperCase();

  const activePeriodLabel =
    activePeriod === "TTM"
      ? "TTM (4 Kuartal Terakhir)"
      : activePeriod === "LATEST"
        ? ""
        : activePeriod;

  const insights = useMemo(
    () => buildGroundedInsights(activeStocks, activeRangeLabel, activePeriodLabel),
    [activeStocks, activeRangeLabel, activePeriodLabel]
  );

  const scoreboard = useMemo(() => computeComparisonScoreboard(activeStocks), [activeStocks]);

  return (
    <div className="space-y-5">
      {/* 1. Bar Pemilih Emiten IDX80 (2–4), Validasi & Preset Sektor */}
      <ComparisonSelectorBar
        selectedSymbols={selectedSymbols}
        stocks={stocks}
        catalog={catalog}
        suggestedPeers={suggestedPeers}
        isDarkMode={isDarkMode}
        validationMessage={validationMessage}
        onClearValidation={() => setValidationMessage("")}
        onSetValidation={setValidationMessage}
        onAddSymbol={handleAddSymbol}
        onRemoveSymbol={handleRemoveSymbol}
        onApplySymbols={updateSymbols}
        onSelectStock={onSelectStock}
      />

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
            <div className="h-[240px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
            <div className="h-[240px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
            <div className="h-[240px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
          </div>
          <div className="h-[390px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
        </div>
      ) : (
        stocks.length > 0 && (
          <>
            {/* 2. Kartu Ringkasan Cepat (7 Metrik Inti + Watchlist + Sparkline) */}
            <ComparisonSummaryCards
              stocks={activeStocks}
              chartSeries={chartSeries}
              activeRangeLabel={activeRangeLabel}
              watchlistSymbols={watchlistSymbols}
              onToggleWatchlist={toggleWatchlist}
              onSelectStock={onSelectStock}
              isDarkMode={isDarkMode}
            />

            {/* 2B. Pemilih Periode Laporan Keuangan Dinamis (TTM / Tahunan / 4 Kuartal Terakhir) */}
            <ComparisonPeriodBar
              availablePeriods={availablePeriods}
              activePeriod={activePeriod}
              onSelectPeriod={setSelectedPeriod}
            />

            {/* 3. Skor Laporan Keuangan & Poin Peringkat Multi-Rank */}
            <ComparisonScoreboard
              scoreboard={scoreboard}
              stockCount={activeStocks.length}
              isDarkMode={isDarkMode}
            />

            {/* 4. Grafik Multi-Mode: Historical Price (Line) & Trading Volume (Bar) */}
            <ComparisonChartsPanel
              stocks={activeStocks}
              chartSeries={chartSeries}
              range={range}
              onRangeChange={setRange}
              isDarkMode={isDarkMode}
              isLoading={isLoading}
            />

            {/* 5. Analisis Statistik: Radar 6 Pilar + Grouped Bar / Per Metrik / Risiko vs Return */}
            <ComparisonStatsPanel
              stocks={activeStocks}
              isDarkMode={isDarkMode}
              highlightLeaders={highlightLeaders}
              activeRangeLabel={activeRangeLabel}
            />

            {/* 6. Tabel Matriks Komparasi Fundamental (dengan Tooltip ?) */}
            <ComparisonMatrixTable
              stocks={activeStocks}
              highlightLeaders={highlightLeaders}
              onToggleHighlightLeaders={setHighlightLeaders}
              onSelectStock={onSelectStock}
              isDarkMode={isDarkMode}
            />

            {/* 7. Perbandingan Sentimen Berita (Stacked Bar / Donut + Isu Utama) */}
            <ComparisonSentimentPanel stocks={activeStocks} isDarkMode={isDarkMode} />

            {/* 8. Ringkasan Singkat */}
            {insights.length > 0 && (
              <section className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <GitCompareArrows className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                    <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                      Ringkasan ({activeStocks.map((s) => s.symbol).join(" vs ")})
                    </h2>
                  </div>
                  {activePeriodLabel && (
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {activePeriodLabel}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3.5">
                  {insights.map((item) => (
                    <div key={item.category} className="space-y-0.5">
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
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

            <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center pt-1">
              Data diambil dari perdagangan bursa dan laporan keuangan terbaru. Informasi ini
              bersifat faktual, bukan rekomendasi beli atau jual.
            </p>
          </>
        )
      )}
    </div>
  );
}
