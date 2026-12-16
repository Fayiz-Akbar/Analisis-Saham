import React, { useCallback, useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Layers,
  Star,
  X,
} from "lucide-react";
import { useWatchlist } from "@/lib/watchlist";
import { fetchIdx80Catalog } from "@/lib/api";
import QuickSearchAddBar from "@/components/watchlist/QuickSearchAddBar";
import WatchlistStockCard from "@/components/watchlist/WatchlistStockCard";

/**
 * Halaman Utama Watchlist Saham Personal
 * Mendukung sinkronisasi PostgreSQL per akun, pencarian tambah cepat,
 * metrik valuasi PER/PBV, dan seleksi multi-emiten (2-4 saham) untuk komparasi.
 */
export default function WatchlistView({
  onSelectStock,
  onBrowseCatalog,
  onCompareStocks,
}) {
  const {
    watchlistSymbols,
    watchlistItems,
    isAuthenticated,
    isLoading: watchlistLoading,
    error: watchlistError,
    pendingSymbols,
    addToWatchlist,
    removeFromWatchlist,
    refreshWatchlist,
  } = useWatchlist();

  const [catalog, setCatalog] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [compareSymbols, setCompareSymbols] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    fetchIdx80Catalog({ signal: controller.signal })
      .then((list) => {
        if (!controller.signal.aborted && Array.isArray(list)) {
          setCatalog(list);
        }
      })
      .catch((err) => {
        if (err?.name !== "AbortError") {
          console.warn("Gagal memuat katalog saham untuk Watchlist:", err);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCatalogLoading(false);
        }
      });
    return () => controller.abort();
  }, []);

  const activeCompareSymbols = useMemo(
    () => compareSymbols.filter((sym) => watchlistSymbols.includes(sym)),
    [compareSymbols, watchlistSymbols]
  );

  const catalogBySymbol = useMemo(() => {
    const map = new Map();
    for (const s of catalog) {
      if (s?.symbol) map.set(String(s.symbol).toUpperCase(), s);
    }
    return map;
  }, [catalog]);

  // Saat login gunakan data terintegrasi dari PostgreSQL (/api/watchlist);
  // saat tamu gabungkan watchlistSymbols (localStorage) dengan katalog.
  const watchedStocks = useMemo(() => {
    if (isAuthenticated) {
      return watchlistItems.map((item) => {
        const cat = catalogBySymbol.get(item.symbol);
        if (!cat) return item;
        return {
          ...item,
          price: item.price ?? cat.dailyPrice?.closePrice ?? null,
          change: item.change ?? cat.dailyPrice?.changeAmount ?? null,
          changePercent: item.changePercent ?? cat.dailyPrice?.changePercent ?? null,
          highPrice: item.highPrice ?? cat.dailyPrice?.highPrice ?? null,
          lowPrice: item.lowPrice ?? cat.dailyPrice?.lowPrice ?? null,
          volume: item.volume ?? cat.dailyPrice?.volume ?? null,
          marketCap: item.marketCap ?? cat.fundamentals?.marketCap ?? null,
          peRatio: item.peRatio ?? cat.fundamentals?.peRatio ?? null,
          pbvRatio: item.pbvRatio ?? cat.fundamentals?.pbvRatio ?? null,
        };
      });
    }

    return watchlistSymbols
      .map((sym) => {
        const s = catalogBySymbol.get(sym);
        if (!s) return null;
        return {
          symbol: s.symbol,
          companyName: s.companyName,
          sector: s.sector,
          logoUrl: s.logoUrl,
          exchange: s.exchange || "IDX",
          price: s.dailyPrice?.closePrice ?? null,
          change: s.dailyPrice?.changeAmount ?? null,
          changePercent: s.dailyPrice?.changePercent ?? null,
          highPrice: s.dailyPrice?.highPrice ?? null,
          lowPrice: s.dailyPrice?.lowPrice ?? null,
          volume: s.dailyPrice?.volume ?? null,
          marketCap: s.fundamentals?.marketCap ?? null,
          peRatio: s.fundamentals?.peRatio ?? null,
          pbvRatio: s.fundamentals?.pbvRatio ?? null,
          dailyPrice: s.dailyPrice,
          fundamentals: s.fundamentals,
        };
      })
      .filter(Boolean);
  }, [catalogBySymbol, isAuthenticated, watchlistItems, watchlistSymbols]);

  const handleToggleCompare = useCallback(
    (symbol) => {
      const sym = String(symbol || "").toUpperCase();
      setCompareSymbols((prev) => {
        const cleaned = prev.filter((item) => watchlistSymbols.includes(item));
        if (cleaned.includes(sym)) return cleaned.filter((item) => item !== sym);
        if (cleaned.length >= 4) return cleaned;
        return [...cleaned, sym];
      });
    },
    [watchlistSymbols]
  );

  const isInitialLoading =
    (isAuthenticated && watchlistLoading && watchedStocks.length === 0) ||
    (!isAuthenticated && catalogLoading && watchedStocks.length === 0);

  return (
    <div className="relative min-h-[75vh] pb-20 space-y-5">
      {/* Quick Search Add Bar (FR-WCH-002) */}
      <QuickSearchAddBar
        catalog={catalog}
        watchlistSymbols={watchlistSymbols}
        pendingSymbols={pendingSymbols}
        onAddStock={addToWatchlist}
      />

      {/* Pesan Error API Watchlist */}
      {watchlistError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 dark:border-[#4c151c] bg-rose-50 dark:bg-[#2a0e12] px-4 py-3 flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-[#f87171]"
        >
          <span>{watchlistError}</span>
          <button
            type="button"
            onClick={refreshWatchlist}
            className="px-2.5 py-1 rounded-lg bg-white/80 dark:bg-black/30 font-semibold cursor-pointer shrink-0"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Konten Utama */}
      {isInitialLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="h-[340px] rounded-2xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse"
            />
          ))}
        </div>
      ) : watchedStocks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
          <AnimatePresence mode="popLayout">
            {watchedStocks.map((stock, idx) => (
              <WatchlistStockCard
                key={stock.symbol}
                stock={stock}
                isSelectedForCompare={activeCompareSymbols.includes(stock.symbol)}
                compareLimitReached={activeCompareSymbols.length >= 4}
                isPendingRemove={pendingSymbols.includes(stock.symbol)}
                onToggleWatchlist={removeFromWatchlist}
                onToggleCompare={handleToggleCompare}
                onSelectStock={onSelectStock}
                delay={idx * 0.03}
              />
            ))}
          </AnimatePresence>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-dashed border-slate-300 dark:border-white/[0.12] p-6 sm:p-12 text-center bg-slate-50/70 dark:bg-[#0c0e14] max-w-xl mx-auto my-6 sm:my-10"
        >
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-500 flex items-center justify-center mx-auto mb-4">
            <Star className="w-6 h-6" aria-hidden="true" />
          </div>
          <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1.5">
            Watchlist Anda Masih Kosong
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 mb-6 leading-relaxed">
            Gunakan bilah pencarian di atas untuk menambahkan emiten secara langsung, atau jelajahi seluruh saham IDX80 melalui Stock Screener.
          </p>
          {onBrowseCatalog && (
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Jelajahi Saham melalui Screener</span>
            </button>
          )}
        </motion.div>
      )}

      {/* Floating Comparison Bar (FR-WCH-005): Kirim 2-4 Saham ke /komparasi */}
      {activeCompareSymbols.length > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[min(660px,calc(100vw-24px))] rounded-2xl border border-slate-300 dark:border-white/[0.16] bg-white/95 dark:bg-[#12151e]/95 backdrop-blur-md shadow-lg p-3 sm:px-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="text-xs font-semibold text-slate-600 dark:text-zinc-300 mr-1">
              Komparasi ({activeCompareSymbols.length}/4):
            </span>
            {activeCompareSymbols.map((sym) => (
              <span
                key={sym}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-mono font-bold bg-slate-100 dark:bg-white/10 text-slate-900 dark:text-white"
              >
                <span>{sym}</span>
                <button
                  type="button"
                  onClick={() => handleToggleCompare(sym)}
                  aria-label={`Batalkan ${sym} dari komparasi`}
                  className="text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCompareSymbols([])}
              className="px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
            >
              Bersihkan
            </button>
            <button
              type="button"
              disabled={activeCompareSymbols.length < 2}
              onClick={() => onCompareStocks?.(activeCompareSymbols)}
              className="h-9 px-4 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-zinc-200 disabled:opacity-45 cursor-pointer inline-flex items-center gap-1.5"
            >
              <span>
                {activeCompareSymbols.length < 2
                  ? "Pilih Min. 2 Saham"
                  : `Bandingkan (${activeCompareSymbols.length})`}
              </span>
              {activeCompareSymbols.length >= 2 && (
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
