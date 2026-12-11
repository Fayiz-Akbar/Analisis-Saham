import React, { useCallback, useEffect, useState } from "react";
import { Lock, ShieldAlert } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { stocksApi, virtualTradeApi } from "../../services/apiClient";
import MarketWatchlistRail from "./MarketWatchlistRail";
import StockPriceChartCard from "./StockPriceChartCard";
import VirtualAccountStrip from "./VirtualAccountStrip";
import VirtualOrderTicket from "./VirtualOrderTicket";
import VirtualPortfolioTabs from "./VirtualPortfolioTabs";

export default function VirtualTradingPage({ onSelectStock = null }) {
  const { isAuthenticated, isLoading: isAuthLoading, openAuthModal } = useAuth();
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
      <div className="max-w-7xl mx-auto py-8 animate-pulse space-y-5">
        <div className="h-32 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-3 h-96 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222]" />
          <div className="lg:col-span-5 h-96 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222]" />
          <div className="lg:col-span-4 h-96 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222]" />
        </div>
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
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Simulasi Modal Virtual • Tanpa Risiko Riil</span>
            </div>
            <h1 className="text-lg font-bold text-slate-950 dark:text-white">
              Masuk untuk Mulai Simulasi Trading
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Setiap akun investor memperoleh modal virtual awal Rp 10.000.000 untuk berlatih transaksi saham BEI berbasis satuan lot (1 lot = 100 lembar).
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
            <button
              type="button"
              onClick={() =>
                openAuthModal("login", { returnRoute: { tab: "simulasi" } })
              }
              className="min-h-[44px] px-5 rounded-xl bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold cursor-pointer"
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() =>
                openAuthModal("register", { returnRoute: { tab: "simulasi" } })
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

  const holdings = balanceData?.holdings || [];
  const cashBalance = quote?.userCashBalance ?? balanceData?.virtualBalance ?? 0;

  return (
    <div className="max-w-[1440px] mx-auto space-y-5 pb-16">
      <VirtualAccountStrip
        balanceData={balanceData}
        isRefreshing={isLoadingDesk || isLoadingQuote}
        onRefresh={triggerRefresh}
      />

      {deskError && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 dark:bg-[#2a0e12] border border-rose-200 dark:border-[#4c151c] p-4 flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-[#f87171]"
        >
          <span>{deskError}</span>
          <button
            type="button"
            onClick={triggerRefresh}
            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-3 min-w-0 order-2 lg:order-1">
          <MarketWatchlistRail
            stocks={stocks}
            holdings={holdings}
            selectedSymbol={selectedSymbol}
            onSelectSymbol={handleSelectSymbol}
          />
        </div>

        <div className="lg:col-span-5 min-w-0 space-y-5 order-1 lg:order-2">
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

        <div className="lg:col-span-4 min-w-0 order-3">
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
  );
}
