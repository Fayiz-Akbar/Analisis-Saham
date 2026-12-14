import React from "react";
import {
  BookOpen,
  GraduationCap,
  Home,
  Layers,
  NotebookPen,
} from "lucide-react";
import InvestorPassCard from "../edusim/InvestorPassCard";

export default function LearningWorkspaceSidebar({
  activeSection,
  onSelectSection,
  onBackToLanding = null,
  userName,
  currentLevelLabel = "Level Pemula",
  overallPercent = 0,
  completedModules = 0,
  totalModules = 0,
  nextModuleTitle = "",
  allNotesCount = 0,
  mobileOpen = false,
  onCloseMobile,
  onOpenTutor = null,
}) {
  const navItems = [
    { id: "beranda", label: "Dasbor Belajar", Icon: Home },
    {
      id: "progres",
      label: "Progres",
      Icon: BookOpen,
      badge: `${overallPercent}%`,
    },
    { id: "modul", label: "Semua Modul", Icon: GraduationCap },
    { id: "jalur", label: "Jalur Belajar", Icon: Layers },
    {
      id: "catatan",
      label: "Catatan",
      Icon: NotebookPen,
      badge: allNotesCount > 0 ? allNotesCount : null,
    },
  ];

  return (
    <InvestorPassCard
      passTitle="INVESTPEDIA · IDX80"
      editionLabel="2026/27"
      badgeLabel={String(currentLevelLabel || "Level Pemula").toUpperCase()}
      highlightCode={`${overallPercent}% Selesai`}
      highlightSubtext={`${completedModules}/${totalModules} Modul Tuntas`}
      ticketTitle={nextModuleTitle ? `${nextModuleTitle}` : "Kurikulum IDX"}
      ticketProgress={overallPercent}
      ticketMeta={`Kuis min. 75%`}
      navItems={navItems}
      activeNavId={activeSection}
      onSelectNav={onSelectSection}
      userName={userName || "Investor"}
      statusLabel="AKTIF"
      footerAction={
        onOpenTutor
          ? { label: "Tanya Tutor AI", onClick: onOpenTutor }
          : onBackToLanding
            ? { label: "Katalog", onClick: onBackToLanding }
            : null
      }
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
    />
  );
}
