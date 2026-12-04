import React from "react";

export default function CatalogLearningMechanismBand({
  isAuthenticated = false,
  totals = {},
  recommendedLesson = null,
  onOpenLesson,
  onOpenAuthModal,
  onOpenWorkspace,
}) {
  return (
    <section
      aria-label="Akses ruang belajar"
      className="rounded-2xl bg-slate-950 text-slate-100 dark:bg-[#11131a] border border-slate-800 dark:border-[#252a36] overflow-hidden"
    >
      <div className="h-0.5 w-full bg-[#e3252f]" />

      <div className="px-6 py-5 sm:px-8 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {isAuthenticated ? (
          <>
            <div className="space-y-2 flex-1 max-w-md">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="text-sm sm:text-base font-bold text-white">
                  Progres Belajar Anda
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-300">
                  {totals.percentage || 0}% ({totals.completedLessons || 0}/
                  {totals.totalLessons || 0} materi)
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#34d399]"
                  style={{ width: `${totals.percentage || 0}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {onOpenWorkspace && (
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="min-h-[42px] px-4 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                >
                  Dashboard Belajar
                </button>
              )}
              {recommendedLesson?.slug && (
                <button
                  type="button"
                  onClick={() => onOpenLesson(recommendedLesson.slug)}
                  className="min-h-[42px] px-4 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  Lanjutkan
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-bold text-white">
                Simpan progres &amp; buka seluruh materi.
              </h2>
              <p className="text-xs text-slate-400">
                Artikel lengkap, kuis deterministik, dan catatan belajar tersedia gratis untuk pengguna terdaftar.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => onOpenAuthModal("register")}
                className="min-h-[42px] px-5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
              >
                Daftar Akun
              </button>
              <button
                type="button"
                onClick={() => onOpenAuthModal("login")}
                className="min-h-[42px] px-4 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                Masuk
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
