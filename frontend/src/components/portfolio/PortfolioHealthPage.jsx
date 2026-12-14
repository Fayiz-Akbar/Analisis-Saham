import React, { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { portfolioApi } from "../../services/apiClient";
import HealthScoreGauge from "./HealthScoreGauge";
import PerformanceVsRiskCard from "./PerformanceVsRiskCard";
import PortfolioVolatilityTrendChart from "./PortfolioVolatilityTrendChart";

export default function PortfolioHealthPage({ onBackToPortfolio = null }) {
  const { isAuthenticated, isLoading: isAuthLoading, openAuthModal } = useAuth();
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
      <div className="max-w-6xl mx-auto py-8 animate-pulse space-y-5">
        <div className="h-12 w-72 rounded-xl bg-slate-200 dark:bg-[#1e1e1e]" />
        <div className="h-80 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222]" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto py-16 px-4">
        <div className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-7 text-center space-y-5">
          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-[#181818] border border-slate-200 dark:border-[#2a2a2a] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5 text-slate-700 dark:text-slate-300" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h1 className="text-lg font-bold text-slate-950 dark:text-white">
              Masuk untuk Audit Kesehatan Portofolio
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Evaluasi Portfolio Health Score (PHS) menghitung rasio ROI dan volatilitas imbal hasil portofolio virtual Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              openAuthModal("login", { returnRoute: { tab: "portfolio-health" } })
            }
            className="min-h-[44px] px-5 rounded-xl bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold cursor-pointer"
          >
            Masuk Akun
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-16">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-[#222222]">
        <div className="space-y-1">
          {onBackToPortfolio && (
            <button
              type="button"
              onClick={onBackToPortfolio}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Kembali ke Portofolio</span>
            </button>
          )}
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            Portfolio Health Score (PHS)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Audit kuantitatif kesehatan portofolio virtual berdasarkan Return on Investment (ROI) dan volatilitas imbal hasil periodik.
          </p>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 dark:bg-[#2a0e12] border border-rose-200 dark:border-[#4c151c] p-4 flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-[#f87171]"
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={() => setRefreshSeq((prev) => prev + 1)}
            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {recordNotice && (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 dark:bg-[#062c19] border border-emerald-200 dark:border-[#0e4429] p-3.5 flex items-center gap-2 text-xs text-emerald-800 dark:text-[#34d399]"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{recordNotice}</span>
        </div>
      )}

      {isLoading && !health ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-pulse">
          <div className="lg:col-span-4 h-80 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222]" />
          <div className="lg:col-span-8 h-80 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222]" />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-4 min-w-0">
              <HealthScoreGauge
                health={health}
                isRecording={isRecording}
                onRecordSnapshot={handleRecordSnapshot}
              />
            </div>

            <div className="lg:col-span-8 min-w-0 space-y-5">
              <PerformanceVsRiskCard health={health} />
              <PortfolioVolatilityTrendChart snapshots={health?.snapshots || []} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
