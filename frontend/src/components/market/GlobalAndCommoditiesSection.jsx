import React, { useMemo } from "react";
import {
  formatMarketNumber,
  formatSignedPct,
  getDeltaTone,
} from "./marketFormatters";
import { EmptyFrame, HAIRLINE, PANEL_CLASS, PartialNote } from "./marketUi";

function MiniTrendLine({ values = [], strokeColor = "#94a3b8" }) {
  const pts = useMemo(() => {
    const clean = (Array.isArray(values) ? values : [])
      .map((v) => Number(v))
      .filter((v) => Number.isFinite(v));
    if (clean.length < 2) return null;
    const width = 56;
    const height = 20;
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

  if (!pts) return null;

  return (
    <svg viewBox="0 0 56 20" className="w-14 h-5 shrink-0" aria-hidden="true">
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

/**
 * Garis pemisah dibuat per sel (kanan dan bawah). Pembungkus bermargin -1px dengan overflow
 * tersembunyi memotong garis di tepi luar, sehingga sel kosong di baris terakhir tetap polos.
 */
function CellGrid({ children }) {
  return (
    <div className="overflow-hidden">
      <div className="-mr-px -mb-px grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6">{children}</div>
    </div>
  );
}

const CELL_CLASS = `min-w-0 border-r border-b p-4 ${HAIRLINE}`;

function GlobalIndexCell({ item }) {
  const tone = getDeltaTone(item.changePercent);
  return (
    <div className={CELL_CLASS}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-slate-950 dark:text-white">
            {item.name}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">{item.country}</p>
        </div>
        <MiniTrendLine values={item.sparkline} strokeColor={tone.stroke} />
      </div>
      <p className="mt-3 font-mono tabular-nums text-[15px] font-semibold text-slate-950 dark:text-white">
        {formatMarketNumber(item.value, item.decimals ?? 2)}
      </p>
      <p className={`font-mono tabular-nums text-[13px] font-semibold ${tone.text}`}>
        {formatSignedPct(item.changePercent)}
      </p>
    </div>
  );
}

function CommodityCell({ item, onSelectStock, onOpenSectorScreener }) {
  const tone = getDeltaTone(item.changePercent, { invertPolarity: Boolean(item.invertPolarity) });
  const pricePrefix = item.code === "USDIDR" ? "Rp " : "US$";
  const tickers = Array.isArray(item.relatedTickers) ? item.relatedTickers : [];

  return (
    <div className={CELL_CLASS}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-[13px] font-semibold text-slate-950 dark:text-white">
            {item.name}
          </p>
          <p className="text-xs text-slate-600 dark:text-slate-400">{item.unit}</p>
        </div>
        <MiniTrendLine values={item.sparkline} strokeColor={tone.stroke} />
      </div>
      <p className="mt-3 font-mono tabular-nums text-[15px] font-semibold text-slate-950 dark:text-white">
        {pricePrefix}
        {formatMarketNumber(item.price, item.decimals ?? 2)}
      </p>
      <p className={`font-mono tabular-nums text-[13px] font-semibold ${tone.text}`}>
        {formatSignedPct(item.changePercent)}
      </p>
      {item.invertPolarity ? (
        <p className="mt-2 text-xs leading-snug text-slate-600 dark:text-slate-400">
          Naik berarti rupiah melemah
        </p>
      ) : (
        <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
          {item.relatedSector && (
            <button
              type="button"
              onClick={() => onOpenSectorScreener?.(item.relatedSector)}
              className="cursor-pointer font-medium text-slate-700 dark:text-slate-300 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 rounded-sm"
            >
              {item.relatedSectorLabel}
            </button>
          )}
          {tickers.slice(0, 3).map((sym) => (
            <button
              key={sym}
              type="button"
              onClick={() => onSelectStock?.(sym)}
              className="cursor-pointer font-mono text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 rounded-sm"
            >
              {sym}
            </button>
          ))}
        </p>
      )}
    </div>
  );
}

function BlockHeader({ title, note, partial }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-5 sm:px-6 pt-4 pb-3">
      <h3 className="text-[13px] font-semibold text-slate-950 dark:text-white">{title}</h3>
      <div className="flex items-baseline gap-3">
        <PartialNote show={partial} />
        {note && <span className="text-xs text-slate-600 dark:text-slate-400">{note}</span>}
      </div>
    </div>
  );
}

export default function GlobalAndCommoditiesSection({
  globalIndices = [],
  commodities = [],
  sectionStatus,
  onSelectStock,
  onOpenSectorScreener,
}) {
  return (
    <section aria-labelledby="global-heading" className={PANEL_CLASS}>
      <div className="px-5 sm:px-6 pt-5">
        <h2 id="global-heading" className="text-sm font-semibold text-slate-950 dark:text-white">
          Bursa global dan komoditas
        </h2>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
          Perubahan harian yang biasanya ikut menggerakkan IHSG
        </p>
      </div>

      <div className="mt-3">
        <BlockHeader
          title="Indeks bursa global"
          note="Amerika Serikat dan Asia Pasifik"
          partial={sectionStatus?.globalIndices?.available === false}
        />
        {globalIndices.length === 0 ? (
          <div className="px-5 sm:px-6 pb-5">
            <EmptyFrame>
              Indeks bursa global belum bisa diambil. Muat ulang beberapa saat lagi.
            </EmptyFrame>
          </div>
        ) : (
          <div className={`border-t ${HAIRLINE}`}>
            <CellGrid>
              {globalIndices.map((idx) => (
                <GlobalIndexCell key={idx.symbol} item={idx} />
              ))}
            </CellGrid>
          </div>
        )}
      </div>

      <div className={`border-t ${HAIRLINE}`}>
        <BlockHeader
          title="Komoditas dan nilai tukar"
          note="Emiten IDX yang paling terpengaruh"
          partial={sectionStatus?.commodities?.available === false}
        />
        {commodities.length === 0 ? (
          <div className="px-5 sm:px-6 pb-5">
            <EmptyFrame>
              Harga komoditas dan kurs belum bisa diambil. Muat ulang beberapa saat lagi.
            </EmptyFrame>
          </div>
        ) : (
          <div className={`border-t ${HAIRLINE}`}>
            <CellGrid>
              {commodities.map((item) => (
                <CommodityCell
                  key={item.symbol}
                  item={item}
                  onSelectStock={onSelectStock}
                  onOpenSectorScreener={onOpenSectorScreener}
                />
              ))}
            </CellGrid>
          </div>
        )}
      </div>
    </section>
  );
}
