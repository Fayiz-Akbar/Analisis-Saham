import React, { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronDown, Search, X } from "lucide-react";

function StockLogoCircle({ symbol, logoUrl, size = "md" }) {
  const [failed, setFailed] = useState(false);
  const cleanSymbol = String(symbol || "").trim().toUpperCase();
  const src =
    logoUrl ||
    (cleanSymbol
      ? `https://assets.stockbit.com/logos/companies/${encodeURIComponent(cleanSymbol)}.png`
      : "");

  const boxClass = size === "sm" ? "w-6 h-6 text-[9px]" : "w-8 h-8 text-[10px]";

  return (
    <span
      className={`${boxClass} rounded-full bg-white border border-slate-200/90 dark:border-white/20 p-0.5 overflow-hidden inline-flex items-center justify-center shrink-0 shadow-2xs font-mono font-bold text-slate-700`}
    >
      {!failed && src ? (
        <img
          src={src}
          alt={cleanSymbol}
          className="w-full h-full object-contain rounded-full"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <span>{cleanSymbol.slice(0, 2) || "ID"}</span>
      )}
    </span>
  );
}

/**
 * Pencarian Kode Saham BEI interaktif dengan logo sirkular, ticker, dan nama emiten lengkap.
 * Menggantikan native browser <datalist> pada Simulator DCA & Backtest Historis.
 */
export default function StockSymbolCombobox({
  id = "stock-symbol-combobox",
  symbol = "",
  onSelectSymbol,
  stocksList = [],
  placeholder = "Cari kode atau nama emiten...",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(0);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const normalizedSymbol = String(symbol || "").trim().toUpperCase();

  const selectedStock = useMemo(
    () =>
      stocksList.find(
        (item) => String(item.symbol || "").toUpperCase() === normalizedSymbol
      ) || null,
    [stocksList, normalizedSymbol]
  );

  const filteredStocks = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return stocksList.slice(0, 80);
    return stocksList
      .filter((item) => {
        const sym = String(item.symbol || "").toLowerCase();
        const name = String(item.companyName || item.name || "").toLowerCase();
        const sector = String(item.sector || "").toLowerCase();
        return sym.includes(q) || name.includes(q) || sector.includes(q);
      })
      .slice(0, 50);
  }, [stocksList, query]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const commitSelection = (nextSymbol) => {
    const clean = String(nextSymbol || "").trim().toUpperCase();
    if (clean) {
      onSelectSymbol?.(clean);
    }
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e) => {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      setOpen(true);
      return;
    }
    if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightIndex((prev) =>
        filteredStocks.length > 0 ? Math.min(filteredStocks.length - 1, prev + 1) : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightIndex((prev) => Math.max(0, prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (filteredStocks[highlightIndex]) {
        commitSelection(filteredStocks[highlightIndex].symbol);
      } else if (query.trim().length >= 2) {
        commitSelection(query.trim());
      }
    }
  };

  const displayValue = open ? query : normalizedSymbol;

  return (
    <div ref={containerRef} className="relative w-full min-w-0">
      <div
        className={`flex items-center gap-2 h-11 px-2.5 rounded-xl border transition-all bg-slate-50/85 dark:bg-[#161619] ${
          open
            ? "border-[#3B82F6] dark:border-[#E3252F] ring-2 ring-[#3B82F6]/20 dark:ring-[#E3252F]/25 bg-white dark:bg-[#121215]"
            : "border-slate-200 dark:border-white/12 hover:border-slate-300 dark:hover:border-white/25"
        }`}
      >
        {open ? (
          <Search
            className="w-4 h-4 text-slate-400 dark:text-[#A1A1AA] shrink-0 ml-1"
            aria-hidden="true"
          />
        ) : (
          <StockLogoCircle
            key={normalizedSymbol}
            symbol={normalizedSymbol}
            logoUrl={selectedStock?.logoUrl}
            size="sm"
          />
        )}

        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls={`${id}-listbox`}
          autoComplete="off"
          value={displayValue}
          onFocus={() => {
            setOpen(true);
            setQuery("");
            setHighlightIndex(0);
          }}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setHighlightIndex(0);
            if (!open) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            open
              ? placeholder
              : selectedStock?.companyName || placeholder
          }
          className="flex-1 min-w-0 bg-transparent text-sm edusim-mono font-bold text-slate-900 dark:text-white placeholder:font-sans placeholder:font-normal placeholder:text-xs placeholder:text-slate-400 focus:outline-none"
        />

        {!open && (selectedStock?.companyName || selectedStock?.name) && (
          <span className="hidden sm:inline text-[11px] text-slate-500 dark:text-[#A1A1AA] truncate max-w-[115px]">
            {selectedStock.companyName || selectedStock.name}
          </span>
        )}

        {open && query && (
          <button
            type="button"
            aria-label="Hapus kata kunci"
            onClick={() => {
              setQuery("");
              setHighlightIndex(0);
              inputRef.current?.focus();
            }}
            className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          aria-label={open ? "Tutup daftar saham" : "Buka daftar saham"}
          onClick={() => {
            if (open) {
              setOpen(false);
              setQuery("");
            } else {
              setOpen(true);
              setQuery("");
              setHighlightIndex(0);
              inputRef.current?.focus();
            }
          }}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-200/70 dark:text-[#A1A1AA] dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-150 ${
              open ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Floating Dropdown Daftar Emiten dengan Logo */}
      {open && (
        <div
          id={`${id}-listbox`}
          role="listbox"
          className="edusim-page-enter absolute left-0 right-0 top-[calc(100%+6px)] z-40 rounded-2xl bg-white/95 dark:bg-[#121215]/95 backdrop-blur-xl border border-slate-200/90 dark:border-white/15 shadow-2xl overflow-hidden"
        >
          <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.06] custom-scrollbar">
            {filteredStocks.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-slate-500 dark:text-[#A1A1AA]">
                Emiten tidak ditemukan.
              </div>
            ) : (
              filteredStocks.map((item, idx) => {
                const sym = String(item.symbol || "").toUpperCase();
                const company = item.companyName || item.name || sym;
                const isSelected = sym === normalizedSymbol;
                const isHighlighted = idx === highlightIndex;

                return (
                  <button
                    key={sym}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightIndex(idx)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      commitSelection(sym);
                    }}
                    className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                      isHighlighted
                        ? "bg-blue-50/85 dark:bg-[#E3252F]/18"
                        : isSelected
                          ? "bg-slate-50/90 dark:bg-white/[0.04]"
                          : "hover:bg-slate-50 dark:hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <StockLogoCircle symbol={sym} logoUrl={item.logoUrl} size="md" />
                      <span className="edusim-mono font-bold text-sm text-[#2962ff] dark:text-white w-14 shrink-0">
                        {sym}
                      </span>
                      <span className="text-xs text-slate-700 dark:text-[#D4D4D8] truncate">
                        {company}
                      </span>
                    </div>

                    {isSelected && (
                      <Check
                        className="w-4 h-4 text-[#2962ff] dark:text-[#E3252F] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
