import React from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const formatDateShort = (iso) => {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
    }).format(new Date(iso));
  } catch {
    return String(iso).slice(0, 10);
  }
};

const formatRupiah = (amount) =>
  `Rp ${Math.round(Number(amount) || 0).toLocaleString("id-ID")}`;

function TrendTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  return (
    <div className="rounded-lg bg-slate-950 text-white px-3 py-2 text-xs border border-slate-800 space-y-0.5">
      <div className="text-[10px] font-mono text-slate-400">{row.dateLabel}</div>
      <div className="font-mono font-bold tabular-nums">
        Vt: {formatRupiah(row.totalPortfolioValue)}
      </div>
      {row.periodReturnPct !== null && row.periodReturnPct !== undefined && (
        <div
          className={`font-mono font-semibold tabular-nums ${
            row.periodReturnPct >= 0 ? "text-[#34d399]" : "text-[#f87171]"
          }`}
        >
          r_t: {row.periodReturnPct >= 0 ? "+" : ""}
          {Number(row.periodReturnPct).toFixed(2)}%
        </div>
      )}
    </div>
  );
}

export default function PortfolioVolatilityTrendChart({ snapshots = [] }) {
  const chartData = snapshots
    .filter((s) => s.periodReturnPct !== null && s.periodReturnPct !== undefined)
    .map((s) => ({
      dateLabel: formatDateShort(s.snapshotDate),
      totalPortfolioValue: s.totalPortfolioValue,
      periodReturnPct: Number(s.periodReturnPct),
    }));

  return (
    <section
      aria-label="Grafik tren imbal hasil periodik portofolio"
      className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          Tren Imbal Hasil Periodik (r_t %)
        </h2>
        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
          {snapshots.length} Snapshot Tercatat
        </span>
      </div>

      {chartData.length === 0 ? (
        <div className="py-12 text-center rounded-xl border border-dashed border-slate-200 dark:border-[#262626] text-xs text-slate-500 dark:text-slate-400 px-4">
          Belum ada data imbal hasil periodik. Rekam minimal 2 snapshot pada tanggal berbeda untuk melihat grafik tren fluktuasi.
        </div>
      ) : (
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 10, right: 12, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
              <XAxis
                dataKey="dateLabel"
                tick={{ fontSize: 11, fill: "#94A3B8" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: "#94A3B8" }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine y={0} stroke="rgba(148,163,184,0.45)" />
              <Tooltip content={<TrendTooltip />} />
              <Line
                type="monotone"
                dataKey="periodReturnPct"
                stroke="#3B82F6"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#3B82F6" }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
