import React from "react";
import { AlertCircle, CheckCircle2, Loader2, Minus, Plus } from "lucide-react";
import OrderSummaryCard from "./OrderSummaryCard";

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(Math.round(num)).toLocaleString("id-ID")}`;
};

export default function VirtualOrderTicket({
  symbol,
  quote,
  transactionType,
  onChangeType,
  lots,
  onChangeLots,
  cashBalance = 0,
  isSubmitting = false,
  orderError = null,
  orderSuccess = null,
  onSubmit,
}) {
  const isBuy = transactionType === "BUY";
  const pricePerShare = quote?.pricePerShare ?? 0;
  const maxLots = isBuy
    ? quote?.maxAffordableLots ?? 0
    : quote?.userHolding?.lots ?? 0;
  const safeLots = Math.max(1, Math.floor(Number(lots) || 1));
  const totalOrder = safeLots * 100 * pricePerShare;

  const insufficientCash = isBuy && totalOrder > cashBalance;
  const insufficientLots = !isBuy && safeLots > (quote?.userHolding?.lots ?? 0);
  const cannotSubmit = isSubmitting || !quote || insufficientCash || insufficientLots;

  const applyPct = (pct) => {
    if (maxLots <= 0) {
      onChangeLots(1);
      return;
    }
    onChangeLots(Math.max(1, Math.floor((maxLots * pct) / 100)));
  };

  return (
    <aside
      aria-label={`Panel order virtual ${symbol}`}
      className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] overflow-hidden lg:sticky lg:top-20"
    >
      {/* Underline tabs bergaya broker profesional agar kontras jelas dengan tombol eksekusi */}
      <div
        role="tablist"
        aria-label="Pilih tipe transaksi order"
        className="grid grid-cols-2 border-b border-slate-200 dark:border-[#222222]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={isBuy}
          onClick={() => onChangeType("BUY")}
          className={`min-h-[48px] text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            isBuy
              ? "border-emerald-600 text-emerald-700 dark:text-[#34d399] bg-emerald-50/40 dark:bg-[#062c19]/30"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Beli {symbol}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isBuy}
          onClick={() => onChangeType("SELL")}
          className={`min-h-[48px] text-sm font-bold border-b-2 transition-colors cursor-pointer ${
            !isBuy
              ? "border-[#e3252f] text-[#e3252f] dark:text-[#f87171] bg-rose-50/40 dark:bg-[#2a0e12]/30"
              : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          Jual {symbol}
        </button>
      </div>

      <form onSubmit={onSubmit} className="p-5 space-y-4">
        <div className="flex items-center justify-between gap-2 text-xs pb-3 border-b border-slate-100 dark:border-[#1c1c1c]">
          <span className="text-slate-500 dark:text-slate-400">
            {isBuy ? "Kas Tersedia" : `Kepemilikan ${symbol}`}
          </span>
          <span className="font-mono font-bold tabular-nums text-slate-950 dark:text-white">
            {isBuy
              ? formatRupiah(cashBalance)
              : `${quote?.userHolding?.lots ?? 0} Lot${
                  quote?.userHolding
                    ? ` (Avg ${formatRupiah(quote.userHolding.avgBuyPrice)})`
                    : ""
                }`}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="desk-virtual-lots"
              className="text-xs font-semibold text-slate-800 dark:text-slate-200"
            >
              Jumlah Lot
            </label>
            <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
              Maks: {maxLots.toLocaleString("id-ID")} Lot
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Kurangi 1 lot"
              onClick={() => onChangeLots(Math.max(1, safeLots - 1))}
              className="w-11 h-11 rounded-xl border border-slate-200 dark:border-[#272727] bg-slate-50 hover:bg-slate-100 dark:bg-[#161616] dark:hover:bg-[#1f1f1f] flex items-center justify-center text-slate-800 dark:text-slate-200 cursor-pointer"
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
              onChange={(e) =>
                onChangeLots(Math.max(1, parseInt(e.target.value, 10) || 1))
              }
              className="flex-1 h-11 px-3 rounded-xl border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#141414] text-center font-mono text-base font-bold tabular-nums text-slate-950 dark:text-white focus:outline-none focus:border-slate-500"
            />
            <button
              type="button"
              aria-label="Tambah 1 lot"
              onClick={() => onChangeLots(safeLots + 1)}
              className="w-11 h-11 rounded-xl border border-slate-200 dark:border-[#272727] bg-slate-50 hover:bg-slate-100 dark:bg-[#161616] dark:hover:bg-[#1f1f1f] flex items-center justify-center text-slate-800 dark:text-slate-200 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {[
              { label: "1 Lot", action: () => onChangeLots(1) },
              { label: "25%", action: () => applyPct(25) },
              { label: "50%", action: () => applyPct(50) },
              { label: "Maks", action: () => applyPct(100) },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={chip.action}
                className="min-h-[34px] rounded-lg border border-slate-200 dark:border-[#262626] bg-slate-50 hover:bg-slate-100 dark:bg-[#151515] dark:hover:bg-[#1e1e1e] text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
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

        {orderError && (
          <div
            role="alert"
            className="rounded-xl bg-rose-50 dark:bg-[#2a0e12] border border-rose-200 dark:border-[#4c151c] p-3 flex items-start gap-2 text-xs text-rose-700 dark:text-[#f87171]"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{orderError}</span>
          </div>
        )}

        {orderSuccess?.transaction && (
          <div
            role="status"
            className="rounded-xl bg-emerald-50 dark:bg-[#062c19] border border-emerald-200 dark:border-[#0e4429] p-3 flex items-start gap-2 text-xs text-emerald-800 dark:text-[#34d399]"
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
          disabled={cannotSubmit}
          className={`w-full min-h-[46px] rounded-xl text-sm font-bold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#e3252f] ${
            isBuy
              ? "bg-emerald-600 hover:bg-emerald-700"
              : "bg-[#e3252f] hover:bg-[#c91f28]"
          }`}
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>
            {isSubmitting
              ? "Mengeksekusi Order..."
              : isBuy
                ? `Beli ${safeLots} Lot ${symbol}`
                : `Jual ${safeLots} Lot ${symbol}`}
          </span>
        </button>

        <p className="text-[11px] text-center text-slate-400 dark:text-slate-500">
          Order dieksekusi instan pada harga acuan pasar tanpa biaya broker riil.
        </p>
      </form>
    </aside>
  );
}
