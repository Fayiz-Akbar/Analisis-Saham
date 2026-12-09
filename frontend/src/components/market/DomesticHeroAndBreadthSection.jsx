import React, { useId, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { HelpCircle } from "lucide-react";
import {
  DOMESTIC_INDEX_OPTIONS,
  MARKET_PERIOD_OPTIONS,
  formatCompactIdr,
  formatCompactShares,
  formatMarketNumber,
  formatSignedPct,
  formatSignedPoints,
  getDeltaTone,
  getSentimentBadgeClass,
} from "./marketFormatters";

function InfoHelpPopover({ title, text }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        aria-label={`Penjelasan ${title}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        onBlur={() => setOpen(false)}
        className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors cursor-pointer p-0.5 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
      >
        <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute left-0 sm:left-auto sm:right-0 top-full mt-1.5 z-30 w-64 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#151822] p-2.5 text-[11px] leading-relaxed text-slate-700 dark:text-slate-200 shadow-lg"
        >
          <strong className="block font-semibold text-slate-900 dark:text-white mb-0.5">
            {title}
          </strong>
          {text}
        </span>
      )}
    </span>
  );
}

function DomesticChartTooltip({ active, payload }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) return null;
  const pt = payload[0]?.payload;
  if (!pt) return null;
  return (
    <div className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11141c] px-3 py-2 shadow-md text-xs space-y-1">
      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono">
        {pt.dateLabel || pt.fullDate || pt.timeLabel || "-"}
      </p>
      <p className="font-mono tabular-nums font-bold text-slate-950 dark:text-white">
        {formatMarketNumber(pt.price, 2)}
      </p>
    </div>
  );
}

function SentimentSemiGauge({
  score = 50,
  regime = "Netral",
  sentimentCode = "NEUTRAL",
  isDarkMode = true,
  isAvailable = true,
}) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(Number(score)) ? Number(score) : 50));
  const cx = 110;
  const cy = 96;
  const radius = 76;

  const pointOnArc = (pct, r = radius) => {
    const angleRad = Math.PI * (1 - pct / 100);
    return {
      x: cx + r * Math.cos(angleRad),
      y: cy - r * Math.sin(angleRad),
    };
  };

  const describeArc = (startPct, endPct) => {
    const start = pointOnArc(startPct);
    const end = pointOnArc(endPct);
    return `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} A ${radius} ${radius} 0 0 1 ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  };

  const needleTip = pointOnArc(clamped, radius - 14);
  const needleColor = isDarkMode ? "#f8fafc" : "#0f172a";

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 220 118"
        className="w-full max-w-[205px] h-auto select-none"
        role="img"
        aria-label={
          isAvailable
            ? `Skor indikator komposit ${clamped} dari 100 (${regime})`
            : "Skor indikator belum tersedia"
        }
      >
        {/* Zona Bearish (0 - 34) */}
        <path
          d={describeArc(0, 34)}
          fill="none"
          stroke={isDarkMode ? "#f87171" : "#e11d48"}
          strokeWidth="10"
          strokeOpacity={isAvailable && sentimentCode === "NEGATIVE" ? 0.95 : 0.28}
        />
        {/* Zona Netral (36 - 64) */}
        <path
          d={describeArc(36, 64)}
          fill="none"
          stroke={isDarkMode ? "#fbbf24" : "#d97706"}
          strokeWidth="10"
          strokeOpacity={isAvailable && sentimentCode === "NEUTRAL" ? 0.95 : 0.28}
        />
        {/* Zona Bullish (66 - 100) */}
        <path
          d={describeArc(66, 100)}
          fill="none"
          stroke={isDarkMode ? "#34d399" : "#10b981"}
          strokeWidth="10"
          strokeOpacity={isAvailable && sentimentCode === "POSITIVE" ? 0.95 : 0.28}
        />

        {/* Jarum Indikator */}
        {isAvailable && (
          <>
            <line
              x1={cx}
              y1={cy}
              x2={needleTip.x}
              y2={needleTip.y}
              stroke={needleColor}
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx={cx} cy={cy} r="4" fill={needleColor} />
          </>
        )}

        {/* Label Skala Ujung (Threshold < 35 Bearish, 35-65 Netral, > 65 Bullish) */}
        <text
          x="22"
          y="112"
          fontSize="10"
          fill={isDarkMode ? "#94a3b8" : "#64748b"}
          textAnchor="middle"
        >
          Bearish
        </text>
        <text
          x="110"
          y="11"
          fontSize="10"
          fill={isDarkMode ? "#94a3b8" : "#64748b"}
          textAnchor="middle"
        >
          Netral
        </text>
        <text
          x="198"
          y="112"
          fontSize="10"
          fill={isDarkMode ? "#94a3b8" : "#64748b"}
          textAnchor="middle"
        >
          Bullish
        </text>
      </svg>

      <div className="-mt-3 flex items-baseline gap-1.5 font-mono tabular-nums">
        <span className="text-2xl font-extrabold text-slate-950 dark:text-white">
          {isAvailable ? clamped : "-"}
        </span>
        <span className="text-xs text-slate-400 dark:text-slate-500">/ 100</span>
      </div>
    </div>
  );
}

function getRegimeBarColor(regime) {
  if (regime === "Bullish") return "bg-emerald-500 dark:bg-[#34d399]";
  if (regime === "Bearish") return "bg-rose-500 dark:bg-[#f87171]";
  return "bg-amber-500 dark:bg-amber-400";
}

function getRegimeTextColor(regime) {
  if (regime === "Bullish") return "text-emerald-600 dark:text-[#34d399]";
  if (regime === "Bearish") return "text-rose-600 dark:text-[#f87171]";
  return "text-amber-700 dark:text-amber-300";
}

export default function DomesticHeroAndBreadthSection({
  domesticIndexData,
  breadth,
  newsSentiment,
  marketMomentum,
  synthesis,
  sectionStatus,
  selectedIndex,
  onSelectIndex,
  period,
  onSelectPeriod,
  isDarkMode,
  isRefreshing,
}) {
  const gradId = useId();
  const chartData = useMemo(
    () => (Array.isArray(domesticIndexData?.chartData) ? domesticIndexData.chartData : []),
    [domesticIndexData]
  );

  const changePct = Number(domesticIndexData?.changePercent || 0);
  const deltaTone = getDeltaTone(changePct);
  const stats = domesticIndexData?.statistics || {};
  const isMarketOpen = Boolean(domesticIndexData?.marketOpen);

  const priceDomain = useMemo(() => {
    const vals = chartData
      .map((d) => Number(d?.price))
      .filter((v) => Number.isFinite(v) && v > 0);
    if (vals.length === 0) return ["auto", "auto"];
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const pad = Math.max((max - min) * 0.12, min * 0.002);
    return [Number((min - pad).toFixed(2)), Number((max + pad).toFixed(2))];
  }, [chartData]);

  const advPct = Number(breadth?.advancingPct || 0);
  const unchPct = Number(breadth?.unchangedPct || 0);
  const decPct = Number(breadth?.decliningPct || 0);

  const posNewsPct = Number(newsSentiment?.positivePct || 0);
  const neuNewsPct = Number(newsSentiment?.neutralPct || 0);
  const negNewsPct = Number(newsSentiment?.negativePct || 0);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
      {/* KIRI (7 KOLOM): GRAFIK & LEVEL INDEKS DOMESTIK (IHSG / IDX80) */}
      <div className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-4 sm:p-5 flex flex-col justify-between gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Switcher Indeks Domestik: IHSG vs IDX80 */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.04] p-0.5">
              {DOMESTIC_INDEX_OPTIONS.map((opt) => {
                const active = selectedIndex === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectIndex?.(opt.id)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                        : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <span
              className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                isMarketOpen
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-[#062c19] dark:text-[#34d399] dark:border-[#0e4429]"
                  : "bg-slate-100 text-slate-600 border-slate-200 dark:bg-white/[0.05] dark:text-slate-300 dark:border-white/[0.08]"
              }`}
            >
              {isMarketOpen ? "Bursa Buka" : "Bursa Tutup"}
            </span>
            {sectionStatus?.domestic?.available === false && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold border bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60">
                Data sebagian belum tersedia
              </span>
            )}
          </div>

          {/* Pilihan Rentang Waktu Grafik */}
          <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-100 dark:bg-white/[0.04] p-0.5 self-start sm:self-auto">
            {MARKET_PERIOD_OPTIONS.map((opt) => {
              const active = period === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectPeriod?.(opt.id)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Angka Utama Indeks */}
        <div className="space-y-1">
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {domesticIndexData?.indexFullName || "Indeks Harga Saham Gabungan"}
          </p>
          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums tracking-tight text-slate-950 dark:text-white">
              {formatMarketNumber(domesticIndexData?.price, 2)}
            </span>
            <span
              className={`font-mono tabular-nums text-sm font-semibold ${deltaTone.text}`}
            >
              {formatSignedPoints(domesticIndexData?.changeAmount, 2)}
            </span>
            <span
              className={`px-2 py-0.5 rounded-md border text-xs font-mono tabular-nums font-semibold ${deltaTone.pill}`}
            >
              {formatSignedPct(changePct)}
            </span>
          </div>
        </div>

        {/* Grafik Pergerakan Indeks */}
        <div
          className={`w-full h-[195px] sm:h-[215px] ${
            isRefreshing ? "opacity-60 transition-opacity" : ""
          }`}
        >
          {chartData.length > 1 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={deltaTone.stroke} stopOpacity={0.14} />
                    <stop offset="100%" stopColor={deltaTone.stroke} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={isDarkMode ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.07)"}
                />
                <XAxis
                  dataKey="dateLabel"
                  minTickGap={44}
                  tick={{ fontSize: 11, fill: isDarkMode ? "#94a3b8" : "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  orientation="right"
                  domain={priceDomain}
                  width={62}
                  tickFormatter={(v) => formatMarketNumber(v, 0)}
                  tick={{ fontSize: 11, fill: isDarkMode ? "#94a3b8" : "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<DomesticChartTooltip />} />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke={deltaTone.stroke}
                  strokeWidth={1.85}
                  fill={`url(#${gradId})`}
                  dot={false}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
              Data deret harga indeks belum tersedia untuk periode ini.
            </div>
          )}
        </div>

        {/* Statistik Harian & 52 Minggu */}
        <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Pembukaan</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {formatMarketNumber(stats.openPrice, 2)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Penutupan Lalu</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
              {formatMarketNumber(stats.previousClose, 2)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Rentang Hari Ini</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
              {formatMarketNumber(stats.dayLow, 0)} - {formatMarketNumber(stats.dayHigh, 0)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Rentang 52 Minggu</p>
            <p className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
              {formatMarketNumber(stats.fiftyTwoWeekLow, 0)} -{" "}
              {formatMarketNumber(stats.fiftyTwoWeekHigh, 0)}
            </p>
          </div>
        </div>
      </div>

      {/* KANAN (5 KOLOM): MARKET BREADTH IDX80 & BAROMETER SENTIMEN PASAR */}
      <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] p-4 sm:p-5 flex flex-col justify-between gap-5">
        {/* Bagian Atas: Market Breadth Konstituen IDX80 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                Sebaran Pasar IDX80
              </h2>
              <InfoHelpPopover
                title="Sebaran Pasar (Market Breadth)"
                text="Menunjukkan perbandingan jumlah saham IDX80 yang naik (menguat), stagnan, dan turun (melemah) hari ini untuk membaca kekuatan pasar di balik angka indeks."
              />
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {breadth?.breadthStatus || "Seimbang"}
            </span>
          </div>

          {/* 100% Stacked Bar dengan 2px seams */}
          <div className="h-2.5 w-full rounded-sm overflow-hidden flex gap-0.5 bg-slate-100 dark:bg-white/[0.05]">
            {advPct > 0 && (
              <div
                className="h-full bg-emerald-500 dark:bg-[#34d399]"
                style={{ width: `${advPct}%` }}
                title={`Menguat: ${breadth?.advancing || 0} saham (${advPct}%)`}
              />
            )}
            {unchPct > 0 && (
              <div
                className="h-full bg-slate-400 dark:bg-slate-500"
                style={{ width: `${unchPct}%` }}
                title={`Stagnan: ${breadth?.unchanged || 0} saham (${unchPct}%)`}
              />
            )}
            {decPct > 0 && (
              <div
                className="h-full bg-rose-500 dark:bg-[#f87171]"
                style={{ width: `${decPct}%` }}
                title={`Melemah: ${breadth?.declining || 0} saham (${decPct}%)`}
              />
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Menguat</p>
              <p className="font-mono tabular-nums font-bold text-emerald-600 dark:text-[#34d399] mt-0.5">
                {breadth?.advancing ?? 0}{" "}
                <span className="text-[11px] font-normal opacity-80">({advPct}%)</span>
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Stagnan</p>
              <p className="font-mono tabular-nums font-bold text-slate-700 dark:text-slate-300 mt-0.5">
                {breadth?.unchanged ?? 0}{" "}
                <span className="text-[11px] font-normal opacity-80">({unchPct}%)</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Melemah</p>
              <p className="font-mono tabular-nums font-bold text-rose-600 dark:text-[#f87171] mt-0.5">
                {breadth?.declining ?? 0}{" "}
                <span className="text-[11px] font-normal opacity-80">({decPct}%)</span>
              </p>
            </div>
          </div>

          <div className="pt-2.5 border-t border-slate-100 dark:border-white/[0.06] grid grid-cols-2 gap-3 text-xs">
            <div>
              <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                <span>Nilai Transaksi IDX80</span>
                <InfoHelpPopover
                  title="Nilai Transaksi (Turnover)"
                  text="Total nilai uang (Harga x Volume) yang berputar pada saham konstituen IDX80 hari ini."
                />
              </div>
              <p className="font-mono tabular-nums font-bold text-slate-950 dark:text-white mt-0.5">
                {formatCompactIdr(breadth?.totalTurnoverIdr)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-slate-500 dark:text-slate-400">Total Volume IDX80</p>
              <p className="font-mono tabular-nums font-bold text-slate-950 dark:text-white mt-0.5">
                {formatCompactShares(breadth?.totalVolume)}
              </p>
            </div>
          </div>
        </div>

        {/* Bagian Bawah: Pemisahan Transparan Skor Sentimen Berita vs Indikator Momentum Pasar */}
        <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08] space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
                  Skor Sentimen &amp; Momentum Pasar
                </h2>
                <InfoHelpPopover
                  title="Transparansi Komponen Skor"
                  text="Skor Sentimen Berita (NLP berbobot recency, kredibilitas, relevansi, dan confidence) dipisahkan dari Indikator Momentum Pasar (IHSG, breadth, global, komoditas) agar investor melihat sumber skor secara transparan. Zona: <35 Bearish, 35-65 Netral, >65 Bullish."
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Komposit ({synthesis?.scoreBreakdown?.weightsUsed?.marketMomentumPct ?? 60}% Momentum +{" "}
                {synthesis?.scoreBreakdown?.weightsUsed?.newsSentimentPct ?? 40}% Berita)
              </p>
            </div>
            <span
              className={`px-2.5 py-1 rounded-md border text-xs font-semibold shrink-0 ${getSentimentBadgeClass(
                synthesis?.sentimentCode || newsSentiment?.sentimentCode
              )}`}
            >
              {synthesis?.regime || synthesis?.sentiment || "Netral"}
            </span>
          </div>

          <SentimentSemiGauge
            score={synthesis?.gaugeScore ?? 50}
            regime={synthesis?.regime || "Netral"}
            sentimentCode={synthesis?.sentimentCode || "NEUTRAL"}
            isDarkMode={isDarkMode}
            isAvailable={
              synthesis?.scoreBreakdown?.newsSentimentScore !== null ||
              synthesis?.scoreBreakdown?.marketMomentumScore !== null
            }
          />

          {/* Dua Indikator Terpisah: Sentimen Berita (NLP) vs Momentum Pasar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            {/* Kartu 1: Skor Sentimen Berita (NLP) */}
            <div className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  Sentimen Berita (NLP)
                </span>
                {newsSentiment?.gaugeScore != null ? (
                  <span
                    className={`text-[11px] font-mono tabular-nums font-bold ${getRegimeTextColor(
                      newsSentiment.regime
                    )}`}
                  >
                    {newsSentiment.gaugeScore}/100 ({newsSentiment.regime})
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    Belum tersedia
                  </span>
                )}
              </div>
              <div className="h-1.5 w-full rounded-sm bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                {newsSentiment?.gaugeScore != null && (
                  <div
                    className={`h-full rounded-sm ${getRegimeBarColor(newsSentiment.regime)}`}
                    style={{ width: `${newsSentiment.gaugeScore}%` }}
                  />
                )}
              </div>
              <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                <span className="text-emerald-600 dark:text-[#34d399]">
                  +{newsSentiment?.positive ?? 0} ({posNewsPct.toFixed(0)}%)
                </span>
                <span>={newsSentiment?.neutral ?? 0} ({neuNewsPct.toFixed(0)}%)</span>
                <span className="text-rose-600 dark:text-[#f87171]">
                  -{newsSentiment?.negative ?? 0} ({negNewsPct.toFixed(0)}%)
                </span>
              </div>
            </div>

            {/* Kartu 2: Indikator Momentum Pasar */}
            <div className="rounded-lg border border-slate-200 dark:border-white/[0.08] bg-slate-50/70 dark:bg-white/[0.02] p-2.5 space-y-1.5">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  Momentum Pasar
                </span>
                {marketMomentum?.score != null ? (
                  <span
                    className={`text-[11px] font-mono tabular-nums font-bold ${getRegimeTextColor(
                      marketMomentum.regime
                    )}`}
                  >
                    {marketMomentum.score}/100 ({marketMomentum.regime})
                  </span>
                ) : (
                  <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                    Belum tersedia
                  </span>
                )}
              </div>
              <div className="h-1.5 w-full rounded-sm bg-slate-200 dark:bg-white/[0.08] overflow-hidden">
                {marketMomentum?.score != null && (
                  <div
                    className={`h-full rounded-sm ${getRegimeBarColor(marketMomentum.regime)}`}
                    style={{ width: `${marketMomentum.score}%` }}
                  />
                )}
              </div>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                {marketMomentum?.availableComponents?.length
                  ? marketMomentum.availableComponents.map((c) => c.label).join(", ")
                  : "IHSG, Breadth, Global, Komoditas"}
              </p>
            </div>
          </div>

          {synthesis?.scoreBreakdown?.divergenceNote && (
            <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 rounded-md px-2.5 py-1.5 leading-snug">
              {synthesis.scoreBreakdown.divergenceNote}
            </p>
          )}

          <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed pt-0.5">
            Indikator bantu berbasis data pasar aktual dan klasifikasi berita berbobot, bukan
            rekomendasi investasi atau sinyal beli/jual saham.
          </p>
        </div>
      </div>
    </section>
  );
}
