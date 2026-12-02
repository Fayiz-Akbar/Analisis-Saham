import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Cell,
  LabelList,
} from "recharts";
import { Info } from "lucide-react";
import {
  SERIES_PALETTE,
  RADAR_AXES,
  BAR_METRICS,
  GROUPED_BAR_GROUPS,
  computeRadarProfiles,
  getMetricLeader,
  formatPct,
  formatRatioX,
} from "./comparisonUtils";

// Konversi sudut (derajat, mulai dari puncak atas -90°) ke koordinat SVG
const polarPoint = (cx, cy, radius, axisIndex, totalAxes = 6) => {
  const angleRad = ((axisIndex * 360) / totalAxes - 90) * (Math.PI / 180);
  return {
    x: cx + radius * Math.cos(angleRad),
    y: cy + radius * Math.sin(angleRad),
  };
};

const pointsToAttr = (pts) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

function GroupedBarTooltip({ active, payload, label, stocks, unit, isDarkMode }) {
  if (!active || !payload || payload.length === 0) return null;
  const row = payload[0]?.payload || {};

  return (
    <div className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11141c] px-3 py-2.5 shadow-md text-xs min-w-[180px]">
      <p className="font-semibold text-slate-900 dark:text-white mb-2 pb-1.5 border-b border-slate-100 dark:border-white/[0.08]">
        {label}
      </p>
      <div className="space-y-1.5">
        {stocks.map((st, idx) => {
          const val = row[st.symbol];
          const color =
            SERIES_PALETTE[idx % SERIES_PALETTE.length][isDarkMode ? "dark" : "light"];
          const formatted =
            val === null || val === undefined
              ? "-"
              : unit === "x"
                ? formatRatioX(val)
                : formatPct(val);
          return (
            <div key={st.symbol} className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span
                  className="w-2.5 h-2 rounded-[1px] shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="font-semibold text-slate-900 dark:text-white">{st.symbol}</span>
              </div>
              <span className="font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-100">
                {formatted}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function RiskReturnTooltip({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0]?.payload;
  if (!d) return null;

  return (
    <div className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11141c] px-3 py-2.5 shadow-md text-xs space-y-1 min-w-[175px]">
      <p className="font-bold text-slate-950 dark:text-white">{d.symbol}</p>
      <div className="flex items-center justify-between gap-4 font-mono tabular-nums">
        <span className="text-slate-500 dark:text-slate-400">Return</span>
        <span
          className={`font-semibold ${
            d.y > 0
              ? "text-emerald-600 dark:text-emerald-400"
              : d.y < 0
                ? "text-rose-600 dark:text-rose-400"
                : "text-slate-700 dark:text-slate-300"
          }`}
        >
          {formatPct(d.y, { signed: true })}
        </span>
      </div>
      <div className="flex items-center justify-between gap-4 font-mono tabular-nums">
        <span className="text-slate-500 dark:text-slate-400">Volatilitas</span>
        <span className="font-semibold text-slate-900 dark:text-white">{formatPct(d.x)}</span>
      </div>
      {d.maxDrawdown !== null && d.maxDrawdown !== undefined && (
        <div className="flex items-center justify-between gap-4 font-mono tabular-nums">
          <span className="text-slate-500 dark:text-slate-400">Max DD</span>
          <span className="font-semibold text-rose-600 dark:text-rose-400">
            {formatPct(d.maxDrawdown)}
          </span>
        </div>
      )}
    </div>
  );
}

export default function ComparisonStatsPanel({
  stocks = [],
  isDarkMode = false,
  highlightLeaders = true,
  activeRangeLabel = "1Y",
}) {
  const [focusedRadarSym, setFocusedRadarSym] = useState(null);
  const [showRadarInfo, setShowRadarInfo] = useState(false);
  const [selectedAxisKey, setSelectedAxisKey] = useState(null);
  const [rightTab, setRightTab] = useState("grouped"); // "grouped" | "bars" | "scatter"
  const [activeGroupId, setActiveGroupId] = useState("valuation");
  const [activeBarMetricId, setActiveBarMetricId] = useState("peRatio");

  const activeGroup = useMemo(
    () => GROUPED_BAR_GROUPS.find((g) => g.id === activeGroupId) || GROUPED_BAR_GROUPS[0],
    [activeGroupId]
  );

  const groupedChartData = useMemo(() => {
    return activeGroup.metrics.map((m) => {
      const row = { metric: m.key };
      for (const st of stocks) {
        const raw = m.extract(st);
        const n = raw === null || raw === undefined ? null : Number(raw);
        row[st.symbol] = Number.isFinite(n) ? Number(n.toFixed(2)) : null;
      }
      return row;
    });
  }, [activeGroup, stocks]);

  const radarProfiles = useMemo(() => computeRadarProfiles(stocks), [stocks]);

  const activeFocusProfile = useMemo(() => {
    if (radarProfiles.length === 0) return null;
    const found = radarProfiles.find((p) => p.symbol === focusedRadarSym);
    return found || radarProfiles[0];
  }, [radarProfiles, focusedRadarSym]);

  // Rata-rata peer untuk poligon referensi putus-putus
  const averageScores = useMemo(() => {
    if (radarProfiles.length < 2) return null;
    const out = {};
    for (const axis of RADAR_AXES) {
      const vals = radarProfiles.map((p) => p.scores[axis.key]).filter((v) => v > 0);
      out[axis.key] = vals.length > 0 ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : 0;
    }
    return out;
  }, [radarProfiles]);

  const activeBarMetric = useMemo(
    () => BAR_METRICS.find((m) => m.id === activeBarMetricId) || BAR_METRICS[0],
    [activeBarMetricId]
  );

  const barChartRows = useMemo(() => {
    const vals = stocks.map((s) => {
      const raw = activeBarMetric.extract(s);
      const n = raw === null || raw === undefined ? null : Number(raw);
      return Number.isFinite(n) ? n : null;
    });
    const absMax = Math.max(...vals.filter((v) => v !== null).map((v) => Math.abs(v)), 0.01);
    const leader = getMetricLeader(stocks, activeBarMetric);

    return stocks.map((stock, idx) => {
      const val = vals[idx];
      const pctWidth = val === null ? 0 : Math.max(5, Math.min(100, (Math.abs(val) / absMax) * 100));
      return {
        stock,
        val,
        formatted: activeBarMetric.format(val, stock),
        pctWidth,
        isLeader: leader === stock.symbol,
        palette: SERIES_PALETTE[idx % SERIES_PALETTE.length],
      };
    });
  }, [stocks, activeBarMetric]);

  const scatterPoints = useMemo(() => {
    return stocks
      .map((st, idx) => {
        const vol = st.performance?.annualizedVolatility;
        const ret = st.performance?.periodReturn;
        if (vol === null || vol === undefined || ret === null || ret === undefined) return null;
        return {
          symbol: st.symbol,
          x: Number(vol),
          y: Number(ret),
          maxDrawdown: st.performance?.maxDrawdown ?? null,
          color: SERIES_PALETTE[idx % SERIES_PALETTE.length][isDarkMode ? "dark" : "light"],
        };
      })
      .filter(Boolean);
  }, [stocks, isDarkMode]);

  const medianVol = useMemo(() => {
    if (scatterPoints.length === 0) return null;
    const sum = scatterPoints.reduce((acc, p) => acc + p.x, 0);
    return Number((sum / scatterPoints.length).toFixed(1));
  }, [scatterPoints]);

  // Geometri SVG Hexagon Radar
  const cx = 170;
  const cy = 148;
  const maxR = 96;
  const ringLevels = [0.25, 0.5, 0.75, 1];
  const labelOffsets = [
    { dx: 0, dy: -22, anchor: "middle" }, // 0: Top (VAL)
    { dx: 18, dy: -4, anchor: "start" }, // 1: Top-Right (PROF)
    { dx: 18, dy: 10, anchor: "start" }, // 2: Bottom-Right (GRW)
    { dx: 0, dy: 24, anchor: "middle" }, // 3: Bottom (SOLV)
    { dx: -18, dy: 10, anchor: "end" }, // 4: Bottom-Left (DIV)
    { dx: -18, dy: -4, anchor: "end" }, // 5: Top-Left (MOM)
  ];

  const activeAxisMeta = selectedAxisKey
    ? RADAR_AXES.find((a) => a.key === selectedAxisKey) || null
    : null;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* ========================================================
          KIRI (6 KOLOM): HEXAGONAL 6-AXIS ATTRIBUTE RADAR OVERVIEW
          ======================================================== */}
      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
              Overview Atribut 6 Pilar
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Skor relatif 0–100 berbasis data fundamental & performa aktual ({activeRangeLabel}).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowRadarInfo((prev) => !prev)}
            aria-label="Pelajari perhitungan atribut"
            title="Pelajari dasar perhitungan skor"
            className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              showRadarInfo
                ? "border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-slate-950"
                : "border-slate-200 dark:border-white/[0.12] text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Selector Emiten Fokus Radar */}
        <div className="flex flex-wrap items-center gap-1.5">
          {radarProfiles.map((prof, idx) => {
            const isFocus = activeFocusProfile?.symbol === prof.symbol;
            const color =
              SERIES_PALETTE[idx % SERIES_PALETTE.length][isDarkMode ? "dark" : "light"];
            return (
              <button
                key={prof.symbol}
                type="button"
                onClick={() => setFocusedRadarSym(prof.symbol)}
                className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                  isFocus
                    ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                    : "bg-slate-50 dark:bg-white/[0.03] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20"
                }`}
              >
                <span className="w-2.5 h-0.5 shrink-0" style={{ backgroundColor: color }} />
                <span>{prof.symbol}</span>
                <span
                  className={`font-mono tabular-nums text-[10px] ${
                    isFocus
                      ? "text-white/75 dark:text-slate-600"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  {prof.composite}
                </span>
              </button>
            );
          })}
          {averageScores && (
            <span className="ml-auto text-[11px] text-slate-400 dark:text-slate-500 inline-flex items-center gap-1.5">
              <span className="w-3 border-t border-dashed border-slate-400 dark:border-slate-500" />
              <span>Rata-rata peer</span>
            </span>
          )}
        </div>

        {/* Panel Metodologi (jika tombol info diklik) */}
        {showRadarInfo && (
          <div className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-white/[0.025] p-3 space-y-1.5 text-[11px]">
            <p className="font-semibold text-slate-900 dark:text-white">
              Dasar Pemetaan 6 Atribut (Skala 0–100)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-slate-600 dark:text-slate-400">
              {RADAR_AXES.map((ax) => (
                <p key={ax.key}>
                  <strong className="text-slate-800 dark:text-slate-200">{ax.key}</strong>:{" "}
                  {ax.formula}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Hexagonal SVG Radar Chart */}
        <div className="w-full flex items-center justify-center my-auto">
          <svg
            viewBox="0 0 340 296"
            className="w-full max-w-[360px] h-auto select-none"
            role="img"
            aria-label="Diagram radar 6 pilar komparasi saham"
          >
            {/* Ring Hexagon Konsentris */}
            {ringLevels.map((lvl) => {
              const pts = RADAR_AXES.map((_, i) => polarPoint(cx, cy, maxR * lvl, i));
              return (
                <polygon
                  key={lvl}
                  points={pointsToAttr(pts)}
                  fill="none"
                  stroke={isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.09)"}
                  strokeWidth={lvl === 1 ? 1.15 : 0.85}
                />
              );
            })}

            {/* Garis Jari-jari 6 Sumbu */}
            {RADAR_AXES.map((ax, i) => {
              const outer = polarPoint(cx, cy, maxR, i);
              return (
                <line
                  key={ax.key}
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke={isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)"}
                  strokeWidth={0.85}
                />
              );
            })}

            {/* Poligon Referensi Rata-rata Peer (Putus-putus seperti referensi) */}
            {averageScores && (
              <polygon
                points={pointsToAttr(
                  RADAR_AXES.map((ax, i) =>
                    polarPoint(cx, cy, (maxR * (averageScores[ax.key] || 0)) / 100, i)
                  )
                )}
                fill={isDarkMode ? "rgba(148,163,184,0.10)" : "rgba(100,116,139,0.10)"}
                stroke={isDarkMode ? "rgba(148,163,184,0.45)" : "rgba(100,116,139,0.45)"}
                strokeWidth={1.2}
                strokeDasharray="3.5 3"
              />
            )}

            {/* Poligon Emiten Non-Fokus */}
            {radarProfiles.map((prof, idx) => {
              if (prof.symbol === activeFocusProfile?.symbol) return null;
              const pal = SERIES_PALETTE[idx % SERIES_PALETTE.length];
              const stroke = isDarkMode ? pal.dark : pal.light;
              const pts = RADAR_AXES.map((ax, i) =>
                polarPoint(cx, cy, (maxR * (prof.scores[ax.key] || 0)) / 100, i)
              );
              return (
                <polygon
                  key={prof.symbol}
                  points={pointsToAttr(pts)}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={1.35}
                  strokeOpacity={0.52}
                />
              );
            })}

            {/* Poligon Emiten Fokus (Di atas, tegas & bersih) */}
            {activeFocusProfile && (() => {
              const idx = radarProfiles.findIndex((p) => p.symbol === activeFocusProfile.symbol);
              const pal = SERIES_PALETTE[Math.max(0, idx) % SERIES_PALETTE.length];
              const stroke = isDarkMode ? pal.dark : pal.light;
              const fill = isDarkMode ? pal.fillDark : pal.fillLight;
              const pts = RADAR_AXES.map((ax, i) =>
                polarPoint(cx, cy, (maxR * (activeFocusProfile.scores[ax.key] || 0)) / 100, i)
              );
              return (
                <polygon
                  points={pointsToAttr(pts)}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              );
            })()}

            {/* Label Skor + Kode Atribut di Luar 6 Sudut */}
            {RADAR_AXES.map((ax, i) => {
              const vertex = polarPoint(cx, cy, maxR, i);
              const off = labelOffsets[i];
              const x = vertex.x + off.dx;
              const y = vertex.y + off.dy;
              const score = activeFocusProfile?.scores?.[ax.key] ?? 0;
              const isSelectedAxis = selectedAxisKey === ax.key;

              return (
                <g
                  key={ax.key}
                  onClick={() =>
                    setSelectedAxisKey((prev) => (prev === ax.key ? null : ax.key))
                  }
                  className="cursor-pointer"
                >
                  <text
                    x={x}
                    y={y}
                    textAnchor={off.anchor}
                    fontSize="12.5"
                    fontWeight="700"
                    fill={
                      isSelectedAxis
                        ? isDarkMode
                          ? "#818cf8"
                          : "#4f46e5"
                        : isDarkMode
                          ? "#f8fafc"
                          : "#0f172a"
                    }
                    style={{ fontVariantNumeric: "tabular-nums" }}
                  >
                    {score > 0 ? score : "-"}
                    <tspan
                      dx="4"
                      fontSize="11"
                      fontWeight="500"
                      fill={isDarkMode ? "#94a3b8" : "#64748b"}
                    >
                      {ax.key}
                    </tspan>
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Footer Detail Atribut (Klik sudut atau ringkasan emiten fokus) */}
        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] text-[11px] text-slate-600 dark:text-slate-400">
          {activeAxisMeta ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900 dark:text-white">
                  Detail {activeAxisMeta.label} ({activeAxisMeta.key})
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedAxisKey(null)}
                  className="text-slate-400 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                >
                  Tutup
                </button>
              </div>
              <div className="space-y-1">
                {radarProfiles.map((prof) => (
                  <div
                    key={prof.symbol}
                    className="flex items-center justify-between gap-2 font-mono tabular-nums"
                  >
                    <span className="font-semibold text-slate-900 dark:text-white">
                      {prof.symbol} ({prof.scores[activeAxisMeta.key] || "-"})
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 truncate">
                      {prof.basis[activeAxisMeta.key]}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <span>
                Fokus:{" "}
                <strong className="text-slate-900 dark:text-white">
                  {activeFocusProfile?.symbol}
                </strong>{" "}
                ({activeFocusProfile?.basis?.VAL})
              </span>
              <span className="text-slate-400 dark:text-slate-500 shrink-0">
                Klik label sudut untuk detail
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ========================================================
          KANAN (6 KOLOM): GROUPED BAR CHART, RASIO BAR & RISIKO VS RETURN
          ======================================================== */}
      <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
              {rightTab === "grouped"
                ? "Perbandingan Rasio (Grouped Bar)"
                : rightTab === "bars"
                  ? "Komparasi Rasio per Metrik"
                  : "Peta Risiko vs Return"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {rightTab === "grouped"
                ? activeGroup.note
                : rightTab === "bars"
                  ? activeBarMetric.note
                  : `Posisi return periode ${activeRangeLabel} terhadap volatilitas tahunan.`}
            </p>
          </div>

          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.04] p-0.5 self-start shrink-0">
            <button
              type="button"
              onClick={() => setRightTab("grouped")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                rightTab === "grouped"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
              }`}
            >
              Grup Rasio
            </button>
            <button
              type="button"
              onClick={() => setRightTab("bars")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                rightTab === "bars"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
              }`}
            >
              Per Metrik
            </button>
            <button
              type="button"
              onClick={() => setRightTab("scatter")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                rightTab === "scatter"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                  : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
              }`}
            >
              Risiko vs Return
            </button>
          </div>
        </div>

        {rightTab === "grouped" ? (
          <>
            {/* Pilihan Grup Rasio (Valuasi / Profitabilitas / Pertumbuhan) + Legenda */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex flex-wrap gap-1.5">
                {GROUPED_BAR_GROUPS.map((grp) => (
                  <button
                    key={grp.id}
                    type="button"
                    onClick={() => setActiveGroupId(grp.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                      activeGroupId === grp.id
                        ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                        : "bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20"
                    }`}
                  >
                    {grp.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
                {stocks.map((st, idx) => {
                  const color =
                    SERIES_PALETTE[idx % SERIES_PALETTE.length][isDarkMode ? "dark" : "light"];
                  return (
                    <span key={st.symbol} className="inline-flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2 rounded-[1px] shrink-0"
                        style={{ backgroundColor: color }}
                      />
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {st.symbol}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Recharts Grouped Bar Chart */}
            <div className="w-full h-[245px] my-auto">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={groupedChartData}
                  margin={{ top: 12, right: 8, left: 0, bottom: 4 }}
                  barGap={4}
                  barCategoryGap="24%"
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.07)"}
                  />
                  <XAxis
                    dataKey="metric"
                    tick={{ fontSize: 11, fontWeight: 600, fill: isDarkMode ? "#cbd5e1" : "#334155" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    orientation="right"
                    width={48}
                    tickFormatter={(v) =>
                      activeGroup.unit === "x" ? `${Number(v).toFixed(0)}x` : `${Number(v).toFixed(0)}%`
                    }
                    tick={{ fontSize: 11, fill: isDarkMode ? "#94a3b8" : "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <ReferenceLine
                    y={0}
                    stroke={isDarkMode ? "rgba(255,255,255,0.16)" : "rgba(15,23,42,0.16)"}
                  />
                  <Tooltip
                    cursor={{
                      fill: isDarkMode ? "rgba(255,255,255,0.04)" : "rgba(15,23,42,0.04)",
                    }}
                    content={
                      <GroupedBarTooltip
                        stocks={stocks}
                        unit={activeGroup.unit}
                        isDarkMode={isDarkMode}
                      />
                    }
                  />
                  {stocks.map((st, idx) => (
                    <Bar
                      key={st.symbol}
                      dataKey={st.symbol}
                      fill={
                        SERIES_PALETTE[idx % SERIES_PALETTE.length][
                          isDarkMode ? "dark" : "light"
                        ]
                      }
                      radius={[3, 3, 0, 0]}
                      maxBarSize={28}
                      isAnimationActive={false}
                    />
                  ))}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        ) : rightTab === "bars" ? (
          <>
            {/* Pilihan Metrik Rasio */}
            <div className="flex flex-wrap gap-1.5">
              {BAR_METRICS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setActiveBarMetricId(m.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer ${
                    activeBarMetricId === m.id
                      ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                      : "bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/20"
                  }`}
                >
                  {m.label.replace(/\s*\(.*?\)/g, "")}
                </button>
              ))}
            </div>

            {/* Batang Proporsional */}
            <div className="space-y-4 my-auto py-3">
              {barChartRows.map((row) => (
                <div key={row.stock.symbol} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-bold text-slate-950 dark:text-white">
                        {row.stock.symbol}
                      </span>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-[140px]">
                        {row.stock.companyName}
                      </span>
                      {row.isLeader && highlightLeaders && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 shrink-0">
                          Unggul
                        </span>
                      )}
                    </div>
                    <span
                      className={`font-mono tabular-nums font-semibold shrink-0 ${
                        row.val === null
                          ? "text-slate-400"
                          : row.isLeader && highlightLeaders
                            ? "text-slate-950 dark:text-white"
                            : "text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {row.formatted}
                    </span>
                  </div>

                  <div className="h-2.5 w-full rounded-sm bg-slate-100 dark:bg-white/[0.06] overflow-hidden">
                    {row.val !== null && (
                      <div
                        className={`h-full rounded-sm transition-all duration-300 ${row.palette.barClass}`}
                        style={{ width: `${row.pctWidth}%` }}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="w-full h-[255px] my-auto">
            {scatterPoints.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 18, right: 26, bottom: 18, left: 4 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.07)"}
                  />
                  <XAxis
                    type="number"
                    dataKey="x"
                    name="Volatilitas"
                    domain={["dataMin - 4", "dataMax + 4"]}
                    tickFormatter={(v) => `${Number(v).toFixed(0)}%`}
                    tick={{ fontSize: 11, fill: isDarkMode ? "#94a3b8" : "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                    label={{
                      value: "Volatilitas Tahunan (%)",
                      position: "insideBottom",
                      offset: -10,
                      fontSize: 11,
                      fill: isDarkMode ? "#64748b" : "#94a3b8",
                    }}
                  />
                  <YAxis
                    type="number"
                    dataKey="y"
                    name="Return"
                    domain={["dataMin - 6", "dataMax + 6"]}
                    tickFormatter={(v) => `${v > 0 ? "+" : ""}${Number(v).toFixed(0)}%`}
                    tick={{ fontSize: 11, fill: isDarkMode ? "#94a3b8" : "#64748b" }}
                    axisLine={false}
                    tickLine={false}
                    width={52}
                  />
                  <ReferenceLine
                    y={0}
                    stroke={isDarkMode ? "rgba(255,255,255,0.2)" : "rgba(15,23,42,0.2)"}
                    strokeDasharray="4 4"
                  />
                  {medianVol !== null && (
                    <ReferenceLine
                      x={medianVol}
                      stroke={isDarkMode ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.12)"}
                      strokeDasharray="3 3"
                    />
                  )}
                  <Tooltip content={<RiskReturnTooltip />} />
                  <Scatter data={scatterPoints} isAnimationActive={false}>
                    {scatterPoints.map((pt) => (
                      <Cell key={pt.symbol} fill={pt.color} />
                    ))}
                    <LabelList
                      dataKey="symbol"
                      position="top"
                      offset={8}
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        fill: isDarkMode ? "#e2e8f0" : "#0f172a",
                      }}
                    />
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                Data volatilitas dan return belum mencukupi untuk peta risiko.
              </div>
            )}
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
          <span>
            Periode laporan: {stocks[0]?.fundamentals?.financialPeriod || "FY Audit"}
          </span>
          <span>
            {rightTab === "scatter" ? "Kiri-atas: return tinggi, risiko rendah" : "Sumber: Statistik IDX"}
          </span>
        </div>
      </div>
    </section>
  );
}
