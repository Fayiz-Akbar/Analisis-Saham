import React, { useMemo, useState } from "react";
import { ArrowUpRight, ExternalLink, GitCompareArrows } from "lucide-react";
import StockAvatar from "../views/comparison/StockAvatar";
import { PublisherLogo } from "../dashboard/LatestNewsSection";
import {
  formatCompactIdr,
  formatCompactShares,
  formatIdrStockPrice,
  formatRelativeTimeId,
  formatSignedPct,
  getDeltaTone,
  getSentimentBadgeClass,
} from "./marketFormatters";

const MOVER_TABS = [
  { id: "gainers", label: "Top Gainers" },
  { id: "losers", label: "Top Losers" },
  { id: "active", label: "Teraktif" },
];

const NEWS_FILTERS = [
  { id: "ALL", label: "Semua" },
  { id: "POSITIVE", label: "Positif" },
  { id: "NEUTRAL", label: "Netral" },
  { id: "NEGATIVE", label: "Negatif" },
];

export default function MoversAndMacroNewsSection({
  movers,
  macroNews = [],
  sectionStatus,
  onSelectStock,
  onCompareStocks,
}) {
  const [activeMoverTab, setActiveMoverTab] = useState("gainers");
  const [newsFilter, setNewsFilter] = useState("ALL");

  const activeStocks = useMemo(() => {
    if (activeMoverTab === "losers") return movers?.topLosers || [];
    if (activeMoverTab === "active") return movers?.mostActive || [];
    return movers?.topGainers || [];
  }, [movers, activeMoverTab]);

  const topCompareSymbols = useMemo(
    () => activeStocks.slice(0, 4).map((s) => s.symbol).filter(Boolean),
    [activeStocks]
  );

  const filteredNews = useMemo(() => {
    if (newsFilter === "ALL") return macroNews;
    return macroNews.filter((item) => {
      const s = String(item?.sentiment || "neutral").toLowerCase();
      if (newsFilter === "POSITIVE") return s.includes("pos");
      if (newsFilter === "NEGATIVE") return s.includes("neg");
      return s.includes("neu") || (!s.includes("pos") && !s.includes("neg"));
    });
  }, [macroNews, newsFilter]);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* KIRI (6 KOLOM): PENGGERAK PASAR IDX80 (GAINERS, LOSERS, TERAKTIF) */}
      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden flex flex-col">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.04] p-0.5">
            {MOVER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveMoverTab(tab.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  activeMoverTab === tab.id
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {topCompareSymbols.length >= 2 && (
            <button
              type="button"
              onClick={() => onCompareStocks?.(topCompareSymbols)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-slate-200 dark:border-white/[0.1] text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-white/25 transition-colors cursor-pointer"
            >
              <GitCompareArrows className="w-3.5 h-3.5 text-slate-400" />
              <span>Bandingkan Top {topCompareSymbols.length}</span>
            </button>
          )}
        </div>

        {activeStocks.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400 my-auto">
            Belum ada emiten pada kategori ini untuk sesi perdagangan terakhir.
          </div>
        ) : (
          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 dark:border-white/[0.06] text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pl-4 sm:pl-5 pr-3">Emiten</th>
                  <th className="py-2.5 px-3 text-right">Harga</th>
                  <th className="py-2.5 px-3 text-right">1H (%)</th>
                  <th className="py-2.5 pl-3 pr-4 sm:pr-5 text-right">
                    {activeMoverTab === "active" ? "Nilai Transaksi" : "Volume"}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06] text-xs">
                {activeStocks.slice(0, 7).map((st) => {
                  const tone = getDeltaTone(st.changePercent);
                  return (
                    <tr
                      key={st.symbol}
                      onClick={() => onSelectStock?.(st.symbol)}
                      className="hover:bg-slate-50/80 dark:hover:bg-white/[0.025] transition-colors cursor-pointer group"
                    >
                      <td className="py-2.5 pl-4 sm:pl-5 pr-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <StockAvatar symbol={st.symbol} logoUrl={st.logoUrl} size="sm" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1">
                              <span className="font-bold text-slate-950 dark:text-white group-hover:underline">
                                {st.symbol}
                              </span>
                              <ArrowUpRight className="w-3 h-3 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[155px]">
                              {st.sectorLabel || st.companyName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                        {formatIdrStockPrice(st.price)}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded border text-[11px] font-semibold ${tone.pill}`}
                        >
                          {formatSignedPct(st.changePercent)}
                        </span>
                      </td>
                      <td className="py-2.5 pl-3 pr-4 sm:pr-5 text-right font-mono tabular-nums text-[11px] text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {activeMoverTab === "active"
                          ? formatCompactIdr(st.turnoverIdr)
                          : formatCompactShares(st.volume)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* KANAN (6 KOLOM): DAFTAR BERITA MAKROEKONOMI & GEOPOLITIK KREDIBEL */}
      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden flex flex-col">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                Berita Makroekonomi &amp; Geopolitik
              </h2>
              {sectionStatus?.macroNews?.available === false && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold border bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60">
                  Data sebagian belum tersedia
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Dampak isu suku bunga, inflasi, nilai tukar, dan geopolitik terhadap pasar saham Indonesia
            </p>
          </div>

          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.04] p-0.5">
            {NEWS_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setNewsFilter(f.id)}
                className={`px-2 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  newsFilter === f.id
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredNews.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400 my-auto">
            Tidak ada artikel berita pada filter sentimen ini. Pilih tab Semua untuk melihat seluruh
            berita makroekonomi terkini.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/[0.06] flex-1">
            {filteredNews.slice(0, 6).map((item, idx) => {
              const rawSent = String(item.sentiment || "neutral").toLowerCase();
              const sentLabel = rawSent.includes("pos")
                ? "Positif"
                : rawSent.includes("neg")
                  ? "Negatif"
                  : "Netral";
              return (
                <article
                  key={item.id || `${item.title}-${idx}`}
                  className="px-4 sm:px-5 py-3 flex flex-col gap-1.5 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <PublisherLogo source={item.source} className="w-4 h-4" />
                      <span className="font-semibold text-slate-700 dark:text-slate-300 truncate">
                        {item.source || "Media Finansial"}
                      </span>
                      <span className="text-slate-400 dark:text-slate-500 shrink-0">
                        {formatRelativeTimeId(item.published_at || item.publishedAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {item.macroTopic && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
                          {item.macroTopic}
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded border text-[10px] font-semibold ${getSentimentBadgeClass(
                          rawSent
                        )}`}
                      >
                        {sentLabel}
                      </span>
                    </div>
                  </div>

                  {item.url ? (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-start justify-between gap-2 text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-slate-100 hover:underline leading-snug"
                    >
                      <span className="line-clamp-2">{item.title}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white shrink-0 mt-0.5" />
                    </a>
                  ) : (
                    <p className="text-xs sm:text-[13px] font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug">
                      {item.title}
                    </p>
                  )}

                  {item.alasan_singkat && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                      {item.alasan_singkat}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
