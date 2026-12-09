import React, { useMemo, useState } from "react";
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
  getSentimentLabelId,
} from "./marketFormatters";
import {
  EmptyFrame,
  FOCUS_RING,
  HAIRLINE,
  PANEL_CLASS,
  PartialNote,
  Segmented,
} from "./marketUi";

const MOVER_TABS = [
  { id: "gainers", label: "Naik terbesar" },
  { id: "losers", label: "Turun terbesar" },
  { id: "active", label: "Paling aktif" },
];

const NEWS_CATEGORIES = [
  { id: "ALL", label: "Semua kategori" },
  { id: "ekonomi_indonesia", label: "Ekonomi" },
  { id: "pasar_modal", label: "Pasar Modal" },
  { id: "emiten_idx80", label: "Emiten IDX80" },
  { id: "global_komoditas", label: "Global & Komoditas" },
];

const NEWS_PAGE_SIZE = 6;
const MOVER_ROWS = 7;

function Movers({ movers, onSelectStock, onCompareStocks }) {
  const [activeTab, setActiveTab] = useState("gainers");

  const stocks = useMemo(() => {
    if (activeTab === "losers") return movers?.topLosers || [];
    if (activeTab === "active") return movers?.mostActive || [];
    return movers?.topGainers || [];
  }, [movers, activeTab]);

  const compareSymbols = useMemo(
    () => stocks.slice(0, 4).map((s) => s.symbol).filter(Boolean),
    [stocks]
  );

  const emptyText =
    activeTab === "losers"
      ? "Tidak ada saham IDX80 yang turun pada sesi terakhir."
      : activeTab === "gainers"
        ? "Tidak ada saham IDX80 yang naik pada sesi terakhir."
        : "Data transaksi sesi terakhir belum tersedia.";

  return (
    <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col gap-4">
      <div>
        <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
          Saham penggerak IDX80
        </h2>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
          Perubahan harga satu hari, sesi perdagangan terakhir
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented
          ariaLabel="Pilih daftar penggerak"
          options={MOVER_TABS}
          value={activeTab}
          onChange={setActiveTab}
        />
        {compareSymbols.length >= 2 && (
          <button
            type="button"
            onClick={() => onCompareStocks?.(compareSymbols)}
            className={`h-7 max-sm:h-9 px-3 rounded-md border border-slate-300 dark:border-white/[0.16] text-xs font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.06] transition-colors cursor-pointer ${FOCUS_RING}`}
          >
            Bandingkan {compareSymbols.length} teratas
          </button>
        )}
      </div>

      {stocks.length === 0 ? (
        <EmptyFrame>{emptyText}</EmptyFrame>
      ) : (
        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b ${HAIRLINE} text-xs font-medium text-slate-600 dark:text-slate-400`}>
                <th scope="col" className="py-2 pr-3 font-medium">
                  Emiten
                </th>
                <th scope="col" className="py-2 px-3 text-right font-medium">
                  Harga
                </th>
                <th scope="col" className="py-2 px-3 text-right font-medium">
                  Hari ini
                </th>
                <th scope="col" className="py-2 pl-3 text-right font-medium">
                  {activeTab === "active" ? "Nilai transaksi" : "Volume"}
                </th>
              </tr>
            </thead>
            <tbody className="text-[13px]">
              {stocks.slice(0, MOVER_ROWS).map((st) => {
                const tone = getDeltaTone(st.changePercent);
                return (
                  <tr
                    key={st.symbol}
                    onClick={() => onSelectStock?.(st.symbol)}
                    className="border-b last:border-b-0 border-slate-100 dark:border-white/[0.05] hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer"
                  >
                    <td className="py-2.5 pr-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <StockAvatar symbol={st.symbol} logoUrl={st.logoUrl} size="sm" />
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSelectStock?.(st.symbol);
                            }}
                            className={`font-bold text-slate-950 dark:text-white hover:underline cursor-pointer rounded-sm ${FOCUS_RING}`}
                          >
                            {st.symbol}
                          </button>
                          <p className="max-w-[9.5rem] truncate text-xs text-slate-600 dark:text-slate-400">
                            {st.sectorLabel || st.companyName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap font-medium text-slate-900 dark:text-slate-100">
                      {formatIdrStockPrice(st.price)}
                    </td>
                    <td
                      className={`py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap font-semibold ${tone.text}`}
                    >
                      {formatSignedPct(st.changePercent)}
                    </td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums whitespace-nowrap text-xs text-slate-700 dark:text-slate-300">
                      {activeTab === "active"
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
  );
}

function NewsItem({ item, onSelectStock }) {
  const label = getSentimentLabelId(item.sentiment);
  const weightPct = Number.isFinite(Number(item.ageWeightPct)) ? Number(item.ageWeightPct) : null;
  const categoryLabel = item.newsCategoryLabel || item.macroTopic || "Pasar Modal";

  return (
    <li className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex min-w-0 items-center gap-2 text-xs">
          <PublisherLogo source={item.source} className="w-4 h-4" />
          <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
            {item.source || "Media finansial"}
          </span>
          <span className="shrink-0 text-slate-600 dark:text-slate-400">
            {formatRelativeTimeId(item.published_at || item.publishedAt)}
          </span>
          {weightPct !== null && (
            <span
              className="shrink-0 font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400"
              title="Bobot usia berita (time decay 7 hari)"
            >
              bobot {weightPct}%
            </span>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs">
          {item.issuerSymbol && (
            <button
              type="button"
              onClick={() => onSelectStock?.(item.issuerSymbol)}
              className={`rounded bg-slate-100 dark:bg-white/[0.08] px-1.5 py-0.5 font-mono font-semibold text-slate-800 dark:text-slate-200 hover:underline cursor-pointer ${FOCUS_RING}`}
            >
              {item.issuerSymbol}
            </button>
          )}
          <span className="text-slate-600 dark:text-slate-400">{categoryLabel}</span>
          <span
            className={`rounded px-1.5 py-0.5 font-semibold ${getSentimentBadgeClass(item.sentiment)}`}
          >
            {label}
          </span>
        </div>
      </div>

      {item.url ? (
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`block text-[13px] sm:text-sm font-semibold leading-snug text-slate-950 dark:text-white hover:underline rounded-sm ${FOCUS_RING}`}
        >
          <span className="line-clamp-2">{item.title}</span>
        </a>
      ) : (
        <p className="line-clamp-2 text-[13px] sm:text-sm font-semibold leading-snug text-slate-950 dark:text-white">
          {item.title}
        </p>
      )}

      {item.alasan_singkat && (
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 line-clamp-2">
          <span className="font-semibold text-slate-700 dark:text-slate-300">Dampak ke IDX80: </span>
          {item.alasan_singkat}
        </p>
      )}
    </li>
  );
}

function MacroNews({ macroNews, newsSentiment, partial, onSelectStock }) {
  const [sentimentFilter, setSentimentFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [expanded, setExpanded] = useState(false);

  const categoryFiltered = useMemo(() => {
    if (categoryFilter === "ALL") return macroNews;
    return macroNews.filter((item) => item?.newsCategory === categoryFilter);
  }, [macroNews, categoryFilter]);

  const counts = useMemo(() => {
    const c = { ALL: categoryFiltered.length, Positif: 0, Netral: 0, Negatif: 0 };
    for (const item of categoryFiltered) c[getSentimentLabelId(item?.sentiment)] += 1;
    return c;
  }, [categoryFiltered]);

  const categoryCounts = useMemo(() => {
    const cc = {
      ALL: macroNews.length,
      ekonomi_indonesia: 0,
      pasar_modal: 0,
      emiten_idx80: 0,
      global_komoditas: 0,
    };
    for (const item of macroNews) {
      if (item?.newsCategory && cc[item.newsCategory] !== undefined) {
        cc[item.newsCategory] += 1;
      }
    }
    return cc;
  }, [macroNews]);

  const sentimentOptions = [
    { id: "ALL", label: "Semua", count: counts.ALL },
    { id: "Positif", label: "Positif", count: counts.Positif },
    { id: "Netral", label: "Netral", count: counts.Netral },
    { id: "Negatif", label: "Negatif", count: counts.Negatif },
  ];

  const filtered = useMemo(
    () =>
      sentimentFilter === "ALL"
        ? categoryFiltered
        : categoryFiltered.filter((item) => getSentimentLabelId(item?.sentiment) === sentimentFilter),
    [categoryFiltered, sentimentFilter]
  );

  const visible = expanded ? filtered : filtered.slice(0, NEWS_PAGE_SIZE);
  const hiddenCount = filtered.length - visible.length;

  const handleSentimentFilter = (next) => {
    setSentimentFilter(next);
    setExpanded(false);
  };

  const handleCategoryFilter = (next) => {
    setCategoryFilter(next);
    setSentimentFilter("ALL");
    setExpanded(false);
  };

  return (
    <div
      className={`lg:col-span-7 p-5 sm:p-6 flex flex-col gap-4 border-t lg:border-t-0 lg:border-l ${HAIRLINE}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
            Berita sentimen IDX80 (7 hari terakhir)
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            {macroNews.length} berita unik dari 4 kategori (maks {newsSentiment?.maxPerIssuer || 3}{" "}
            berita per emiten, bebas duplikat lintas portal)
          </p>
        </div>
        <PartialNote show={partial} />
      </div>

      {/* Filter Kategori Berita (4 Kategori + Semua) */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Saring kategori berita">
        {NEWS_CATEGORIES.map((cat) => {
          const active = categoryFilter === cat.id;
          const cnt = categoryCounts[cat.id] ?? 0;
          return (
            <button
              key={cat.id}
              type="button"
              aria-pressed={active}
              onClick={() => handleCategoryFilter(cat.id)}
              className={`h-7 px-2.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${FOCUS_RING} ${
                active
                  ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950"
                  : "border-slate-200 dark:border-white/[0.1] bg-white dark:bg-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.05]"
              }`}
            >
              {cat.label}
              <span className={`ml-1.5 font-mono tabular-nums ${active ? "opacity-80" : "text-slate-500 dark:text-slate-400"}`}>
                {cnt}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filter Sentimen Berita */}
      <Segmented
        ariaLabel="Saring berita menurut sentimen"
        options={sentimentOptions}
        value={sentimentFilter}
        onChange={handleSentimentFilter}
        className="self-start"
      />

      {macroNews.length === 0 ? (
        <EmptyFrame>
          Belum ada berita unik dalam 7 hari terakhir yang lolos penyaringan. Muat ulang beberapa
          saat lagi.
        </EmptyFrame>
      ) : filtered.length === 0 ? (
        <EmptyFrame>
          Tidak ada berita pada kombinasi kategori dan sentimen ini.
        </EmptyFrame>
      ) : (
        <>
          <ul className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {visible.map((item, idx) => (
              <NewsItem
                key={item.id || `${item.title}-${idx}`}
                item={item}
                onSelectStock={onSelectStock}
              />
            ))}
          </ul>
          {(hiddenCount > 0 || expanded) && filtered.length > NEWS_PAGE_SIZE && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className={`self-start text-xs font-semibold text-slate-900 dark:text-slate-100 hover:underline cursor-pointer rounded-sm ${FOCUS_RING}`}
            >
              {expanded ? "Tampilkan lebih sedikit" : `Tampilkan ${hiddenCount} berita lainnya`}
            </button>
          )}
        </>
      )}
    </div>
  );
}

export default function MoversAndMacroNewsSection({
  movers,
  macroNews = [],
  newsSentiment,
  sectionStatus,
  onSelectStock,
  onCompareStocks,
}) {
  return (
    <section aria-label="Saham penggerak dan berita sentimen IDX80" className={PANEL_CLASS}>
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <Movers movers={movers} onSelectStock={onSelectStock} onCompareStocks={onCompareStocks} />
        <MacroNews
          macroNews={macroNews}
          newsSentiment={newsSentiment}
          partial={sectionStatus?.macroNews?.available === false}
          onSelectStock={onSelectStock}
        />
      </div>
    </section>
  );
}
