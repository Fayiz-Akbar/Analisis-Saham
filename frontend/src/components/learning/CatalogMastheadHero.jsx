import React from "react";
import { Check, CheckCircle2, ChevronRight, Lock } from "lucide-react";
import { LEVEL_ORDER } from "../../utils/learningHelpers";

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
  const activeVolume =
    volumes.find((v) => v.level === selectedLevel) || volumes[0] || null;
  const beginnerVolume =
    volumes.find((v) => v.level === "BEGINNER") || volumes[0] || null;
  const firstBeginnerSlug = beginnerVolume?.firstSlug || null;

  return (
    <section
      aria-label="Pengantar dan pemilih jalur kurikulum"
      className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start pt-2"
    >
      {/* Masthead Editorial */}
      <div className="lg:col-span-7 space-y-6">
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span className="font-semibold text-slate-900 dark:text-slate-200">
            Kurikulum Pasar Modal IDX
          </span>
          <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
            /
          </span>
          <span>3 Tingkat Pembelajaran</span>
        </div>

        <div className="space-y-4">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-[1.08]">
            Peta Literasi Pasar Modal Indonesia.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
            Kurikulum terstruktur dari mekanisme dasar perdagangan saham di Bursa Efek Indonesia, analisis laporan keuangan empat pilar, hingga pengelolaan risiko portofolio jangka panjang.
          </p>
        </div>

        {/* Aksi Primer & Sekunder Kontekstual */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {isAuthenticated ? (
            <>
              {recommendedLesson?.slug ? (
                <button
                  type="button"
                  onClick={() => onOpenLesson(recommendedLesson.slug)}
                  className="min-h-[44px] px-5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#080808]"
                >
                  Lanjutkan Materi Terakhir
                </button>
              ) : onOpenWorkspace ? (
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="min-h-[44px] px-5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#080808]"
                >
                  Buka Dashboard Belajar
                </button>
              ) : null}

              {recommendedLesson?.slug && onOpenWorkspace ? (
                <button
                  type="button"
                  onClick={onOpenWorkspace}
                  className="min-h-[44px] px-4 rounded-lg border border-slate-300 dark:border-[#2c313d] bg-white dark:bg-[#101010] hover:bg-slate-50 dark:hover:bg-[#171a21] text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
                >
                  Buka Dashboard Belajar
                </button>
              ) : (
                <a
                  href="#indeks-silabus"
                  className="min-h-[44px] px-4 rounded-lg border border-slate-300 dark:border-[#2c313d] bg-white dark:bg-[#101010] hover:bg-slate-50 dark:hover:bg-[#171a21] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
                >
                  Telusuri Indeks Modul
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
                className="min-h-[44px] px-5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#080808]"
              >
                Mulai dari Level Pemula
              </button>
              <a
                href="#indeks-silabus"
                className="min-h-[44px] px-4 rounded-lg border border-slate-300 dark:border-[#2c313d] bg-white dark:bg-[#101010] hover:bg-slate-50 dark:hover:bg-[#171a21] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
              >
                Telusuri Indeks Modul
              </a>
            </>
          )}
        </div>

        {/* Strip Metrik Langsung Kurikulum */}
        <dl className="pt-5 border-t border-slate-200 dark:border-[#242424] grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Modul Terbit
            </dt>
            <dd className="text-lg sm:text-xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-0.5">
              {isLoading ? "..." : totals.totalModules || 0}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Topik Materi
            </dt>
            <dd className="text-lg sm:text-xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-0.5">
              {isLoading ? "..." : totals.totalLessons || 0}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Soal Kuis
            </dt>
            <dd className="text-lg sm:text-xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-0.5">
              {isLoading ? "..." : totals.totalQuizzes || 0}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500 dark:text-slate-400">
              Estimasi Baca
            </dt>
            <dd className="text-lg sm:text-xl font-bold font-mono tabular-nums text-slate-950 dark:text-white mt-0.5">
              {isLoading ? "..." : `${totals.totalMinutes || 0} mnt`}
            </dd>
          </div>
        </dl>
      </div>

      {/* Placement Dossier: Tentukan Titik Mulai Anda */}
      <div className="lg:col-span-5">
        {isLoading ? (
          <div
            aria-busy="true"
            aria-label="Memuat pemilih jalur belajar"
            className="h-96 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] animate-pulse motion-reduce:animate-none"
          />
        ) : activeVolume ? (
          <div className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] overflow-hidden">
            <div className={`h-0.5 w-full ${activeVolume.meta.accentBarClass}`} />

            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-[#222222] flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold text-slate-900 dark:text-white">
                Tentukan Titik Mulai Anda
              </h2>
              <span className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                Jilid {activeVolume.meta.volumeCode}
              </span>
            </div>

            {/* Pemilih 3 Profil Belajar */}
            <div
              role="tablist"
              aria-label="Pilih profil belajar"
              className="p-3 space-y-2 border-b border-slate-200 dark:border-[#222222]"
            >
              {LEVEL_ORDER.map((lvl) => {
                const vol = volumes.find((v) => v.level === lvl);
                if (!vol) return null;
                const active = lvl === activeVolume.level;
                return (
                  <button
                    key={lvl}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onSelectLevel(lvl)}
                    className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                      active
                        ? "bg-slate-950 border-slate-950 text-white dark:bg-white dark:border-white dark:text-slate-950"
                        : "bg-slate-50/70 dark:bg-[#15171e] border-slate-200 dark:border-[#242834] text-slate-800 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-mono tabular-nums text-xs font-bold shrink-0 ${
                          active
                            ? "text-slate-300 dark:text-slate-600"
                            : "text-slate-400 dark:text-slate-500"
                        }`}
                      >
                        {vol.meta.volumeCode}
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">
                          {vol.meta.profileTitle}
                        </div>
                        <div
                          className={`text-[11px] truncate ${
                            active
                              ? "text-slate-300 dark:text-slate-600"
                              : "text-slate-500 dark:text-slate-400"
                          }`}
                        >
                          Level {vol.meta.label} · {vol.modules.length} modul ·{" "}
                          {vol.totalMinutes} mnt
                        </div>
                      </div>
                    </div>
                    {active && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            {/* Pratinjau Silabus Nyata untuk Tingkat Terpilih */}
            <div className="p-4 sm:p-5 space-y-3.5">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {activeVolume.meta.profileHint}
              </p>

              {activeVolume.modules.length > 0 ? (
                <div className="space-y-1.5">
                  {activeVolume.modules.map((mod) => {
                    const isDone = mod.modStatus === "COMPLETED";
                    return (
                      <a
                        key={mod.id}
                        href={`/learn/${encodeURIComponent(mod.firstLessonSlug)}`}
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenLesson(mod.firstLessonSlug);
                        }}
                        className="min-h-[42px] px-3 py-2 rounded-lg border border-slate-200 dark:border-[#242834] bg-slate-50/70 dark:bg-[#14161c] hover:border-slate-400 dark:hover:border-slate-500 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="font-mono tabular-nums text-[11px] font-bold text-slate-500 dark:text-slate-400 shrink-0">
                            {mod.moduleCode}
                          </span>
                          <span className="text-xs font-medium text-slate-900 dark:text-slate-100 truncate">
                            {mod.title}
                          </span>
                        </div>
                        <span className="flex items-center gap-2 shrink-0">
                          <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400">
                            {mod.totalMinutes}m
                          </span>
                          {!isAuthenticated ? (
                            <Lock
                              className="w-3.5 h-3.5 text-slate-400"
                              aria-hidden="true"
                            />
                          ) : isDone ? (
                            <CheckCircle2
                              className="w-4 h-4 text-emerald-600 dark:text-[#34d399]"
                              aria-hidden="true"
                            />
                          ) : (
                            <ChevronRight
                              className="w-4 h-4 text-slate-400"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      </a>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Belum ada modul terbit pada tingkat ini.
                </p>
              )}

              <div className="pt-1 flex flex-wrap items-center gap-2">
                {activeVolume.firstSlug && (
                  <button
                    type="button"
                    onClick={() => onOpenLesson(activeVolume.firstSlug)}
                    className="flex-1 min-h-[42px] px-4 rounded-lg bg-slate-950 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                  >
                    Buka Modul Pertama
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onJumpToLevel(activeVolume.level)}
                  className="min-h-[42px] px-4 rounded-lg border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#14161c] hover:bg-slate-50 dark:hover:bg-[#1c1f27] text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-500"
                >
                  Lihat Jilid {activeVolume.meta.volumeCode}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
