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
                    className={`border-b last:border-b-0 border-slate-100 dark:border-white/[0.05] hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors cursor-pointer`}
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

function NewsItem({ item }) {
  const label = getSentimentLabelId(item.sentiment);
  return (
    <li className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-xs">
          <PublisherLogo source={item.source} className="w-4 h-4" />
          <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
            {item.source || "Media finansial"}
          </span>
          <span className="shrink-0 text-slate-600 dark:text-slate-400">
            {formatRelativeTimeId(item.published_at || item.publishedAt)}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs">
          {item.macroTopic && (
            <span className="text-slate-600 dark:text-slate-400">{item.macroTopic}</span>
          )}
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
          <span className="font-semibold text-slate-700 dark:text-slate-300">Dampak ke IHSG: </span>
          {item.alasan_singkat}
        </p>
      )}
    </li>
  );
}

function MacroNews({ macroNews, partial }) {
  const [filter, setFilter] = useState("ALL");
  const [expanded, setExpanded] = useState(false);

  const counts = useMemo(() => {
    const c = { ALL: macroNews.length, Positif: 0, Netral: 0, Negatif: 0 };
    for (const item of macroNews) c[getSentimentLabelId(item?.sentiment)] += 1;
    return c;
  }, [macroNews]);

  const filterOptions = [
    { id: "ALL", label: "Semua", count: counts.ALL },
    { id: "Positif", label: "Positif", count: counts.Positif },
    { id: "Netral", label: "Netral", count: counts.Netral },
    { id: "Negatif", label: "Negatif", count: counts.Negatif },
  ];

  const filtered = useMemo(
    () =>
      filter === "ALL"
        ? macroNews
        : macroNews.filter((item) => getSentimentLabelId(item?.sentiment) === filter),
    [macroNews, filter]
  );

  const visible = expanded ? filtered : filtered.slice(0, NEWS_PAGE_SIZE);
  const hiddenCount = filtered.length - visible.length;

  const handleFilter = (next) => {
    setFilter(next);
    setExpanded(false);
  };

  return (
    <div
      className={`lg:col-span-7 p-5 sm:p-6 flex flex-col gap-4 border-t lg:border-t-0 lg:border-l ${HAIRLINE}`}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
            Berita makro dan geopolitik
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
            Media kredibel, 30 hari terakhir, dinilai dari dampaknya ke pasar saham Indonesia
          </p>
        </div>
        <PartialNote show={partial} />
      </div>

      <Segmented
        ariaLabel="Saring berita menurut sentimen"
        options={filterOptions}
        value={filter}
        onChange={handleFilter}
        className="self-start"
      />

      {macroNews.length === 0 ? (
        <EmptyFrame>
          Belum ada berita makro yang lolos penyaringan. Muat ulang beberapa saat lagi.
        </EmptyFrame>
      ) : filtered.length === 0 ? (
        <EmptyFrame>Tidak ada berita dengan sentimen {filter.toLowerCase()} saat ini.</EmptyFrame>
      ) : (
        <>
          <ul className="divide-y divide-slate-100 dark:divide-white/[0.06]">
            {visible.map((item, idx) => (
              <NewsItem key={item.id || `${item.title}-${idx}`} item={item} />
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
  sectionStatus,
  onSelectStock,
  onCompareStocks,
}) {
  return (
    <section aria-label="Saham penggerak dan berita makro" className={PANEL_CLASS}>
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <Movers movers={movers} onSelectStock={onSelectStock} onCompareStocks={onCompareStocks} />
        <MacroNews
          macroNews={macroNews}
          partial={sectionStatus?.macroNews?.available === false}
        />
      </div>
    </section>
  );
}
