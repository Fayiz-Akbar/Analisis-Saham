import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, Plus, Search, X } from "lucide-react";
import { stocksApi } from "@/services/apiClient";
import { LoadingMark } from "@/components/ui/InvestpediaLoader";

/**
 * Pencarian & Penambahan Emiten Konteks untuk AI Assistant (maks. 4 saham per percakapan).
 * Mendukung pencarian nama perusahaan (mis. "mandiri" -> BMRI) maupun kode ticker (BBCA, TLKM).
 */
export default function AiStockContextPicker({
  stocksCatalog = [],
  selectedSymbols = [],
  onAddSymbol,
  onRemoveSymbol,
  maxSymbols = 4,
  compact = false,
}) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [remoteResults, setRemoteResults] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef(null);

  const normalizedQuery = query.trim().toLowerCase();

  useEffect(() => {
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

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

  const activeRemote = normalizedQuery ? remoteResults : null;

  const catalogBySymbol = useMemo(() => {
    const map = new Map();
    for (const item of stocksCatalog) {
      if (item?.symbol) map.set(String(item.symbol).toUpperCase(), item);
    }
    return map;
  }, [stocksCatalog]);

  const suggestions = useMemo(() => {
    let list = [];
    if (!normalizedQuery) {
      list = stocksCatalog.slice(0, 7);
    } else {
      const merged = new Map();
      for (const s of stocksCatalog) {
        const sym = String(s.symbol || "").toLowerCase();
        const name = String(s.companyName || "").toLowerCase();
        if (sym.includes(normalizedQuery) || name.includes(normalizedQuery)) {
          merged.set(s.symbol, s);
        }
      }
      if (Array.isArray(activeRemote)) {
        for (const s of activeRemote) {
          const full = catalogBySymbol.get(s.symbol) || s;
          if (!merged.has(s.symbol)) merged.set(s.symbol, full);
        }
      }
      list = Array.from(merged.values());
      list.sort((a, b) => {
        const aExact = String(a.symbol || "").toLowerCase() === normalizedQuery ? 0 : 1;
        const bExact = String(b.symbol || "").toLowerCase() === normalizedQuery ? 0 : 1;
        if (aExact !== bExact) return aExact - bExact;
        const aStart = String(a.symbol || "").toLowerCase().startsWith(normalizedQuery) ? 0 : 1;
        const bStart = String(b.symbol || "").toLowerCase().startsWith(normalizedQuery) ? 0 : 1;
        if (aStart !== bStart) return aStart - bStart;
        return String(a.symbol || "").localeCompare(String(b.symbol || ""));
      });
    }
    return list.slice(0, 7);
  }, [activeRemote, catalogBySymbol, normalizedQuery, stocksCatalog]);

  const handlePick = (stock) => {
    const sym = String(stock?.symbol || "").trim().toUpperCase();
    if (!sym) return;
    if (selectedSymbols.includes(sym)) {
      onRemoveSymbol?.(sym);
    } else if (selectedSymbols.length < maxSymbols) {
      onAddSymbol?.(sym);
    }
    setQuery("");
    setRemoteResults(null);
    setIsSearching(false);
    setIsOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setIsOpen(false);
      return;
    }
    if (!isOpen && (e.key === "ArrowDown" || e.key === "Enter")) {
      setIsOpen(true);
    }
    if (e.key === "ArrowDown" && suggestions.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp" && suggestions.length > 0) {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + suggestions.length) % suggestions.length);
    } else if (e.key === "Enter" && suggestions.length > 0 && isOpen) {
      e.preventDefault();
      handlePick(suggestions[activeIndex] || suggestions[0]);
    }
  };

  const limitReached = selectedSymbols.length >= maxSymbols;

  return (
    <div ref={rootRef} className="relative space-y-2">
      <div className="relative flex items-center">
        <Search
          className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 absolute left-2.5 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setActiveIndex(0);
            setIsOpen(true);
            if (!val.trim()) {
              setRemoteResults(null);
              setIsSearching(false);
            }
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            limitReached
              ? `Maks. ${maxSymbols} emiten aktif`
              : "Cari emiten (mis. Mandiri, BBCA)..."
          }
          aria-label="Cari dan tambahkan emiten untuk dibahas AI"
          className={`w-full pl-8 pr-8 rounded-lg text-xs bg-slate-50 dark:bg-[#15171e] border border-slate-200 dark:border-[#272b36] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-sky-500/30 ${
            compact ? "h-8" : "h-9"
          }`}
        />
        {isSearching ? (
          <span className="absolute right-2.5 flex items-center pointer-events-none">
            <LoadingMark size="xs" />
          </span>
        ) : query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setRemoteResults(null);
              setIsSearching(false);
            }}
            aria-label="Bersihkan pencarian emiten"
            className="absolute right-2 p-0.5 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : null}
      </div>

      {/* Daftar chip emiten yang sedang dibahas */}
      {!compact && selectedSymbols.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {selectedSymbols.map((sym) => {
            const info = catalogBySymbol.get(sym);
            return (
              <span
                key={sym}
                title={info?.companyName || sym}
                className="inline-flex items-center gap-1 pl-2 pr-1 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-slate-100 dark:bg-white/[0.08] text-slate-900 dark:text-white border border-slate-200 dark:border-white/[0.12]"
              >
                <span>{sym}</span>
                <button
                  type="button"
                  onClick={() => onRemoveSymbol?.(sym)}
                  aria-label={`Hapus ${sym} dari konteks`}
                  className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-white/10 text-slate-500 dark:text-zinc-400 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}

      {/* Dropdown hasil pencarian emiten */}
      {isOpen && (
        <div className="absolute left-0 right-0 top-[38px] z-40 rounded-xl border border-slate-200 dark:border-white/[0.14] bg-white dark:bg-[#12151e] shadow-lg overflow-hidden">
          {suggestions.length === 0 ? (
            <div className="px-3 py-4 text-center text-[11px] text-slate-500 dark:text-zinc-400">
              {normalizedQuery
                ? `Emiten "${query.trim()}" tidak ditemukan.`
                : "Katalog emiten sedang dimuat..."}
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-white/[0.06] max-h-60 overflow-y-auto">
              {suggestions.map((item, idx) => {
                const sym = String(item.symbol || "").toUpperCase();
                const isSelected = selectedSymbols.includes(sym);
                const disabledAdd = !isSelected && limitReached;
                return (
                  <li key={sym}>
                    <button
                      type="button"
                      disabled={disabledAdd}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => handlePick(item)}
                      className={`w-full px-2.5 py-2 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer disabled:opacity-45 ${
                        idx === activeIndex
                          ? "bg-slate-50 dark:bg-white/[0.06]"
                          : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-mono font-bold text-xs text-slate-900 dark:text-white">
                          {sym}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-zinc-400 truncate max-w-[165px]">
                          {item.companyName}
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border shrink-0 ${
                          isSelected
                            ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                            : "bg-slate-100 text-slate-700 border-slate-200 dark:bg-white/[0.08] dark:text-zinc-200 dark:border-white/[0.14]"
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Aktif</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-3 h-3" />
                            <span>Bahas</span>
                          </>
                        )}
                      </span>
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
