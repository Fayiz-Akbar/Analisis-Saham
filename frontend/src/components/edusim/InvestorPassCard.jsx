import React, { useEffect } from "react";
import { X } from "lucide-react";
import { LanyardClipRibbon } from "./EduSimAssets";

/**
 * Sidebar Lanyard Pass bergaya Frosted Glassmorphism (tanpa barcode).
 * - Light: frosted glass transparan lembut, sudut 24px, tiket koral halus.
 * - Dark : smoked glass obsidian, aksen merah krimson Investpedia & putih.
 */
export default function InvestorPassCard({
  editionLabel = "2026/27",
  passTitle = "INVESTPEDIA · IDX80",
  badgeLabel = "ANALIS",
  highlightCode,
  highlightSubtext = "",
  ticketTitle = "",
  ticketProgress = null,
  ticketMeta = "",
  navItems = [],
  activeNavId,
  onSelectNav,
  userName = "Investor",
  statusLabel = "AKTIF",
  footerAction = null,
  mobileOpen = false,
  onCloseMobile = null,
}) {
  useEffect(() => {
    if (!mobileOpen || !onCloseMobile) return undefined;
    const onEsc = (e) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", onEsc);
    return () => window.removeEventListener("keydown", onEsc);
  }, [mobileOpen, onCloseMobile]);

  const cleanName = String(userName || "Investor").trim();
  const initials =
    cleanName
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "IN";

  const passContent = (
    <div className="relative pt-11 w-full">
      {/* Lanyard satin + karabiner metalik halus */}
      <LanyardClipRibbon className="absolute top-0 left-1/2 -translate-x-1/2 z-10" />

      <div className="edusim-pass p-4 space-y-3.5 text-slate-900 dark:text-white">
        {/* Header Ringkas */}
        <div className="pt-2 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold tracking-wide uppercase text-slate-900 dark:text-white truncate">
              {passTitle}
            </p>
            <p className="edusim-mono text-[10px] text-slate-500 dark:text-[#A1A1AA]">
              {editionLabel}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span
              className="w-5 h-3.5 rounded-[3px] overflow-hidden border border-slate-200/80 dark:border-white/20 flex flex-col"
              aria-hidden="true"
            >
              <span className="flex-1 bg-[#E3252F]" />
              <span className="flex-1 bg-white" />
            </span>
            {mobileOpen && onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Tutup menu"
                className="lg:hidden w-7 h-7 rounded-lg bg-slate-100/90 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Kartu Metrik Frosted Inset */}
        {highlightCode && (
          <div className="rounded-2xl bg-white/70 dark:bg-white/[0.04] border border-white/90 dark:border-white/[0.09] px-3.5 py-3 space-y-1 shadow-xs">
            <span className="inline-block px-2 py-0.5 rounded-md bg-slate-100/90 dark:bg-white/[0.08] text-[10px] font-bold tracking-wider uppercase text-slate-500 dark:text-[#A1A1AA]">
              {badgeLabel}
            </span>
            <p className="edusim-mono tabular-nums text-base font-extrabold text-slate-900 dark:text-white leading-tight truncate">
              {highlightCode}
            </p>
            {highlightSubtext && (
              <p className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 truncate">
                {highlightSubtext}
              </p>
            )}
          </div>
        )}

        {/* Tiket Berlubang Halus */}
        {ticketTitle && (
          <div className="edusim-ticket px-3.5 py-2.5 space-y-1.5">
            <p className="text-[11px] font-bold text-slate-800 dark:text-white truncate">
              {ticketTitle}
            </p>
            {typeof ticketProgress === "number" && (
              <div className="h-1.5 w-full rounded-full bg-white/75 dark:bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#F06055] dark:bg-[#E3252F] transition-[width] duration-500 ease-out"
                  style={{ width: `${Math.min(100, Math.max(0, ticketProgress))}%` }}
                />
              </div>
            )}
            {ticketMeta && (
              <p className="edusim-mono tabular-nums text-[10px] text-slate-600 dark:text-[#D4D4D8] truncate">
                {ticketMeta}
              </p>
            )}
          </div>
        )}

        {/* Navigasi Ringkas dengan Micro-Interaction Halus */}
        {navItems.length > 0 && (
          <nav className="space-y-1 pt-0.5">
            {navItems.map((item) => {
              const IconComp = item.Icon;
              const active = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectNav?.(item.id);
                    onCloseMobile?.();
                  }}
                  aria-current={active ? "page" : undefined}
                  className={`edusim-nav-item relative w-full min-h-[38px] px-3 rounded-xl text-xs flex items-center justify-between gap-2 cursor-pointer ${
                    active
                      ? "edusim-nav-item-active bg-white/95 dark:bg-[#E3252F] text-slate-900 dark:text-white font-bold shadow-xs border border-slate-200/70 dark:border-white/15"
                      : "text-slate-600 dark:text-[#A1A1AA] hover:bg-white/55 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white font-medium border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    {IconComp && (
                      <IconComp
                        className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                          active
                            ? "text-[#3B82F6] dark:text-white scale-105"
                            : "text-slate-400 dark:text-[#71717A]"
                        }`}
                        aria-hidden="true"
                      />
                    )}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && item.badge !== null && (
                    <span
                      className={`edusim-mono tabular-nums text-[10px] font-semibold px-1.5 py-0.5 rounded-md shrink-0 transition-colors ${
                        active
                          ? "bg-slate-100 text-slate-700 dark:bg-black/25 dark:text-white"
                          : "text-slate-400 dark:text-[#71717A]"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        )}

        {/* Profil Ringkas */}
        <div className="pt-3 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-full bg-slate-900 dark:bg-[#E3252F] text-white flex items-center justify-center text-[11px] font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {cleanName}
              </p>
              {footerAction ? (
                <button
                  type="button"
                  onClick={() => {
                    footerAction.onClick?.();
                    onCloseMobile?.();
                  }}
                  className="text-[10px] font-semibold text-[#3B82F6] dark:text-[#FF555E] hover:underline cursor-pointer block truncate"
                >
                  {footerAction.label}
                </button>
              ) : (
                <p className="text-[10px] text-slate-400 dark:text-[#71717A]">
                  Investor Aktif
                </p>
              )}
            </div>
          </div>

          <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-white/[0.08] border border-emerald-200/70 dark:border-white/15 text-[9.5px] font-bold tracking-wide text-emerald-700 dark:text-white shrink-0">
            {statusLabel}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <aside
      aria-label="Navigasi kartu investor"
      onClick={(e) => {
        if (mobileOpen && e.target === e.currentTarget) onCloseMobile?.();
      }}
      className={`${
        mobileOpen
          ? "edusim-drawer-backdrop fixed inset-0 z-50 flex items-start bg-slate-950/25 dark:bg-black/55 backdrop-blur-md lg:sticky lg:top-20 lg:self-start lg:inset-auto lg:z-20 lg:bg-transparent lg:dark:bg-transparent lg:backdrop-blur-none"
          : "hidden lg:block lg:sticky lg:top-20 lg:self-start lg:z-20"
      } lg:w-[258px] shrink-0`}
    >
      <div
        onClick={(e) => {
          if (mobileOpen && e.target === e.currentTarget) onCloseMobile?.();
        }}
        className={`${
          mobileOpen ? "edusim-drawer-card" : ""
        } w-[278px] max-w-[86vw] lg:w-full max-h-[100dvh] lg:max-h-[calc(100dvh-5.5rem)] overflow-y-auto px-3 pt-1 pb-6 lg:px-0 lg:pt-0 lg:pb-2 bg-transparent custom-scrollbar`}
      >
        {passContent}
      </div>
    </aside>
  );
}
