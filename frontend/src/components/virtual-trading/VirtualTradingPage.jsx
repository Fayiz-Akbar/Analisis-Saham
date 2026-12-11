import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Lock,
  Minus,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { stocksApi, virtualTradeApi } from "../../services/apiClient";
import MarketPriceReferenceBadge from "./MarketPriceReferenceBadge";
import OrderSummaryCard from "./OrderSummaryCard";

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(Math.round(num)).toLocaleString("id-ID")}`;
};

const formatSignedPct = (pct) => {
  const num = Number(pct) || 0;
  const sign = num > 0 ? "+" : num < 0 ? "-" : "";
  return `${sign}${Math.abs(num).toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
};

const formatTxDate = (iso) => {
  if (!iso) return "-";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "-";
  }
};

export default function VirtualTradingPage({ onSelectStock = null }) {
  const { isAuthenticated, isLoading: isAuthLoading, openAuthModal } = useAuth();
  const [balanceData, setBalanceData] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [stocks, setStocks] = useState([]);
  const [stockSearch, setStockSearch] = useState("");
  const [selectedSymbol, setSelectedSymbol] = useState("BBCA");
  const [quote, setQuote] = useState(null);
  const [transactionType, setTransactionType] = useState("BUY");
  const [lots, setLots] = useState(1);

  const [isLoadingDesk, setIsLoadingDesk] = useState(false);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deskError, setDeskError] = useState(null);
  const [orderError, setOrderError] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(null);

  const loadDeskData = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoadingDesk(true);
    setDeskError(null);
    try {
      const [balRes, txRes, stocksRes] = await Promise.all([
        virtualTradeApi.getBalance(),
        virtualTradeApi.getTransactions({ page: 1, limit: 15 }),
        stocksApi.listStocks({ limit: 80 }),
      ]);
      setBalanceData(balRes?.data || null);
      setTransactions(txRes?.data?.transactions || []);
      const stockRows = Array.isArray(stocksRes?.data)
        ? stocksRes.data
        : stocksRes?.data?.stocks || [];
      setStocks(stockRows);
    } catch (err) {
      setDeskError(err?.message || "Gagal memuat data simulasi transaksi virtual.");
    } finally {
      setIsLoadingDesk(false);
    }
  }, [isAuthenticated]);

  const loadQuote = useCallback(
    async (sym) => {
      if (!isAuthenticated || !sym) return;
      setIsLoadingQuote(true);
      setOrderError(null);
      try {
        const res = await virtualTradeApi.getQuote(sym);
        setQuote(res?.data || null);
      } catch (err) {
        setQuote(null);
        setOrderError(err?.message || `Gagal memuat harga acuan ${sym}.`);
      } finally {
        setIsLoadingQuote(false);
      }
    },
    [isAuthenticated]
  );

  useEffect(() => {
    if (isAuthenticated) {
      loadDeskData();
    }
  }, [isAuthenticated, loadDeskData]);

  useEffect(() => {
    if (isAuthenticated && selectedSymbol) {
      loadQuote(selectedSymbol);
    }
  }, [isAuthenticated, loadQuote, selectedSymbol]);

  const filteredStocks = useMemo(() => {
    const q = stockSearch.trim().toLowerCase();
    if (!q) return stocks.slice(0, 12);
    return stocks
      .filter(
        (s) =>
          String(s.symbol || "").toLowerCase().includes(q) ||
          String(s.companyName || "").toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [stockSearch, stocks]);

  const cashBalance = quote?.userCashBalance ?? balanceData?.virtualBalance ?? 0;
  const maxLots =
    transactionType === "BUY"
      ? quote?.maxAffordableLots ?? 0
      : quote?.userHolding?.lots ?? 0;

  const handleApplyPct = (pct) => {
    if (maxLots <= 0) {
      setLots(1);
      return;
    }
    setLots(Math.max(1, Math.floor((maxLots * pct) / 100)));
  };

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
      await Promise.all([loadDeskData(), loadQuote(selectedSymbol)]);
    } catch (err) {
      setOrderError(err?.message || "Order virtual gagal dieksekusi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isAuthLoading) {
    return (
      <div className="max-w-5xl mx-auto py-12 animate-pulse space-y-4">
        <div className="h-10 w-64 rounded-xl bg-slate-200 dark:bg-[#1e1e1e]" />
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

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-16">
      {/* Header & Compliance Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-[#222222]">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-xs font-semibold text-amber-800 dark:text-amber-300">
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Simulasi Modal Virtual • Tanpa Risiko Riil</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            Simulasi Transaksi Virtual IDX
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Latihan eksekusi order BUY dan SELL berbasis satuan lot penuh BEI (1 lot = 100 lembar) menggunakan harga acuan pasar.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            loadDeskData();
            loadQuote(selectedSymbol);
          }}
          className="self-start md:self-auto min-h-[40px] px-3.5 rounded-xl border border-slate-200 dark:border-[#272727] bg-white hover:bg-slate-50 dark:bg-[#121212] dark:hover:bg-[#1a1a1a] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isLoadingDesk ? "animate-spin" : ""}`}
            aria-hidden="true"
          />
          <span>Segarkan Harga</span>
        </button>
      </div>

      {deskError && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 dark:bg-[#2a0e12] border border-rose-200 dark:border-[#4c151c] p-4 flex items-center justify-between gap-3 text-xs text-rose-700 dark:text-[#f87171]"
        >
          <span>{deskError}</span>
          <button
            type="button"
            onClick={loadDeskData}
            className="px-3 py-1.5 rounded-lg bg-rose-600 text-white font-semibold cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* 3 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Saldo Kas Virtual</span>
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white">
            {formatRupiah(balanceData?.virtualBalance ?? 0)}
          </div>
          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
            Modal awal: {formatRupiah(balanceData?.initialVirtualCapital ?? 10000000)}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 space-y-1">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Nilai Pasar Saham ({balanceData?.holdingsCount ?? 0} Emiten)
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white">
            {formatRupiah(balanceData?.totalStockMarketValue ?? 0)}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            Aturan lot penuh (No Short Selling)
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 space-y-1">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Total Nilai Portofolio (Kas + Saham)
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white">
            {formatRupiah(balanceData?.totalPortfolioValue ?? 0)}
          </div>
          <div
            className={`text-xs font-mono font-semibold tabular-nums inline-flex items-center gap-1 ${
              (balanceData?.totalReturnAmount ?? 0) >= 0
                ? "text-emerald-700 dark:text-[#34d399]"
                : "text-rose-600 dark:text-[#f87171]"
            }`}
          >
            {(balanceData?.totalReturnAmount ?? 0) >= 0 ? (
              <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>
              {(balanceData?.totalReturnAmount ?? 0) >= 0 ? "+" : ""}
              {formatRupiah(balanceData?.totalReturnAmount ?? 0)} (
              {formatSignedPct(balanceData?.totalReturnPct ?? 0)})
            </span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Trading Desk */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kiri: Order Ticket & Pemilihan Emiten */}
        <section className="lg:col-span-7 min-w-0 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 sm:p-6 space-y-5">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-950 dark:text-white">
                Formulir Order Simulasi
              </h2>
              {onSelectStock && selectedSymbol && (
                <button
                  type="button"
                  onClick={() => onSelectStock(selectedSymbol)}
                  className="text-xs font-semibold text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Analisis Fundamental {selectedSymbol}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Pencarian cepat emiten IDX80 */}
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="text"
                value={stockSearch}
                onChange={(e) => setStockSearch(e.target.value)}
                placeholder="Cari ticker atau nama emiten IDX80 (contoh: BBCA, BBRI, TLKM)..."
                aria-label="Cari emiten IDX80"
                className="w-full min-h-[42px] pl-10 pr-4 rounded-xl border border-slate-200 dark:border-[#262626] bg-slate-50 dark:bg-[#151515] text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-slate-500"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {filteredStocks.map((st) => {
                const isSelected = st.symbol === selectedSymbol;
                return (
                  <button
                    key={st.symbol}
                    type="button"
                    onClick={() => {
                      setSelectedSymbol(st.symbol);
                      setLots(1);
                      setOrderSuccess(null);
                      setOrderError(null);
                    }}
                    className={`min-h-[34px] px-2.5 rounded-lg border text-xs font-mono font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-slate-950 border-slate-950 text-white dark:bg-white dark:border-white dark:text-slate-950"
                        : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 dark:bg-[#151515] dark:hover:bg-[#1e1e1e] dark:border-[#262626] dark:text-slate-300"
                    }`}
                  >
                    {st.symbol}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Info harga acuan emiten terpilih */}
          <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] p-4 space-y-2.5">
            {isLoadingQuote && !quote ? (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="w-4 h-4 animate-spin text-[#e3252f]" aria-hidden="true" />
                <span>Memuat harga pasar {selectedSymbol}...</span>
              </div>
            ) : quote ? (
              <>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-base font-extrabold font-mono text-slate-950 dark:text-white">
                      {quote.symbol}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {quote.companyName}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white">
                      {formatRupiah(quote.pricePerShare)}
                    </div>
                    <div
                      className={`text-xs font-mono font-semibold tabular-nums ${
                        quote.changePercent >= 0
                          ? "text-emerald-700 dark:text-[#34d399]"
                          : "text-rose-600 dark:text-[#f87171]"
                      }`}
                    >
                      {quote.changeAmount >= 0 ? "+" : ""}
                      {formatRupiah(quote.changeAmount)} ({formatSignedPct(quote.changePercent)})
                    </div>
                  </div>
                </div>
                <MarketPriceReferenceBadge
                  priceSource={quote.priceSource}
                  priceTimestamp={quote.priceTimestamp}
                />
              </>
            ) : (
              <p className="text-xs text-slate-500">Pilih emiten untuk melihat harga acuan.</p>
            )}
          </div>

          {/* Form Order BUY / SELL */}
          <form onSubmit={handleExecute} className="space-y-4">
            <div
              role="tablist"
              aria-label="Tipe transaksi order"
              className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#161616] border border-slate-200 dark:border-[#252525]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={transactionType === "BUY"}
                onClick={() => {
                  setTransactionType("BUY");
                  setOrderError(null);
                  setOrderSuccess(null);
                }}
                className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  transactionType === "BUY"
                    ? "bg-emerald-600 text-white"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                }`}
              >
                BELI (BUY)
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={transactionType === "SELL"}
                onClick={() => {
                  setTransactionType("SELL");
                  setOrderError(null);
                  setOrderSuccess(null);
                }}
                className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                  transactionType === "SELL"
                    ? "bg-[#e3252f] text-white"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                }`}
              >
                JUAL (SELL)
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="desk-virtual-lots"
                  className="text-xs font-semibold text-slate-800 dark:text-slate-200"
                >
                  Jumlah Lot ({selectedSymbol})
                </label>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {transactionType === "BUY"
                    ? `Kapasitas beli: ${maxLots.toLocaleString("id-ID")} Lot`
                    : `Dimiliki: ${maxLots.toLocaleString("id-ID")} Lot`}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Kurangi 1 lot"
                  onClick={() => setLots((prev) => Math.max(1, (Number(prev) || 1) - 1))}
                  className="w-11 h-11 rounded-xl border border-slate-200 dark:border-[#272727] bg-slate-50 dark:bg-[#161616] flex items-center justify-center text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <input
                  id="desk-virtual-lots"
                  type="number"
                  min={1}
                  max={100000}
                  step={1}
                  value={lots}
                  onChange={(e) => setLots(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="flex-1 h-11 px-3 rounded-xl border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#141414] text-center font-mono text-base font-bold tabular-nums text-slate-950 dark:text-white focus:outline-none focus:border-slate-500"
                />
                <button
                  type="button"
                  aria-label="Tambah 1 lot"
                  onClick={() => setLots((prev) => (Number(prev) || 1) + 1)}
                  className="w-11 h-11 rounded-xl border border-slate-200 dark:border-[#272727] bg-slate-50 dark:bg-[#161616] flex items-center justify-center text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: "1 Lot", action: () => setLots(1) },
                  { label: "25%", action: () => handleApplyPct(25) },
                  { label: "50%", action: () => handleApplyPct(50) },
                  { label: "Maks", action: () => handleApplyPct(100) },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={chip.action}
                    className="min-h-[34px] rounded-lg border border-slate-200 dark:border-[#262626] bg-slate-50 hover:bg-slate-100 dark:bg-[#151515] dark:hover:bg-[#1d1d1d] text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <OrderSummaryCard
              transactionType={transactionType}
              lots={lots}
              pricePerShare={quote?.pricePerShare ?? 0}
              cashBalance={cashBalance}
              userHolding={quote?.userHolding}
            />

            {orderError && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 dark:bg-[#2a0e12] border border-rose-200 dark:border-[#4c151c] p-3.5 flex items-start gap-2 text-xs text-rose-700 dark:text-[#f87171]"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{orderError}</span>
              </div>
            )}

            {orderSuccess?.transaction && (
              <div
                role="status"
                className="rounded-xl bg-emerald-50 dark:bg-[#062c19] border border-emerald-200 dark:border-[#0e4429] p-3.5 flex items-start gap-2 text-xs text-emerald-800 dark:text-[#34d399]"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  Order {orderSuccess.transaction.transactionType}{" "}
                  {orderSuccess.transaction.lots} lot {orderSuccess.transaction.symbol} senilai{" "}
                  {formatRupiah(orderSuccess.transaction.totalAmount)} berhasil dieksekusi.
                </span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting || !quote}
              className={`w-full min-h-[46px] rounded-xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50 ${
                transactionType === "BUY"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-[#e3252f] hover:bg-[#c91f28]"
              }`}
            >
              {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>
                {isSubmitting
                  ? "Mengeksekusi Order..."
                  : transactionType === "BUY"
                    ? `Eksekusi Beli ${lots} Lot ${selectedSymbol}`
                    : `Eksekusi Jual ${lots} Lot ${selectedSymbol}`}
              </span>
            </button>
          </form>
        </section>

        {/* Kanan: Kepemilikan Aktif & Riwayat Order Terbaru */}
        <div className="lg:col-span-5 min-w-0 space-y-5">
          {/* Daftar Holdings Aktif */}
          <section className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                Kepemilikan Saham Virtual ({holdings.length})
              </h2>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                1 Lot = 100 lbr
              </span>
            </div>

            {holdings.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                Belum ada kepemilikan saham virtual. Mulai eksekusi order BUY di formulir sebelah kiri.
              </p>
            ) : (
              <div className="space-y-2.5">
                {holdings.map((h) => (
                  <div
                    key={h.id}
                    className="rounded-xl bg-slate-50 dark:bg-[#151515] border border-slate-200/80 dark:border-[#242424] p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="text-sm font-extrabold font-mono text-slate-950 dark:text-white">
                          {h.symbol}
                        </div>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                          {h.lots} Lot ({h.shares.toLocaleString("id-ID")} lbr) • Avg{" "}
                          {formatRupiah(h.avgBuyPrice)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-mono font-bold tabular-nums text-slate-950 dark:text-white">
                          {formatRupiah(h.marketValue)}
                        </div>
                        <div
                          className={`text-[11px] font-mono font-semibold tabular-nums ${
                            h.unrealizedPnl >= 0
                              ? "text-emerald-700 dark:text-[#34d399]"
                              : "text-rose-600 dark:text-[#f87171]"
                          }`}
                        >
                          {h.unrealizedPnl >= 0 ? "+" : ""}
                          {formatRupiah(h.unrealizedPnl)} ({formatSignedPct(h.unrealizedPnlPct)})
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSymbol(h.symbol);
                          setTransactionType("BUY");
                          setLots(1);
                        }}
                        className="flex-1 min-h-[32px] rounded-lg bg-emerald-600/10 hover:bg-emerald-600/20 border border-emerald-600/30 text-[11px] font-semibold text-emerald-700 dark:text-[#34d399] cursor-pointer"
                      >
                        Tambah Beli
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSymbol(h.symbol);
                          setTransactionType("SELL");
                          setLots(1);
                        }}
                        className="flex-1 min-h-[32px] rounded-lg bg-rose-600/10 hover:bg-rose-600/20 border border-rose-600/30 text-[11px] font-semibold text-rose-700 dark:text-[#f87171] cursor-pointer"
                      >
                        Jual Lot
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Riwayat Transaksi Virtual Terbaru */}
          <section className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-950 dark:text-white">
              Riwayat Order Virtual Terbaru ({transactions.length})
            </h2>

            {transactions.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                Belum ada riwayat transaksi virtual.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-[#222222] text-[11px] text-slate-500 dark:text-slate-400">
                      <th className="py-2 pr-2 font-semibold">Emiten</th>
                      <th className="py-2 px-2 font-semibold">Tipe</th>
                      <th className="py-2 px-2 font-semibold text-right">Lot</th>
                      <th className="py-2 pl-2 font-semibold text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-[#1c1c1c]">
                    {transactions.slice(0, 8).map((tx) => (
                      <tr key={tx.id}>
                        <td className="py-2.5 pr-2">
                          <div className="font-mono font-bold text-slate-950 dark:text-white">
                            {tx.symbol}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {formatTxDate(tx.transactionDate)}
                          </div>
                        </td>
                        <td className="py-2.5 px-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              tx.transactionType === "BUY"
                                ? "bg-emerald-50 text-emerald-700 dark:bg-[#062c19] dark:text-[#34d399]"
                                : "bg-rose-50 text-rose-700 dark:bg-[#2a0e12] dark:text-[#f87171]"
                            }`}
                          >
                            {tx.transactionType}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-800 dark:text-slate-200">
                          {tx.lots}
                        </td>
                        <td className="py-2.5 pl-2 text-right font-mono font-semibold tabular-nums text-slate-950 dark:text-white whitespace-nowrap">
                          {formatRupiah(tx.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
