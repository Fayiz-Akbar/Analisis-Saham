import React, { useMemo, useState } from "react";
import { HelpCircle } from "lucide-react";
import {
  formatMarketNumber,
  formatSignedPct,
  formatSignedPoints,
  getDeltaTone,
} from "./marketFormatters";

function MiniTrendLine({ values = [], strokeColor = "#94a3b8" }) {
  const pts = useMemo(() => {
    const clean = (Array.isArray(values) ? values : [])
      .map((v) => Number(v))
      .filter((v) => Number.isFinite(v));
    if (clean.length < 2) return null;
    const width = 64;
    const height = 22;
    const pad = 2;
    const min = Math.min(...clean);
    const max = Math.max(...clean);
    const span = max - min || 1;
    return clean
      .map((v, i) => {
        const x = pad + (i / (clean.length - 1)) * (width - pad * 2);
        const y = pad + (1 - (v - min) / span) * (height - pad * 2);
        return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [values]);

  if (!pts) {
    return <span className="inline-block w-16 text-right text-[11px] text-slate-400">-</span>;
  }

  return (
    <svg viewBox="0 0 64 22" className="w-16 h-[22px] shrink-0" aria-hidden="true">
      <path
        d={pts}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function GlobalAndCommoditiesSection({
  globalIndices = [],
  commodities = [],
  sectionStatus,
  onSelectStock,
  onOpenSectorScreener,
}) {
  const [regionFilter, setRegionFilter] = useState("ALL");
  const [showCommodityTip, setShowCommodityTip] = useState(false);

  const visibleIndices = useMemo(() => {
    if (regionFilter === "ALL") return globalIndices;
    return globalIndices.filter((g) => g.region === regionFilter);
  }, [globalIndices, regionFilter]);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* KIRI (6 KOLOM): INDEKS BURSA GLOBAL UTAMA */}
      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden flex flex-col">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                Indeks Bursa Global
              </h2>
              {sectionStatus?.globalIndices?.available === false && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold border bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60">
                  Data sebagian belum tersedia
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Referensi arah pasar saham Amerika Serikat dan Asia Pasifik
            </p>
          </div>

          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.04] p-0.5">
            {[
              { id: "ALL", label: "Semua" },
              { id: "Amerika", label: "Amerika" },
              { id: "Asia", label: "Asia" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRegionFilter(tab.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                  regionFilter === tab.id
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                    : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visibleIndices.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 my-auto">
            Data indeks bursa global belum tersedia saat ini.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/[0.06] flex-1">
            {visibleIndices.map((idx) => {
              const tone = getDeltaTone(idx.changePercent);
              return (
                <div
                  key={idx.symbol}
                  className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs sm:text-[13px] font-bold text-slate-950 dark:text-white truncate">
                        {idx.name}
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 shrink-0">
                        {idx.country}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono text-slate-400 dark:text-slate-500 mt-0.5">
                      {idx.code}
                    </p>
                  </div>

                  <div className="hidden sm:flex items-center justify-center">
                    <MiniTrendLine values={idx.sparkline} strokeColor={tone.stroke} />
                  </div>

                  <div className="text-right font-mono tabular-nums shrink-0">
                    <p className="text-xs sm:text-[13px] font-bold text-slate-950 dark:text-white">
                      {formatMarketNumber(idx.value, idx.decimals ?? 2)}
                    </p>
                    <div className="flex items-center justify-end gap-1.5 text-[11px] mt-0.5">
                      <span className={tone.text}>
                        {formatSignedPoints(idx.change, idx.decimals ?? 2)}
                      </span>
                      <span className={`font-semibold ${tone.text}`}>
                        ({formatSignedPct(idx.changePercent)})
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* KANAN (6 KOLOM): KOMODITAS STRATEGIS & KURS USD/IDR */}
      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden flex flex-col">
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between gap-2">
          <div className="relative">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                Komoditas Acuan &amp; Nilai Tukar
              </h2>
              <button
                type="button"
                aria-label="Penjelasan komoditas acuan"
                aria-expanded={showCommodityTip}
                onClick={() => setShowCommodityTip((v) => !v)}
                onBlur={() => setShowCommodityTip(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer p-0.5 rounded"
              >
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              {sectionStatus?.commodities?.available === false && (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold border bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60">
                  Data sebagian belum tersedia
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Harga komoditas ekspor utama dan kurs Rupiah beserta emiten IDX terkait
            </p>
            {showCommodityTip && (
              <div
                role="tooltip"
                className="absolute left-0 top-full mt-1.5 z-30 w-72 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#151822] p-2.5 text-[11px] leading-relaxed text-slate-700 dark:text-slate-200 shadow-lg"
              >
                Pergerakan harga komoditas dunia memengaruhi pendapatan emiten sumber daya alam di
                BEI. Untuk Kurs USD/IDR, kenaikan angka berarti Dolar AS menguat (Rupiah melemah).
              </div>
            )}
          </div>
        </div>

        {commodities.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400 my-auto">
            Data harga komoditas acuan belum tersedia saat ini.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-white/[0.06] flex-1">
            {commodities.map((item) => {
              const tone = getDeltaTone(item.changePercent, {
                invertPolarity: Boolean(item.invertPolarity),
              });
              const pricePrefix = item.code === "USDIDR" ? "Rp " : "US$";
              return (
                <div
                  key={item.symbol}
                  className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs sm:text-[13px] font-bold text-slate-950 dark:text-white">
                        {item.name}
                      </span>
                      <span className="text-[10px] text-slate-400 dark:text-slate-500">
                        {item.unit}
                      </span>
                    </div>

                    {/* Pintasan Sektor & Emiten IDX80 Terkait */}
                    <div className="flex flex-wrap items-center gap-1">
                      {item.relatedSector && (
                        <button
                          type="button"
                          onClick={() => onOpenSectorScreener?.(item.relatedSector)}
                          className="text-[10px] font-medium text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:underline cursor-pointer mr-1"
                        >
                          {item.relatedSectorLabel}:
                        </button>
                      )}
                      {(item.relatedTickers || []).map((sym) => (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => onSelectStock?.(sym)}
                          className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/[0.14] transition-colors cursor-pointer"
                        >
                          {sym}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="text-right font-mono tabular-nums shrink-0">
                    <p className="text-xs sm:text-[13px] font-bold text-slate-950 dark:text-white">
                      {pricePrefix}
                      {formatMarketNumber(item.price, item.decimals ?? 2)}
                    </p>
                    <span
                      className={`inline-block mt-0.5 px-1.5 py-0.5 rounded border text-[11px] font-semibold ${tone.pill}`}
                    >
                      {formatSignedPct(item.changePercent)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
