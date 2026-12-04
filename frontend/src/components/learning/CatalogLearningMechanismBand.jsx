import React, { useState } from "react";
import { Check } from "lucide-react";
import { CATALOG_MECHANISMS } from "../../utils/catalogHelpers";

export default function CatalogLearningMechanismBand({
  isAuthenticated = false,
  totals = {},
  recommendedLesson = null,
  onOpenLesson,
  onOpenAuthModal,
  onOpenWorkspace,
}) {
  const [activeTabId, setActiveTabId] = useState(
    CATALOG_MECHANISMS[0]?.id || "progress"
  );
  const activeMechanism =
    CATALOG_MECHANISMS.find((item) => item.id === activeTabId) ||
    CATALOG_MECHANISMS[0];

  const liveSummaryStat =
    activeMechanism.id === "quiz"
      ? `${totals.totalQuizzes || 0} butir kuis tersedia di ${totals.totalModules || 0} modul`
      : activeMechanism.id === "progress"
        ? `${totals.totalLessons || 0} topik materi terhubung dengan pelacakan sesi`
        : `Tersedia di samping ${totals.totalLessons || 0} halaman bacaan materi`;

  return (
    <section
      aria-label="Mekanisme ruang belajar dan akses akun"
      className="rounded-2xl bg-slate-950 text-slate-100 dark:bg-[#11131a] border border-slate-800 dark:border-[#252a36] overflow-hidden"
    >
      <div className="h-0.5 w-full bg-[#e3252f]" />

      <div className="p-6 sm:p-9 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Panel Kiri: Sesi Pengguna atau Ajakan Daftar */}
        <div className="lg:col-span-5 space-y-5 lg:border-r lg:border-slate-800 lg:pr-8">
          {isAuthenticated ? (
            <>
              <div className="space-y-2">
                <span className="text-xs font-semibold text-emerald-400">
                  Sesi Belajar Aktif
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                  Lanjutkan Sesi Belajar Anda
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Pantau capaian tiap tingkat, kelola catatan artikel, dan selesaikan evaluasi modul dari Ruang Belajar pribadi Anda.
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline gap-2.5">
                  <span className="text-3xl font-extrabold font-mono tabular-nums text-white">
                    {totals.percentage || 0}%
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-400">
                    ({totals.completedLessons || 0} dari {totals.totalLessons || 0} materi selesai)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#34d399]"
                    style={{ width: `${totals.percentage || 0}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {onOpenWorkspace && (
                  <button
                    type="button"
                    onClick={onOpenWorkspace}
                    className="min-h-[44px] px-5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                  >
                    Buka Dashboard Belajar
                  </button>
                )}
                {recommendedLesson?.slug && (
                  <button
                    type="button"
                    onClick={() => onOpenLesson(recommendedLesson.slug)}
                    className="min-h-[44px] px-4 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                  >
                    Lanjutkan Materi
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-400">
                  Akses Terbuka &amp; Penyimpanan Progres
                </span>
                <h2 className="text-xl sm:text-2xl font-extrabold text-white leading-snug">
                  Buka Akses Materi &amp; Simpan Progres
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Katalog kurikulum dapat dijelajahi bebas. Untuk membaca artikel lengkap, mengerjakan kuis deterministik, dan menyimpan catatan belajar, masuk dengan akun Investpedia Anda.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenAuthModal("register")}
                  className="min-h-[44px] px-5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                >
                  Daftar Akun
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuthModal("login")}
                  className="min-h-[44px] px-4 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-semibold text-slate-100 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
                >
                  Masuk Akun
                </button>
              </div>
            </>
          )}
        </div>

        {/* Panel Kanan: Inspektor Tab Mekanisme Ruang Belajar */}
        <div className="lg:col-span-7 space-y-4">
          <div className="text-xs font-semibold text-slate-400">
            Mekanisme Ruang Belajar Investpedia
          </div>

          <div
            role="tablist"
            aria-label="Mekanisme ruang belajar"
            className="flex flex-wrap items-center gap-2"
          >
            {CATALOG_MECHANISMS.map((item) => {
              const active = item.id === activeMechanism.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTabId(item.id)}
                  className={`min-h-[42px] px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                    active
                      ? "bg-white text-slate-950"
                      : "bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  {item.tabLabel}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 space-y-3.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-white">
                {activeMechanism.headline}
              </h3>
              <span className="text-[11px] font-mono tabular-nums text-slate-400">
                {liveSummaryStat}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {activeMechanism.description}
            </p>

            <ul className="space-y-2 pt-1">
              {activeMechanism.details.map((line, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-slate-300"
                >
                  <Check
                    className="w-4 h-4 text-[#34d399] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
