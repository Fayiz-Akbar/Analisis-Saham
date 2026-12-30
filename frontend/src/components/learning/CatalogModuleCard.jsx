import React from "react";
import { BookOpen, CheckCircle2, ChevronDown, Circle, Lock } from "lucide-react";
import {
  getPrimaryActionMeta,
  resolveModuleIllustrationKey,
} from "../../utils/catalogHelpers";
import CatalogTopicIllustration from "./CatalogTopicIllustration";

function ModuleStatusTag({
  isAuthenticated,
  modStatus,
  isUnlocked = true,
  hasFreePreview = false,
}) {
  if (!isAuthenticated) {
    if (hasFreePreview) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]">
          <BookOpen className="w-3 h-3" aria-hidden="true" />
          <span>Pratinjau Gratis</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
        <Lock className="w-3 h-3" aria-hidden="true" />
        <span>Perlu Login</span>
      </span>
    );
  }
  if (isUnlocked === false) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold bg-slate-100 border-slate-200 text-slate-500 dark:bg-[#162033] dark:border-[#243247] dark:text-slate-400">
        <Lock className="w-3 h-3" aria-hidden="true" />
        <span>Terkunci</span>
      </span>
    );
  }
  if (modStatus === "COMPLETED") {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[11px] font-semibold bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]">
        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
        <span>Selesai</span>
      </span>
    );
  }
  if (modStatus === "IN_PROGRESS") {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded border text-[11px] font-semibold bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-800/60 dark:text-amber-300">
        Aktif
      </span>
    );
  }
  return null;
}

export default function CatalogModuleCard({
  mod,
  isExpanded = false,
  onToggleSyllabus,
  onOpenLesson,
  onOpenDetailModal,
  isAuthenticated = false,
}) {
  const isLocked = isAuthenticated && mod.isUnlocked === false;
  const action = getPrimaryActionMeta(
    isAuthenticated,
    mod.modStatus,
    mod.isUnlocked,
    mod.hasFreePreview
  );
  const topicKey = resolveModuleIllustrationKey(mod);

  return (
    <div className="group edusim-paper edusim-card-interactive overflow-hidden">
      <div className="p-4 sm:p-5 flex items-start gap-4">
        <div className="hidden sm:flex pt-0.5">
          <CatalogTopicIllustration topicKey={topicKey} level={mod.level} />
        </div>

        <div className="flex-1 min-w-0 space-y-2.5">
          {/* Baris Meta & Status */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              <span className="font-bold text-slate-900 dark:text-slate-200">
                MOD {mod.moduleCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>{mod.totalMinutes} mnt</span>
              {mod.quizCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{mod.quizCount} kuis</span>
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
              isUnlocked={mod.isUnlocked}
              hasFreePreview={mod.hasFreePreview}
            />
          </div>

          {/* Judul & 1-Baris Ringkasan */}
          <div className="space-y-1">
            <h3 className="text-sm sm:text-base font-bold text-slate-950 dark:text-white leading-snug">
              {mod.title}
            </h3>
            {mod.summary && (
              <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-1">
                {isLocked && mod.lockReason ? mod.lockReason : mod.summary}
              </p>
            )}
          </div>

          {/* Baris Aksi */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-2">
              {mod.displayLessons.length > 0 && (
                <button
                  type="button"
                  aria-expanded={isExpanded}
                  aria-controls={`syllabus-${mod.id}`}
                  onClick={() => onToggleSyllabus(mod.id)}
                  className="min-h-[38px] px-2.5 rounded-lg border border-slate-200 dark:border-[#272b36] bg-slate-50/70 dark:bg-[#15171e] hover:border-slate-300 dark:hover:border-slate-500 text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                >
                  <span>Silabus</span>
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
                className="min-h-[38px] px-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
              >
                Detail
              </button>
            </div>

            <button
              type="button"
              disabled={action.disabled}
              title={isLocked ? mod.lockReason || "Modul terkunci" : undefined}
              onClick={() => onOpenLesson(mod.firstLessonSlug)}
              className={`min-h-[38px] px-4 rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                action.disabled ? "" : "cursor-pointer"
              } ${action.className}`}
            >
              {isLocked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{action.label}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Drawer Silabus Ringkas */}
      {isExpanded && mod.displayLessons.length > 0 && (
        <div
          id={`syllabus-${mod.id}`}
          className="border-t border-[#182436]/15 dark:border-white/15 bg-[#F6F9FE] dark:bg-[#0c0d11] px-4 sm:px-5 py-3"
        >
          <div className="divide-y divide-[#182436]/10 dark:divide-white/10 rounded-[6px] border border-[#182436]/20 dark:border-white/15 bg-[#FFFDF7] dark:bg-[#0f172a] overflow-hidden">
            {mod.displayLessons.map((les) => {
              const done =
                isAuthenticated && les.effectiveStatus === "COMPLETED";

              if (isLocked) {
                return (
                  <div
                    key={les.id}
                    aria-disabled="true"
                    className="min-h-[40px] px-3 py-2 flex items-center justify-between gap-3 text-xs text-slate-400 dark:text-slate-500 cursor-not-allowed"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span className="font-mono tabular-nums text-[11px] font-semibold text-slate-400 shrink-0">
                        {les.lessonCode}
                      </span>
                      <span className="font-medium truncate">{les.displayTitle}</span>
                    </span>
                    <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                      {les.durationMinutes} mnt
                    </span>
                  </div>
                );
              }

              return (
                <a
                  key={les.id}
                  href={`/learn/${encodeURIComponent(les.slug)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onOpenLesson(les.slug);
                  }}
                  className="min-h-[40px] px-3 py-2 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#161820] text-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#e3252f]"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {done ? (
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-emerald-600 dark:text-[#34d399] shrink-0"
                        aria-hidden="true"
                      />
                    ) : !isAuthenticated && les.isFreePreview ? (
                      <BookOpen
                        className="w-3.5 h-3.5 text-emerald-600 dark:text-[#34d399] shrink-0"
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
                  <span className="flex items-center gap-2 shrink-0">
                    {!isAuthenticated && les.isFreePreview && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 border border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]">
                        Gratis
                      </span>
                    )}
                    <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                      {les.durationMinutes} mnt
                    </span>
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
