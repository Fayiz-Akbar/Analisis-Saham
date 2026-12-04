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
            <div className="lg:col-span-4 h-40 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] animate-pulse motion-reduce:animate-none" />
            <div className="lg:col-span-8 h-52 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] animate-pulse motion-reduce:animate-none" />
          </div>
        ))}
      </section>
    );
  }

  if (filteredModules.length === 0) {
    return (
      <section className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] p-10 text-center space-y-4">
        <BookOpen className="w-7 h-7 text-slate-400 mx-auto" aria-hidden="true" />
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {totalModulesCount === 0
              ? "Belum Ada Modul Pembelajaran"
              : "Tidak Ada Modul yang Cocok"}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {totalModulesCount === 0
              ? "Kurikulum akan tampil di sini setelah administrator memublikasikan modul."
              : "Ubah kata kunci pencarian, pilihan konsep, atau filter tingkat untuk melihat modul lain."}
          </p>
        </div>
        {totalModulesCount > 0 && (
          <button
            type="button"
            onClick={onResetFilters}
            className="min-h-[44px] px-5 rounded-lg bg-slate-950 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
          >
            Reset Semua Filter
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
      aria-label="Kurikulum 3 tingkat per jilid"
      className="space-y-10 sm:space-y-12"
    >
      {visibleVolumes.map((vol) => (
        <article
          key={vol.level}
          className="pt-8 first:pt-0 border-t first:border-t-0 border-slate-200 dark:border-[#242424] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start"
        >
          {/* Spine Volume di Kiri (Sticky di Desktop) */}
          <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div className={`w-14 h-0.5 ${vol.meta.accentBarClass}`} />

            <div className="space-y-1.5">
              <div className="flex items-baseline gap-3">
                <span
                  aria-hidden="true"
                  className="text-5xl sm:text-6xl font-extrabold font-mono tabular-nums tracking-tighter text-slate-200 dark:text-[#23262f] leading-none select-none"
                >
                  {vol.meta.volumeCode}
                </span>
                <span className={`text-xs font-bold ${vol.meta.accentTextClass}`}>
                  Jilid {vol.meta.volumeCode} · Level {vol.meta.label}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-slate-950 dark:text-white leading-snug">
                {vol.title}
              </h2>
            </div>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {vol.description}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
              <span>{vol.modules.length} modul</span>
              <span aria-hidden="true">·</span>
              <span>{vol.totalMinutes} mnt total</span>
              {vol.totalQuizzes > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{vol.totalQuizzes} kuis</span>
                </>
              )}
            </div>

            {isAuthenticated && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-400">
                    Progres Jilid
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
                    {vol.completedLessons}/{vol.totalLessons} ({vol.percentage}%)
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-[#222630] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-600 dark:bg-[#34d399]"
                    style={{ width: `${vol.percentage}%` }}
                  />
                </div>
              </div>
            )}

            {vol.outcomes.length > 0 && (
              <div className="border-l-2 border-slate-200 dark:border-[#272b36] pl-3.5 space-y-1.5 pt-1">
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  Cakupan Kompetensi
                </div>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
                  {vol.outcomes.map((item, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Daftar Pelat Modul di Kanan */}
          <div className="lg:col-span-8 space-y-4">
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
