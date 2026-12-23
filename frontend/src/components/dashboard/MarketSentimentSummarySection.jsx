import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, RefreshCw } from "lucide-react";
import { fetchMarketSentimentSnapshot } from "@/lib/api";
import {
  formatCompactIdr,
  formatMarketNumber,
  formatSignedPct,
  getDeltaTone,
  getRegimeTone,
} from "../market/marketFormatters";
import { FOCUS_RING, HAIRLINE } from "../market/marketUi";

/**
 * Dial ringkas Fear & Greed (busur spektrum 220 derajat + jarum penunjuk)
 * yang ukurannya ringkas agar tinggi 3 kolom atas tetap sejajar.
 */
function CompactFearGreedGauge({ score, zone = "Netral" }) {
  const gradId = useId();
  const hasScore = Number.isFinite(Number(score));
  const clamped = hasScore ? Math.max(0, Math.min(100, Number(score))) : 50;

  const cx = 100;
  const cy = 90;
  const radius = 68;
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

  const needleDeg = startDeg - (clamped / 100) * sweepDeg;
  const needleTip = polar(needleDeg, radius - 9);
  const needleTail = polar(needleDeg + 180, 9);
  const perpLeft = polar(needleDeg + 90, 3.6);
  const perpRight = polar(needleDeg - 90, 3.6);
  const needlePolygon = [
    `${needleTip.x.toFixed(1)},${needleTip.y.toFixed(1)}`,
    `${perpLeft.x.toFixed(1)},${perpLeft.y.toFixed(1)}`,
    `${needleTail.x.toFixed(1)},${needleTail.y.toFixed(1)}`,
    `${perpRight.x.toFixed(1)},${perpRight.y.toFixed(1)}`,
  ].join(" ");

  return (
    <svg
      viewBox="0 0 200 122"
      width="136"
      height="83"
      className="w-[126px] sm:w-[138px] h-auto shrink-0 select-none"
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

      <path
        d={arcPath}
        fill="none"
        strokeWidth="16"
        strokeLinecap="butt"
        className="stroke-slate-900/[0.08] dark:stroke-white/[0.08]"
      />
      <path
        d={arcPath}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="13"
        strokeLinecap="butt"
      />

      {hasScore && (
        <polygon points={needlePolygon} className="fill-slate-800 dark:fill-slate-200" />
      )}

      <circle
        cx={cx}
        cy={cy}
        r="12"
        strokeWidth="1.5"
        className="fill-slate-50 dark:fill-[#181c28] stroke-slate-400 dark:stroke-slate-500"
      />
      <text
        x={cx}
        y={cy + 0.5}
        fontSize="6.5"
        fontWeight="700"
        textAnchor="middle"
        dominantBaseline="middle"
        className="fill-slate-900 dark:fill-slate-100"
      >
        IDX80
      </text>
    </svg>
  );
}

/**
 * Sparkline mini 5 hari untuk kartu acuan global & komoditas di baris bawah.
 */
function MiniMacroSparkline({ values = [], strokeColor = "#94a3b8" }) {
  const path = useMemo(() => {
    const clean = (Array.isArray(values) ? values : [])
      .map((v) => Number(v))
      .filter((v) => Number.isFinite(v));
    if (clean.length < 2) return null;

    const width = 56;
    const height = 20;
    const padY = 2.5;
    const min = Math.min(...clean);
    const max = Math.max(...clean);
    const span = max - min || Math.max(Math.abs(max) * 0.01, 1);

    return clean
      .map((v, idx) => {
        const x = (idx / (clean.length - 1)) * width;
        const y = padY + (1 - (v - min) / span) * (height - padY * 2);
        return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [values]);

  if (!path) return null;

  return (
    <svg
      viewBox="0 0 56 20"
      width="52"
      height="19"
      className="w-[52px] h-[19px] shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <path
        d={path}
        fill="none"
        stroke={strokeColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LoadingSkeleton() {
  const bar = "rounded bg-slate-200 dark:bg-white/[0.08]";
  return (
    <div
      className={`rounded-2xl border ${HAIRLINE} bg-white dark:bg-[#0c0e14] overflow-hidden motion-safe:animate-pulse`}
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Memuat ringkasan sentimen dan kondisi pasar IDX80</span>
      <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-white/[0.08]">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className={`${bar} h-3.5 w-32`} />
              <div className={`${bar} h-4 w-14`} />
            </div>
            <div className={`${bar} h-9 w-28`} />
            <div className={`${bar} h-1.5 w-full`} />
            <div className={`${bar} h-3.5 w-44`} />
          </div>
        ))}
      </div>
      <div
        className={`border-t ${HAIRLINE} grid grid-cols-2 sm:grid-cols-5 divide-y sm:divide-y-0 sm:divide-x divide-slate-200 dark:divide-white/[0.08]`}
      >
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="px-4 py-3.5 space-y-2">
            <div className={`${bar} h-3 w-20`} />
            <div className={`${bar} h-4 w-12`} />
            <div className={`${bar} h-1 w-full`} />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MarketSentimentSummarySection({
  onOpenMarketSentiment,
  onOpenCategoryTable,
  className = "",
}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [loadedNonce, setLoadedNonce] = useState(-1);
  const forceRefreshRef = useRef(false);

  const isPending = loadedNonce !== reloadNonce;
  const isLoading = isPending && !data;
  const isRefreshing = isPending && Boolean(data);

  useEffect(() => {
    const controller = new AbortController();
    const shouldForce = forceRefreshRef.current;
    forceRefreshRef.current = false;

    fetchMarketSentimentSnapshot({
      period: "1m",
      index: "IDX80",
      refresh: shouldForce,
      signal: controller.signal,
    })
      .then((payload) => {
        if (controller.signal.aborted) return;
        setData(payload);
        setError(null);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setError(err?.message || "Ringkasan sentimen pasar belum dapat dimuat.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoadedNonce(reloadNonce);
        }
      });

    return () => controller.abort();
  }, [reloadNonce]);

  const handleRefresh = useCallback(() => {
    forceRefreshRef.current = true;
    setReloadNonce((n) => n + 1);
  }, []);

  const fearGreed = data?.fearGreed || null;
  const breadth = data?.breadth || null;
  const newsSentiment = data?.newsSentiment || null;
  const sectors = useMemo(() => (Array.isArray(data?.sectors) ? data.sectors : []), [data]);

  const score = fearGreed?.score ?? data?.synthesis?.gaugeScore ?? null;
  const hasScore = Number.isFinite(Number(score));
  const zone = fearGreed?.zone || data?.synthesis?.zone || "Netral";
  const zoneTone = getRegimeTone(zone, score);

  const historicalPrev = useMemo(() => {
    const list = Array.isArray(fearGreed?.historicalComparison)
      ? fearGreed.historicalComparison
      : [];
    return list.filter((item) => item.key !== "today").slice(0, 3);
  }, [fearGreed]);

  const indicators = useMemo(
    () => (Array.isArray(fearGreed?.indicators) ? fearGreed.indicators : []),
    [fearGreed]
  );

  const sectorHighlight = useMemo(() => {
    if (sectors.length === 0) return { strongest: null, weakest: null };
    const sorted = [...sectors].sort(
      (a, b) => Number(b.avgChangePercent || 0) - Number(a.avgChangePercent || 0)
    );
    return {
      strongest: sorted[0] || null,
      weakest: sorted.length > 1 ? sorted[sorted.length - 1] : null,
    };
  }, [sectors]);

  const macroHighlights = useMemo(() => {
    const getNumericVal = (item) => {
      const raw = item?.value ?? item?.price;
      return raw !== null && raw !== undefined && raw !== "" && Number.isFinite(Number(raw))
        ? Number(raw)
        : null;
    };

    const globals = (Array.isArray(data?.globalIndices) ? data.globalIndices : []).filter(
      (g) => getNumericVal(g) !== null
    );
    const commodities = (Array.isArray(data?.commodities) ? data.commodities : []).filter(
      (c) => getNumericVal(c) !== null
    );

    const usedKeys = new Set();
    const out = [];

    const formatMacroValue = (item, kind) => {
      const numVal = getNumericVal(item);
      const code = String(item.code || item.id || item.symbol || "").toUpperCase();
      if (kind === "global") return formatMarketNumber(numVal, 2);
      if (code === "USDIDR" || String(item.name || "").toUpperCase().includes("USD")) {
        return `Rp ${Math.round(numVal).toLocaleString("id-ID")}`;
      }
      const decimals = numVal < 20 ? 3 : numVal < 200 ? 2 : 0;
      return `US$${formatMarketNumber(numVal, decimals)}`;
    };

    const shortLabel = (item, kind) => {
      const code = String(item.code || item.id || "").toUpperCase();
      if (code === "WTI") return "Minyak WTI";
      if (code === "BRENT") return "Minyak Brent";
      if (code === "COAL") return "Batubara";
      if (code === "GOLD") return "Emas Dunia";
      if (code === "COPPER") return "Tembaga";
      if (code === "USDIDR") return "USD / IDR";
      return item.name || (kind === "global" ? "Indeks Global" : "Komoditas");
    };

    const pushItem = (item, kind) => {
      if (!item || out.length >= 4) return;
      const uid = `${kind}:${String(item.code || item.symbol || item.name).toUpperCase()}`;
      if (usedKeys.has(uid)) return;
      usedKeys.add(uid);
      const code = String(item.code || item.id || "").toUpperCase();
      out.push({
        key: uid,
        label: shortLabel(item, kind),
        subLabel: "5 hari",
        value: formatMacroValue(item, kind),
        changePct: item.changePercent,
        sparkline: item.sparkline,
        invertPolarity: code === "USDIDR" || String(item.name || "").toUpperCase().includes("USD"),
      });
    };

    const findByCode = (list, codes) =>
      list.find((item) => {
        const c = String(item.code || item.id || item.symbol || "").toUpperCase();
        return codes.includes(c);
      });

    // Prioritas utama 4 acuan: 1 bursa global + 3 komoditas/kurs acuan
    pushItem(findByCode(globals, ["SPX", "^GSPC"]) || globals[0], "global");
    pushItem(findByCode(commodities, ["WTI", "CL=F"]) || findByCode(commodities, ["BRENT", "BZ=F"]), "commodity");
    pushItem(findByCode(commodities, ["GOLD", "GC=F"]), "commodity");
    pushItem(findByCode(commodities, ["USDIDR", "IDR=X"]), "commodity");

    // Jika salah satu acuan utama belum tersedia, isi otomatis dari acuan lain yang aktif agar genap 4 sel
    for (const c of commodities) {
      if (out.length >= 4) break;
      pushItem(c, "commodity");
    }
    for (const g of globals) {
      if (out.length >= 4) break;
      pushItem(g, "global");
    }

    return out;
  }, [data]);

  const bottomCellCount =
    (sectorHighlight.strongest ? 1 : 0) +
    (sectorHighlight.weakest ? 1 : 0) +
    macroHighlights.length;
  const bottomDesktopGridClass =
    bottomCellCount >= 6
      ? "xl:grid-cols-6"
      : bottomCellCount === 5
        ? "xl:grid-cols-5"
        : bottomCellCount === 4
          ? "xl:grid-cols-4"
          : bottomCellCount === 3
            ? "xl:grid-cols-3"
            : "xl:grid-cols-2";

  const newsTotal = Number(newsSentiment?.total || 0);
  const newsPos = Number(newsSentiment?.positive || 0);
  const newsNeu = Number(newsSentiment?.neutral || 0);
  const newsNeg = Number(newsSentiment?.negative || 0);
  const newsScore = newsSentiment?.gaugeScore ?? newsSentiment?.score ?? null;
  const hasNewsScore = Number.isFinite(Number(newsScore));
  const newsZone = newsSentiment?.zone || "Netral";
  const newsTone = getRegimeTone(newsZone, newsScore);

  const breadthTotal = Number(breadth?.totalConstituents || 0);
  const advPct = Number(breadth?.advancingPct || 0);
  const unchPct = Number(breadth?.unchangedPct || 0);
  const decPct = Number(breadth?.decliningPct || 0);

  return (
    <section
      aria-labelledby="dashboard-sentiment-heading"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
      className={`space-y-4 ${className}`}
    >
      {/* Header bagian sejajar dengan Berita Pasar Saham */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-white/10 pb-4">
        <div>
          <h2
            id="dashboard-sentiment-heading"
            className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white"
          >
            Sentimen &amp; Kondisi Pasar
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Ringkasan arah pasar IDX80, sebaran pergerakan saham, dan polaritas berita 7 hari terakhir.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className={`min-h-[36px] min-w-[36px] p-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white hover:bg-slate-50 dark:bg-[#0c0e14] dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${FOCUS_RING}`}
            title="Muat ulang ringkasan pasar"
            aria-label="Muat ulang ringkasan pasar"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} aria-hidden="true" />
          </button>

          {onOpenMarketSentiment && (
            <button
              type="button"
              onClick={onOpenMarketSentiment}
              className={`min-h-[36px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-white/10 bg-white hover:bg-slate-50 dark:bg-[#0c0e14] dark:hover:bg-slate-900 text-slate-900 dark:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer group hover:border-slate-400 dark:hover:border-white/25 ${FOCUS_RING}`}
            >
              <span>Lihat Analisis Lengkap</span>
              <ArrowRight
                className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white group-hover:translate-x-0.5 transition-transform"
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton />
      ) : error && !data ? (
        <div
          role="alert"
          className={`rounded-2xl border ${HAIRLINE} bg-white dark:bg-[#0c0e14] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
        >
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              Ringkasan sentimen pasar belum dapat dimuat
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{error}</p>
          </div>
          <button
            type="button"
            onClick={handleRefresh}
            className={`min-h-[36px] px-4 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-950 hover:opacity-90 cursor-pointer shrink-0 self-start sm:self-auto ${FOCUS_RING}`}
          >
            Coba Lagi
          </button>
        </div>
      ) : !data ? (
        <div
          className={`rounded-2xl border border-dashed ${HAIRLINE} px-4 py-8 text-center text-sm text-slate-600 dark:text-slate-400`}
        >
          Data ringkasan pasar belum tersedia saat ini. Muat ulang untuk memeriksa pembaruan.
        </div>
      ) : (
        <div
          className={`rounded-2xl border ${HAIRLINE} bg-white dark:bg-[#0c0e14] overflow-hidden`}
        >
          {/* BARIS ATAS: 3 KOLOM SEJAJAR PENUH (ARAH PASAR | SEBARAN IDX80 | SENTIMEN BERITA) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-white/[0.08]">
            {/* KOLOM 1: ARAH PASAR IDX80 */}
            <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Arah Pasar IDX80
                </span>
                <span className={`text-xs font-semibold ${zoneTone.text}`}>{zone}</span>
              </div>

              <div className="flex items-center gap-4">
                <CompactFearGreedGauge score={score} zone={zone} />
                <div className="min-w-0 space-y-1">
                  <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-none">
                      {hasScore ? score : "-"}
                    </span>
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                      / 100
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Skor Fear &amp; Greed
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
                {historicalPrev.length > 0 ? (
                  historicalPrev.map((h) => (
                    <span key={h.key} className="whitespace-nowrap">
                      {h.label}:{" "}
                      <strong className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                        {h.score ?? "-"}
                      </strong>
                    </span>
                  ))
                ) : (
                  <span>Indeks komposit Fear &amp; Greed</span>
                )}
              </div>
            </div>

            {/* KOLOM 2: SEBARAN SAHAM IDX80 */}
            <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Sebaran Saham IDX80
                </span>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {breadthTotal > 0 ? breadth?.breadthStatus || "Seimbang" : "Belum tersedia"}
                </span>
              </div>

              <div className="space-y-3">
                <dl className="grid grid-cols-3 gap-2">
                  <div>
                    <dt className="text-[11px] text-slate-500 dark:text-slate-400">Menguat</dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-2xl font-extrabold leading-none text-emerald-600 dark:text-emerald-400">
                      {breadth?.advancing ?? 0}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-slate-500 dark:text-slate-400">Stagnan</dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-2xl font-extrabold leading-none text-slate-700 dark:text-slate-300">
                      {breadth?.unchanged ?? 0}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-slate-500 dark:text-slate-400">Melemah</dt>
                    <dd className="mt-0.5 font-mono tabular-nums text-2xl font-extrabold leading-none text-rose-600 dark:text-rose-400">
                      {breadth?.declining ?? 0}
                    </dd>
                  </div>
                </dl>

                {breadthTotal > 0 && (
                  <div
                    role="img"
                    aria-label={`Dari ${breadthTotal} saham IDX80: ${breadth?.advancing ?? 0} menguat, ${breadth?.unchanged ?? 0} stagnan, ${breadth?.declining ?? 0} melemah`}
                    className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]"
                  >
                    {advPct > 0 && (
                      <div
                        className="bg-emerald-600/80 dark:bg-emerald-400/75"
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
                      <div
                        className="bg-rose-600/80 dark:bg-rose-400/75"
                        style={{ flex: `${decPct} 1 0%` }}
                      />
                    )}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 pt-1">
                <span>Total nilai transaksi</span>
                <strong className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {formatCompactIdr(breadth?.totalTurnoverIdr)}
                </strong>
              </div>
            </div>

            {/* KOLOM 3: SENTIMEN BERITA (7 HARI) */}
            <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                  Sentimen Berita ({newsSentiment?.windowDays || 7} hari)
                </span>
                <span className={`text-xs font-semibold ${newsTone.text}`}>{newsZone}</span>
              </div>

              <div className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
                    <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-950 dark:text-white leading-none">
                      {hasNewsScore ? newsScore : "-"}
                    </span>
                    <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                      / 100
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {newsTotal} berita unik
                  </span>
                </div>

                {newsTotal > 0 ? (
                  <div
                    role="img"
                    aria-label={`Sebaran ${newsTotal} berita unik 7 hari: ${newsPos} positif, ${newsNeu} netral, ${newsNeg} negatif`}
                    className="flex h-1.5 w-full gap-0.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/[0.06]"
                  >
                    {newsPos > 0 && (
                      <div
                        className="bg-emerald-600/80 dark:bg-emerald-400/75"
                        style={{ flex: `${newsPos} 1 0%` }}
                      />
                    )}
                    {newsNeu > 0 && (
                      <div
                        className="bg-slate-300 dark:bg-slate-600"
                        style={{ flex: `${newsNeu} 1 0%` }}
                      />
                    )}
                    {newsNeg > 0 && (
                      <div
                        className="bg-rose-600/80 dark:bg-rose-400/75"
                        style={{ flex: `${newsNeg} 1 0%` }}
                      />
                    )}
                  </div>
                ) : (
                  <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-white/[0.06]" />
                )}
              </div>

              <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums pt-1">
                <span className="text-slate-600 dark:text-slate-400">
                  Positif{" "}
                  <strong className="text-emerald-600 dark:text-emerald-400">{newsPos}</strong>
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  Netral <strong className="text-slate-800 dark:text-slate-200">{newsNeu}</strong>
                </span>
                <span className="text-slate-600 dark:text-slate-400">
                  Negatif <strong className="text-rose-600 dark:text-rose-400">{newsNeg}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* BARIS TENGAH: 5 KOMPONEN INDIKATOR MONOKROM SEJAJAR */}
          {indicators.length > 0 && (
            <div className={`border-t ${HAIRLINE} overflow-hidden`}>
              <div className="-mr-px -mb-px grid grid-cols-2 sm:grid-cols-5">
                {indicators.map((ind, idx) => {
                  const clamped = Number.isFinite(Number(ind.score))
                    ? Math.max(0, Math.min(100, Number(ind.score)))
                    : 0;
                  const isOddLastOnMobile =
                    idx === indicators.length - 1 && indicators.length % 2 === 1;
                  return (
                    <div
                      key={ind.key}
                      className={`border-r border-b ${HAIRLINE} px-4 sm:px-5 py-3.5 space-y-2 ${
                        isOddLastOnMobile ? "max-sm:col-span-2" : ""
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span
                          className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate"
                          title={ind.label}
                        >
                          {ind.label}
                        </span>
                        <span className="font-mono tabular-nums text-xs font-bold text-slate-950 dark:text-white shrink-0">
                          {ind.score}
                          <span className="font-normal text-slate-400 dark:text-slate-500">
                            /100
                          </span>
                        </span>
                      </div>
                      <div
                        role="img"
                        aria-label={`${ind.label}: ${ind.score} dari 100`}
                        className="h-1 w-full rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden"
                      >
                        <div
                          className="h-full rounded-full bg-slate-800 dark:bg-slate-200 transition-all duration-300"
                          style={{ width: `${clamped}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* BARIS BAWAH: KISI ROTASI SEKTOR & ACUAN MAKRO 5 HARI (2x3 HP, 6 KOLOM DESKTOP) */}
          {bottomCellCount > 0 && (
            <div className={`border-t ${HAIRLINE} bg-slate-50/50 dark:bg-white/[0.015] overflow-hidden`}>
              <div className={`-mr-px -mb-px grid grid-cols-2 md:grid-cols-3 ${bottomDesktopGridClass}`}>
                {sectorHighlight.strongest && (
                  <button
                    type="button"
                    onClick={() => onOpenCategoryTable?.(sectorHighlight.strongest.sector)}
                    className={`group min-w-0 border-r border-b ${HAIRLINE} px-4 py-3.5 text-left flex flex-col justify-between gap-2 hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors cursor-pointer ${FOCUS_RING}`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Sektor terkuat
                      </span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p
                        className="text-[13px] font-bold text-slate-900 dark:text-white truncate"
                        title={sectorHighlight.strongest.sectorLabel}
                      >
                        {sectorHighlight.strongest.sectorLabel}
                      </p>
                      <div className="flex items-baseline justify-between gap-2 font-mono tabular-nums text-xs">
                        <span
                          className={`font-semibold ${getDeltaTone(sectorHighlight.strongest.avgChangePercent).text}`}
                        >
                          {formatSignedPct(sectorHighlight.strongest.avgChangePercent)}
                        </span>
                        {sectorHighlight.strongest.leaderSymbol && (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {sectorHighlight.strongest.leaderSymbol}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                )}

                {sectorHighlight.weakest && (
                  <button
                    type="button"
                    onClick={() => onOpenCategoryTable?.(sectorHighlight.weakest.sector)}
                    className={`group min-w-0 border-r border-b ${HAIRLINE} px-4 py-3.5 text-left flex flex-col justify-between gap-2 hover:bg-slate-100/70 dark:hover:bg-white/[0.03] transition-colors cursor-pointer ${FOCUS_RING}`}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Sektor terlemah
                      </span>
                      <ArrowUpRight
                        className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition-colors shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p
                        className="text-[13px] font-bold text-slate-900 dark:text-white truncate"
                        title={sectorHighlight.weakest.sectorLabel}
                      >
                        {sectorHighlight.weakest.sectorLabel}
                      </p>
                      <div className="flex items-baseline justify-between gap-2 font-mono tabular-nums text-xs">
                        <span
                          className={`font-semibold ${getDeltaTone(sectorHighlight.weakest.avgChangePercent).text}`}
                        >
                          {formatSignedPct(sectorHighlight.weakest.avgChangePercent)}
                        </span>
                        {sectorHighlight.weakest.stockCount > 0 && (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                            {sectorHighlight.weakest.stockCount} emiten
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                )}

                {macroHighlights.map((m) => {
                  const tone = getDeltaTone(m.changePct, { invertPolarity: m.invertPolarity });
                  return (
                    <div
                      key={m.key}
                      className={`min-w-0 border-r border-b ${HAIRLINE} px-4 py-3.5 flex flex-col justify-between gap-2`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                          {m.label}
                        </span>
                        <MiniMacroSparkline values={m.sparkline} strokeColor={tone.stroke} />
                      </div>
                      <div className="min-w-0 space-y-0.5 font-mono tabular-nums">
                        <p className="text-[13px] font-bold text-slate-900 dark:text-white truncate">
                          {m.value}
                        </p>
                        <div className="flex items-baseline justify-between gap-2 text-xs">
                          {m.changePct !== null && m.changePct !== undefined ? (
                            <span className={`font-semibold ${tone.text}`}>
                              {formatSignedPct(m.changePct)}
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                          <span className="font-sans text-[10px] text-slate-400 dark:text-slate-500">
                            {m.subLabel}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
