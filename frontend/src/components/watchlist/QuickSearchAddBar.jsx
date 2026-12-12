import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2, Plus, Search, X } from "lucide-react";
import { stocksApi } from "@/services/apiClient";
import { formatPercentage, formatPriceIDR, formatRatioMultiple } from "./watchlistFormatters";

/**
 * Bar pencarian cepat di halaman Watchlist (FR-WCH-002)
 * untuk langsung mencari dan menambahkan emiten IDX ke daftar pantauan.
 */
export default function QuickSearchAddBar({
  catalog = [],
  watchlistSymbols = [],
  pendingSymbols = [],
  onAddStock,
}) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [remoteResults, setRemoteResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const containerRef = useRef(null);

  const normalizedQuery = query.trim().toLowerCase();

  // Tutup dropdown saat klik di luar area pencarian
  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  // Cari ke API backend /api/stocks/search saat user mengetik (>= 1 karakter) agar emiten non-IDX80 pun terjangkau
  useEffect(() => {
    if (!normalizedQuery) return undefined;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setIsSearching(true);
        const json = await stocksApi.searchStocks(query.trim(), {
          includeAll: true,
          signal: controller.signal,
        });
        if (!controller.signal.aborted && json?.success && Array.isArray(json.data)) {
          setRemoteResults(json.data);
        }
      } catch (err) {
        if (err?.name !== "AbortError") {
          setRemoteResults(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 180);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [normalizedQuery, query]);

  const activeRemoteResults = normalizedQuery ? remoteResults : null;

  const catalogBySymbol = useMemo(() => {
    const map = new Map();
    for (const stock of catalog) {
      if (stock?.symbol) {
        map.set(String(stock.symbol).toUpperCase(), stock);
      }
    }
    return map;
  }, [catalog]);

  const suggestions = useMemo(() => {
    let source = [];
    if (!normalizedQuery) {
      source = catalog.slice(0, 8);
    } else {
      const localMatches = catalog.filter((s) => {
        const sym = String(s.symbol || "").toLowerCase();
        const name = String(s.companyName || "").toLowerCase();
        return sym.includes(normalizedQuery) || name.includes(normalizedQuery);
      });

      const mergedMap = new Map();
      for (const item of localMatches) {
        mergedMap.set(item.symbol, item);
      }
      if (Array.isArray(activeRemoteResults)) {
        for (const item of activeRemoteResults) {
          const enriched = catalogBySymbol.get(item.symbol) || item;
          if (!mergedMap.has(item.symbol)) {
            mergedMap.set(item.symbol, enriched);
          }
        }
      }
      source = Array.from(mergedMap.values());
      source.sort((a, b) => {
        const aExact = String(a.symbol || "").toLowerCase() === normalizedQuery ? 0 : 1;
        const bExact = String(b.symbol || "").toLowerCase() === normalizedQuery ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        const aStarts = String(a.symbol || "").toLowerCase().startsWith(normalizedQuery) ? 0 : 1;
        const bStarts = String(b.symbol || "").toLowerCase().startsWith(normalizedQuery) ? 0 : 1;
        if (aStarts !== bStarts) return aStarts - bStarts;
        return String(a.symbol || "").localeCompare(String(b.symbol || ""));
      });
    }
    return source.slice(0, 8);
  }, [catalog, catalogBySymbol, normalizedQuery, activeRemoteResults]);

  const handleSelectStock = async (stock) => {
    const sym = String(stock?.symbol || "").toUpperCase();
    if (!sym || !onAddStock) return;

    if (watchlistSymbols.includes(sym)) {
      setFeedback({
        type: "info",
        message: `${sym} sudah tersimpan di daftar watchlist Anda.`,
      });
      return;
    }

    const res = await onAddStock(sym);
    if (res?.ok) {
      setFeedback({
        type: "success",
        message: `${sym} berhasil ditambahkan ke watchlist.`,
      });
      setQuery("");
      setIsOpen(false);
    } else {
      setFeedback({
        type: "error",
        message: res?.message || `Gagal menambahkan ${sym}.`,
      });
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (!isOpen && (e.key === "ArrowDown" || e.key === "Enter")) {
      setIsOpen(true);
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        suggestions.length > 0 ? (prev + 1) % suggestions.length : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        suggestions.length > 0
          ? (prev - 1 + suggestions.length) % suggestions.length
          : 0
      );
    } else if (e.key === "Enter" && suggestions.length > 0) {
      e.preventDefault();
      const target = suggestions[activeIndex] || suggestions[0];
      if (target) handleSelectStock(target);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search
          className="w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            const nextVal = e.target.value;
            setQuery(nextVal);
            setActiveIndex(0);
            setIsOpen(true);
            setFeedback(null);
            if (!nextVal.trim()) {
              setRemoteResults(null);
              setIsSearching(false);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder="Cari & tambah emiten ke watchlist (misal: BBCA, TLKM, Bank Mandiri)..."
          aria-label="Cari dan tambah emiten ke watchlist"
          aria-expanded={isOpen}
          aria-controls="watchlist-quick-add-list"
          className="w-full h-11 pl-10 pr-10 rounded-xl border border-slate-200 dark:border-white/[0.1] bg-white dark:bg-[#0c0e14] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 transition-colors"
        />
        {isSearching ? (
          <Loader2
            className="w-4 h-4 text-slate-400 animate-spin absolute right-3.5"
            aria-hidden="true"
          />
        ) : query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setRemoteResults(null);
              setIsSearching(false);
              setActiveIndex(0);
              setFeedback(null);
            }}
            aria-label="Bersihkan pencarian"
            className="absolute right-2.5 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        ) : null}
      </div>

      {/* Feedback penambahan */}
      {feedback && (
        <div
          role="status"
          className={`mt-2 px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center justify-between gap-2 ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]"
              : feedback.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-700 dark:bg-[#2a0e12] dark:border-[#4c151c] dark:text-[#f87171]"
                : "bg-slate-50 border-slate-200 text-slate-700 dark:bg-[#12151e] dark:border-white/[0.1] dark:text-slate-300"
          }`}
        >
          <span>{feedback.message}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup pesan"
            className="p-0.5 opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Dropdown hasil pencarian */}
      {isOpen && (
        <div
          id="watchlist-quick-add-list"
          role="listbox"
          className="absolute left-0 right-0 top-[48px] z-30 rounded-xl border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#12151e] shadow-lg overflow-hidden"
        >
          {suggestions.length === 0 ? (
            <div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-zinc-400">
              {normalizedQuery
                ? `Emiten "${query.trim()}" tidak ditemukan pada daftar saham IDX.`
                : "Katalog saham sedang dimuat..."}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-white/[0.06] max-h-80 overflow-y-auto">
              {suggestions.map((item, idx) => {
                const sym = String(item.symbol || "").toUpperCase();
                const isAdded = watchlistSymbols.includes(sym);
                const isPending = pendingSymbols.includes(sym);
                const price = item.dailyPrice?.closePrice ?? item.price ?? null;
                const changePct =
                  item.dailyPrice?.changePercent ?? item.changePercent ?? null;
                const pe = item.fundamentals?.peRatio ?? item.peRatio ?? null;
                const isUp = Number(changePct) >= 0;

                return (
                  <li key={sym} role="option" aria-selected={idx === activeIndex}>
                    <button
                      type="button"
                      disabled={isPending}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handleSelectStock(item)}
                      className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        idx === activeIndex
                          ? "bg-slate-50 dark:bg-white/[0.05]"
                          : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-white dark:bg-zinc-900 border border-slate-200 dark:border-white/10 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                          <img
                            src={
                              item.logoUrl ||
                              `https://assets.stockbit.com/logos/companies/${sym}.png`
                            }
                            alt={sym}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              e.currentTarget.style.display = "none";
                            }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-slate-900 dark:text-white">
                              {sym}
                            </span>
                            {item.sector && (
                              <span className="hidden sm:inline-block text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-zinc-300 truncate max-w-[140px]">
                                {item.sector}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 dark:text-zinc-400 truncate max-w-[200px] sm:max-w-[340px]">
                            {item.companyName}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {price !== null && (
                          <div className="hidden sm:block text-right font-mono tabular-nums">
                            <div className="text-xs font-bold text-slate-900 dark:text-white">
                              {formatPriceIDR(price)}
                            </div>
                            <div className="text-[11px] flex items-center justify-end gap-2">
                              {changePct !== null && (
                                <span
                                  className={
                                    isUp
                                      ? "text-emerald-700 dark:text-[#34d399]"
                                      : "text-rose-700 dark:text-[#f87171]"
                                  }
                                >
                                  {formatPercentage(changePct)}
                                </span>
                              )}
                              {pe !== null && (
                                <span className="text-slate-500 dark:text-zinc-400">
                                  PER {formatRatioMultiple(pe)}
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${
                            isAdded
                              ? "bg-slate-100 border-slate-300 text-slate-700 dark:bg-white/[0.08] dark:border-white/[0.18] dark:text-white"
                              : "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                          }`}
                        >
                          {isPending ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Tersimpan</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Tambah</span>
                            </>
                          )}
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
