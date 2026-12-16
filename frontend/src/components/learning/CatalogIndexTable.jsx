import React from "react";
import {
  TRACK_EDITORIAL_META,
  getPrimaryActionMeta,
} from "../../utils/catalogHelpers";

export default function CatalogIndexTable({
  modules = [],
  onOpenDetailModal,
  onOpenLesson,
  isAuthenticated = false,
}) {
  return (
    <section aria-label="Indeks ringkas modul kurikulum">
      <div className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] overflow-hidden">
        <div className="hidden md:grid md:grid-cols-12 gap-4 px-5 py-3 bg-slate-50 dark:bg-[#14161d] border-b border-slate-200 dark:border-[#242424] text-xs font-semibold text-slate-600 dark:text-slate-400">
          <div className="md:col-span-1">Kode</div>
          <div className="md:col-span-5">Judul Modul</div>
          <div className="md:col-span-2">Tingkat</div>
          <div className="md:col-span-2">Durasi &amp; Kuis</div>
          <div className="md:col-span-2 text-right">Aksi</div>
        </div>

        <div className="divide-y divide-slate-200 dark:divide-[#20232b]">
          {modules.map((mod) => {
            const meta =
              TRACK_EDITORIAL_META[mod.level] || TRACK_EDITORIAL_META.BEGINNER;
            const action = getPrimaryActionMeta(
              isAuthenticated,
              mod.modStatus,
              mod.isUnlocked
            );
            return (
              <div
                key={mod.id}
                className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-12 gap-2.5 md:gap-4 items-center hover:bg-slate-50/70 dark:hover:bg-[#14161c] transition-colors"
              >
                <div className="md:col-span-1 font-mono tabular-nums text-xs font-bold text-slate-500 dark:text-slate-400">
                  {mod.moduleCode}
                </div>
                <div className="md:col-span-5 min-w-0">
                  <h3 className="text-sm font-semibold text-slate-950 dark:text-white truncate">
                    {mod.title}
                  </h3>
                </div>
                <div className="md:col-span-2">
                  <span
                    className={`px-2 py-0.5 rounded border text-xs font-semibold ${meta.accentTagClass}`}
                  >
                    {meta.label}
                  </span>
                </div>
                <div className="md:col-span-2 text-xs font-mono tabular-nums text-slate-600 dark:text-slate-400">
                  {mod.totalMinutes} mnt
                  {mod.quizCount > 0 ? ` · ${mod.quizCount} kuis` : ""}
                </div>
                <div className="md:col-span-2 flex items-center md:justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenDetailModal(mod)}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-200 dark:border-[#272b36] text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1b1e26] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                  >
                    Detail
                  </button>
                  <button
                    type="button"
                    disabled={action.disabled}
                    title={
                      action.disabled
                        ? mod.lockReason || "Modul terkunci"
                        : undefined
                    }
                    onClick={() => onOpenLesson(mod.firstLessonSlug)}
                    className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                      action.disabled ? "" : "cursor-pointer"
                    } ${action.className}`}
                  >
                    {action.label}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
