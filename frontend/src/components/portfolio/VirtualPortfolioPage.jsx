import React, { useCallback, useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { portfolioApi } from "../../services/apiClient";
import VirtualTradingModal from "../virtual-trading/VirtualTradingModal";
import HoldingsTable from "./HoldingsTable";
import PortfolioAllocationChart from "./PortfolioAllocationChart";
import PortfolioMetricStrip from "./PortfolioMetricStrip";
import TransactionHistoryTable from "./TransactionHistoryTable";

export default function VirtualPortfolioPage({
  onSelectStock = null,
  onOpenSimulation = null,
  onOpenHealthScore = null,
}) {
  const { isAuthenticated, isLoading: isAuthLoading, openAuthModal } = useAuth();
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
      <div className="max-w-7xl mx-auto py-8 animate-pulse space-y-5">
        <div className="h-36 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222]" />
        <div className="h-72 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222]" />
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
              Masuk untuk Melihat Portofolio Virtual
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Pantau kepemilikan saham virtual, alokasi sektor, laba/rugi, dan seluruh riwayat transaksi Anda setelah masuk akun.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={() =>
                openAuthModal("login", { returnRoute: { tab: "portofolio" } })
              }
              className="min-h-[44px] px-5 rounded-xl bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold cursor-pointer"
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() =>
                openAuthModal("register", { returnRoute: { tab: "portofolio" } })
              }
              className="min-h-[44px] px-5 rounded-xl border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#151515] text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              Daftar Akun Baru
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto space-y-5 pb-16">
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
          className="rounded-xl bg-rose-50 dark:bg-[#2a0e12] border border-rose-200 dark:border-[#4c151c] p-4 flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-[#f87171]"
        >
          <span>{errorMsg}</span>
          <button
            type="button"
            onClick={handleRefresh}
            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 min-w-0">
          <PortfolioAllocationChart
            sectorAllocation={summary?.sectorAllocation || []}
            assetAllocation={summary?.assetAllocation || []}
          />
        </div>

        <div className="lg:col-span-7 min-w-0">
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
