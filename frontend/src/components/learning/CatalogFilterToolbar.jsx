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
      className="scroll-mt-20 pb-4 border-b border-[#182436]/15 dark:border-white/15 flex flex-col md:flex-row md:items-center justify-between gap-3"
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
              className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                active
                  ? "bg-slate-700 border-slate-700 text-white dark:bg-zinc-100 dark:border-zinc-100 dark:text-zinc-900"
                  : "bg-white/80 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/12 text-slate-700 dark:text-[#D4D4D8] hover:bg-white dark:hover:bg-white/[0.08]"
              }`}
            >
              <span>{tab.label}</span>
              {count > 0 && (
                <span
                  className={`font-mono tabular-nums text-[11px] ${
                    active
                      ? "text-white/85"
                      : "text-[#52627A] dark:text-[#A1A1AA]"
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
            className="w-full min-h-[40px] pl-9 pr-8 rounded-[6px] text-xs bg-[#FFFDF7] dark:bg-[#0f172a] border-[1.5px] border-[#182436]/25 dark:border-white/25 text-[#182436] dark:text-white placeholder:text-[#64748B] focus:outline-none focus:border-[#1D4ED8] dark:focus:border-white/50"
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
          className="inline-flex rounded-[6px] border-[1.5px] border-[#182436]/25 dark:border-white/25 bg-[#FFFDF7] dark:bg-[#0f172a] p-0.5 gap-0.5"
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
