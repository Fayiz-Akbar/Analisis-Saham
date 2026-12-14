import React from "react";
import {
  Activity,
  BarChart3,
  Briefcase,
  CandlestickChart,
  History,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import InvestorPassCard from "../edusim/InvestorPassCard";

const formatRpShort = (val) => {
  const num = Number(val);
  if (!Number.isFinite(num)) return "Rp 10.000.000";
  return `Rp ${Math.round(num).toLocaleString("id-ID")}`;
};

/**
 * Sidebar Lanyard Glassmorphism ringkas untuk ekosistem Simulasi & Portofolio.
 */
export default function SimulationPassSidebar({
  activeTab = "simulasi",
  onNavigateTab = null,
  cashBalance = null,
  ticketTitle = "1 Lot = 100 Lembar",
  ticketMeta = "Modal Virtual BEI",
  ticketProgress = null,
  mobileOpen = false,
  onCloseMobile = null,
}) {
  const { user, openAuthModal } = useAuth();

  const navItems = [
    { id: "simulasi", label: "Simulasi Trading", Icon: CandlestickChart },
    { id: "simulasi-dca", label: "Simulasi DCA", Icon: BarChart3 },
    { id: "simulasi-historis", label: "Backtest Historis", Icon: History },
    { id: "portofolio", label: "Portofolio", Icon: Briefcase },
    { id: "portfolio-health", label: "Health Score", Icon: Activity },
  ];

  return (
    <InvestorPassCard
      passTitle="INVESTPEDIA · IDX80"
      editionLabel="2026/27"
      badgeLabel={user ? "MODAL VIRTUAL" : "SIMULASI"}
      highlightCode={
        cashBalance !== null ? formatRpShort(cashBalance) : "1 Lot = 100 Lbr"
      }
      highlightSubtext={cashBalance !== null ? "Kas Tersedia" : "Tanpa Risiko Riil"}
      ticketTitle={ticketTitle}
      ticketProgress={ticketProgress}
      ticketMeta={ticketMeta}
      navItems={navItems}
      activeNavId={activeTab}
      onSelectNav={(tabId) => onNavigateTab?.(tabId)}
      userName={user?.name || "Investor Tamu"}
      statusLabel="SIMULASI"
      footerAction={
        !user
          ? { label: "Masuk Akun", onClick: () => openAuthModal?.("login") }
          : onNavigateTab
            ? { label: "Materi Edukasi", onClick: () => onNavigateTab("learning") }
            : null
      }
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
    />
  );
}
