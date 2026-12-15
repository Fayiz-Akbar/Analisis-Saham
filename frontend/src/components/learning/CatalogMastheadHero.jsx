import React from "react";
import { ArrowRight } from "lucide-react";
import CatalogInteractiveVisual from "./CatalogInteractiveVisual";
import { IdxSkylineIllustration, InvestMascotIllustration } from "../edusim/EduSimAssets";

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
      className="space-y-6 pt-2"
    >
      {/* Header Ringkas + Skyline Modern BEI */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <h1 className="edusim-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
            Kurikulum Saham IDX.
          </h1>
          <p className="text-sm text-slate-500 dark:text-[#A1A1AA]">
            Belajar saham bertahap dari satuan lot hingga manajemen risiko.
          </p>
        </div>
        <IdxSkylineIllustration className="w-56 sm:w-64 h-auto self-start md:self-end" />
      </div>

      {/* Grid Asimetris: Kartu Aksi + Visual Konsep Interaktif */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 edusim-paper p-5 sm:p-6 flex flex-col justify-between gap-5 min-w-0">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2 min-w-0">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-[#E3252F]/15 text-[#E3252F] dark:text-[#FF555E] text-[10px] font-bold uppercase tracking-wider">
                Jalur Terstruktur
              </span>
              <h2 className="edusim-heading text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
                Fondasi Bursa &amp; Evaluasi Kuis
              </h2>
            </div>
            <InvestMascotIllustration variant="scholar" className="w-20 h-20" />
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              {isAuthenticated ? (
                <>
                  {recommendedLesson?.slug ? (
                    <button
                      type="button"
                      onClick={() => onOpenLesson(recommendedLesson.slug)}
                      className="edusim-btn-primary min-h-[44px] px-5 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Lanjutkan Belajar</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  ) : onOpenWorkspace ? (
                    <button
                      type="button"
                      onClick={onOpenWorkspace}
                      className="edusim-btn-primary min-h-[44px] px-5 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                    >
                      <span>Dasbor Belajar</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  ) : null}

                  {recommendedLesson?.slug && onOpenWorkspace ? (
                    <button
                      type="button"
                      onClick={onOpenWorkspace}
                      className="edusim-btn-secondary min-h-[44px] px-4 text-xs font-bold cursor-pointer"
                    >
                      Dasbor
                    </button>
                  ) : (
                    <a
                      href="#indeks-silabus"
                      className="edusim-btn-secondary min-h-[44px] px-4 text-xs font-bold inline-flex items-center cursor-pointer"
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
                    className="edusim-btn-primary min-h-[44px] px-5 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <span>Mulai Belajar</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <a
                    href="#indeks-silabus"
                    className="edusim-btn-secondary min-h-[44px] px-4 text-xs font-bold inline-flex items-center cursor-pointer"
                  >
                    Daftar Modul
                  </a>
                </>
              )}
            </div>

            <div className="edusim-mono tabular-nums text-xs text-slate-500 dark:text-[#A1A1AA] pt-2.5 border-t border-slate-200/70 dark:border-white/10">
              {isLoading
                ? "Memuat..."
                : `${totals.totalModules || 0} modul · ${totals.totalQuizzes || 0} kuis · ${totals.totalMinutes || 0} mnt`}
            </div>
          </div>
        </div>

        {/* Visual Konsep Interaktif */}
        <div className="lg:col-span-7 min-w-0">
          <CatalogInteractiveVisual
            selectedLevel={selectedLevel}
            onSelectLevel={onSelectLevel}
            volumes={volumes}
            onJumpToLevel={onJumpToLevel}
            isLoading={isLoading}
          />
        </div>
      </div>
    </section>
  );
}
