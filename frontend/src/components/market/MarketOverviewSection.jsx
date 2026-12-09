import React, { useId, useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  DOMESTIC_INDEX_OPTIONS,
  MARKET_PERIOD_OPTIONS,
  formatCompactIdr,
  formatCompactShares,
  formatMarketNumber,
  formatSignedPct,
  formatSignedPoints,
  getDeltaTone,
  getRegimeTone,
} from "./marketFormatters";
import {
  EmptyFrame,
  HAIRLINE,
  PANEL_CLASS,
  PartialNote,
  ScaleRow,
  ScaleTrack,
  Segmented,
} from "./marketUi";

function DomesticChartTooltip({ active, payload }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) return null;
  const pt = payload[0]?.payload;
  if (!pt) return null;
  return (
    <div className="rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#11141c] px-3 py-2 shadow-md text-xs space-y-0.5">
      <p className="font-mono text-slate-600 dark:text-slate-400">
        {pt.dateLabel || pt.fullDate || pt.timeLabel || "-"}
      </p>
      <p className="font-mono tabular-nums text-sm font-bold text-slate-950 dark:text-white">
        {formatMarketNumber(pt.price, 2)}
      </p>
    </div>
  );
}

const joinComponentScores = (components = []) =>
  components.length > 0
    ? components.map((c) => `${c.label} ${c.score}`).join(", ")
    : "Data pasar belum cukup untuk dihitung.";

/**
 * Kolom kiri: jawaban atas pertanyaan layar ("ke mana arah pasar hari ini?").
 * Angka komposit adalah angka terbesar di layar; dua indikator penyusunnya
 * ditumpuk pada skala 0-100 yang sama agar selisihnya terlihat tanpa dibaca.
 */
function MarketVerdict({ newsSentiment, marketMomentum, synthesis }) {
  const breakdown = synthesis?.scoreBreakdown || {};
  const composite = synthesis?.gaugeScore;
  const hasComposite = Number.isFinite(Number(composite));
  const regime = synthesis?.regime || "Netral";
  const regimeTone = getRegimeTone(regime);
  const weights = breakdown.weightsUsed || { marketMomentumPct: 60, newsSentimentPct: 40 };

  const newsDetail =
    newsSentiment?.total > 0
      ? `${newsSentiment.positive} positif, ${newsSentiment.neutral} netral, ${newsSentiment.negative} negatif dari ${newsSentiment.total} berita`
      : "Belum ada berita makro yang lolos penyaringan.";

  return (
    <div className="lg:col-span-5 p-5 sm:p-6 flex flex-col gap-5">
      <div>
        <h2 className="text-sm font-semibold text-slate-950 dark:text-white">
          Arah pasar hari ini
        </h2>
        <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
          Gabungan momentum harga dan sentimen berita
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex items-baseline gap-3 flex-wrap">
          <span className="font-mono tabular-nums text-4xl font-bold leading-none text-slate-950 dark:text-white">
            {hasComposite ? composite : "-"}
          </span>
          <span className="font-mono text-sm text-slate-500 dark:text-slate-400">/ 100</span>
          {hasComposite && (
            <span className={`text-lg font-semibold ${regimeTone.text}`}>{regime}</span>
          )}
        </div>
        <ScaleTrack score={hasComposite ? composite : null} label="Skor komposit" />
        <div className="flex text-[11px] text-slate-600 dark:text-slate-400" aria-hidden="true">
          <span style={{ flex: "35 1 0%" }}>Bearish, di bawah 35</span>
          <span className="text-center" style={{ flex: "30 1 0%" }}>
            Netral
          </span>
          <span className="text-right" style={{ flex: "35 1 0%" }}>
            Bullish, di atas 65
          </span>
        </div>
      </div>

      {synthesis?.headline && (
        <p className="text-sm font-medium leading-snug text-slate-900 dark:text-slate-100">
          {synthesis.headline}
        </p>
      )}

      <div className="space-y-4 pt-1">
        <ScaleRow
          label="Momentum pasar"
          score={marketMomentum?.score}
          regime={marketMomentum?.regime}
          detail={joinComponentScores(marketMomentum?.availableComponents)}
        />
        <ScaleRow
          label="Sentimen berita"
          score={newsSentiment?.gaugeScore}
          regime={newsSentiment?.regime}
          detail={newsDetail}
        />
      </div>

      {breakdown.divergenceNote && (
        <p className="text-[13px] leading-relaxed text-slate-800 dark:text-slate-200">
          <span className="font-semibold">Arah berbeda. </span>
          {breakdown.divergenceNote}
        </p>
      )}

      <div className="mt-auto space-y-2">
        <details className="group text-xs text-slate-700 dark:text-slate-300">
          <summary className="cursor-pointer select-none font-semibold text-slate-900 dark:text-slate-100 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 rounded-sm">
            Cara skor dihitung
          </summary>
          <div className="mt-2 space-y-1.5 leading-relaxed text-slate-600 dark:text-slate-400">
            <p>
              Komposit: {weights.marketMomentumPct}% momentum pasar dan {weights.newsSentimentPct}%
              sentimen berita.
            </p>
            <p>
              Momentum pasar: IHSG 40%, sebaran IDX80 30%, bursa global 20%, komoditas dan kurs 10%.
              Bobot dinormalkan bila ada data yang belum tersedia.
            </p>
            <p>
              Sentimen berita: skor tiap berita dari -1 sampai +1 menurut dampaknya ke IHSG,
              dibobot kesegaran, kredibilitas media, relevansi topik, dan keyakinan model.
            </p>
          </div>
        </details>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
          Indikator bantu dari data aktual, bukan rekomendasi beli atau jual.
        </p>
      </div>
    </div>
  );
}

/**
 * Kolom kanan: level indeks, perubahan, dan grafiknya (satu seri, satu warna).
 */
function IndexChart({
  domesticIndexData,
  selectedIndex,
  onSelectIndex,
  period,
  onSelectPeriod,
  isDarkMode,
  isRefreshing,
  partial,
}) {
  const gradId = useId();
  const chartData = useMemo(
    () => (Array.isArray(domesticIndexData?.chartData) ? domesticIndexData.chartData : []),
    [domesticIndexData]
  );
  const changePct = Number(domesticIndexData?.changePercent || 0);
  const tone = getDeltaTone(changePct);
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

  const axisColor = isDarkMode ? "#94a3b8" : "#64748b";

  const statCells = [
    { label: "Pembukaan", value: formatMarketNumber(stats.openPrice, 2) },
    { label: "Penutupan lalu", value: formatMarketNumber(stats.previousClose, 2) },
    {
      label: "Rentang hari ini",
      value: `${formatMarketNumber(stats.dayLow, 0)} - ${formatMarketNumber(stats.dayHigh, 0)}`,
    },
    {
      label: "Rentang 52 minggu",
      value: `${formatMarketNumber(stats.fiftyTwoWeekLow, 0)} - ${formatMarketNumber(
        stats.fiftyTwoWeekHigh,
        0
      )}`,
    },
  ];

  return (
    <div
      className={`lg:col-span-7 p-5 sm:p-6 flex flex-col gap-4 border-t lg:border-t-0 lg:border-l ${HAIRLINE}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <Segmented
            ariaLabel="Pilih indeks domestik"
            options={DOMESTIC_INDEX_OPTIONS}
            value={selectedIndex}
            onChange={onSelectIndex}
          />
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {isMarketOpen ? "Bursa buka" : "Bursa tutup"}
          </span>
          <PartialNote show={partial} />
        </div>
        <Segmented
          ariaLabel="Pilih rentang grafik"
          options={MARKET_PERIOD_OPTIONS}
          value={period}
          onChange={onSelectPeriod}
        />
      </div>

      <div>
        <p className="text-xs text-slate-600 dark:text-slate-400">
          {domesticIndexData?.indexFullName || "Indeks Harga Saham Gabungan"}
        </p>
        <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1 font-mono tabular-nums">
          <span className="text-3xl font-bold leading-none text-slate-950 dark:text-white">
            {formatMarketNumber(domesticIndexData?.price, 2)}
          </span>
          <span className={`text-sm font-semibold ${tone.text}`}>
            {formatSignedPoints(domesticIndexData?.changeAmount, 2)}
          </span>
          <span className={`text-sm font-semibold ${tone.text}`}>{formatSignedPct(changePct)}</span>
        </div>
        {domesticIndexData?.comparisonText && (
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            {domesticIndexData.comparisonText}
          </p>
        )}
      </div>

      <div className={`w-full h-[210px] ${isRefreshing ? "opacity-60 transition-opacity" : ""}`}>
        {chartData.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 6, right: 6, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={tone.stroke} stopOpacity={0.14} />
                  <stop offset="100%" stopColor={tone.stroke} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDarkMode ? "rgba(255,255,255,0.07)" : "rgba(15,23,42,0.08)"}
              />
              <XAxis
                dataKey="dateLabel"
                minTickGap={44}
                tick={{ fontSize: 11, fill: axisColor }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                orientation="right"
                domain={priceDomain}
                width={62}
                tickFormatter={(v) => formatMarketNumber(v, 0)}
                tick={{ fontSize: 11, fill: axisColor }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<DomesticChartTooltip />} />
              <Area
                type="monotone"
                dataKey="price"
                stroke={tone.stroke}
                strokeWidth={1.85}
                fill={`url(#${gradId})`}
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <EmptyFrame className="h-full">
            Grafik indeks belum tersedia untuk rentang ini. Pilih rentang lain atau muat ulang.
          </EmptyFrame>
        )}
      </div>

      <dl className={`mt-auto pt-4 border-t ${HAIRLINE} grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-3`}>
        {statCells.map((cell) => (
          <div key={cell.label}>
            <dt className="text-xs text-slate-600 dark:text-slate-400">{cell.label}</dt>
            <dd className="mt-0.5 font-mono tabular-nums text-[13px] font-semibold text-slate-950 dark:text-white">
              {cell.value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/**
 * Sebaran saham IDX80 sebagai satu batang 100% dan lima angka di bawahnya.
 */
function BreadthStrip({ breadth }) {
  const total = Number(breadth?.totalConstituents || 0);
  const advPct = Number(breadth?.advancingPct || 0);
  const unchPct = Number(breadth?.unchangedPct || 0);
  const decPct = Number(breadth?.decliningPct || 0);

  const cells = [
    {
      label: "Menguat",
      value: breadth?.advancing ?? 0,
      note: `${advPct.toLocaleString("id-ID")}%`,
      tone: "text-emerald-700 dark:text-emerald-300",
    },
    {
      label: "Stagnan",
      value: breadth?.unchanged ?? 0,
      note: `${unchPct.toLocaleString("id-ID")}%`,
      tone: "text-slate-800 dark:text-slate-200",
    },
    {
      label: "Melemah",
      value: breadth?.declining ?? 0,
      note: `${decPct.toLocaleString("id-ID")}%`,
      tone: "text-rose-700 dark:text-rose-300",
    },
    {
      label: "Nilai transaksi",
      value: formatCompactIdr(breadth?.totalTurnoverIdr),
      tone: "text-slate-950 dark:text-white",
    },
    {
      label: "Volume",
      value: formatCompactShares(breadth?.totalVolume),
      tone: "text-slate-950 dark:text-white",
    },
  ];

  return (
    <div className={`border-t ${HAIRLINE} px-5 sm:px-6 py-4 space-y-3`}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[13px] font-semibold text-slate-950 dark:text-white">
          Sebaran saham IDX80
        </h3>
        <span className="text-xs text-slate-600 dark:text-slate-400">
          {total > 0 ? breadth?.breadthStatus || "Seimbang" : "Belum tersedia"}
        </span>
      </div>

      {total > 0 ? (
        <>
          <div
            role="img"
            aria-label={`Dari ${total} saham: ${breadth?.advancing ?? 0} menguat, ${
              breadth?.unchanged ?? 0
            } stagnan, ${breadth?.declining ?? 0} melemah`}
            className="flex h-2 w-full gap-0.5 overflow-hidden rounded-sm"
          >
            {advPct > 0 && (
              <div
                className="bg-emerald-500 dark:bg-emerald-400"
                style={{ flex: `${advPct} 1 0%` }}
              />
            )}
            {unchPct > 0 && (
              <div
                className="bg-slate-300 dark:bg-slate-600"
                style={{ flex: `${unchPct} 1 0%` }}
              />
            )}
            {decPct > 0 && (
              <div className="bg-rose-500 dark:bg-rose-400" style={{ flex: `${decPct} 1 0%` }} />
            )}
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-5 gap-x-4 gap-y-3">
            {cells.map((cell, idx) => (
              <div key={cell.label} className={idx === cells.length - 1 ? "max-sm:col-span-2" : ""}>
                <dt className="text-xs text-slate-600 dark:text-slate-400">{cell.label}</dt>
                <dd
                  className={`mt-0.5 font-mono tabular-nums text-base font-semibold ${cell.tone}`}
                >
                  {cell.value}
                  {cell.note && (
                    <span className="ml-1.5 text-xs font-normal text-slate-600 dark:text-slate-400">
                      {cell.note}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </>
      ) : (
        <EmptyFrame>Data konstituen IDX80 belum tersedia. Muat ulang untuk mencoba lagi.</EmptyFrame>
      )}
    </div>
  );
}

export default function MarketOverviewSection({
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
  return (
    <section aria-label="Arah pasar dan indeks domestik" className={PANEL_CLASS}>
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <MarketVerdict
          newsSentiment={newsSentiment}
          marketMomentum={marketMomentum}
          synthesis={synthesis}
        />
        <IndexChart
          domesticIndexData={domesticIndexData}
          selectedIndex={selectedIndex}
          onSelectIndex={onSelectIndex}
          period={period}
          onSelectPeriod={onSelectPeriod}
          isDarkMode={isDarkMode}
          isRefreshing={isRefreshing}
          partial={sectionStatus?.domestic?.available === false}
        />
      </div>
      <BreadthStrip breadth={breadth} />
    </section>
  );
}
