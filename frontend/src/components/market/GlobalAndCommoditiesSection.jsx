import React, { useId, useMemo } from "react";
import {
  formatMarketNumber,
  formatSignedPct,
  getDeltaTone,
} from "./marketFormatters";
import { EmptyFrame, HAIRLINE, PANEL_CLASS, PartialNote } from "./marketUi";

/**
 * Mini area sparkline bergaya intraday tick chart: garis tajam, area gradasi tipis di bawah,
 * dan tiga garis kisi putus-putus halus agar fluktuasi harga terlihat hidup dan mudah dibaca.
 */
function MiniTrendChart({ values = [], strokeColor = "#94a3b8" }) {
  const gradId = useId();
  const geometry = useMemo(() => {
    const clean = (Array.isArray(values) ? values : [])
      .map((v) => Number(v))
      .filter((v) => Number.isFinite(v));
    if (clean.length < 2) return null;

    const width = 160;
    const height = 46;
    const padX = 2;
    const padTop = 4;
    const padBottom = 4;
    const min = Math.min(...clean);
    const max = Math.max(...clean);
    const span = max - min || Math.max(Math.abs(max) * 0.01, 1);

    const coords = clean.map((v, i) => {
      const x = padX + (i / (clean.length - 1)) * (width - padX * 2);
      const y = padTop + (1 - (v - min) / span) * (height - padTop - padBottom);
      return { x, y };
    });

    const linePath = coords
      .map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
      .join(" ");

    const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${height} L${coords[0].x.toFixed(1)},${height} Z`;

    return {
      width,
      height,
      linePath,
      areaPath,
      gridYs: [padTop + 1, height / 2, height - padBottom],
    };
  }, [values]);

  if (!geometry) {
    return <div className="h-11 w-full" aria-hidden="true" />;
  }

  return (
    <svg
      viewBox={`0 0 ${geometry.width} ${geometry.height}`}
      preserveAspectRatio="none"
      className="h-11 w-full block overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={strokeColor} stopOpacity="0.18" />
          <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
        </linearGradient>
      </defs>

      {geometry.gridYs.map((gy, idx) => (
        <line
          key={idx}
          x1="0"
          y1={gy.toFixed(1)}
          x2={geometry.width}
          y2={gy.toFixed(1)}
          stroke="currentColor"
          strokeOpacity="0.1"
          strokeDasharray="2.5 3"
          strokeWidth="0.9"
          vectorEffect="non-scaling-stroke"
        />
      ))}

      <path d={geometry.areaPath} fill={`url(#${gradId})`} />
      <path
        d={geometry.linePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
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

const CELL_CLASS = `min-w-0 border-r border-b p-4 flex flex-col justify-between gap-2.5 ${HAIRLINE}`;

function GlobalIndexCell({ item }) {
  const tone = getDeltaTone(item.changePercent);
  const chartRangeLabel =
    item.sparklineWindowLabel ||
    (Array.isArray(item.sparkline) && item.sparkline.length <= 2 ? "1H" : "5H");
  return (
    <div className={CELL_CLASS}>
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-[13px] font-semibold text-slate-950 dark:text-white">
            {item.name}
          </p>
          <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
            {item.country}
          </span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2 font-mono tabular-nums">
          <p className="text-[15px] font-bold text-slate-950 dark:text-white">
            {formatMarketNumber(item.value, item.decimals ?? 2)}
          </p>
          <p className={`text-xs font-semibold ${tone.text}`} title="Perubahan 1 hari terakhir">
            {formatSignedPct(item.changePercent)}
            <span className="ml-1 font-sans text-[11px] font-normal text-slate-500 dark:text-slate-400">
              1 hari
            </span>
          </p>
        </div>
      </div>

      <div className="space-y-1">
        <div className="text-slate-400 dark:text-slate-500">
          <MiniTrendChart values={item.sparkline} strokeColor={tone.stroke} />
        </div>
        <p className="text-right text-[11px] text-slate-500 dark:text-slate-400">
          Grafik {chartRangeLabel === "1B" ? "1 bulan" : chartRangeLabel === "1H" ? "1 hari" : "5 hari"}
        </p>
      </div>
    </div>
  );
}

function StackedTickerLogos({ tickers = [], onSelectStock }) {
  const [failedMap, setFailedMap] = React.useState({});
  if (!Array.isArray(tickers) || tickers.length === 0) return null;

  return (
    <span className="inline-flex items-center -space-x-1.5 shrink-0 mr-1">
      {tickers.slice(0, 3).map((sym) => {
        const failed = Boolean(failedMap[sym]);
        return (
          <button
            key={`logo-${sym}`}
            type="button"
            title={`Lihat detail ${sym}`}
            onClick={() => onSelectStock?.(sym)}
            className="relative w-5 h-5 rounded-full bg-white dark:bg-white border border-slate-200 dark:border-slate-700 ring-2 ring-white dark:ring-[#0c0e14] overflow-hidden flex items-center justify-center cursor-pointer hover:z-10 hover:scale-110 transition-transform"
          >
            {failed ? (
              <span className="text-[8px] font-bold text-slate-900">
                {String(sym).slice(0, 2)}
              </span>
            ) : (
              <img
                src={`https://assets.stockbit.com/logos/companies/${sym}.png`}
                alt={sym}
                width={20}
                height={20}
                loading="lazy"
                onError={() => setFailedMap((prev) => ({ ...prev, [sym]: true }))}
                className="w-full h-full object-contain p-0.5"
              />
            )}
          </button>
        );
      })}
    </span>
  );
}

function CommodityCell({ item, onSelectStock }) {
  const tone = getDeltaTone(item.changePercent, { invertPolarity: Boolean(item.invertPolarity) });
  const pricePrefix = item.code === "USDIDR" ? "Rp " : "US$";
  const tickers = Array.isArray(item.relatedTickers) ? item.relatedTickers : [];
  const chartRangeLabel =
    item.sparklineWindowLabel ||
    (Array.isArray(item.sparkline) && item.sparkline.length <= 2 ? "1H" : "5H");

  return (
    <div className={CELL_CLASS}>
      <div className="min-w-0">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate text-[13px] font-semibold text-slate-950 dark:text-white">
            {item.name}
          </p>
          <span className="shrink-0 text-[11px] text-slate-500 dark:text-slate-400">
            {item.unit}
          </span>
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-2 font-mono tabular-nums">
          <p className="text-[15px] font-bold text-slate-950 dark:text-white">
            {pricePrefix}
            {formatMarketNumber(item.price, item.decimals ?? 2)}
          </p>
          <p className={`text-xs font-semibold ${tone.text}`} title="Perubahan 1 hari terakhir">
            {formatSignedPct(item.changePercent)}
            <span className="ml-1 font-sans text-[11px] font-normal text-slate-500 dark:text-slate-400">
              1 hari
            </span>
          </p>
        </div>
      </div>

      <div className="space-y-1">
        <div className="text-slate-400 dark:text-slate-500">
          <MiniTrendChart values={item.sparkline} strokeColor={tone.stroke} />
        </div>
        <p className="text-right text-[11px] text-slate-500 dark:text-slate-400">
          Grafik {chartRangeLabel === "1B" ? "1 bulan" : chartRangeLabel === "1H" ? "1 hari" : "5 hari"}
        </p>
      </div>

      {item.invertPolarity ? (
        <p className="text-xs leading-snug text-slate-600 dark:text-slate-400">
          Naik berarti rupiah melemah
        </p>
      ) : (
        <div className="flex items-center gap-1.5 text-[11px] whitespace-nowrap overflow-hidden">
          <StackedTickerLogos tickers={tickers} onSelectStock={onSelectStock} />
          <span className="flex items-center gap-1.5 min-w-0 truncate">
            {tickers.slice(0, 3).map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => onSelectStock?.(sym)}
                className="cursor-pointer font-mono font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 rounded-sm"
              >
                {sym}
              </button>
            ))}
          </span>
        </div>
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
}) {
  return (
    <section aria-labelledby="global-heading" className={PANEL_CLASS}>
      <div className="px-5 sm:px-6 pt-5">
        <h2 id="global-heading" className="text-sm font-semibold text-slate-950 dark:text-white">
          Bursa global dan komoditas
        </h2>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
          Perubahan 1 hari (vs penutupan sesi sebelumnya) dengan grafik pergerakan 5 hari terakhir
        </p>
      </div>

      <div className="mt-3">
        <BlockHeader
          title="Indeks bursa global"
          note="Amerika Serikat & Asia Pasifik (perubahan 1 hari, grafik 5 hari)"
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
          note="Perubahan 1 hari & emiten IDX yang paling terpengaruh"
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
                />
              ))}
            </CellGrid>
          </div>
        )}
      </div>
    </section>
  );
}
