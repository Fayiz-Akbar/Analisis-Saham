import React from "react";
import {
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  FileQuestion,
  Lock,
} from "lucide-react";
import { getPrimaryActionMeta } from "../../utils/catalogHelpers";

function ModuleStatusTag({ isAuthenticated, modStatus }) {
  if (!isAuthenticated) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Lock className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Perlu Login</span>
      </span>
    );
  }
  if (modStatus === "COMPLETED") {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border text-xs font-semibold bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Selesai</span>
      </span>
    );
  }
  if (modStatus === "IN_PROGRESS") {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-semibold bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-800/60 dark:text-amber-300">
        Sedang Dipelajari
      </span>
    );
  }
  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-medium bg-slate-100 border-slate-200 text-slate-600 dark:bg-[#171920] dark:border-[#272b36] dark:text-slate-400">
      Belum Dimulai
    </span>
  );
}

export default function CatalogModuleCard({
  mod,
  isExpanded = false,
  onToggleSyllabus,
  onOpenLesson,
  onOpenDetailModal,
  isAuthenticated = false,
}) {
  const action = getPrimaryActionMeta(isAuthenticated, mod.modStatus);

  return (
    <div className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] hover:border-slate-400 dark:hover:border-[#3c414f] transition-colors overflow-hidden">
      <div className="p-5 space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            <span className="font-bold text-slate-900 dark:text-slate-200">
              MOD {mod.moduleCode}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-sans">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {mod.totalMinutes} mnt
            </span>
            <span aria-hidden="true">·</span>
            <span>{mod.lessonCount} materi</span>
            {mod.quizCount > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <FileQuestion className="w-3.5 h-3.5" aria-hidden="true" />
                  {mod.quizCount} kuis
                </span>
              </>
            )}
            {mod.bestQuizScore !== null && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-emerald-700 dark:text-[#34d399] font-semibold">
                  Skor {Math.round(mod.bestQuizScore)}%
                </span>
              </>
            )}
          </div>

          <ModuleStatusTag
            isAuthenticated={isAuthenticated}
            modStatus={mod.modStatus}
          />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white leading-snug">
            {mod.title}
          </h3>
          {mod.summary && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {mod.summary}
            </p>
          )}
        </div>

        {mod.keywords.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {mod.keywords.slice(0, 4).map((kw) => (
              <span
                key={kw}
                className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#171920] text-[11px] font-medium text-slate-700 dark:text-slate-300"
              >
                {kw}
              </span>
            ))}
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 dark:border-[#1e2028] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            {mod.displayLessons.length > 0 && (
              <button
                type="button"
                aria-expanded={isExpanded}
                aria-controls={`syllabus-${mod.id}`}
                onClick={() => onToggleSyllabus(mod.id)}
                className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-[#272b36] bg-slate-50/70 dark:bg-[#15171e] hover:border-slate-300 dark:hover:border-slate-500 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
              >
                <span>{isExpanded ? "Tutup Silabus" : "Lihat Silabus"}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform motion-reduce:transition-none ${
                    isExpanded ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenDetailModal(mod)}
              className="min-h-[40px] px-3 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
            >
              Detail Modul
            </button>
          </div>

          <button
            type="button"
            onClick={() => onOpenLesson(mod.firstLessonSlug)}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${action.className}`}
          >
            {action.label}
          </button>
        </div>
      </div>

      {/* Drawer Silabus Inline */}
      {isExpanded && mod.displayLessons.length > 0 && (
        <div
          id={`syllabus-${mod.id}`}
          className="border-t border-slate-200 dark:border-[#242424] bg-slate-50/80 dark:bg-[#0c0d11] px-5 py-4 space-y-3"
        >
          <div className="divide-y divide-slate-200/70 dark:divide-[#1f222a] rounded-lg border border-slate-200 dark:border-[#242834] bg-white dark:bg-[#101010] overflow-hidden">
            {mod.displayLessons.map((les) => {
              const done =
                isAuthenticated && les.effectiveStatus === "COMPLETED";
              return (
                <a
                  key={les.id}
                  href={`/learn/${encodeURIComponent(les.slug)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenLesson(les.slug);
                  }}
                  className="min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#161820] text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#e3252f]"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {done ? (
                      <CheckCircle2
                        className="w-4 h-4 text-emerald-600 dark:text-[#34d399] shrink-0"
                        aria-hidden="true"
                      />
                    ) : !isAuthenticated ? (
                      <Lock
                        className="w-3.5 h-3.5 text-slate-400 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span className="font-mono tabular-nums text-[11px] font-semibold text-slate-400 shrink-0">
                      {les.lessonCode}
                    </span>
                    <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                      {les.displayTitle}
                    </span>
                  </span>
                  <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
                    {les.durationMinutes} mnt
                  </span>
                </a>
              );
            })}
          </div>

          {mod.objectives.length > 0 && (
            <div className="space-y-1">
              <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Tujuan Materi
              </div>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-400 list-disc pl-4">
                {mod.objectives.slice(0, 3).map((obj, idx) => (
                  <li key={idx}>{obj}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
