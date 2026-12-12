import React, { useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

const SECTOR_PALETTE = [
  "#3B82F6",
  "#10B981",
  "#F59E0B",
  "#8B5CF6",
  "#EC4899",
  "#06B6D4",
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

function AllocationTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="rounded-lg bg-slate-950 text-white px-3 py-2 text-xs border border-slate-800 space-y-0.5">
      <div className="font-semibold">{item.name || item.label}</div>
      <div className="font-mono font-bold tabular-nums">
        {formatRupiah(item.value)} ({Number(item.percentage || 0).toFixed(2)}%)
      </div>
    </div>
  );
}

export default function PortfolioAllocationChart({
  sectorAllocation = [],
  assetAllocation = [],
}) {
  const [mode, setMode] = useState("sector");
  const data = mode === "sector" ? sectorAllocation : assetAllocation;

  return (
    <section
      aria-label="Visualisasi alokasi sektor dan aset portofolio"
      className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          Alokasi Portofolio
        </h2>
        <div
          role="group"
          aria-label="Mode tampilan alokasi"
          className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-[#161616] border border-slate-200 dark:border-[#262626]"
        >
          <button
            type="button"
            aria-pressed={mode === "sector"}
            onClick={() => setMode("sector")}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              mode === "sector"
                ? "bg-white dark:bg-[#242424] text-slate-950 dark:text-white"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            Sektor
          </button>
          <button
            type="button"
            aria-pressed={mode === "asset"}
            onClick={() => setMode("asset")}
            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
              mode === "asset"
                ? "bg-white dark:bg-[#242424] text-slate-950 dark:text-white"
                : "text-slate-500 dark:text-slate-400"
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
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
          <div className="sm:col-span-5 h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius="60%"
                  outerRadius="82%"
                  paddingAngle={2}
                  stroke="none"
                  isAnimationActive={false}
                >
                  {data.map((entry, idx) => (
                    <Cell
                      key={entry.label}
                      fill={getSliceColor(entry.label, idx)}
                    />
                  ))}
                </Pie>
                <Tooltip content={<AllocationTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="sm:col-span-7 space-y-2 max-h-52 overflow-y-auto pr-1">
            {data.map((item, idx) => (
              <div
                key={item.label}
                className="flex items-center justify-between gap-2 text-xs py-1 border-b border-slate-100 dark:border-[#1b1b1b] last:border-b-0"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-sm shrink-0"
                    style={{ backgroundColor: getSliceColor(item.label, idx) }}
                    aria-hidden="true"
                  />
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                    {item.label}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0 font-mono tabular-nums">
                  <span className="text-slate-500 dark:text-slate-400">
                    {formatRupiah(item.value)}
                  </span>
                  <span className="font-bold text-slate-950 dark:text-white w-12 text-right">
                    {Number(item.percentage || 0).toFixed(1)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
