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
  viewMode = "volumes",
  onViewModeChange,
  totalCount = 0,
}) {
  return (
    <section
      id="indeks-silabus"
      aria-label="Filter dan indeks modul"
      className="scroll-mt-20 pb-4 border-b border-slate-200 dark:border-[#242424] flex flex-col md:flex-row md:items-center justify-between gap-3"
    >
      {/* Tab Tingkat */}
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
              className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                active
                  ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                  : "bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-500"
              }`}
            >
              <span>{tab.label}</span>
              {count > 0 && (
                <span
                  className={`font-mono tabular-nums text-[11px] ${
                    active
                      ? "text-slate-300 dark:text-slate-600"
                      : "text-slate-400 dark:text-slate-500"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Pencarian & Sakelar Tampilan */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 sm:flex-none sm:w-56 lg:w-64">
          <label htmlFor="catalog-search-input" className="sr-only">
            Cari topik modul
          </label>
          <Search
            className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="catalog-search-input"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari topik..."
            className="w-full min-h-[40px] pl-9 pr-8 rounded-lg text-xs bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#e3252f]/30 focus:border-slate-500 dark:focus:border-slate-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Hapus pencarian"
              className="w-7 h-7 rounded flex items-center justify-center text-slate-400 hover:text-slate-800 dark:hover:text-white absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="group"
          aria-label="Mode tampilan"
          className="inline-flex rounded-lg border border-slate-200 dark:border-[#242424] bg-white dark:bg-[#101010] p-0.5 gap-0.5"
        >
          <button
            type="button"
            aria-pressed={viewMode === "volumes"}
            onClick={() => onViewModeChange("volumes")}
            className={`min-h-[36px] px-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
              viewMode === "volumes"
                ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Jalur</span>
          </button>
          <button
            type="button"
            aria-pressed={viewMode === "index"}
            onClick={() => onViewModeChange("index")}
            className={`min-h-[36px] px-2.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
              viewMode === "index"
                ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <List className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Indeks</span>
          </button>
        </div>
      </div>
    </section>
  );
}
