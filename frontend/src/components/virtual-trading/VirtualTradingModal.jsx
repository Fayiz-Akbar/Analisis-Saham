import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ShieldAlert,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { virtualTradeApi } from "../../services/apiClient";
import MarketPriceReferenceBadge from "./MarketPriceReferenceBadge";
import OrderSummaryCard from "./OrderSummaryCard";

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(Math.round(num)).toLocaleString("id-ID")}`;
};

export default function VirtualTradingModal({
  open = false,
  symbol = "BBCA",
  initialType = "BUY",
  onClose,
  onTradeExecuted = null,
}) {
  const { isAuthenticated, openAuthModal } = useAuth();
  const [transactionType, setTransactionType] = useState(initialType || "BUY");
  const [lots, setLots] = useState(1);
  const [quote, setQuote] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);
  const [successData, setSuccessData] = useState(null);

  const [reloadSeq, setReloadSeq] = useState(0);

  useEffect(() => {
    if (!open || !symbol || !isAuthenticated) return undefined;
    const controller = new AbortController();
    let active = true;

    async function fetchModalQuote() {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const res = await virtualTradeApi.getQuote(symbol, {
          signal: controller.signal,
        });
        if (!active) return;
        setQuote(res?.data || null);
      } catch (err) {
        if (!active || err?.name === "AbortError") return;
        setErrorMsg(err?.message || "Gagal memuat harga acuan saham.");
      } finally {
        if (active) setIsLoading(false);
      }
    }

    fetchModalQuote();
    return () => {
      active = false;
      controller.abort();
    };
  }, [isAuthenticated, open, reloadSeq, symbol]);

  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape" && onClose) onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, open]);

  if (!open) return null;

  const cashBalance = quote?.userCashBalance ?? 0;
  const pricePerShare = quote?.pricePerShare ?? 0;
  const safeLots = Math.max(1, Math.floor(Number(lots) || 1));
  const maxLots =
    transactionType === "BUY"
      ? quote?.maxAffordableLots ?? 0
      : quote?.userHolding?.lots ?? 0;
  const insufficientCash =
    transactionType === "BUY" && safeLots * 100 * pricePerShare > cashBalance;
  const insufficientLots =
    transactionType === "SELL" && safeLots > (quote?.userHolding?.lots ?? 0);
  const cannotSubmit = isSubmitting || !quote || insufficientCash || insufficientLots;

  const handleApplyPct = (pct) => {
    if (maxLots <= 0) {
      setLots(1);
      return;
    }
    const target = Math.max(1, Math.floor((maxLots * pct) / 100));
    setLots(target);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      openAuthModal("login");
      return;
    }
    setIsSubmitting(true);
    setErrorMsg(null);
    setSuccessData(null);

    try {
      const res = await virtualTradeApi.executeTrade({
        symbol,
        transactionType,
        lots: safeLots,
      });
      setSuccessData(res?.data || null);
      setLots(1);
      setReloadSeq((prev) => prev + 1);
      if (onTradeExecuted) onTradeExecuted(res?.data);
    } catch (err) {
      setErrorMsg(err?.message || "Gagal mengeksekusi transaksi virtual.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Tutup modal transaksi virtual"
        onClick={onClose}
        className="fixed inset-0 bg-black/65 cursor-pointer"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-label={`Simulasi Transaksi Virtual ${symbol}`}
        className="relative z-10 w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] flex flex-col"
      >
        {/* Header modal + penanda simulasi modal virtual */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#222222] flex items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/60 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Simulasi Modal Virtual • Tanpa Risiko Riil</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-slate-950 dark:text-white truncate">
              Order Virtual {symbol}
            </h2>
            {quote?.companyName && (
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {quote.companyName}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1b1b1b] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!isAuthenticated ? (
            <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] p-5 text-center space-y-3">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Masuk ke akun investor Anda untuk menggunakan saldo modal virtual Rp 10.000.000 dan mencatat portofolio simulasi.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose?.();
                  openAuthModal("login");
                }}
                className="min-h-[42px] px-5 rounded-xl bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold cursor-pointer"
              >
                Masuk Akun Investor
              </button>
            </div>
          ) : isLoading && !quote ? (
            <div className="py-10 flex items-center justify-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-[#e3252f]" aria-hidden="true" />
              <span>Memuat harga acuan {symbol}...</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Toggle BUY / SELL */}
              <div
                role="tablist"
                aria-label="Pilih tipe transaksi"
                className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-[#161616] border border-slate-200 dark:border-[#252525]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={transactionType === "BUY"}
                  onClick={() => {
                    setTransactionType("BUY");
                    setErrorMsg(null);
                    setSuccessData(null);
                  }}
                  className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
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
                    setErrorMsg(null);
                    setSuccessData(null);
                  }}
                  className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    transactionType === "SELL"
                      ? "bg-[#e3252f] text-white"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  JUAL (SELL)
                </button>
              </div>

              {/* Info saldo & posisi */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Saldo Kas Virtual
                  </div>
                  <div className="text-sm font-mono font-bold tabular-nums text-slate-950 dark:text-white mt-0.5">
                    {formatRupiah(cashBalance)}
                  </div>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] p-3">
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    Kepemilikan {symbol}
                  </div>
                  <div className="text-sm font-mono font-bold tabular-nums text-slate-950 dark:text-white mt-0.5">
                    {quote?.userHolding ? `${quote.userHolding.lots} Lot` : "0 Lot"}
                  </div>
                </div>
              </div>

              <MarketPriceReferenceBadge
                priceSource={quote?.priceSource}
                priceTimestamp={quote?.priceTimestamp}
              />

              {/* Input jumlah lot */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="modal-virtual-lots"
                    className="text-xs font-semibold text-slate-800 dark:text-slate-200"
                  >
                    Jumlah Lot
                  </label>
                  <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                    Maks: {maxLots.toLocaleString("id-ID")} Lot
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
                    id="modal-virtual-lots"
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
                pricePerShare={pricePerShare}
                cashBalance={cashBalance}
                userHolding={quote?.userHolding}
              />

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl bg-rose-50 dark:bg-[#2a0e12] border border-rose-200 dark:border-[#4c151c] p-3 flex items-start gap-2 text-xs text-rose-700 dark:text-[#f87171]"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successData?.transaction && (
                <div
                  role="status"
                  className="rounded-xl bg-emerald-50 dark:bg-[#062c19] border border-emerald-200 dark:border-[#0e4429] p-3 flex items-start gap-2 text-xs text-emerald-800 dark:text-[#34d399]"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Order {successData.transaction.transactionType} {successData.transaction.lots} lot{" "}
                    {successData.transaction.symbol} senilai{" "}
                    {formatRupiah(successData.transaction.totalAmount)} berhasil dicatat. Saldo kas kini{" "}
                    {formatRupiah(successData.updatedBalance)}.
                  </span>
                </div>
              )}

              <button
                type="submit"
                disabled={cannotSubmit}
                className={`w-full min-h-[46px] rounded-xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                  transactionType === "BUY"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-[#e3252f] hover:bg-[#c91f28]"
                }`}
              >
                {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>
                  {isSubmitting
                    ? "Memproses Order Virtual..."
                    : transactionType === "BUY"
                      ? `Eksekusi Beli ${lots} Lot ${symbol}`
                      : `Eksekusi Jual ${lots} Lot ${symbol}`}
                </span>
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
