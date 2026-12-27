import React, { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, Check, Plus, Search, SlidersHorizontal, X } from "lucide-react";
import { COMPARISON_PRESETS, SERIES_PALETTE } from "../comparisonUtils";
import StockAvatar from "./StockAvatar";

const VALIDATION_RANGE_MSG = "Pilih minimal 2 dan maksimal 4 saham";

export default function ComparisonSelectorBar({
  selectedSymbols = [],
  stocks = [],
  catalog = [],
  suggestedPeers = [],
  isDarkMode = true,
  validationMessage = "",
  onClearValidation,
  onSetValidation,
  onAddSymbol,
  onRemoveSymbol,
  onApplySymbols,
  onSelectStock,
}) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const pickerRef = useRef(null);

  const [customOpen, setCustomOpen] = useState(false);
  const [customDraft, setCustomDraft] = useState([]);
  const [customSearch, setCustomSearch] = useState("");
  const [customValidation, setCustomValidation] = useState("");
  const customRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setPickerOpen(false);
      }
      if (customRef.current && !customRef.current.contains(e.target)) {
        setCustomOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setPickerOpen(false);
        setCustomOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const symbolsKey = selectedSymbols.join(",");
  const isPresetMatch = useMemo(
    () => COMPARISON_PRESETS.some((p) => p.symbols.join(",") === symbolsKey),
    [symbolsKey]
  );

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const unselected = catalog.filter((item) => !selectedSymbols.includes(item.symbol));
    if (!q) return unselected.slice(0, 12);
    return unselected
      .filter(
        (item) =>
          item.symbol.toLowerCase().includes(q) ||
          String(item.companyName || "").toLowerCase().includes(q) ||
          String(item.sector || "").toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [catalog, searchQuery, selectedSymbols]);

  const filteredCustomCatalog = useMemo(() => {
    const q = customSearch.trim().toLowerCase();
    if (!q) return catalog.slice(0, 16);
    return catalog
      .filter(
        (item) =>
          item.symbol.toLowerCase().includes(q) ||
          String(item.companyName || "").toLowerCase().includes(q) ||
          String(item.sector || "").toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [catalog, customSearch]);

  const handleOpenCustom = () => {
    setCustomOpen((prev) => {
      const next = !prev;
      if (next) {
        setCustomDraft(selectedSymbols);
        setCustomSearch("");
        setCustomValidation("");
      }
      return next;
    });
  };

  const handleToggleDraftSymbol = (symbol) => {
    const sym = String(symbol || "").trim().toUpperCase();
    if (!sym) return;
    if (customDraft.includes(sym)) {
      setCustomValidation("");
      setCustomDraft((prev) => prev.filter((s) => s !== sym));
      return;
    }
    if (customDraft.length >= 4) {
      setCustomValidation(VALIDATION_RANGE_MSG);
      return;
    }
    setCustomValidation("");
    setCustomDraft((prev) => [...prev, sym]);
  };

  const handleApplyCustom = () => {
    if (customDraft.length < 2 || customDraft.length > 4) {
      setCustomValidation(VALIDATION_RANGE_MSG);
      return;
    }
    setCustomValidation("");
    onApplySymbols?.(customDraft);
    setCustomOpen(false);
    setCustomSearch("");
  };

  const handleSelectFromAddPicker = (sym) => {
    onAddSymbol?.(sym);
    setSearchQuery("");
    setPickerOpen(false);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Kiri: Chip Emiten Terpilih + Tombol Tambah Saham */}
        <div className="flex flex-wrap items-center gap-2">
          {selectedSymbols.map((sym, idx) => {
            const st = stocks.find((item) => item.symbol === sym);
            const seriesColor = SERIES_PALETTE[idx % SERIES_PALETTE.length];
            const accentHex = isDarkMode ? seriesColor.dark : seriesColor.light;
            return (
              <div
                key={sym}
                className="h-9 flex items-center gap-2 pl-2.5 pr-1.5 rounded-lg bg-white dark:bg-[#0c0e14] border border-slate-200 dark:border-white/[0.09]"
                style={{ borderLeftWidth: "3px", borderLeftColor: accentHex }}
              >
                <button
                  type="button"
                  onClick={() => onSelectStock?.(sym)}
                  className="flex items-center gap-2 text-left cursor-pointer group"
                  title={`Buka analisis detail ${sym}`}
                >
                  <StockAvatar symbol={sym} logoUrl={st?.logoUrl} size="sm" />
                  <span className="text-xs font-bold text-slate-950 dark:text-white group-hover:underline">
                    {sym}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveSymbol?.(sym)}
                  aria-label={`Hapus ${sym} dari perbandingan`}
                  className="w-6 h-6 rounded-md hover:bg-slate-100 dark:hover:bg-white/[0.08] flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}

          <div ref={pickerRef} className="relative">
            <button
              type="button"
              aria-expanded={pickerOpen}
              aria-haspopup="listbox"
              onClick={() => {
                if (selectedSymbols.length >= 4) {
                  onSetValidation?.(VALIDATION_RANGE_MSG);
                  return;
                }
                onClearValidation?.();
                setPickerOpen((prev) => !prev);
              }}
              className="h-9 px-3 rounded-lg border border-dashed border-slate-300 dark:border-white/20 hover:border-slate-500 dark:hover:border-white/40 bg-transparent text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Saham ({selectedSymbols.length}/4)</span>
            </button>

            {pickerOpen && (
              <>
                <div
                  aria-hidden="true"
                  onClick={() => setPickerOpen(false)}
                  className="fixed inset-0 z-30 bg-black/40 sm:hidden"
                />
                <div
                  role="listbox"
                  aria-label="Pilih saham IDX80"
                  className="fixed inset-x-3 top-20 sm:inset-x-auto sm:top-auto sm:absolute sm:left-0 sm:mt-2 sm:w-80 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11141c] shadow-xl z-40 overflow-hidden"
                >
                <div className="p-2.5 border-b border-slate-100 dark:border-white/[0.08] flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && filteredCatalog.length > 0) {
                        e.preventDefault();
                        handleSelectFromAddPicker(filteredCatalog[0].symbol);
                      }
                    }}
                    placeholder="Cari ticker atau nama emiten IDX80..."
                    className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                    autoFocus
                  />
                </div>

                <div className="max-h-60 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {filteredCatalog.map((item) => (
                    <button
                      key={item.symbol}
                      type="button"
                      onClick={() => handleSelectFromAddPicker(item.symbol)}
                      className="w-full px-3 py-2 text-left hover:bg-slate-50 dark:hover:bg-white/[0.05] flex items-center justify-between gap-2.5 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <StockAvatar symbol={item.symbol} logoUrl={item.logoUrl} size="sm" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 dark:text-white">
                            {item.symbol}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {item.companyName}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-400 shrink-0">{item.sector}</span>
                    </button>
                  ))}

                  {filteredCatalog.length === 0 && (
                    <div className="px-3 py-4 text-center text-xs text-slate-400 dark:text-slate-500">
                      Emiten tidak ditemukan dalam indeks IDX80.
                    </div>
                  )}
                </div>
              </div>
              </>
            )}
          </div>
        </div>

        {/* Kanan: Preset Sektor Cepat + Custom */}
        <div className="flex flex-wrap items-center gap-1.5 xl:justify-end">
          {COMPARISON_PRESETS.map((preset) => {
            const isCurrent = preset.symbols.join(",") === symbolsKey && !customOpen;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setCustomOpen(false);
                  onApplySymbols?.(preset.symbols);
                }}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  isCurrent
                    ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                    : "bg-white dark:bg-[#0c0e14] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20"
                }`}
              >
                {preset.label}
              </button>
            );
          })}

          <div ref={customRef} className="relative">
            <button
              type="button"
              aria-expanded={customOpen}
              aria-haspopup="dialog"
              onClick={handleOpenCustom}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                !isPresetMatch || customOpen
                  ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                  : "bg-white dark:bg-[#0c0e14] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20"
              }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>Custom</span>
            </button>

            {customOpen && (
              <>
                <div
                  aria-hidden="true"
                  onClick={() => setCustomOpen(false)}
                  className="fixed inset-0 z-30 bg-black/40 sm:hidden"
                />
                <div
                  role="dialog"
                  aria-label="Pilih kombinasi custom saham IDX80"
                  className="fixed inset-x-3 top-16 max-h-[82dvh] overflow-y-auto sm:max-h-none sm:overflow-hidden sm:inset-x-auto sm:top-auto sm:absolute sm:right-0 sm:mt-2 sm:w-[22rem] rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11141c] shadow-xl z-40"
                >
                <div className="p-3 border-b border-slate-100 dark:border-white/[0.08] space-y-2">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-900 dark:text-white">
                      Pilih 2–4 Emiten ({customDraft.length}/4)
                    </span>
                    {customDraft.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomDraft([]);
                          setCustomValidation("");
                        }}
                        className="text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        Kosongkan
                      </button>
                    )}
                  </div>

                  {customDraft.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {customDraft.map((sym) => {
                        const catMatch = catalog.find((c) => c.symbol === sym);
                        return (
                          <span
                            key={sym}
                            className="inline-flex items-center gap-1.5 pl-1.5 pr-1 py-0.5 rounded-md bg-slate-100 dark:bg-white/[0.08] text-[11px] font-bold text-slate-900 dark:text-white"
                          >
                            <StockAvatar symbol={sym} logoUrl={catMatch?.logoUrl} size="xs" />
                            <span>{sym}</span>
                            <button
                              type="button"
                              onClick={() => handleToggleDraftSymbol(sym)}
                              aria-label={`Hapus ${sym} dari pilihan custom`}
                              className="p-0.5 rounded hover:bg-slate-200 dark:hover:bg-white/15 text-slate-500 dark:text-slate-300 cursor-pointer"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[11px] text-slate-400">
                      Cari dan klik 2 hingga 4 ticker IDX80 di bawah.
                    </p>
                  )}
                </div>

                <div className="px-3 py-2 border-b border-slate-100 dark:border-white/[0.08] flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={customSearch}
                    onChange={(e) => setCustomSearch(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && filteredCustomCatalog.length > 0) {
                        e.preventDefault();
                        handleToggleDraftSymbol(filteredCustomCatalog[0].symbol);
                        setCustomSearch("");
                      }
                    }}
                    placeholder="Cari ticker atau nama emiten IDX80..."
                    className="w-full bg-transparent text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
                    autoFocus
                  />
                </div>

                <div className="max-h-56 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.06]">
                  {filteredCustomCatalog.map((item) => {
                    const checked = customDraft.includes(item.symbol);
                    const atLimit = !checked && customDraft.length >= 4;
                    return (
                      <button
                        key={item.symbol}
                        type="button"
                        onClick={() => handleToggleDraftSymbol(item.symbol)}
                        className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
                          atLimit
                            ? "opacity-55 hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                            : "hover:bg-slate-50 dark:hover:bg-white/[0.05]"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <StockAvatar symbol={item.symbol} logoUrl={item.logoUrl} size="sm" />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {item.symbol}
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                              {item.companyName}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                            checked
                              ? "bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-950"
                              : "border-slate-300 dark:border-white/20"
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                      </button>
                    );
                  })}

                  {filteredCustomCatalog.length === 0 && (
                    <div className="px-3 py-4 text-center text-xs text-slate-400 dark:text-slate-500">
                      Emiten tidak ditemukan dalam indeks IDX80.
                    </div>
                  )}
                </div>

                <div className="px-3 py-2.5 border-t border-slate-100 dark:border-white/[0.08] flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-white/[0.02]">
                  <span
                    className={`text-[11px] ${
                      customValidation
                        ? "text-rose-600 dark:text-rose-400 font-medium"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    {customValidation ||
                      (customDraft.length < 2
                        ? "Pilih minimal 2 saham"
                        : `${customDraft.length} emiten siap dibandingkan`)}
                  </span>
                  <button
                    type="button"
                    onClick={handleApplyCustom}
                    className="px-3 py-1.5 rounded-lg text-[11px] font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-950 hover:opacity-90 cursor-pointer shrink-0"
                  >
                    Bandingkan
                  </button>
                </div>
              </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Pesan Validasi Jumlah Saham (2–4 Saham) */}
      {validationMessage && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg border border-amber-300/70 dark:border-amber-500/30 bg-amber-50/80 dark:bg-amber-500/10 text-xs text-amber-800 dark:text-amber-300"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span className="font-medium">{validationMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => onClearValidation?.()}
            aria-label="Tutup pesan validasi"
            className="p-0.5 rounded hover:bg-amber-200/50 dark:hover:bg-amber-500/20 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Strip Saran Peer Sektor */}
      {suggestedPeers.length > 0 && selectedSymbols.length < 4 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-slate-500 dark:text-slate-400 mr-1">
            Kompetitor {stocks[0]?.sector}:
          </span>
          {suggestedPeers.slice(0, 5).map((peer) => (
            <button
              key={peer.symbol}
              type="button"
              onClick={() => onAddSymbol?.(peer.symbol)}
              className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] hover:border-slate-400 dark:hover:border-white/25 text-slate-700 dark:text-slate-300 font-medium cursor-pointer transition-colors"
            >
              + {peer.symbol}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
