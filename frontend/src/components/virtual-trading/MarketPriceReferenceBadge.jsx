import React from "react";
import { Clock, Database } from "lucide-react";

const formatTimestamp = (iso) => {
  if (!iso) return "Terkini";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "Terkini";
  }
};

export default function MarketPriceReferenceBadge({
  priceSource = "Yahoo Finance / IDX Market Cache",
  priceTimestamp = null,
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
      <span className="inline-flex items-center gap-1.5">
        <Database className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
        <span>Sumber: {priceSource}</span>
      </span>
      <span className="inline-flex items-center gap-1 font-mono tabular-nums">
        <Clock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
        <span>Acuan: {formatTimestamp(priceTimestamp)}</span>
      </span>
      <span className="font-mono text-slate-600 dark:text-slate-300">
        1 Lot = 100 Lembar
      </span>
    </div>
  );
}
