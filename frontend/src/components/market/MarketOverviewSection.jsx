import React, { useId } from "react";
import {
  formatCompactIdr,
  formatCompactShares,
  getRegimeTone,
} from "./marketFormatters";
import { EmptyFrame, HAIRLINE, PANEL_CLASS, PartialNote } from "./marketUi";

/**
 * Dial Gauge Fear & Greed (busur 220 derajat dari merah-oranye ke kuning ke hijau)
 * dengan jarum penunjuk ke skor aktual 0-100 dan label zona di tengah.
 */
function FearGreedDialGauge({ score, zone = "Netral", isDarkMode = true }) {
  const gradId = useId();
  const hasScore = Number.isFinite(Number(score));
  const clamped = hasScore ? Math.max(0, Math.min(100, Number(score))) : 50;

  // Geometri busur 220 derajat: kiri bawah (200 deg) melewati atas (90 deg) ke kanan bawah (-20 deg)
  const cx = 160;
  const cy = 148;
  const radius = 112;
  const startDeg = 200;
  const sweepDeg = 220;

  const degToRad = (deg) => (deg * Math.PI) / 180;
  const polar = (deg, r = radius) => ({
    x: cx + r * Math.cos(degToRad(deg)),
    y: cy - r * Math.sin(degToRad(deg)),
  });

  const arcStart = polar(startDeg);
  const arcEnd = polar(startDeg - sweepDeg);
  const arcPath = `M ${arcStart.x.toFixed(1)} ${arcStart.y.toFixed(1)} A ${radius} ${radius} 0 1 1 ${arcEnd.x.toFixed(1)} ${arcEnd.y.toFixed(1)}`;

  // Sudut jarum sesuai skor 0..100
  const needleDeg = startDeg - (clamped / 100) * sweepDeg;
  const needleTip = polar(needleDeg, radius - 14);
  const needleTail = polar(needleDeg + 180, 14);
  const perpLeft = polar(needleDeg + 90, 5.5);
  const perpRight = polar(needleDeg - 90, 5.5);
  const needlePolygon = [
    `${needleTip.x.toFixed(1)},${needleTip.y.toFixed(1)}`,
    `${perpLeft.x.toFixed(1)},${perpLeft.y.toFixed(1)}`,
    `${needleTail.x.toFixed(1)},${needleTail.y.toFixed(1)}`,
    `${perpRight.x.toFixed(1)},${perpRight.y.toFixed(1)}`,
  ].join(" ");

  const ticks = [
    { val: 0, label: "0" },
    { val: 25, label: "25" },
    { val: 50, label: "50" },
    { val: 75, label: "75" },
    { val: 100, label: "100" },
  ];

  const needleFill = isDarkMode ? "#e2e8f0" : "#1e293b";
  const hubFill = isDarkMode ? "#1e293b" : "#f8fafc";
  const hubStroke = isDarkMode ? "#64748b" : "#94a3b8";
  const tickColor = isDarkMode ? "#94a3b8" : "#64748b";
  const trackBg = isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)";

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 320 202"
        className="w-full max-w-[330px] h-auto select-none"
        role="img"
        aria-label={
          hasScore
            ? `Skor Fear & Greed Arah Pasar IDX80: ${clamped} dari 100 (${zone})`
            : "Skor Fear & Greed Arah Pasar IDX80 belum tersedia"
        }
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="70%" x2="100%" y2="70%">
            <stop offset="0%" stopColor="#cf4a34" />
            <stop offset="28%" stopColor="#e58c38" />
            <stop offset="52%" stopColor="#e6c84f" />
            <stop offset="78%" stopColor="#93ce48" />
            <stop offset="100%" stopColor="#2fae60" />
          </linearGradient>
        </defs>

        {/* Jalur dasar tipis agar tepi busur tegas di light maupun dark mode */}
        <path
          d={arcPath}
          fill="none"
          stroke={trackBg}
          strokeWidth="24"
          strokeLinecap="butt"
        />

        {/* Busur spektrum utama Fear -> Greed */}
        <path
          d={arcPath}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="20"
          strokeLinecap="butt"
        />

        {/* Tanda skala angka 0, 25, 50, 75, 100 */}
        {ticks.map((t) => {
          const deg = startDeg - (t.val / 100) * sweepDeg;
          const pos = polar(deg, radius + 21);
          return (
            <text
              key={t.val}
              x={pos.x.toFixed(1)}
              y={pos.y.toFixed(1)}
              fontSize="10.5"
              fontWeight="600"
              fill={tickColor}
              textAnchor="middle"
              dominantBaseline="middle"
            >
              {t.label}
            </text>
          );
        })}

        {/* Jarum penunjuk skor */}
        {hasScore && <polygon points={needlePolygon} fill={needleFill} />}

        {/* Poros jarum beridentitas IDX80 */}
        <circle
          cx={cx}
          cy={cy}
          r="17"
          fill={hubFill}
          stroke={hubStroke}
          strokeWidth="2"
        />
        <text
          x={cx}
          y={cy + 0.5}
          fontSize="8.5"
          fontWeight="700"
          fill={isDarkMode ? "#f8fafc" : "#0f172a"}
          textAnchor="middle"
          dominantBaseline="middle"
        >
          IDX80
        </text>
      </svg>
    </div>
  );
}

/**
 * Strip 5 indikator penyusun Fear & Greed IDX80 hari ini.
 */
function IndicatorRow({ indicator }) {
  const tone = getRegimeTone(indicator.zone, indicator.score);
  const clamped = Number.isFinite(Number(indicator.score))
    ? Math.max(0, Math.min(100, Number(indicator.score)))
    : 0;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">
            {indicator.label}
          </span>
          {indicator.weightPct > 0 && (
            <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
              bobot {indicator.weightPct}%
            </span>
          )}
        </div>
        <span className="shrink-0 font-mono tabular-nums text-[13px] font-bold text-slate-950 dark:text-white">
          {indicator.score}
          <span className="font-normal text-slate-500 dark:text-slate-400">/100</span>
        </span>
      </div>

      <div
        role="img"
        aria-label={`${indicator.label}: ${indicator.score} dari 100`}
        className="h-2 w-full rounded-sm bg-slate-100 dark:bg-white/[0.08] overflow-hidden"
      >
        <div
          className={`h-full rounded-sm transition-all duration-300 ${tone.bar}`}
          style={{ width: `${clamped}%` }}
        />
      </div>

      {indicator.note && (
        <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug">
          {indicator.note}
        </p>
      )}
    </div>
  );
}

/**
 * Sebaran saham IDX80 (Market Breadth) ringkas di bawah panel utama Fear & Greed.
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
  breadth,
  newsSentiment,
  fearGreed,
  synthesis,
  sectionStatus,
  isDarkMode = true,
}) {
  const score = fearGreed?.score ?? synthesis?.gaugeScore ?? null;
  const hasScore = Number.isFinite(Number(score));
  const zone = fearGreed?.zone || synthesis?.zone || synthesis?.regime || "Netral";
  const zoneTone = getRegimeTone(zone, score);

  const historical = Array.isArray(fearGreed?.historicalComparison)
    ? fearGreed.historicalComparison
    : [];
  const indicators = Array.isArray(fearGreed?.indicators) ? fearGreed.indicators : [];

  return (
    <section aria-label="Arah Pasar IDX80 dan Skor Fear & Greed" className={PANEL_CLASS}>
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* KIRI (6 KOLOM): DIAL GAUGE FEAR & GREED + PERBANDINGAN HISTORIS */}
        <div className="lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-bold tracking-tight text-slate-950 dark:text-white">
                Arah Pasar IDX80
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                Skor Fear &amp; Greed dari data pasar aktual
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <PartialNote show={sectionStatus?.domestic?.available === false} />
              <span
                className={`rounded-md px-2.5 py-1 text-xs font-semibold ${zoneTone.badge}`}
              >
                {zone}
              </span>
            </div>
          </div>

          {/* Dial Gauge Utama + Angka Besar Skor */}
          <div className="flex flex-col items-center py-1">
            <FearGreedDialGauge score={score} zone={zone} isDarkMode={isDarkMode} />
            <div className="-mt-4 flex items-baseline gap-1.5 font-mono tabular-nums">
              <span className="text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                {hasScore ? score : "-"}
              </span>
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">/ 100</span>
            </div>
            <p className={`mt-1 text-sm font-semibold ${zoneTone.text}`}>{zone}</p>
          </div>

          {/* Perbandingan Historis: Hari ini, 1 minggu, 1 bulan, 3 bulan */}
          <div className={`pt-4 border-t ${HAIRLINE} space-y-2.5`}>
            <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Perbandingan historis
            </h3>
            {historical.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {historical.map((item) => {
                  const hTone = getRegimeTone(item.zone, item.score);
                  const isToday = item.key === "today";
                  return (
                    <div
                      key={item.key}
                      className={`rounded-lg border px-3 py-2.5 ${
                        isToday
                          ? "border-slate-300 dark:border-white/20 bg-slate-50 dark:bg-white/[0.04]"
                          : "border-slate-200 dark:border-white/[0.08] bg-white dark:bg-transparent"
                      }`}
                    >
                      <p className="text-xs text-slate-600 dark:text-slate-400">{item.label}</p>
                      <p className="mt-1 font-mono tabular-nums text-xl font-bold leading-none text-slate-950 dark:text-white">
                        {item.score !== null && item.score !== undefined ? item.score : "-"}
                      </p>
                      <p className={`mt-1 text-xs font-semibold ${hTone.text}`}>{item.zone}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyFrame>Data perbandingan historis sedang dimuat.</EmptyFrame>
            )}
          </div>
        </div>

        {/* KANAN (6 KOLOM): RINCIAN 5 INDIKATOR HARI INI + KONFIGURASI SENTIMEN 7 HARI */}
        <div
          className={`lg:col-span-6 p-5 sm:p-6 flex flex-col justify-between gap-5 border-t lg:border-t-0 lg:border-l ${HAIRLINE}`}
        >
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold tracking-tight text-slate-950 dark:text-white">
                Rincian indikator hari ini
              </h2>
              <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                Lima komponen utama yang menyusun skor Arah Pasar IDX80
              </p>
            </div>

            {indicators.length > 0 ? (
              <div className="space-y-4">
                {indicators.map((ind) => (
                  <IndicatorRow key={ind.key} indicator={ind} />
                ))}
              </div>
            ) : (
              <EmptyFrame>Rincian indikator belum tersedia saat ini.</EmptyFrame>
            )}
          </div>

          <div className={`pt-4 border-t ${HAIRLINE} space-y-2.5`}>
            <details className="text-xs text-slate-700 dark:text-slate-300">
              <summary className="cursor-pointer select-none font-semibold text-slate-900 dark:text-slate-100 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500 rounded-sm">
                Konfigurasi sentimen berita IDX80 &amp; rumus skor
              </summary>
              <div className="mt-2.5 space-y-2 leading-relaxed text-slate-600 dark:text-slate-400">
                <p>
                  Periode utama berita:{" "}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {newsSentiment?.windowDays || 7} hari terakhir
                  </strong>{" "}
                  (berita lebih dari 7 hari disimpan sebagai arsip 30 hari dan tidak masuk skor
                  harian). Target desain: 35 sampai 70 berita unik (aktual saat ini:{" "}
                  <strong className="text-slate-800 dark:text-slate-200">
                    {newsSentiment?.total ?? 0} berita unik
                  </strong>
                  ), batas maksimal {newsSentiment?.maxPerIssuer || 3} berita per emiten.
                </p>
                <p>
                  Bobot usia berita (time decay eksponensial): 0 sampai 1 hari = 100%, 2 hari =
                  ~77%, 3 hari = ~59%, 4 sampai 5 hari = ~40%, 6 sampai 7 hari = 20%.
                </p>
                <p>
                  Rumus sentimen berita: Positif (+1), Netral (0), Negatif (-1), dihitung dengan
                  rata-rata berbobot S = sum(Sentimen x Bobot) / sum(Bobot), lalu dikonversi ke
                  skala 0 sampai 100 lewat Score = (S + 1) x 50. Zona berita: 0-24 Sangat negatif,
                  25-44 Negatif, 45-55 Netral, 56-74 Positif, 75-100 Sangat positif.
                </p>
              </div>
            </details>

            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Skor dihitung dari data pasar aktual sebagai indikator bantu analisis, bukan
              rekomendasi beli atau jual saham.
            </p>
          </div>
        </div>
      </div>

      <BreadthStrip breadth={breadth} />
    </section>
  );
}
