import React, { useEffect } from "react";
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  Home,
  Layers,
  MessageSquare,
  NotebookPen,
  X,
} from "lucide-react";

const PRIMARY_ITEMS = [
  { id: "beranda", label: "Beranda", Icon: Home },
  { id: "progres", label: "Progres Belajar", Icon: BookOpen },
];

const LEARNING_ITEMS = [
  { id: "modul", label: "Semua Modul", Icon: GraduationCap },
  { id: "jalur", label: "Jalur Belajar", Icon: Layers },
  { id: "catatan", label: "Catatan Saya", Icon: NotebookPen },
];

export default function LearningWorkspaceSidebar({
  activeSection,
  onSelectSection,
  onBackToLanding = null,
  userName,
  overallPercent = 0,
  allNotesCount = 0,
  mobileOpen = false,
  onCloseMobile,
  onOpenTutor = null,
}) {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [mobileOpen, onCloseMobile]);

  const handleNavClick = (sectionId) => {
    onSelectSection(sectionId);
    onCloseMobile();
  };

  const renderNavButton = (item, badge = null) => {
    const IconComp = item.Icon;
    const active = activeSection === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => handleNavClick(item.id)}
        aria-current={active ? "page" : undefined}
        className={`w-full min-h-[42px] px-3 rounded-lg text-xs sm:text-[13px] flex items-center justify-between gap-2.5 transition-colors cursor-pointer ${
          active
            ? "bg-slate-100 dark:bg-[#1a1f2c] text-slate-900 dark:text-white font-semibold"
            : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#141720] hover:text-slate-900 dark:hover:text-slate-200 font-medium"
        }`}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <IconComp className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{item.label}</span>
        </span>
        {badge !== null && (
          <span className="font-mono tabular-nums text-[11px] text-slate-500 dark:text-slate-400 shrink-0">
            {badge}
          </span>
        )}
      </button>
    );
  };

  return (
    <aside
      aria-label="Navigasi ruang belajar"
      className={`${
        mobileOpen
          ? "fixed inset-0 z-50 flex bg-black/50 lg:sticky lg:top-20 lg:self-start lg:inset-auto lg:z-20 lg:bg-transparent"
          : "hidden lg:block lg:sticky lg:top-20 lg:self-start lg:z-20"
      } lg:w-64 shrink-0`}
    >
      <div className="w-64 h-full lg:max-h-[calc(100vh-6rem)] bg-white dark:bg-[#0e1017] border-r lg:border border-slate-200 dark:border-[#222736] lg:rounded-2xl flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-3.5 space-y-5 custom-scrollbar">
        {/* Header Visual Gelap Minimalis ala LMS Workspace */}
        <div className="relative h-24 rounded-xl bg-gradient-to-br from-[#0f172a] via-[#172038] to-[#0c1220] p-4 flex flex-col justify-between overflow-hidden border border-slate-800/80">
          <div
            className="absolute -right-4 -top-4 w-20 h-20 rounded-full bg-white/10"
            aria-hidden="true"
          />
          <div className="flex items-center justify-between relative z-10">
            <span className="text-[11px] font-mono uppercase tracking-wider text-slate-300">
              Ruang Belajar
            </span>
            {mobileOpen && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Tutup menu belajar"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/10 lg:hidden cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="relative z-10 truncate text-sm font-bold text-white">
            {userName || "Investor"}
          </div>
        </div>

        {/* Grup Utama: Beranda & Progres Belajar */}
        <nav className="space-y-1">
          {PRIMARY_ITEMS.map((item) =>
            renderNavButton(
              item,
              item.id === "progres" ? `${overallPercent}%` : null
            )
          )}
        </nav>

        {/* Grup Learning */}
        <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-[#1d2230]">
          <div className="px-3 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            Learning
          </div>
          <nav className="space-y-1">
            {LEARNING_ITEMS.map((item) =>
              renderNavButton(
                item,
                item.id === "catatan" && allNotesCount > 0 ? allNotesCount : null
              )
            )}
          </nav>
        </div>

        {onBackToLanding && (
          <div className="pt-2 border-t border-slate-100 dark:border-[#1d2230]">
            <a
              href="/learn/catalog"
              onClick={(e) => {
                e.preventDefault();
                onBackToLanding();
                onCloseMobile();
              }}
              className="w-full min-h-[40px] px-3 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-[#141720] hover:text-slate-900 dark:hover:text-white flex items-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Katalog Edukasi</span>
            </a>
          </div>
        )}
        </div>

        {onOpenTutor && (
          <div className="p-3 border-t border-slate-200 dark:border-[#222736] bg-slate-50/80 dark:bg-[#0b0d13] shrink-0">
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onOpenTutor();
              }}
              className="w-full min-h-[42px] px-3.5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
            >
              <MessageSquare className="w-4 h-4" aria-hidden="true" />
              <span>Tanya Tutor</span>
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
