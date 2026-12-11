import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, Minus, TrendingDown, TrendingUp } from "lucide-react";
import StockAvatar from "../views/comparison/StockAvatar";
import { PublisherLogo } from "../dashboard/LatestNewsSection";
import {
  formatCompactIdr,
  formatCompactShares,
  formatIdrStockPrice,
  formatRelativeTimeId,
  formatSignedPct,
  getDeltaTone,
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
  { id: "ALL", label: "Semua" },
  { id: "ekonomi_indonesia", label: "Ekonomi" },
  { id: "pasar_modal", label: "Pasar Modal" },
  { id: "emiten_idx80", label: "Emiten IDX80" },
  { id: "global_komoditas", label: "Global & Komoditas" },
];

const DEFAULT_FALLBACK_PHOTO =
  "https://foto.kontan.co.id/IiOs-O1hRpgtIi4fFQeI_TpN_cQ=/smart/2025/05/27/15854717p.jpg";

const NEWS_PAGE_SIZE = 4;
const MOVER_ROWS = 8;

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
    <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col gap-4">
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
        <div className="overflow-x-auto -mx-1 px-1 flex-1">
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
                    <td className="py-3 pr-3">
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
                          <p className="max-w-[11rem] truncate text-xs text-slate-600 dark:text-slate-400">
                            {st.sectorLabel || st.companyName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap font-medium text-slate-900 dark:text-slate-100">
                      {formatIdrStockPrice(st.price)}
                    </td>
                    <td
                      className={`py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap font-semibold ${tone.text}`}
                    >
                      {formatSignedPct(st.changePercent)}
                    </td>
                    <td className="py-3 pl-3 text-right font-mono tabular-nums whitespace-nowrap text-xs text-slate-700 dark:text-slate-300">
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

function NewsCardItem({ item, onSelectStock }) {
  const [imgSrc, setImgSrc] = useState(item.imageUrl || DEFAULT_FALLBACK_PHOTO);
  const label = getSentimentLabelId(item.sentiment);
  const tagText = item.issuerSymbol || item.newsCategoryLabel || item.macroTopic || "Pasar Modal";

  const sentimentColor =
    label === "Positif"
      ? "text-emerald-600 dark:text-emerald-400"
      : label === "Negatif"
        ? "text-rose-600 dark:text-rose-400"
        : "text-slate-600 dark:text-slate-400";

  const SentimentIcon =
    label === "Positif" ? TrendingUp : label === "Negatif" ? TrendingDown : Minus;

  return (
    <li className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#10131b] overflow-hidden flex flex-col sm:flex-row hover:border-slate-300 dark:hover:border-white/20 transition-colors">
      {/* Foto Artikel di Kiri */}
      <div className="sm:w-40 sm:min-w-[160px] h-36 sm:h-[116px] shrink-0 bg-slate-100 dark:bg-white/[0.04] overflow-hidden">
        <img
          src={imgSrc}
          alt={item.title || "Berita pasar saham"}
          width={160}
          height={116}
          loading="lazy"
          onError={() => {
            if (imgSrc !== DEFAULT_FALLBACK_PHOTO) {
              setImgSrc(DEFAULT_FALLBACK_PHOTO);
            }
          }}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Konten Kartu di Kanan */}
      <div className="flex-1 min-w-0 p-3 sm:px-4 sm:py-3 flex flex-col justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2 text-[11px]">
            {item.issuerSymbol ? (
              <button
                type="button"
                onClick={() => onSelectStock?.(item.issuerSymbol)}
                className={`font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:underline cursor-pointer rounded-sm ${FOCUS_RING}`}
              >
                {item.issuerSymbol}
              </button>
            ) : (
              <span className="font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 truncate">
                {tagText}
              </span>
            )}
            <span className="inline-flex items-center gap-1 shrink-0 text-slate-500 dark:text-slate-400">
              <Clock className="w-3 h-3" aria-hidden="true" />
              <span>{formatRelativeTimeId(item.published_at || item.publishedAt)}</span>
            </span>
          </div>

          {item.url ? (
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`block text-[13px] font-bold leading-snug text-slate-950 dark:text-white hover:underline rounded-sm ${FOCUS_RING}`}
            >
              <span className="line-clamp-2">{item.title}</span>
            </a>
          ) : (
            <p className="line-clamp-2 text-[13px] font-bold leading-snug text-slate-950 dark:text-white">
              {item.title}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 text-xs pt-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <PublisherLogo source={item.source} className="w-4 h-4" />
            <span className="truncate font-medium text-slate-700 dark:text-slate-300">
              {item.source || "Media finansial"}
            </span>
          </div>

          <span className={`inline-flex items-center gap-1 shrink-0 font-semibold ${sentimentColor}`}>
            <SentimentIcon className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{label}</span>
          </span>
        </div>
      </div>
    </li>
  );
}

function MacroNews({ macroNews, newsSentiment, partial, onSelectStock }) {
  const [sentimentFilter, setSentimentFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [page, setPage] = useState(1);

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

  const totalPages = Math.max(1, Math.ceil(filtered.length / NEWS_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * NEWS_PAGE_SIZE;
  const visible = filtered.slice(startIndex, startIndex + NEWS_PAGE_SIZE);

  const handleSentimentFilter = (next) => {
    setSentimentFilter(next);
    setPage(1);
  };

  const handleCategoryFilter = (next) => {
    setCategoryFilter(next);
    setSentimentFilter("ALL");
    setPage(1);
  };

  return (
    <div
      className={`lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-4 border-t lg:border-t-0 lg:border-l ${HAIRLINE}`}
    >
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <div>
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
              Berita sentimen IDX80 (7 hari terakhir)
            </h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
              {macroNews.length} berita unik dari 4 kategori (maks {newsSentiment?.maxPerIssuer || 3}{" "}
              berita per emiten)
            </p>
          </div>
          <PartialNote show={partial} />
        </div>

        {/* Filter Kategori + Sentimen */}
        <div className="space-y-2">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Saring kategori berita"
          >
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
                  <span
                    className={`ml-1.5 font-mono tabular-nums ${
                      active ? "opacity-80" : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {cnt}
                  </span>
                </button>
              );
            })}
          </div>

          <Segmented
            ariaLabel="Saring berita menurut sentimen"
            options={sentimentOptions}
            value={sentimentFilter}
            onChange={handleSentimentFilter}
          />
        </div>

        {macroNews.length === 0 ? (
          <EmptyFrame>
            Belum ada berita unik dalam 7 hari terakhir yang lolos penyaringan. Muat ulang beberapa
            saat lagi.
          </EmptyFrame>
        ) : filtered.length === 0 ? (
          <EmptyFrame>Tidak ada berita pada kombinasi kategori dan sentimen ini.</EmptyFrame>
        ) : (
          <ul className="space-y-2.5">
            {visible.map((item, idx) => (
              <NewsCardItem
                key={item.id || `${item.title}-${startIndex + idx}`}
                item={item}
                onSelectStock={onSelectStock}
              />
            ))}
          </ul>
        )}
      </div>

      {/* Pagination Berita */}
      {totalPages > 1 && (
        <nav
          aria-label="Navigasi halaman berita"
          className={`pt-3 border-t ${HAIRLINE} flex items-center justify-between gap-2 text-xs`}
        >
          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
            Halaman {safePage} dari {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className={`h-8 px-2.5 rounded-md border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-transparent text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 font-medium hover:bg-slate-50 dark:hover:bg-white/[0.06] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${FOCUS_RING}`}
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sebelumnya</span>
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className={`h-8 px-2.5 rounded-md border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-transparent text-slate-800 dark:text-slate-200 inline-flex items-center gap-1 font-medium hover:bg-slate-50 dark:hover:bg-white/[0.06] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${FOCUS_RING}`}
            >
              <span>Berikutnya</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </nav>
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
