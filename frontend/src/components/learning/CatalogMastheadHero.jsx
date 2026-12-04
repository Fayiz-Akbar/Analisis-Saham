import React from "react";
import CatalogInteractiveVisual from "./CatalogInteractiveVisual";

export default function CatalogMastheadHero({
  volumes = [],
  totals = {},
  selectedLevel = "BEGINNER",
  onSelectLevel,
  onOpenLesson,
  onJumpToLevel,
  onOpenAuthModal,
  onOpenWorkspace,
  recommendedLesson = null,
  isAuthenticated = false,
  isLoading = false,
}) {
  const beginnerVolume =
    volumes.find((v) => v.level === "BEGINNER") || volumes[0] || null;
  const firstBeginnerSlug = beginnerVolume?.firstSlug || null;

  return (
    <section
      aria-label="Pengantar kurikulum investasi"
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center pt-2"
    >
      {/* Masthead Minimalis */}
      <div className="lg:col-span-5 space-y-5">
        <div className="space-y-3">
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.1]">
            Kurikulum Investasi Saham IDX.
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
            Belajar bertahap dari dasar bursa hingga manajemen risiko portofolio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAuthenticated ? (
            <>
              {recommendedLesson?.slug ? (
                <button
                  type="button"
                  onClick={() => onOpenLesson(recommendedLesson.slug)}
                  className="min-h-[44px] px-5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                >
                  Lanjutkan Materi
                </button>
              ) : onOpenWorkspace ? (
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="min-h-[44px] px-5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                >
                  Buka Dashboard
                </button>
              ) : null}

              {recommendedLesson?.slug && onOpenWorkspace ? (
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="min-h-[44px] px-4 rounded-lg border border-slate-300 dark:border-[#2c313d] bg-white dark:bg-[#101010] hover:bg-slate-50 dark:hover:bg-[#171a21] text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
                >
                  Dashboard
                </button>
              ) : (
                <a
                  href="#indeks-silabus"
                  className="min-h-[44px] px-4 rounded-lg border border-slate-300 dark:border-[#2c313d] bg-white dark:bg-[#101010] hover:bg-slate-50 dark:hover:bg-[#171a21] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
                >
                  Daftar Modul
                </a>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() =>
                  firstBeginnerSlug
                    ? onOpenLesson(firstBeginnerSlug)
                    : onOpenAuthModal("register")
                }
                className="min-h-[44px] px-5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
              >
                Mulai Belajar
              </button>
              <a
                href="#indeks-silabus"
                className="min-h-[44px] px-4 rounded-lg border border-slate-300 dark:border-[#2c313d] bg-white dark:bg-[#101010] hover:bg-slate-50 dark:hover:bg-[#171a21] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
              >
                Daftar Modul
              </a>
            </>
          )}
        </div>

        <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400 pt-1">
          {isLoading
            ? "Memuat data kurikulum..."
            : `${totals.totalModules || 0} modul · ${totals.totalLessons || 0} materi · ${totals.totalQuizzes || 0} kuis · ${totals.totalMinutes || 0} mnt`}
        </div>
      </div>

      {/* Visual Konsep Interaktif */}
      <div className="lg:col-span-7">
        <CatalogInteractiveVisual
          selectedLevel={selectedLevel}
          onSelectLevel={onSelectLevel}
          volumes={volumes}
          onJumpToLevel={onJumpToLevel}
          isLoading={isLoading}
        />
      </div>
    </section>
  );
}
