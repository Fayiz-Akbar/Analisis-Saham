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

const SIMULATION_NAV_ITEMS = [
  { id: "simulasi", label: "Simulasi Investasi", Icon: CandlestickChart },
  { id: "simulasi-dca", label: "Simulasi DCA", Icon: BarChart3 },
  { id: "simulasi-historis", label: "Backtest Historis", Icon: History },
];

const PORTFOLIO_NAV_ITEMS = [
  { id: "portofolio", label: "Portofolio", Icon: Briefcase },
  { id: "portfolio-health", label: "Health Score", Icon: Activity },
];

const PORTFOLIO_TABS = new Set(["portofolio", "portfolio-health"]);

/**
 * Sidebar Lanyard Glassmorphism ringkas untuk ekosistem Simulasi & Portofolio
 * dengan daftar navigasi terpisah sesuai menu aktif.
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
  const { user } = useAuth();
  const isPortfolioScope = PORTFOLIO_TABS.has(activeTab);
  const navItems = isPortfolioScope ? PORTFOLIO_NAV_ITEMS : SIMULATION_NAV_ITEMS;

  return (
    <InvestorPassCard
      passTitle="INVESTPEDIA · IDX80"
      editionLabel="2026/27"
      badgeLabel={
        isPortfolioScope
          ? user
            ? "PORTOFOLIO VIRTUAL"
            : "PORTOFOLIO"
          : user
            ? "MODAL VIRTUAL"
            : "SIMULASI"
      }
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
      mobileOpen={mobileOpen}
      onCloseMobile={onCloseMobile}
    />
  );
}
