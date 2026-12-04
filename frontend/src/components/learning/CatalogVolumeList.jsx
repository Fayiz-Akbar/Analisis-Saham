import React from "react";
import { BookOpen } from "lucide-react";
import CatalogIndexTable from "./CatalogIndexTable";
import CatalogModuleCard from "./CatalogModuleCard";

export default function CatalogVolumeList({
  visibleVolumes = [],
  filteredModules = [],
  totalModulesCount = 0,
  viewMode = "volumes",
  expandedModuleIds = {},
  onToggleSyllabus,
  onOpenLesson,
  onOpenDetailModal,
  onResetFilters,
  isAuthenticated = false,
  isLoading = false,
}) {
  if (isLoading) {
    return (
      <section
        aria-busy="true"
        aria-label="Memuat daftar modul kurikulum"
        className="space-y-8"
      >
        {[1, 2].map((n) => (
          <div key={n} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-3 h-32 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] animate-pulse motion-reduce:animate-none" />
            <div className="lg:col-span-9 h-44 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] animate-pulse motion-reduce:animate-none" />
          </div>
        ))}
      </section>
    );
  }

  if (filteredModules.length === 0) {
    return (
      <section className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] p-10 text-center space-y-3">
        <BookOpen className="w-6 h-6 text-slate-400 mx-auto" aria-hidden="true" />
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          {totalModulesCount === 0
            ? "Belum ada modul pembelajaran."
            : "Tidak ada modul yang cocok."}
        </p>
        {totalModulesCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="min-h-[40px] px-4 rounded-lg bg-slate-950 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
          >
            Reset Filter
          </button>
        )}
      </section>
    );
  }

  if (viewMode === "index") {
    return (
      <CatalogIndexTable
        modules={filteredModules}
        onOpenDetailModal={onOpenDetailModal}
        onOpenLesson={onOpenLesson}
        isAuthenticated={isAuthenticated}
      />
    );
  }

  return (
    <section
      aria-label="Kurikulum 3 tingkat"
      className="space-y-9 sm:space-y-11"
    >
      {visibleVolumes.map((vol) => (
        <article
          key={vol.level}
          className="pt-8 first:pt-0 border-t first:border-t-0 border-slate-200 dark:border-[#242424] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
        >
          {/* Spine Volume Ringkas di Kiri */}
          <div className="lg:col-span-3 lg:sticky lg:top-24 space-y-2.5">
            <div className={`w-12 h-0.5 ${vol.meta.accentBarClass}`} />

            <div className="flex items-baseline gap-2.5">
              <span
                aria-hidden="true"
                className="text-4xl font-extrabold font-mono tabular-nums tracking-tighter text-slate-200 dark:text-[#23262f] leading-none select-none"
              >
                {vol.meta.volumeCode}
              </span>
              <h2 className="text-lg font-bold text-slate-950 dark:text-white leading-snug">
                Level {vol.meta.label}
              </h2>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              {vol.meta.shortTagline}
            </p>

            <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {vol.modules.length} modul · {vol.totalMinutes} mnt
            </div>

            {isAuthenticated && (
              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  <span>Progres</span>
                  <span>{vol.percentage}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#222630] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-600 dark:bg-[#34d399]"
                    style={{ width: `${vol.percentage}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Kartu Modul di Kanan */}
          <div className="lg:col-span-9 space-y-3">
            {vol.modules.map((mod) => (
              <CatalogModuleCard
                key={mod.id}
                mod={mod}
                isExpanded={Boolean(expandedModuleIds[mod.id])}
                onToggleSyllabus={onToggleSyllabus}
                onOpenLesson={onOpenLesson}
                onOpenDetailModal={onOpenDetailModal}
                isAuthenticated={isAuthenticated}
              />
            ))}
          </div>
        </article>
      ))}
    </section>
  );
}
