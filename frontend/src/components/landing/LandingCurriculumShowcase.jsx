import React, { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Lock,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { learningApi } from "../../services/apiClient";
import {
  LEVEL_DETAILS,
  LEVEL_ORDER,
  getEffectiveModuleStatus,
} from "../../utils/learningHelpers";
import LearningLevelEmblem from "../learning/LearningLevelEmblem";

const FALLBACK_LEVEL_SUMMARIES = {
  BEGINNER:
    "Fondasi pasar modal Indonesia: konsep saham sebagai kepemilikan bisnis, satuan perdagangan lot BEI, pembentukan harga, IHSG, dan kapitalisasi pasar.",
  INTERMEDIATE:
    "Analisis fundamental terstruktur untuk menilai kualitas bisnis dan kewajaran harga saham menggunakan PER, PBV, ROE, NPM, dan DER.",
  ADVANCED:
    "Manajemen risiko portofolio modern, diversifikasi lintas sektor, evaluasi volatilitas imbal hasil, dan strategi Dollar-Cost Averaging realistis.",
};

const LEVEL_PANEL_CLASSES = {
  BEGINNER:
    "bg-gradient-to-br from-sky-100/80 to-slate-100 dark:from-[#162238] dark:to-[#11151f]",
  INTERMEDIATE:
    "bg-gradient-to-br from-emerald-100/80 to-slate-100 dark:from-[#112620] dark:to-[#101614]",
  ADVANCED:
    "bg-gradient-to-br from-amber-100/80 to-slate-100 dark:from-[#261f12] dark:to-[#16130f]",
};

export default function LandingCurriculumShowcase({
  onOpenLearningHub,
  onOpenLearningLesson,
}) {
  const { isAuthenticated } = useAuth();
  const [courses, setCourses] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState("BEGINNER");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const loadCatalog = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const res = await learningApi.getCatalog({}, { signal: controller.signal });
        if (!cancelled) {
          setCourses(res?.data?.courses || []);
        }
      } catch (err) {
        if (err.name === "AbortError" || cancelled) return;
        setError(err.message || "Gagal memuat kurikulum pembelajaran.");
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadCatalog();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [reloadNonce, isAuthenticated]);

  const activeCourse = useMemo(() => {
    return (
      courses.find((c) => (c.learningLevel || c.level) === selectedLevel) || null
    );
  }, [courses, selectedLevel]);

  const modules = activeCourse?.modules || [];
  const totalMinutes = modules.reduce(
    (sum, mod) =>
      sum +
      ((mod.lessons || []).reduce(
        (acc, l) =>
          acc + Number(l.estimatedDuration || l.estimatedMinutes || 5),
        0
      ) ||
        mod.estimatedMinutes ||
        5),
    0
  );
  const firstLessonSlug =
    modules[0]?.lessons?.[0]?.slug || modules[0]?.slug || null;

  return (
    <div className="mt-12 rounded-2xl bg-sky-50/75 dark:bg-[#10141f] border border-sky-100 dark:border-[#1f293d] p-5 sm:p-8 space-y-6">
      <div className="text-center space-y-1.5 max-w-xl mx-auto">
        <h3 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
          Rangkaian Jalur Belajar 3 Tingkat
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Pilih tingkat sesuai kesiapan Anda dan pelajari kurikulum pasar modal Indonesia secara terarah.
        </p>
      </div>

      {/* 3 Tab Tingkat */}
      <div
        role="tablist"
        aria-label="Pilih tingkat kurikulum pembelajaran"
        className="flex flex-wrap items-center justify-center gap-2"
      >
        {LEVEL_ORDER.map((lvl) => {
          const active = selectedLevel === lvl;
          return (
            <button
              key={lvl}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedLevel(lvl)}
              className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                  : "bg-white dark:bg-[#161b26] border border-slate-200 dark:border-[#2a3242] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-500"
              }`}
            >
              Level {LEVEL_DETAILS[lvl].shortLabel}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div
          className="h-56 rounded-2xl bg-white dark:bg-[#0e1118] border border-slate-200/80 dark:border-[#242c3d] animate-pulse"
          aria-busy="true"
          aria-label="Memuat cuplikan kurikulum"
        />
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl bg-white dark:bg-[#0e1118] border border-rose-200 dark:border-[#4c151c] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="w-4 h-4 text-rose-600 dark:text-[#f87171] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm text-rose-800 dark:text-rose-200">
              {error}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setReloadNonce((prev) => prev + 1)}
            className="min-h-[38px] px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Muat Ulang</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-[#0e1118] border border-slate-200/80 dark:border-[#242c3d] p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Kolom Kiri */}
          <div className="lg:col-span-6 space-y-4">
            <div className="flex items-center gap-3">
              <LearningLevelEmblem level={selectedLevel} size="sm" />
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                Tingkat {LEVEL_DETAILS[selectedLevel].trackNumber} ·{" "}
                {LEVEL_DETAILS[selectedLevel].shortLabel}
              </span>
            </div>

            <div className="space-y-2">
              <h4 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-snug">
                {activeCourse?.title ||
                  `Investasi Saham ${LEVEL_DETAILS[selectedLevel].shortLabel}`}
              </h4>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {activeCourse?.description ||
                  FALLBACK_LEVEL_SUMMARIES[selectedLevel]}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              <span>{modules.length} modul</span>
              <span aria-hidden="true">·</span>
              <span>{totalMinutes} menit total baca</span>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  firstLessonSlug && onOpenLearningLesson
                    ? onOpenLearningLesson(firstLessonSlug)
                    : onOpenLearningHub()
                }
                className="min-h-[42px] px-5 rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer"
              >
                Mulai Belajar
              </button>
              <button
                type="button"
                onClick={onOpenLearningHub}
                className="min-h-[42px] px-4 rounded-lg border border-slate-200 dark:border-[#2c3446] bg-white dark:bg-[#141822] hover:bg-slate-50 dark:hover:bg-[#1b202e] text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                Jelajahi Semua Modul
              </button>
            </div>
          </div>

          {/* Kolom Kanan: Preview Daftar Modul Nyata */}
          <div className="lg:col-span-6">
            <div
              className={`rounded-xl border border-slate-200/70 dark:border-[#252e42] p-5 space-y-3 ${LEVEL_PANEL_CLASSES[selectedLevel]}`}
            >
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>Cakupan Modul</span>
                <span className="font-mono tabular-nums">
                  {modules.length} topik
                </span>
              </div>

              {modules.length > 0 ? (
                <div className="space-y-2">
                  {modules.map((mod, idx) => {
                    const slug = mod.lessons?.[0]?.slug || mod.slug;
                    const modMins =
                      (mod.lessons || []).reduce(
                        (acc, l) =>
                          acc +
                          Number(l.estimatedDuration || l.estimatedMinutes || 5),
                        0
                      ) ||
                      mod.estimatedMinutes ||
                      5;
                    const isModCompleted =
                      isAuthenticated &&
                      getEffectiveModuleStatus(mod, true, {}) === "COMPLETED";

                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() =>
                          slug && onOpenLearningLesson
                            ? onOpenLearningLesson(slug)
                            : onOpenLearningHub()
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg bg-white/90 dark:bg-[#0e1118]/90 border border-white dark:border-[#242c3d] hover:border-slate-300 dark:hover:border-slate-600 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono tabular-nums text-[11px] font-semibold text-slate-400 shrink-0">
                            0{idx + 1}
                          </span>
                          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                            {mod.title}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono tabular-nums text-[11px] text-slate-400 hidden sm:inline">
                            {modMins} mnt
                          </span>
                          {!isAuthenticated ? (
                            <Lock
                              className="w-3.5 h-3.5 text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                          ) : isModCompleted ? (
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-600 dark:text-[#34d399] shrink-0"
                              aria-hidden="true"
                            />
                          ) : (
                            <ChevronRight
                              className="w-4 h-4 text-slate-400 shrink-0"
                              aria-hidden="true"
                            />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Modul pembelajaran untuk tingkat ini belum dipublikasikan.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
