import React, { useCallback, useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { portfolioApi } from "../../services/apiClient";
import { SectionLoader } from "@/components/ui/InvestpediaLoader";
import { IdxSkylineIllustration, InvestMascotIllustration } from "../edusim/EduSimAssets";
import SimulationPassSidebar from "../simulation/SimulationPassSidebar";
import VirtualTradingModal from "../virtual-trading/VirtualTradingModal";
import HoldingsTable from "./HoldingsTable";
import PortfolioAllocationChart from "./PortfolioAllocationChart";
import PortfolioMetricStrip from "./PortfolioMetricStrip";
import TransactionHistoryTable from "./TransactionHistoryTable";

export default function VirtualPortfolioPage({
  onSelectStock = null,
  onOpenSimulation = null,
  onOpenHealthScore = null,
  onNavigateTab = null,
}) {
  const { user, isAuthenticated, isLoading: isAuthLoading, openAuthModal } = useAuth();
  const [mobilePassOpen, setMobilePassOpen] = useState(false);
  const [summary, setSummary] = useState(null);
  const [historyData, setHistoryData] = useState({
    transactions: [],
    pagination: { page: 1, limit: 15, total: 0, totalPages: 1 },
  });
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [symbolFilter, setSymbolFilter] = useState("");
  const [page, setPage] = useState(1);
  const [refreshSeq, setRefreshSeq] = useState(0);

  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [tradeModal, setTradeModal] = useState({
    open: false,
    symbol: "BBCA",
    type: "BUY",
  });

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const controller = new AbortController();
    let active = true;

    async function fetchSummary() {
      setIsLoadingSummary(true);
      setErrorMsg(null);
      try {
        const res = await portfolioApi.getSummary({ signal: controller.signal });
        if (!active) return;
        setSummary(res?.data || null);
      } catch (err) {
        if (!active || err?.name === "AbortError") return;
        setErrorMsg(err?.message || "Gagal memuat ringkasan portofolio virtual.");
      } finally {
        if (active) setIsLoadingSummary(false);
      }
    }

    fetchSummary();
    return () => {
      active = false;
      controller.abort();
    };
  }, [isAuthenticated, refreshSeq]);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const controller = new AbortController();
    let active = true;
    const cleanSymbol = symbolFilter.trim().toUpperCase();
    // Hanya kirim filter symbol ke backend jika panjang minimal 2 huruf sesuai regex ticker BEI
    const validSymbolParam =
      cleanSymbol.length >= 2 && /^[A-Z0-9]{2,10}$/.test(cleanSymbol)
        ? cleanSymbol
        : undefined;

    async function fetchHistory() {
      setIsLoadingHistory(true);
      try {
        const res = await portfolioApi.getHistory(
          { type: typeFilter, symbol: validSymbolParam, page, limit: 12 },
          { signal: controller.signal }
        );
        if (!active) return;
        setHistoryData({
          transactions: res?.data?.transactions || [],
          pagination: res?.data?.pagination || {
            page: 1,
            limit: 12,
            total: 0,
            totalPages: 1,
          },
        });
      } catch (err) {
        if (!active || err?.name === "AbortError") return;
      } finally {
        if (active) setIsLoadingHistory(false);
      }
    }

    fetchHistory();
    return () => {
      active = false;
      controller.abort();
    };
  }, [isAuthenticated, page, refreshSeq, symbolFilter, typeFilter]);

  const handleRefresh = useCallback(() => {
    setRefreshSeq((prev) => prev + 1);
  }, []);

  const handleQuickTrade = useCallback((symbol, type) => {
    setTradeModal({ open: true, symbol, type });
  }, []);

  if (isAuthLoading) {
    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SectionLoader
          variant="edusim"
          title="Memuat portofolio virtual"
          subtitle="Menyiapkan ringkasan aset, alokasi sektor, dan riwayat transaksi."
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
            <InvestMascotIllustration variant="compass" className="w-24 h-24" />
          </div>
          <div className="space-y-2">
            <span className="edusim-mono text-[11px] font-bold uppercase tracking-widest text-[#1D4ED8] dark:text-white">
              PORTOFOLIO VIRTUAL IDX80
            </span>
            <h1 className="edusim-display text-xl sm:text-2xl font-extrabold text-[#182436] dark:text-white">
              Masuk untuk Melihat Portofolio
            </h1>
            <p className="text-xs sm:text-sm text-[#52627A] dark:text-[#A1A1AA] leading-relaxed">
              Pantau kepemilikan saham virtual, alokasi sektor, laba/rugi, dan seluruh riwayat transaksi Anda setelah masuk akun.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
            <button
              type="button"
              onClick={() =>
                openAuthModal("login", { returnRoute: { tab: "portofolio" } })
              }
              className="edusim-btn-primary min-h-[44px] px-5 text-xs font-bold cursor-pointer"
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() =>
                openAuthModal("register", { returnRoute: { tab: "portofolio" } })
              }
              className="edusim-btn-secondary min-h-[44px] px-5 text-xs font-bold cursor-pointer"
            >
              Daftar Akun Baru
            </button>
          </div>
        </div>
      </div>
    );
  }

  const firstName = String(user?.name || "Investor").trim().split(/\s+/)[0] || "Investor";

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
          Portofolio Virtual
        </span>
      </div>

      <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-7">
        <SimulationPassSidebar
          activeTab="portofolio"
          onNavigateTab={onNavigateTab}
          cashBalance={summary?.cashBalance ?? summary?.virtualBalance ?? null}
          ticketTitle={`${summary?.holdings?.length ?? 0} Emiten Aktif`}
          ticketMeta="Alokasi & Riwayat Order"
          mobileOpen={mobilePassOpen}
          onCloseMobile={() => setMobilePassOpen(false)}
        />

        <div className="flex-1 min-w-0 w-full space-y-5">
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
            <div className="space-y-1 min-w-0">
              <h1 className="edusim-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
                Portofolio, {firstName}.
              </h1>
              <p className="text-sm text-slate-500 dark:text-[#A1A1AA]">
                Alokasi sektor, posisi lot, dan riwayat transaksimu.
              </p>
            </div>
            <IdxSkylineIllustration className="w-52 sm:w-60 h-auto self-end" />
          </header>

          <PortfolioMetricStrip
            summary={summary}
            isRefreshing={isLoadingSummary || isLoadingHistory}
            onRefresh={handleRefresh}
            onOpenSimulation={onOpenSimulation}
            onOpenHealthScore={onOpenHealthScore}
          />

          {errorMsg && (
            <div
              role="alert"
              className="edusim-paper border-rose-500/50 bg-rose-50 dark:bg-[#240b0f] p-4 flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-[#f87171]"
            >
              <span>{errorMsg}</span>
              <button
                type="button"
                onClick={handleRefresh}
                className="edusim-btn-primary px-3 py-1.5 font-bold cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="xl:col-span-5 min-w-0">
              <PortfolioAllocationChart
                sectorAllocation={summary?.sectorAllocation || []}
                assetAllocation={summary?.assetAllocation || []}
              />
            </div>

            <div className="xl:col-span-7 min-w-0">
              <HoldingsTable
                holdings={summary?.holdings || []}
                onQuickTrade={handleQuickTrade}
                onSelectStock={onSelectStock}
              />
            </div>
          </div>

          <TransactionHistoryTable
            transactions={historyData.transactions}
            pagination={historyData.pagination}
            typeFilter={typeFilter}
            onChangeTypeFilter={(nextType) => {
              setTypeFilter(nextType);
              setPage(1);
            }}
            symbolFilter={symbolFilter}
            onChangeSymbolFilter={(nextSym) => {
              setSymbolFilter(nextSym);
              setPage(1);
            }}
            onChangePage={setPage}
            isLoading={isLoadingHistory}
          />
        </div>
      </div>

      <VirtualTradingModal
        open={tradeModal.open}
        symbol={tradeModal.symbol}
        initialType={tradeModal.type}
        onClose={() => setTradeModal((prev) => ({ ...prev, open: false }))}
        onTradeExecuted={handleRefresh}
      />
    </div>
  );
}
