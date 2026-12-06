import React, { useEffect } from "react";
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  FileQuestion,
  Lock,
  X,
} from "lucide-react";
import {
  LEVEL_DETAILS,
  PASSING_SCORE_THRESHOLD,
  getDisplayLessonTitle,
  getEffectiveLessonStatus,
} from "../../utils/learningHelpers";
import LearningLevelEmblem from "./LearningLevelEmblem";

export default function ModuleDetailModal({
  moduleItem,
  open,
  onClose,
  onStartLesson,
  isAuthenticated,
}) {
  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [open, onClose]);

  if (!open || !moduleItem) return null;

  const lessons = moduleItem.lessons || [];
  const isLocked = isAuthenticated && moduleItem.isUnlocked === false;
  const passingThreshold = Number(
    moduleItem.passingThreshold || PASSING_SCORE_THRESHOLD
  );
  const levelLabel = LEVEL_DETAILS[moduleItem.level]?.shortLabel || "Pemula";
  const totalMinutes =
    lessons.reduce(
      (sum, les) => sum + Number(les.estimatedDuration || les.estimatedMinutes || 5),
      0
    ) ||
    moduleItem.estimatedMinutes ||
    5;

  const primaryLesson =
    lessons.find(
      (les) => getEffectiveLessonStatus(les, isAuthenticated, {}) !== "COMPLETED"
    ) || lessons[0];

  const objectives = [];
  for (const les of lessons) {
    if (Array.isArray(les.learningObjectives)) {
      for (const obj of les.learningObjectives) {
        if (obj && !objectives.includes(obj)) objectives.push(obj);
      }
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="module-detail-modal-title"
      className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3 sm:p-4"
    >
      <div className="w-full max-w-xl max-h-[88dvh] rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] flex flex-col overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#222222] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <LearningLevelEmblem level={moduleItem.level} size="sm" />
            <div className="min-w-0">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Level {levelLabel}
              </span>
              <h2
                id="module-detail-modal-title"
                className="text-base font-bold text-slate-900 dark:text-white truncate"
              >
                {moduleItem.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail modul"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1c1c1c] shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {isLocked && (
            <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 p-4 flex items-start gap-2.5">
              <Lock className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-1 text-xs text-amber-900 dark:text-amber-200">
                <div className="font-semibold">Modul Ini Masih Terkunci</div>
                <p>
                  {moduleItem.lockReason ||
                    `Selesaikan seluruh materi dan raih nilai kuis minimal ${passingThreshold}% pada modul sebelumnya.`}
                </p>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {totalMinutes} menit
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
              {lessons.length} materi
            </span>
            {moduleItem.quizCount > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <FileQuestion className="w-3.5 h-3.5" aria-hidden="true" />
                {moduleItem.quizCount} soal kuis
              </span>
            )}
          </div>

          {moduleItem.summary && (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {moduleItem.summary}
            </p>
          )}

          {objectives.length > 0 && (
            <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] p-4 space-y-2">
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Tujuan Pembelajaran
              </h3>
              <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                {objectives.slice(0, 5).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {lessons.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Daftar Materi
              </h3>
              <div className="rounded-xl border border-slate-200 dark:border-[#242424] divide-y divide-slate-100 dark:divide-[#1c1c1c] overflow-hidden">
                {lessons.map((les) => {
                  const done =
                    isAuthenticated &&
                    getEffectiveLessonStatus(les, true, {}) === "COMPLETED";
                  const title = getDisplayLessonTitle(les, moduleItem);
                  if (isLocked) {
                    return (
                      <div
                        key={les.id}
                        aria-disabled="true"
                        className="min-h-[42px] px-3.5 py-2 flex items-center justify-between gap-3 text-xs text-slate-400 dark:text-slate-500 cursor-not-allowed"
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                          <span className="font-medium truncate">{title}</span>
                        </span>
                        <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                          {les.estimatedDuration || les.estimatedMinutes || 5} mnt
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
                        onClose();
                        onStartLesson(les.slug);
                      }}
                      className="min-h-[42px] px-3.5 py-2 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-[#161616] text-xs cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {done ? (
                          <CheckCircle2
                            className="w-4 h-4 text-emerald-600 dark:text-[#34d399] shrink-0"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                          {title}
                        </span>
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-slate-400 shrink-0">
                        {les.estimatedDuration || les.estimatedMinutes || 5} mnt
                      </span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-[#222222] bg-slate-50/70 dark:bg-[#0c0c0c] flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 rounded-lg border border-slate-200 dark:border-[#272727] text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
          >
            Tutup
          </button>
          {primaryLesson && (
            <button
              type="button"
              disabled={isLocked}
              onClick={() => {
                onClose();
                onStartLesson(primaryLesson.slug);
              }}
              className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                isLocked
                  ? "bg-slate-100 border border-slate-200 text-slate-400 dark:bg-[#171717] dark:border-[#262626] dark:text-slate-500 cursor-not-allowed"
                  : "bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 cursor-pointer"
              }`}
            >
              {isLocked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>
                {isLocked
                  ? "Modul Terkunci"
                  : isAuthenticated
                    ? "Mulai Belajar"
                    : "Masuk untuk Belajar"}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
