import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { ExternalLink, Newspaper } from "lucide-react";
import { SERIES_PALETTE } from "../comparisonUtils";

const SENTIMENT_COLORS = {
  positive: { light: "#16a34a", dark: "#34d399", label: "Positif" },
  neutral: { light: "#94a3b8", dark: "#64748b", label: "Netral" },
  negative: { light: "#e11d48", dark: "#fb7185", label: "Negatif" },
};

const getDominantBadgeClass = (label) => {
  const lower = String(label || "").toLowerCase();
  if (lower.includes("positif")) {
    return "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400";
  }
  if (lower.includes("negatif")) {
    return "bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-400";
  }
  return "bg-slate-100 text-slate-600 dark:bg-white/[0.06] dark:text-slate-300";
};

function StackedSentimentTooltip({ active, payload, label, isDarkMode }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11141c] px-3 py-2.5 shadow-md text-xs min-w-[205px] space-y-1.5">
      <div className="flex items-center justify-between gap-4 pb-1.5 border-b border-slate-100 dark:border-white/[0.08]">
        <span className="font-bold text-slate-950 dark:text-white">{label}</span>
        <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
          {row.total} berita
        </span>
      </div>
      {[
        { key: "positive", count: row.positiveCount, pct: row.positivePct },
        { key: "neutral", count: row.neutralCount, pct: row.neutralPct },
        { key: "negative", count: row.negativeCount, pct: row.negativePct },
      ].map((item) => {
        const cfg = SENTIMENT_COLORS[item.key];
        const color = isDarkMode ? cfg.dark : cfg.light;
        return (
          <div key={item.key} className="flex items-center justify-between gap-4">
            <span className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
              <span
                className="w-2.5 h-2 rounded-[1px] shrink-0"
                style={{ backgroundColor: color }}
              />
              <span>{cfg.label}</span>
            </span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
              {item.count} ({item.pct.toFixed(1)}%)
            </span>
          </div>
        );
      })}
    </div>
  );
}

export default function ComparisonSentimentPanel({ stocks = [], isDarkMode = true }) {
  const [chartType, setChartType] = useState("stacked"); // "stacked" | "donut"

  const sentimentRows = useMemo(
    () =>
      stocks.map((st, idx) => {
        const ns = st.newsSentiment || {
          total: 0,
          positive: 0,
          neutral: 0,
          negative: 0,
          positivePct: 0,
          neutralPct: 0,
          negativePct: 0,
          dominantLabel: "Belum tersedia",
          issueSummary: `Belum ada berita spesifik ${st.symbol} yang terindeks pada periode terbaru.`,
          topIssues: [],
        };
        return {
          symbol: st.symbol,
          companyName: st.companyName,
          accent: SERIES_PALETTE[idx % SERIES_PALETTE.length][isDarkMode ? "dark" : "light"],
          total: ns.total || 0,
          positiveCount: ns.positive || 0,
          neutralCount: ns.neutral || 0,
          negativeCount: ns.negative || 0,
          positivePct: ns.positivePct || 0,
          neutralPct: ns.neutralPct || 0,
          negativePct: ns.negativePct || 0,
          dominantLabel: ns.dominantLabel || "Belum tersedia",
          issueSummary: ns.issueSummary || "",
          topIssues: Array.isArray(ns.topIssues) ? ns.topIssues : [],
        };
      }),
    [stocks, isDarkMode]
  );

  const totalAnalyzed = useMemo(
    () => sentimentRows.reduce((acc, r) => acc + r.total, 0),
    [sentimentRows]
  );

  if (sentimentRows.length === 0) return null;

  const gridCols =
    sentimentRows.length === 4
      ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
      : sentimentRows.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-3";

  const posColor = isDarkMode ? SENTIMENT_COLORS.positive.dark : SENTIMENT_COLORS.positive.light;
  const neuColor = isDarkMode ? SENTIMENT_COLORS.neutral.dark : SENTIMENT_COLORS.neutral.light;
  const negColor = isDarkMode ? SENTIMENT_COLORS.negative.dark : SENTIMENT_COLORS.negative.light;

  return (
    <section className="rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden">
      {/* Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-slate-700 dark:text-slate-300 shrink-0" />
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
              Perbandingan Sentimen Berita
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Menghubungkan analisis fundamental dengan sentimen pasar ({totalAnalyzed} berita terkini dianalisis).
          </p>
        </div>

        {/* Toggle Stacked Bar / Donut Chart */}
        <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.04] p-0.5 self-start shrink-0">
          <button
            type="button"
            onClick={() => setChartType("stacked")}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
              chartType === "stacked"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
            }`}
          >
            Stacked Bar
          </button>
          <button
            type="button"
            onClick={() => setChartType("donut")}
            className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
              chartType === "donut"
                ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
            }`}
          >
            Donut Chart
          </button>
        </div>
      </div>

      {/* Legenda Sentimen + Area Grafik */}
      <div className="px-4 sm:px-5 py-4 border-b border-slate-100 dark:border-white/[0.06] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
            {[
              { label: "Sentimen Positif", color: posColor },
              { label: "Sentimen Netral", color: neuColor },
              { label: "Sentimen Negatif", color: negColor },
            ].map((item) => (
              <span key={item.label} className="inline-flex items-center gap-2 text-slate-600 dark:text-slate-300">
                <span
                  className="w-2.5 h-2 rounded-[1px] shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span>{item.label}</span>
              </span>
            ))}
          </div>
          <span className="text-[11px] text-slate-400 dark:text-slate-500">
            Proporsi (%) dari berita terkini terindeks
          </span>
        </div>

        {totalAnalyzed === 0 ? (
          <div className="h-[140px] flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
            Belum ada berita sentimen emiten yang terindeks untuk kombinasi saham ini.
          </div>
        ) : chartType === "stacked" ? (
          <div
            className="w-full"
            style={{ height: `${Math.max(150, sentimentRows.length * 46 + 34)}px` }}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={sentimentRows}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 6, bottom: 4 }}
                barCategoryGap="26%"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke={isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.07)"}
                />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: isDarkMode ? "#94a3b8" : "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="symbol"
                  width={56}
                  tick={{
                    fontSize: 12,
                    fontWeight: 700,
                    fill: isDarkMode ? "#f8fafc" : "#0f172a",
                  }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{
                    fill: isDarkMode ? "rgba(255,255,255,0.03)" : "rgba(15,23,42,0.03)",
                  }}
                  content={<StackedSentimentTooltip isDarkMode={isDarkMode} />}
                />
                <Bar
                  dataKey="positivePct"
                  name="Positif"
                  stackId="sentiment"
                  fill={posColor}
                  maxBarSize={24}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="neutralPct"
                  name="Netral"
                  stackId="sentiment"
                  fill={neuColor}
                  maxBarSize={24}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="negativePct"
                  name="Negatif"
                  stackId="sentiment"
                  fill={negColor}
                  radius={[0, 3, 3, 0]}
                  maxBarSize={24}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className={`grid ${gridCols} gap-4 py-1`}>
            {sentimentRows.map((row) => {
              const pieData =
                row.total > 0
                  ? [
                      { name: "Positif", value: row.positiveCount, color: posColor },
                      { name: "Netral", value: row.neutralCount, color: neuColor },
                      { name: "Negatif", value: row.negativeCount, color: negColor },
                    ].filter((d) => d.value > 0)
                  : [{ name: "Kosong", value: 1, color: isDarkMode ? "#1e293b" : "#e2e8f0" }];

              return (
                <div key={row.symbol} className="flex flex-col items-center gap-2">
                  <div className="relative w-[132px] h-[132px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={40}
                          outerRadius={56}
                          paddingAngle={row.total > 0 ? 2 : 0}
                          stroke="none"
                          isAnimationActive={false}
                        >
                          {pieData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center leading-tight">
                      <span className="text-sm font-bold font-mono tabular-nums text-slate-950 dark:text-white">
                        {row.total}
                      </span>
                      <span className="text-[10px] text-slate-400">berita</span>
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-bold text-slate-950 dark:text-white">
                      {row.symbol}
                    </p>
                    <p className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      +{row.positivePct.toFixed(0)}% / {row.neutralPct.toFixed(0)}% / -{row.negativePct.toFixed(0)}%
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Rincian Angka & Ringkasan Isu Utama per Perusahaan */}
      <div
        className={`grid ${gridCols} divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-white/[0.06]`}
      >
        {sentimentRows.map((row) => (
          <div key={row.symbol} className="px-4 sm:px-5 py-4 flex flex-col gap-3">
            {/* Header Emiten & Status Dominan */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-0.5 shrink-0" style={{ backgroundColor: row.accent }} />
                <span className="text-xs font-bold text-slate-950 dark:text-white">
                  {row.symbol}
                </span>
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  ({row.total} berita)
                </span>
              </div>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-semibold shrink-0 ${getDominantBadgeClass(
                  row.dominantLabel
                )}`}
              >
                {row.dominantLabel}
              </span>
            </div>

            {/* Rincian Positif / Netral / Negatif */}
            <div className="grid grid-cols-3 gap-2 text-[11px] font-mono tabular-nums pb-2.5 border-b border-slate-100 dark:border-white/[0.05]">
              <div>
                <p className="font-sans text-[10px] text-slate-400">Positif</p>
                <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {row.positiveCount}{" "}
                  <span className="text-[10px] opacity-75">({row.positivePct.toFixed(0)}%)</span>
                </p>
              </div>
              <div>
                <p className="font-sans text-[10px] text-slate-400">Netral</p>
                <p className="font-semibold text-slate-700 dark:text-slate-300">
                  {row.neutralCount}{" "}
                  <span className="text-[10px] opacity-75">({row.neutralPct.toFixed(0)}%)</span>
                </p>
              </div>
              <div>
                <p className="font-sans text-[10px] text-slate-400">Negatif</p>
                <p className="font-semibold text-rose-600 dark:text-rose-400">
                  {row.negativeCount}{" "}
                  <span className="text-[10px] opacity-75">({row.negativePct.toFixed(0)}%)</span>
                </p>
              </div>
            </div>

            {/* Ringkasan Isu Utama */}
            <div className="space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Ringkasan Isu Utama
              </p>
              <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {row.issueSummary}
              </p>

              {row.topIssues.length > 0 && (
                <ul className="space-y-1.5 pt-1">
                  {row.topIssues.slice(0, 2).map((issue, idx) => (
                    <li key={`${row.symbol}-issue-${idx}`} className="text-[11px] leading-snug">
                      {issue.url ? (
                        <a
                          href={issue.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-start gap-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition-colors"
                        >
                          <span className="line-clamp-2 group-hover:underline">{issue.title}</span>
                          <ExternalLink className="w-3 h-3 shrink-0 mt-0.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white" />
                        </a>
                      ) : (
                        <span className="line-clamp-2 text-slate-600 dark:text-slate-400">
                          {issue.title}
                        </span>
                      )}
                      <span className="block text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
                        {issue.source}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
