import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Bookmark,
  Layers,
  LogIn,
  Plus,
  UserPlus,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useWatchlist } from "@/lib/watchlist";
import { fetchIdx80Catalog } from "@/lib/api";
import { IconStack } from "@/components/ui/reui-icon-stack";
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
  const { isLoading: isAuthLoading, openAuthModal } = useAuth();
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

  const starterSymbols = useMemo(() => {
    const preferred = ["BBCA", "BMRI", "BBRI", "TLKM"];
    const available = new Set(catalog.map((c) => c.symbol));
    return preferred.filter((sym) => available.has(sym));
  }, [catalog]);

  const isInitialLoading =
    (isAuthenticated && watchlistLoading && watchedStocks.length === 0) ||
    (isAuthenticated && catalogLoading && watchedStocks.length === 0);

  if (!isAuthLoading && !isAuthenticated) {
    return (
      <div className="w-full min-h-[calc(100vh-12rem)] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md flex flex-col items-center text-center gap-6">
          <div className="flex flex-col items-center gap-4">
            <IconStack aria-hidden="true" className="h-28 w-24">
              <Bookmark
                className="w-6 h-6 text-slate-900 dark:text-white"
                aria-hidden="true"
              />
            </IconStack>

            <div className="space-y-1.5">
              <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                Watchlist Saham
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 leading-relaxed max-w-sm">
                Masuk atau buat akun terlebih dahulu untuk menyimpan dan memantau daftar emiten pilihan Anda di semua perangkat.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="min-h-[38px] px-4 rounded-lg bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-zinc-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Login</span>
            </button>
            <button
              type="button"
              onClick={() => openAuthModal("register")}
              className="min-h-[38px] px-4 rounded-lg border border-slate-300 text-slate-900 hover:bg-slate-100 dark:border-white/20 dark:text-white dark:hover:bg-white/[0.08] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Daftar</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative min-h-[75vh] space-y-5 ${
        activeCompareSymbols.length > 0 ? "pb-44 sm:pb-24" : "pb-10"
      }`}
    >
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
        <div className="max-w-lg mx-auto py-12 sm:py-16 px-2 flex flex-col items-center text-center gap-6">
          {/* Ilustrasi baris watchlist kosong (minimalis, tanpa card box / tanpa titik status) */}
          <div
            aria-hidden="true"
            className="w-full max-w-[300px] divide-y divide-slate-200/80 dark:divide-white/[0.08] border-y border-slate-200/80 dark:border-white/[0.08]"
          >
            <div className="flex items-center justify-between py-2.5 px-1 opacity-75">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-slate-200/70 dark:bg-white/[0.07]" />
                <div className="space-y-1.5 text-left">
                  <div className="h-2 w-12 rounded-sm bg-slate-300/80 dark:bg-white/[0.14]" />
                  <div className="h-1.5 w-20 rounded-sm bg-slate-200/80 dark:bg-white/[0.07]" />
                </div>
              </div>
              <div className="space-y-1.5 flex flex-col items-end">
                <div className="h-2 w-14 rounded-sm bg-slate-300/80 dark:bg-white/[0.12]" />
                <div className="h-1.5 w-10 rounded-sm bg-slate-200/80 dark:bg-white/[0.06]" />
              </div>
            </div>
            <div className="flex items-center justify-between py-2.5 px-1 opacity-45">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-slate-200/70 dark:bg-white/[0.06]" />
                <div className="space-y-1.5 text-left">
                  <div className="h-2 w-10 rounded-sm bg-slate-300/80 dark:bg-white/[0.12]" />
                  <div className="h-1.5 w-24 rounded-sm bg-slate-200/80 dark:bg-white/[0.06]" />
                </div>
              </div>
              <div className="space-y-1.5 flex flex-col items-end">
                <div className="h-2 w-12 rounded-sm bg-slate-300/80 dark:bg-white/[0.1]" />
                <div className="h-1.5 w-9 rounded-sm bg-slate-200/80 dark:bg-white/[0.05]" />
              </div>
            </div>
            <div className="flex items-center justify-between py-2.5 px-1 opacity-25">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-slate-200/70 dark:bg-white/[0.05]" />
                <div className="space-y-1.5 text-left">
                  <div className="h-2 w-14 rounded-sm bg-slate-300/80 dark:bg-white/[0.1]" />
                  <div className="h-1.5 w-16 rounded-sm bg-slate-200/80 dark:bg-white/[0.05]" />
                </div>
              </div>
              <div className="space-y-1.5 flex flex-col items-end">
                <div className="h-2 w-11 rounded-sm bg-slate-300/80 dark:bg-white/[0.08]" />
                <div className="h-1.5 w-8 rounded-sm bg-slate-200/80 dark:bg-white/[0.04]" />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <h2 className="text-base sm:text-lg font-semibold tracking-tight text-slate-950 dark:text-white">
              Belum ada saham yang dipantau
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 leading-relaxed max-w-sm">
              Cari emiten pada kolom di atas, tambahkan saham populer di bawah, atau jelajahi seluruh daftar IDX80.
            </p>
          </div>

          {starterSymbols.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {starterSymbols.map((sym) => {
                const isPending = pendingSymbols.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    disabled={isPending}
                    onClick={() => addToWatchlist(sym)}
                    className="min-h-[34px] px-3 rounded-lg border border-slate-200 dark:border-white/[0.14] text-slate-800 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-white/[0.07] text-xs font-mono font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{sym}</span>
                  </button>
                );
              })}
            </div>
          )}

          {onBrowseCatalog && (
            <button
              type="button"
              onClick={onBrowseCatalog}
              className="min-h-[38px] px-4 rounded-lg bg-slate-950 hover:bg-slate-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold transition-colors cursor-pointer inline-flex items-center gap-2"
            >
              <Layers className="w-4 h-4" aria-hidden="true" />
              <span>Buka Stock Screener</span>
            </button>
          )}
        </div>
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
