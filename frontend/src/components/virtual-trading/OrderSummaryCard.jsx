import React from "react";

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  const sign = num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(Math.round(num)).toLocaleString("id-ID")}`;
};

export default function OrderSummaryCard({
  transactionType = "BUY",
  lots = 1,
  pricePerShare = 0,
  cashBalance = 0,
  userHolding = null,
}) {
  const safeLots = Math.max(0, Math.floor(Number(lots) || 0));
  const shares = safeLots * 100;
  const totalAmount = shares * (Number(pricePerShare) || 0);
  const isBuy = transactionType === "BUY";
  const projectedBalance = isBuy ? cashBalance - totalAmount : cashBalance + totalAmount;
  const insufficientCash = isBuy && totalAmount > cashBalance;
  const insufficientLots = !isBuy && safeLots > (userHolding?.lots || 0);

  const estimatedRealizedPnl =
    !isBuy && userHolding && safeLots > 0
      ? (Number(pricePerShare) - Number(userHolding.avgBuyPrice || 0)) * shares
      : null;

  return (
    <div className="rounded-xl bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] p-4 space-y-2.5 text-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="text-slate-500 dark:text-slate-400">Harga Acuan / Lembar</span>
        <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
          {formatRupiah(pricePerShare)}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-slate-500 dark:text-slate-400">Kuantitas Order</span>
        <span className="font-mono font-semibold tabular-nums text-slate-900 dark:text-white">
          {safeLots.toLocaleString("id-ID")} Lot ({shares.toLocaleString("id-ID")} lembar)
        </span>
      </div>

      <div className="pt-2.5 border-t border-slate-200 dark:border-[#242424] flex items-center justify-between gap-2">
        <span className="font-semibold text-slate-800 dark:text-slate-200">
          {isBuy ? "Total Biaya Pembelian" : "Estimasi Dana Diterima"}
        </span>
        <span className="text-sm font-mono font-bold tabular-nums text-slate-950 dark:text-white">
          {formatRupiah(totalAmount)}
        </span>
      </div>

      <div className="flex items-center justify-between gap-2">
        <span className="text-slate-500 dark:text-slate-400">
          Estimasi Saldo Kas Setelah Order
        </span>
        <span
          className={`font-mono font-semibold tabular-nums ${
            insufficientCash
              ? "text-rose-600 dark:text-[#f87171]"
              : "text-slate-800 dark:text-slate-200"
          }`}
        >
          {formatRupiah(projectedBalance)}
        </span>
      </div>

      {estimatedRealizedPnl !== null && (
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-500 dark:text-slate-400">
            Estimasi Realized P/L
          </span>
          <span
            className={`font-mono font-bold tabular-nums ${
              estimatedRealizedPnl >= 0
                ? "text-emerald-700 dark:text-[#34d399]"
                : "text-rose-600 dark:text-[#f87171]"
            }`}
          >
            {estimatedRealizedPnl >= 0 ? "+" : ""}
            {formatRupiah(estimatedRealizedPnl)}
          </span>
        </div>
      )}

      {insufficientCash && (
        <p className="pt-1 text-[11px] font-medium text-rose-600 dark:text-[#f87171]">
          Saldo modal virtual tidak mencukupi untuk jumlah lot ini.
        </p>
      )}

      {insufficientLots && (
        <p className="pt-1 text-[11px] font-medium text-rose-600 dark:text-[#f87171]">
          Kepemilikan tidak mencukupi (No Short Selling). Lot tersedia: {userHolding?.lots || 0} lot.
        </p>
      )}
    </div>
  );
}
