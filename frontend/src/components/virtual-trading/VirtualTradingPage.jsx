import React, { useCallback, useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { stocksApi, virtualTradeApi } from "../../services/apiClient";
import { IdxSkylineIllustration, InvestMascotIllustration } from "../edusim/EduSimAssets";
import SimulationPassSidebar from "../simulation/SimulationPassSidebar";
import MarketWatchlistRail from "./MarketWatchlistRail";
import StockPriceChartCard from "./StockPriceChartCard";
import VirtualAccountStrip from "./VirtualAccountStrip";
import VirtualOrderTicket from "./VirtualOrderTicket";
import VirtualPortfolioTabs from "./VirtualPortfolioTabs";

export default function VirtualTradingPage({ onSelectStock = null, onNavigateTab = null }) {
  const { user, isAuthenticated, isLoading: isAuthLoading, openAuthModal } = useAuth();
  const [mobilePassOpen, setMobilePassOpen] = useState(false);
  const [balanceData, setBalanceData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [selectedSymbol, setSelectedSymbol] = useState("BBCA");
  const [quote, setQuote] = useState(null);
  const [transactionType, setTransactionType] = useState("BUY");
  const [lots, setLots] = useState(1);

  const [refreshSeq, setRefreshSeq] = useState(0);
  const [isLoadingDesk, setIsLoadingDesk] = useState(false);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deskError, setDeskError] = useState(null);
  const [orderError, setOrderError] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    const controller = new AbortController();
    let active = true;

    async function fetchDesk() {
      setIsLoadingDesk(true);
      setDeskError(null);
      try {
        const [balRes, txRes, stocksRes] = await Promise.all([
          virtualTradeApi.getBalance({ signal: controller.signal }),
          virtualTradeApi.getTransactions(
            { page: 1, limit: 20 },
            { signal: controller.signal }
          ),
          stocksApi.listStocks({ limit: 80 }, { signal: controller.signal }),
        ]);
        if (!active) return;
        setBalanceData(balRes?.data || null);
        setTransactions(txRes?.data?.transactions || []);
        const stockRows = Array.isArray(stocksRes?.data)
          ? stocksRes.data
          : stocksRes?.data?.stocks || [];
        setStocks(stockRows);
      } catch (err) {
        if (!active || err?.name === "AbortError") return;
        setDeskError(err?.message || "Gagal memuat data simulasi transaksi virtual.");
      } finally {
        if (active) setIsLoadingDesk(false);
      }
    }

    fetchDesk();
    return () => {
      active = false;
      controller.abort();
    };
  }, [isAuthenticated, refreshSeq]);

  useEffect(() => {
    if (!isAuthenticated || !selectedSymbol) return undefined;
    const controller = new AbortController();
    let active = true;

    async function fetchQuote() {
      setIsLoadingQuote(true);
      setOrderError(null);
      try {
        const res = await virtualTradeApi.getQuote(selectedSymbol, {
          signal: controller.signal,
        });
        if (!active) return;
        setQuote(res?.data || null);
      } catch (err) {
        if (!active || err?.name === "AbortError") return;
        setQuote(null);
        setOrderError(err?.message || `Gagal memuat harga acuan ${selectedSymbol}.`);
      } finally {
        if (active) setIsLoadingQuote(false);
      }
    }

    fetchQuote();
    return () => {
      active = false;
      controller.abort();
    };
  }, [isAuthenticated, refreshSeq, selectedSymbol]);

  const triggerRefresh = useCallback(() => {
    setRefreshSeq((prev) => prev + 1);
  }, []);

  const handleSelectSymbol = useCallback((sym) => {
    setSelectedSymbol(sym);
    setLots(1);
    setOrderError(null);
    setOrderSuccess(null);
  }, []);

  const handleQuickTrade = useCallback((sym, nextType) => {
    setSelectedSymbol(sym);
    setTransactionType(nextType);
    setLots(1);
    setOrderError(null);
    setOrderSuccess(null);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  const handleChangeType = useCallback((nextType) => {
    setTransactionType(nextType);
    setLots(1);
    setOrderError(null);
    setOrderSuccess(null);
  }, []);

  const handleExecute = async (e) => {
    e.preventDefault();
    if (!selectedSymbol || isSubmitting) return;
    setIsSubmitting(true);
    setOrderError(null);
    setOrderSuccess(null);

    try {
      const res = await virtualTradeApi.executeTrade({
        symbol: selectedSymbol,
        transactionType,
        lots: Math.max(1, Math.floor(Number(lots) || 1)),
      });
      setOrderSuccess(res?.data || null);
      // Reset ke 1 lot setelah eksekusi agar ringkasan order tidak menampilkan sisa peringatan saldo usang
      setLots(1);
      triggerRefresh();
    } catch (err) {
      setOrderError(err?.message || "Order virtual gagal dieksekusi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAuthLoading) {
    return (
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-pulse space-y-5">
        <div className="h-32 edusim-paper" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-3 h-96 edusim-paper" />
          <div className="lg:col-span-5 h-96 edusim-paper" />
          <div className="lg:col-span-4 h-96 edusim-paper" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-lg mx-auto py-14 px-4">
        <div className="edusim-paper p-7 sm:p-8 text-center space-y-5">
          <div className="flex justify-center">
            <InvestMascotIllustration variant="investor" className="w-24 h-24" />
          </div>
          <div className="space-y-2">
            <span className="edusim-mono text-[11px] font-bold uppercase tracking-widest text-[#1D4ED8] dark:text-[#FF555E]">
              SIMULASI MODAL VIRTUAL BEI
            </span>
            <h1 className="edusim-display text-xl sm:text-2xl font-extrabold text-[#182436] dark:text-white">
              Masuk untuk Mulai Simulasi Investasi
            </h1>
            <p className="text-xs sm:text-sm text-[#52627A] dark:text-[#A1A1AA] leading-relaxed">
              Setiap akun investor memperoleh modal virtual awal Rp 10.000.000 untuk berlatih transaksi saham BEI berbasis satuan lot.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
            <button
              type="button"
              onClick={() =>
                openAuthModal("login", { returnRoute: { tab: "simulasi" } })
              }
              className="edusim-btn-primary min-h-[44px] px-5 text-xs font-bold cursor-pointer"
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() =>
                openAuthModal("register", { returnRoute: { tab: "simulasi" } })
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

  const holdings = balanceData?.holdings || [];
  const cashBalance = quote?.userCashBalance ?? balanceData?.virtualBalance ?? 0;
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
          <span>Simulasi Pass</span>
        </button>
        <span className="edusim-mono text-xs font-bold text-[#182436] dark:text-white">
          Transaksi Virtual
        </span>
      </div>

      <div className="flex flex-col lg:flex-row items-start gap-6 lg:gap-7">
        <SimulationPassSidebar
          activeTab="simulasi"
          onNavigateTab={onNavigateTab}
          cashBalance={cashBalance}
          ticketTitle="1 Lot = 100 Lembar"
          ticketMeta="Order BEI · Tanpa Short"
          mobileOpen={mobilePassOpen}
          onCloseMobile={() => setMobilePassOpen(false)}
        />

        <div className="flex-1 min-w-0 w-full space-y-5">
          {/* Header Sapaan Ringkas + Skyline Modern BEI */}
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pt-1">
            <div className="space-y-1 min-w-0">
              <h1 className="edusim-display text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
                Halo, {firstName}.
              </h1>
              <p className="text-sm text-slate-500 dark:text-[#A1A1AA]">
                Simulasi order beli &amp; jual saham IDX80 berbasis lot.
              </p>
            </div>
            <IdxSkylineIllustration className="w-52 sm:w-60 h-auto self-end" />
          </header>

          <VirtualAccountStrip
            balanceData={balanceData}
            isRefreshing={isLoadingDesk || isLoadingQuote}
            onRefresh={triggerRefresh}
            onOpenDcaSimulation={onNavigateTab ? () => onNavigateTab("simulasi-dca") : null}
          />

          {deskError && (
            <div
              role="alert"
              className="edusim-paper border-rose-500/50 bg-rose-50 dark:bg-[#240b0f] p-4 flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-[#f87171]"
            >
              <span>{deskError}</span>
              <button
                type="button"
                onClick={triggerRefresh}
                className="edusim-btn-primary px-3 py-1.5 font-bold cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="xl:col-span-3 min-w-0 order-2 xl:order-1">
              <MarketWatchlistRail
                stocks={stocks}
                holdings={holdings}
                selectedSymbol={selectedSymbol}
                onSelectSymbol={handleSelectSymbol}
              />
            </div>

            <div className="xl:col-span-5 min-w-0 space-y-5 order-1 xl:order-2">
              <StockPriceChartCard
                symbol={selectedSymbol}
                quote={quote}
                isLoadingQuote={isLoadingQuote}
                onSelectStock={onSelectStock}
              />
              <VirtualPortfolioTabs
                holdings={holdings}
                transactions={transactions}
                onQuickTrade={handleQuickTrade}
              />
            </div>

            <div className="xl:col-span-4 min-w-0 order-3">
              <VirtualOrderTicket
                symbol={selectedSymbol}
                quote={quote}
                transactionType={transactionType}
                onChangeType={handleChangeType}
                lots={lots}
                onChangeLots={setLots}
                cashBalance={cashBalance}
                isSubmitting={isSubmitting}
                orderError={orderError}
                orderSuccess={orderSuccess}
                onSubmit={handleExecute}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
