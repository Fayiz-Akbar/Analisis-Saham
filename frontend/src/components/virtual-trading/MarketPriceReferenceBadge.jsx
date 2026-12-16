import React from "react";

const formatTimestamp = (iso) => {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
};

export default function MarketPriceReferenceBadge({
  priceSource = "Yahoo Finance / IDX",
  priceTimestamp = null,
}) {
  const timeStr = formatTimestamp(priceTimestamp);
  return (
    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 dark:text-slate-500">
      <span>{priceSource}</span>
      {timeStr && <span className="font-mono tabular-nums">{timeStr}</span>}
    </div>
  );
}
