import React from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

const formatRupiahCompact = (value) => {
  const num = Number(value || 0);
  if (Math.abs(num) >= 1_000_000_000) return `Rp ${(num / 1_000_000_000).toFixed(1)}M`;
  if (Math.abs(num) >= 1_000_000) return `Rp ${(num / 1_000_000).toFixed(1)}Jt`;
  if (Math.abs(num) >= 1_000) return `Rp ${(num / 1_000).toFixed(0)}Rb`;
  return `Rp ${num.toLocaleString("id-ID")}`;
};

const formatRupiahFull = (value) =>
  `Rp ${Math.round(Number(value || 0)).toLocaleString("id-ID")}`;

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-slate-200 dark:border-white/[0.12] bg-white dark:bg-[#121215] px-3 py-2 shadow-lg text-xs">
      <p className="font-mono font-semibold text-slate-900 dark:text-white mb-1">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-[#A1A1AA]">
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: entry.color }}
            />
            {entry.name}
          </span>
          <span className="font-mono tabular-nums font-medium text-slate-900 dark:text-white">
            {formatRupiahFull(entry.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Grafik kurva pertumbuhan Modal Disetor (dashed #94A3B8) vs Nilai Portofolio (#10B981 / #3B82F6).
 */
export default function DcaAccumulationChart({
  data = [],
  title = "Pertumbuhan Modal Disetor vs Nilai Portofolio",
  dateKey = "executionDate",
  depositedKey = "cumulativeDeposited",
  portfolioKey = "portfolioValue",
  accentColor = "#10B981",
}) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#101010] p-4 sm:p-5 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white tracking-tight">
          {title}
        </h3>
        <div className="flex items-center gap-4 text-[11px] text-slate-600 dark:text-[#8E8E93]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-0.5 border-t-2 border-dashed border-[#94A3B8] inline-block" />
            Modal Disetor
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-sm inline-block"
              style={{ backgroundColor: accentColor }}
            />
            Nilai Portofolio
          </span>
        </div>
      </div>

      <div className="w-full h-[260px] sm:h-[320px] min-w-0">
        {data.length === 0 ? (
          <div className="h-full flex items-center justify-center text-xs text-slate-500 dark:text-[#8E8E93]">
            Belum ada data kurva untuk ditampilkan.
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={data} margin={{ top: 8, right: 10, left: 0, bottom: 4 }}>
              <defs>
                <linearGradient id="portfolioAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentColor} stopOpacity={0.28} />
                  <stop offset="95%" stopColor={accentColor} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
              <XAxis
                dataKey={dateKey}
                tick={{ fontSize: 11, fill: "#8E8E93" }}
                tickLine={false}
                axisLine={false}
                minTickGap={24}
              />
              <YAxis
                tickFormatter={formatRupiahCompact}
                tick={{ fontSize: 11, fill: "#8E8E93" }}
                tickLine={false}
                axisLine={false}
                width={64}
              />
              <Tooltip content={<ChartTooltip />} />
              <Area
                type="monotone"
                dataKey={portfolioKey}
                name="Nilai Portofolio"
                stroke={accentColor}
                strokeWidth={2}
                fill="url(#portfolioAreaGrad)"
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey={depositedKey}
                name="Modal Disetor"
                stroke="#94A3B8"
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={false}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
