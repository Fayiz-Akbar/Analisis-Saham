import React from "react";
import { useMarketSentiment } from "../../hooks/useMarketSentiment";
import MarketOverviewSection from "./MarketOverviewSection";
import GlobalAndCommoditiesSection from "./GlobalAndCommoditiesSection";
import SectorRotationAndAiSection from "./SectorRotationAndAiSection";
import MoversAndMacroNewsSection from "./MoversAndMacroNewsSection";
import { FOCUS_RING, PANEL_CLASS } from "./marketUi";

/**
 * Rangka pemuatan: tata letak akhir dengan blok abu-abu datar seukuran isinya,
 * agar tidak ada lompatan saat data masuk.
 */
function LoadingFrame() {
  const bar = "rounded bg-slate-200 dark:bg-white/[0.08]";
  return (
    <div className="space-y-4 motion-safe:animate-pulse" aria-busy="true" aria-live="polite">
      <span className="sr-only">Memuat data pasar</span>
      <div className={`${PANEL_CLASS} grid grid-cols-1 lg:grid-cols-12`}>
        <div className="lg:col-span-5 p-6 space-y-5">
          <div className={`${bar} h-4 w-40`} />
          <div className={`${bar} h-10 w-32`} />
          <div className={`${bar} h-2 w-full`} />
          <div className={`${bar} h-12 w-full`} />
          <div className={`${bar} h-12 w-full`} />
        </div>
        <div className="lg:col-span-7 p-6 space-y-4">
          <div className={`${bar} h-7 w-56`} />
          <div className={`${bar} h-9 w-48`} />
          <div className={`${bar} h-[210px] w-full`} />
        </div>
      </div>
      <div className={`${PANEL_CLASS} p-6 space-y-4`}>
        <div className={`${bar} h-4 w-52`} />
        <div className={`${bar} h-24 w-full`} />
        <div className={`${bar} h-24 w-full`} />
      </div>
      <div className={`${PANEL_CLASS} grid grid-cols-1 lg:grid-cols-12`}>
        <div className="lg:col-span-7 p-6 space-y-4">
          <div className={`${bar} h-4 w-48`} />
          <div className={`${bar} h-5 w-3/4`} />
          <div className={`${bar} h-28 w-full`} />
        </div>
        <div className="lg:col-span-5 p-6 space-y-3">
          <div className={`${bar} h-4 w-40`} />
          <div className={`${bar} h-48 w-full`} />
        </div>
      </div>
    </div>
  );
}

export default function MarketSentimentPage({
  onSelectStock,
  onOpenSectorScreener,
  onCompareStocks,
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

  const isUnavailable = errorCode === "INCOMPLETE_MARKET_DATA";
  const completeness = data?.dataCompleteness || null;
  const isPartialData = Boolean(completeness?.isPartial);
  const partialMissingSources = completeness?.missingSources || [];
  const sectionStatus = completeness?.sectionStatus || null;

  const retryButtonClass = `h-9 px-4 rounded-lg text-xs font-semibold cursor-pointer shrink-0 self-start sm:self-auto disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`;

  return (
    <div className="space-y-4">
      <h1 className="sr-only">Market dan Sentimen</h1>

      {!error && isPartialData && partialMissingSources.length > 0 && (
        <div
          role="status"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/[0.08] px-4 py-3"
        >
          <p className="text-[13px] leading-relaxed text-amber-950 dark:text-amber-200">
            <span className="font-semibold">Sebagian data belum tersedia.</span> Bagian lain tetap
            ditampilkan. Belum merespons: {partialMissingSources.join(", ")}.
          </p>
          <button
            type="button"
            onClick={refreshMarket}
            disabled={isRefreshing}
            className={`${retryButtonClass} border border-amber-300 dark:border-amber-500/40 bg-white dark:bg-transparent text-amber-950 dark:text-amber-200 hover:bg-amber-100/70 dark:hover:bg-amber-500/10`}
          >
            {isRefreshing ? "Memuat ulang" : "Muat ulang"}
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className={`${PANEL_CLASS} flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5`}
        >
          <div className="space-y-1">
            <p className="text-sm font-semibold text-slate-950 dark:text-white">
              {isUnavailable ? "Data pasar belum tersedia" : "Data pasar gagal dimuat"}
            </p>
            <p className="text-[13px] leading-relaxed text-slate-700 dark:text-slate-300">
              {isUnavailable
                ? "Semua sumber data pasar dan berita sedang tidak merespons."
                : error}
            </p>
            {isUnavailable && missingSources.length > 0 && (
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Belum merespons: {missingSources.join(", ")}.
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={refreshMarket}
            className={`${retryButtonClass} bg-slate-900 text-white dark:bg-white dark:text-slate-950 hover:opacity-90`}
          >
            Muat ulang
          </button>
        </div>
      )}

      {isLoading ? (
        <LoadingFrame />
      ) : (
        data && (
          <>
            <MarketOverviewSection
              domesticIndexData={data.domesticIndex}
              breadth={data.breadth}
              newsSentiment={data.newsSentiment}
              marketMomentum={data.marketMomentum}
              synthesis={activeSynthesis}
              sectionStatus={sectionStatus}
              selectedIndex={domesticIndex}
              onSelectIndex={setDomesticIndex}
              period={period}
              onSelectPeriod={setPeriod}
              isDarkMode={isDarkMode}
              isRefreshing={isRefreshing}
            />

            <GlobalAndCommoditiesSection
              globalIndices={data.globalIndices}
              commodities={data.commodities}
              sectionStatus={sectionStatus}
              onSelectStock={onSelectStock}
              onOpenSectorScreener={onOpenSectorScreener}
            />

            <SectorRotationAndAiSection
              sectors={data.sectors}
              synthesis={activeSynthesis}
              isAnalyzingAi={isAnalyzingAi}
              aiError={aiError}
              onRequestAiSynthesis={requestAiSynthesis}
              onOpenSectorScreener={onOpenSectorScreener}
              partial={sectionStatus?.domestic?.available === false}
            />

            <MoversAndMacroNewsSection
              movers={data.movers}
              macroNews={data.macroNews}
              sectionStatus={sectionStatus}
              onSelectStock={onSelectStock}
              onCompareStocks={onCompareStocks}
            />
          </>
        )
      )}
    </div>
  );
}
