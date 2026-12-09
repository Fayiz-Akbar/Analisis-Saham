import React from "react";
import { RefreshCw, SlidersHorizontal } from "lucide-react";
import { useMarketSentiment } from "../../hooks/useMarketSentiment";
import { formatWibTime } from "./marketFormatters";
import DomesticHeroAndBreadthSection from "./DomesticHeroAndBreadthSection";
import GlobalAndCommoditiesSection from "./GlobalAndCommoditiesSection";
import SectorRotationAndAiSection from "./SectorRotationAndAiSection";
import MoversAndMacroNewsSection from "./MoversAndMacroNewsSection";

export default function MarketSentimentPage({
  onSelectStock,
  onOpenSectorScreener,
  onCompareStocks,
  onOpenScreener,
  isDarkMode = true,
}) {
  const {
    period,
    setPeriod,
    domesticIndex,
    setDomesticIndex,
    data,
    activeSynthesis,
    isLoading,
    isRefreshing,
    error,
    errorCode,
    missingSources,
    refreshMarket,
    isAnalyzingAi,
    aiError,
    requestAiSynthesis,
  } = useMarketSentiment({ initialPeriod: "1m", initialIndex: "IHSG" });

  const isIncompleteData = errorCode === "INCOMPLETE_MARKET_DATA";

  return (
    <div className="space-y-5">
      {/* Header Halaman Market & Sentiment */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-white/[0.08]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            Market &amp; Sentiment
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Peta arah pasar saham Indonesia (IHSG &amp; IDX80), indeks global, komoditas acuan,
            rotasi sektor, dan sentimen berita kredibel.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          {data?.lastUpdated && (
            <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 mr-1">
              Diperbarui {formatWibTime(data.lastUpdated)}
            </span>
          )}
          <button
            type="button"
            onClick={() => onOpenScreener?.()}
            className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0c0e14] hover:border-slate-300 dark:hover:border-white/25 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span>Stock Screener</span>
          </button>
          <button
            type="button"
            onClick={refreshMarket}
            disabled={isLoading || isRefreshing}
            className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0c0e14] hover:border-slate-300 dark:hover:border-white/25 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-slate-400 ${
                isLoading || isRefreshing ? "animate-spin" : ""
              }`}
            />
            <span>Segarkan</span>
          </button>
        </div>
      </div>

      {/* State Validasi Kelengkapan Data (Langkah 5) atau Error Koneksi */}
      {error && (
        <div
          role="alert"
          className={`rounded-xl border bg-white dark:bg-[#0c0e14] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            isIncompleteData
              ? "border-amber-300 dark:border-amber-500/40"
              : "border-rose-200 dark:border-rose-900/60"
          }`}
        >
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-950 dark:text-white">
              {isIncompleteData
                ? "Data pasar belum lengkap"
                : "Gagal Memuat Ringkasan Pasar & Sentimen"}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {isIncompleteData
                ? "Sebagian sumber data pasar atau berita makro gagal merespons sehingga penyusunan sintesis dihentikan sementara."
                : error}
            </p>
            {isIncompleteData && missingSources.length > 0 && (
              <p className="text-[11px] font-medium text-amber-700 dark:text-amber-300 pt-0.5">
                Sumber belum tersedia: {missingSources.join(", ")}.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={refreshMarket}
            className="h-9 px-3.5 rounded-lg bg-slate-900 text-white dark:bg-white dark:text-slate-950 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0 self-start sm:self-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Muat Ulang Data</span>
          </button>
        </div>
      )}

      {/* State Loading Skeleton */}
      {isLoading ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 h-[350px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
            <div className="lg:col-span-5 h-[350px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-6 h-[320px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
            <div className="lg:col-span-6 h-[320px] rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse" />
          </div>
        </div>
      ) : (
        data && (
          <>
            {/* 1. Indeks Domestik (IHSG / IDX80) + Sebaran Pasar (Market Breadth) & Barometer Sentimen */}
            <DomesticHeroAndBreadthSection
              domesticIndexData={data.domesticIndex}
              breadth={data.breadth}
              newsSentiment={data.newsSentiment}
              synthesis={activeSynthesis}
              selectedIndex={domesticIndex}
              onSelectIndex={setDomesticIndex}
              period={period}
              onSelectPeriod={setPeriod}
              isDarkMode={isDarkMode}
              isRefreshing={isRefreshing}
            />

            {/* 2. Indeks Bursa Global Utama & Komoditas Strategis + Kurs USD/IDR */}
            <GlobalAndCommoditiesSection
              globalIndices={data.globalIndices}
              commodities={data.commodities}
              onSelectStock={onSelectStock}
              onOpenSectorScreener={onOpenSectorScreener}
            />

            {/* 3. Rotasi Sektor IDX80 & Sintesis Sentimen Makro (AI Macro Assistant) */}
            <SectorRotationAndAiSection
              sectors={data.sectors}
              synthesis={activeSynthesis}
              isAnalyzingAi={isAnalyzingAi}
              aiError={aiError}
              onRequestAiSynthesis={requestAiSynthesis}
              onOpenSectorScreener={onOpenSectorScreener}
              onSelectStock={onSelectStock}
            />

            {/* 4. Penggerak Pasar IDX80 (Gainers, Losers, Teraktif) & Berita Makro Kredibel */}
            <MoversAndMacroNewsSection
              movers={data.movers}
              macroNews={data.macroNews}
              onSelectStock={onSelectStock}
              onCompareStocks={onCompareStocks}
            />
          </>
        )
      )}
    </div>
  );
}
