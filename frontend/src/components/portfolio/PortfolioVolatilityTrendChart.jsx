import React from "react";
import { CalendarDays, CheckCircle2, Clock } from "lucide-react";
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
    <div className="rounded-xl bg-slate-950/95 text-white px-3 py-2 text-xs border border-white/15 shadow-lg space-y-0.5">
      <div className="text-[10px] edusim-mono text-slate-400">{row.dateLabel}</div>
      <div className="edusim-mono font-bold tabular-nums">
        Vₜ: {formatRupiah(row.totalPortfolioValue)}
      </div>
      {row.periodReturnPct !== null && row.periodReturnPct !== undefined && (
        <div
          className={`edusim-mono font-semibold tabular-nums ${
            row.periodReturnPct >= 0 ? "text-[#34d399]" : "text-[#f87171]"
          }`}
        >
          rₜ: {row.periodReturnPct >= 0 ? "+" : ""}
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

  const timelineSlots = [0, 1, 2].map((idx) => {
    const snap = snapshots[idx] || null;
    return {
      idx,
      recorded: Boolean(snap),
      dateLabel: snap ? formatDateShort(snap.snapshotDate) : `Hari ke-${idx + 1}`,
      valueLabel: snap ? formatRupiah(snap.totalPortfolioValue) : "Menunggu rekam",
    };
  });

  return (
    <section
      aria-label="Grafik tren imbal hasil periodik portofolio"
      className="edusim-paper p-5 sm:p-6 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="edusim-heading text-sm font-extrabold text-slate-900 dark:text-white">
          Tren Imbal Hasil Periodik (rₜ)
        </h2>
        <span className="px-2.5 py-0.5 rounded-full bg-slate-100/90 dark:bg-white/[0.08] edusim-mono text-[11px] font-semibold text-slate-500 dark:text-[#A1A1AA]">
          {snapshots.length} Snapshot
        </span>
      </div>

      {chartData.length === 0 ? (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {timelineSlots.map((slot) => (
              <div
                key={slot.idx}
                className={`rounded-2xl p-3.5 border flex items-start gap-3 transition-colors ${
                  slot.recorded
                    ? "bg-emerald-50/75 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-800/50"
                    : "bg-slate-50/80 dark:bg-white/[0.03] border-dashed border-slate-200 dark:border-white/12"
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    slot.recorded
                      ? "bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-[#34d399]"
                      : "bg-white dark:bg-white/[0.06] text-slate-400 dark:text-[#71717A]"
                  }`}
                >
                  {slot.recorded ? (
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  ) : slot.idx === snapshots.length ? (
                    <CalendarDays className="w-4 h-4 text-[#F06055] dark:text-[#E3252F]" aria-hidden="true" />
                  ) : (
                    <Clock className="w-4 h-4" aria-hidden="true" />
                  )}
                </span>

                <div className="min-w-0">
                  <p className="edusim-mono text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-[#A1A1AA]">
                    {slot.dateLabel}
                  </p>
                  <p
                    className={`edusim-mono tabular-nums text-xs font-bold mt-0.5 truncate ${
                      slot.recorded
                        ? "text-slate-900 dark:text-white"
                        : "text-slate-400 dark:text-[#71717A]"
                    }`}
                  >
                    {slot.valueLabel}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="text-[11px] text-slate-500 dark:text-[#A1A1AA]">
            Grafik kurva fluktuasi rₜ otomatis muncul mulai snapshot tanggal ke-2.
          </p>
        </div>
      ) : (
        <div className="h-60 w-full min-w-0">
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
                isAnimationActive={true}
                animationDuration={360}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
