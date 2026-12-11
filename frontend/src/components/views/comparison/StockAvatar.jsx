import React, { useState } from "react";

export default function StockAvatar({ symbol, logoUrl, size = "sm" }) {
  const [failed, setFailed] = useState(false);
  const src = logoUrl || `https://assets.stockbit.com/logos/companies/${symbol}.png`;
  const dims =
    size === "md"
      ? "w-8 h-8 text-[11px]"
      : size === "xs"
        ? "w-4 h-4 text-[7px] rounded"
        : "w-6 h-6 text-[9px]";

  if (failed) {
    return (
      <div
        className={`${dims} rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold flex items-center justify-center shrink-0`}
      >
        {String(symbol || "").slice(0, 4)}
      </div>
    );
  }

  return (
    <div
      className={`${dims} rounded-md bg-white border border-slate-200 dark:border-white/10 p-0.5 flex items-center justify-center shrink-0 overflow-hidden`}
    >
      <img
        src={src}
        alt={symbol}
        onError={() => setFailed(true)}
        className="w-full h-full object-contain"
      />
    </div>
  );
}
