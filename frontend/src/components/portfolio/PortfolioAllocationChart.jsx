import React, { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const RADIAN = Math.PI / 180;

const SECTOR_PALETTE = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#E3252F",
  "#06B6D4",
  "#8B5CF6",
  "#64748B",
];

const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  return `Rp ${Math.round(num).toLocaleString("id-ID")}`;
};

const getSliceColor = (label, idx) => {
  if (label === "Kas Bebas" || label === "KAS") return "#64748B";
  return SECTOR_PALETTE[idx % (SECTOR_PALETTE.length - 1)];
};

function renderInsidePercentLabel({
  cx,
  cy,
  midAngle,
  outerRadius,
  percent,
  payload,
}) {
  const pctValue = Number(payload?.percentage ?? (percent || 0) * 100);
  if (pctValue < 4.5) return null;

  // Dorong posisi label sedikit keluar untuk irisan sempit agar ruang teks lebih lega
  const distanceFactor = pctValue >= 18 ? 0.54 : pctValue >= 9 ? 0.65 : 0.72;
  const radius = outerRadius * distanceFactor;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  return (
    <text
      x={x}
      y={y}
      fill="#FFFFFF"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={pctValue >= 12 ? 12 : 10.5}
      fontWeight={700}
      style={{
        fontFamily: "JetBrains Mono, ui-monospace, monospace",
        paintOrder: "stroke",
        stroke: "rgba(15, 23, 42, 0.42)",
        strokeWidth: 3,
        strokeLinejoin: "round",
        pointerEvents: "none",
      }}
    >
      {`${pctValue.toFixed(1)}%`}
    </text>
  );
}

function AllocationTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="rounded-xl bg-slate-950/95 text-white px-3 py-2 text-xs border border-white/15 shadow-lg space-y-0.5">
      <div className="font-semibold">{item.name || item.label}</div>
      <div className="edusim-mono font-bold tabular-nums">
        {formatRupiah(item.value)} ({Number(item.percentage || 0).toFixed(1)}%)
      </div>
    </div>
  );
}

export default function PortfolioAllocationChart({
  sectorAllocation = [],
  assetAllocation = [],
}) {
  const [mode, setMode] = useState("sector");
  const [activeIndex, setActiveIndex] = useState(null);
  const data = mode === "sector" ? sectorAllocation : assetAllocation;

  return (
    <section
      aria-label="Visualisasi alokasi sektor dan aset portofolio"
      className="edusim-paper p-5 sm:p-6 space-y-4 min-w-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="edusim-heading text-sm font-extrabold text-slate-950 dark:text-white">
          Alokasi Portofolio
        </h2>
        <div
          role="group"
          aria-label="Mode tampilan alokasi"
          className="inline-flex p-0.5 rounded-xl bg-slate-100/90 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/10"
        >
          <button
            type="button"
            aria-pressed={mode === "sector"}
            onClick={() => {
              setMode("sector");
              setActiveIndex(null);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mode === "sector"
                ? "bg-slate-700 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-xs"
                : "text-slate-500 dark:text-[#A1A1AA] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Sektor
          </button>
          <button
            type="button"
            aria-pressed={mode === "asset"}
            onClick={() => {
              setMode("asset");
              setActiveIndex(null);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              mode === "asset"
                ? "bg-slate-700 dark:bg-zinc-100 text-white dark:text-zinc-900 shadow-xs"
                : "text-slate-500 dark:text-[#A1A1AA] hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Emiten
          </button>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
          Belum ada data alokasi aset.
        </div>
      ) : (
        <div className="space-y-4">
          {/* Grafik Lingkaran Penuh dengan Label Persen di Dalam Irisan */}
          <div className="h-56 sm:h-60 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={0}
                  outerRadius="86%"
                  startAngle={90}
                  endAngle={-270}
                  labelLine={false}
                  label={renderInsidePercentLabel}
                  isAnimationActive={true}
                  animationDuration={360}
                  onMouseEnter={(_, idx) => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                >
                  {data.map((entry, idx) => {
                    const isDimmed = activeIndex !== null && activeIndex !== idx;
                    return (
                      <Cell
                        key={entry.label}
                        fill={getSliceColor(entry.label, idx)}
                        fillOpacity={isDimmed ? 0.45 : 1}
                        className="stroke-white dark:stroke-[#141417] stroke-[2px] transition-opacity duration-200 cursor-pointer outline-none"
                      />
                    );
                  })}
                </Pie>
                <Tooltip content={<AllocationTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legenda Lengkap Bebas Terpotong */}
          <div className="space-y-1 max-h-56 overflow-y-auto pr-1 custom-scrollbar">
            {data.map((item, idx) => {
              const isHighlighted = activeIndex === idx;
              return (
                <div
                  key={item.label}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onMouseLeave={() => setActiveIndex(null)}
                  className={`flex items-center justify-between gap-3 text-xs px-2.5 py-2 rounded-xl transition-colors ${
                    isHighlighted
                      ? "bg-slate-100/90 dark:bg-white/[0.07]"
                      : "hover:bg-slate-50/90 dark:hover:bg-white/[0.04]"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: getSliceColor(item.label, idx) }}
                      aria-hidden="true"
                    />
                    <span className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                      {item.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 edusim-mono tabular-nums">
                    <span className="text-slate-500 dark:text-[#A1A1AA]">
                      {formatRupiah(item.value)}
                    </span>
                    <span className="font-bold text-slate-950 dark:text-white w-12 text-right">
                      {Number(item.percentage || 0).toFixed(1)}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
