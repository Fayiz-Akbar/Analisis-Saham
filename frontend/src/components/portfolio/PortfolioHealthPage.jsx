import React, { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Menu } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { portfolioApi } from "../../services/apiClient";
import { SectionLoader } from "@/components/ui/InvestpediaLoader";
import { IdxSkylineIllustration, InvestMascotIllustration } from "../edusim/EduSimAssets";
import SimulationPassSidebar from "../simulation/SimulationPassSidebar";
import HealthScoreGauge from "./HealthScoreGauge";
import PerformanceVsRiskCard from "./PerformanceVsRiskCard";
import PortfolioVolatilityTrendChart from "./PortfolioVolatilityTrendChart";

export default function PortfolioHealthPage({
  onBackToPortfolio = null,
  onNavigateTab = null,
}) {
  const { isAuthenticated, isLoading: isAuthLoading, openAuthModal } = useAuth();
  const [mobilePassOpen, setMobilePassOpen] = useState(false);
  const [health, setHealth] = useState(null);
  const [refreshSeq, setRefreshSeq] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [recordNotice, setRecordNotice] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const controller = new AbortController();
    let active = true;

    async function fetchHealth() {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await portfolioApi.getHealthScore({ signal: controller.signal });
        if (!active) return;
        setHealth(res?.data || null);
      } catch (err) {
        if (!active || err?.name === "AbortError") return;
        setErrorMsg(err?.message || "Gagal memuat Portfolio Health Score.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    fetchHealth();
    return () => {
      active = false;
      controller.abort();
    };
  }, [isAuthenticated, refreshSeq]);

  const handleRecordSnapshot = useCallback(async () => {
    if (isRecording) return;
    setIsRecording(true);
    setErrorMsg(null);
    setRecordNotice(null);
    try {
      const res = await portfolioApi.recordSnapshot();
      if (res?.data?.health) {
        setHealth(res.data.health);
      } else {
        setRefreshSeq((prev) => prev + 1);
      }
      setRecordNotice("Snapshot nilai portofolio hari ini berhasil direkam.");
    } catch (err) {
      setErrorMsg(err?.message || "Gagal merekam snapshot harian.");
    } finally {
      setIsRecording(false);
    }
  }, [isRecording]);

  if (isAuthLoading) {
    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SectionLoader
          variant="edusim"
          title="Memuat Portfolio Health Score"
          subtitle="Menghitung rasio imbal hasil, diversifikasi, dan profil risiko."
          minHeight="min-h-[320px]"
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto py-14 px-4">
        <div className="edusim-paper p-7 sm:p-8 text-center space-y-5">
          <div className="flex justify-center">
            <InvestMascotIllustration variant="trophy" className="w-24 h-24" />
          </div>
          <div className="space-y-2">
            <span className="edusim-mono text-[11px] font-bold uppercase tracking-widest text-[#1D4ED8] dark:text-white">
              AUDIT KESEHATAN PORTOFOLIO
            </span>
            <h1 className="edusim-display text-xl sm:text-2xl font-extrabold text-[#182436] dark:text-white">
              Masuk untuk Portfolio Health Score
            </h1>
            <p className="text-xs sm:text-sm text-[#52627A] dark:text-[#A1A1AA] leading-relaxed">
              Evaluasi Portfolio Health Score (PHS) menghitung rasio ROI dan volatilitas imbal hasil portofolio virtual Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openAuthModal("login", { returnRoute: { tab: "portfolio-health" } })
            }
            className="edusim-btn-primary min-h-[44px] px-5 text-xs font-bold cursor-pointer"
          >
            Masuk Akun
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1380px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 pb-20">
      {/* Bar Mobile untuk Simulasi Pass */}
      <div className="lg:hidden mb-4 flex items-center justify-between gap-2 pb-3 border-b border-[#182436]/15 dark:border-white/15">
        <button
          type="button"
          onClick={() => setMobilePassOpen(true)}
          className="edusim-btn-secondary min-h-[42px] px-3 text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
          <span>Portofolio Pass</span>
        </button>
        <span className="edusim-mono text-xs font-bold text-[#182436] dark:text-white">
          Health Score (PHS)
        </span>
      </div>

      <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-7">
        <SimulationPassSidebar
          activeTab="portfolio-health"
          onNavigateTab={onNavigateTab}
          ticketTitle={
            health?.score !== undefined ? `Skor PHS · ${Math.round(health.score)}/100` : "Audit PHS"
          }
          ticketProgress={health?.score !== undefined ? Math.round(health.score) : null}
          ticketMeta="ROI & Volatilitas"
          mobileOpen={mobilePassOpen}
          onCloseMobile={() => setMobilePassOpen(false)}
        />

        <div className="flex-1 min-w-0 w-full space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
            <div className="space-y-1 min-w-0">
              {onBackToPortfolio && (
                <button
                  type="button"
                  onClick={onBackToPortfolio}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B82F6] dark:text-white hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Portofolio</span>
                </button>
              )}
              <h1 className="edusim-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
                Kesehatan Portofolio.
              </h1>
              <p className="text-sm text-slate-500 dark:text-[#A1A1AA]">
                Audit kuantitatif ROI dan volatilitas portofolio virtual.
              </p>
            </div>
            <IdxSkylineIllustration className="w-52 sm:w-60 h-auto self-end" />
          </header>

          {errorMsg && (
            <div
              role="alert"
              className="edusim-paper border-rose-500/50 bg-rose-50 dark:bg-[#240b0f] p-4 flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-[#f87171]"
            >
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={() => setRefreshSeq((prev) => prev + 1)}
                className="edusim-btn-primary px-3 py-1.5 font-bold cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          )}

          {recordNotice && (
            <div
              role="status"
              className="edusim-paper border-emerald-500/50 bg-emerald-50 dark:bg-[#062c19] p-3.5 flex items-center gap-2 text-xs text-emerald-800 dark:text-[#34d399]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{recordNotice}</span>
            </div>
          )}

          {isLoading && !health ? (
            <SectionLoader
              variant="edusim"
              title="Menghitung kesehatan portofolio"
              subtitle="Menganalisis imbal hasil, volatilitas, dan alokasi sektor Anda."
              minHeight="min-h-[300px]"
            />
          ) : (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
              <div className="xl:col-span-4 min-w-0">
                <HealthScoreGauge
                  health={health}
                  isRecording={isRecording}
                  onRecordSnapshot={handleRecordSnapshot}
                />
              </div>

              <div className="xl:col-span-8 min-w-0 space-y-5">
                <PerformanceVsRiskCard health={health} />
                <PortfolioVolatilityTrendChart snapshots={health?.snapshots || []} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
