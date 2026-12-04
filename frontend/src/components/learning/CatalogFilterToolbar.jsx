import React from "react";
import { LayoutList, List, Search, X } from "lucide-react";

const LEVEL_TABS = [
  { id: "ALL", label: "Semua" },
  { id: "BEGINNER", label: "Pemula" },
  { id: "INTERMEDIATE", label: "Menengah" },
  { id: "ADVANCED", label: "Mahir" },
];

export default function CatalogFilterToolbar({
  searchQuery = "",
  onSearchChange,
  levelFilter = "ALL",
  onLevelFilterChange,
  levelCounts = {},
  concepts = [],
  selectedConceptId = null,
  onSelectConcept,
  viewMode = "volumes",
  onViewModeChange,
  filteredCount = 0,
  totalCount = 0,
  onResetFilters,
}) {
  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    levelFilter !== "ALL" ||
    Boolean(selectedConceptId);

  return (
    <section
      id="indeks-silabus"
      aria-label="Filter dan indeks konsep kurikulum"
      className="scroll-mt-20 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {/* Input Pencarian */}
        <div className="relative flex-1 min-w-0">
          <label htmlFor="catalog-search-input" className="sr-only">
            Cari modul, rasio, atau topik materi
          </label>
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="catalog-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari topik atau rasio (misal: Lot, ROE, PER, DER, DCA)..."
            className="w-full min-h-[44px] pl-10 pr-10 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-[#15171e] border border-slate-200 dark:border-[#272b36] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#e3252f]/30 focus:border-slate-500 dark:focus:border-slate-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Hapus kata kunci pencarian"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-white absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Filter Tingkat & Mode Tampilan */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5">
          <div
            role="tablist"
            aria-label="Filter tingkat kurikulum"
            className="flex flex-wrap items-center gap-1.5"
          >
            {LEVEL_TABS.map((tab) => {
              const active = levelFilter === tab.id;
              const count =
                tab.id === "ALL" ? totalCount : levelCounts[tab.id] || 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onLevelFilterChange(tab.id)}
                  className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                    active
                      ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                      : "bg-slate-50 dark:bg-[#15171e] border border-slate-200 dark:border-[#272b36] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-500"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`font-mono tabular-nums text-[11px] ${
                      active
                        ? "text-slate-300 dark:text-slate-600"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Mode tampilan katalog"
            className="inline-flex rounded-xl border border-slate-200 dark:border-[#272b36] bg-slate-50 dark:bg-[#15171e] p-1 gap-1"
          >
            <button
              type="button"
              aria-pressed={viewMode === "volumes"}
              onClick={() => onViewModeChange("volumes")}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                viewMode === "volumes"
                  ? "bg-white dark:bg-[#0c0d11] text-slate-950 dark:text-white border border-slate-200 dark:border-[#2c313d]"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Jalur Berjenjang</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === "index"}
              onClick={() => onViewModeChange("index")}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                viewMode === "index"
                  ? "bg-white dark:bg-[#0c0d11] text-slate-950 dark:text-white border border-slate-200 dark:border-[#2c313d]"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Indeks Ringkas</span>
            </button>
          </div>
        </div>
      </div>

      {/* Pita Konsep Utama + Ringkasan Hasil */}
      {(concepts.length > 0 || hasActiveFilter) && (
        <div className="pt-3 border-t border-slate-100 dark:border-[#1e2028] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {concepts.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 mr-1">
                Konsep Utama:
              </span>
              {concepts.map((concept) => {
                const active = selectedConceptId === concept.id;
                return (
                  <button
                    key={concept.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onSelectConcept(active ? null : concept.id)
                    }
                    className={`min-h-[34px] px-3 rounded-md text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                      active
                        ? "bg-[#e3252f] border-[#e3252f] text-white"
                        : "bg-white dark:bg-[#14161c] border-slate-200 dark:border-[#272b36] text-slate-700 dark:text-slate-300 hover:border-slate-400 dark:hover:border-slate-500"
                    }`}
                  >
                    {concept.label}
                  </button>
                );
              })}
            </div>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-3 shrink-0 text-xs">
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {filteredCount} / {totalCount} modul
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={onResetFilters}
                className="font-semibold text-[#e3252f] hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
              >
                Reset Filter
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
