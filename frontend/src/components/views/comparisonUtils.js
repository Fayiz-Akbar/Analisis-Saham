export const SERIES_PALETTE = [
  {
    light: "#18181b",
    dark: "#f4f4f5",
    fillLight: "rgba(24, 24, 27, 0.12)",
    fillDark: "rgba(244, 244, 245, 0.14)",
    barClass: "bg-zinc-900 dark:bg-zinc-100",
  },
  {
    light: "#4f46e5",
    dark: "#818cf8",
    fillLight: "rgba(79, 70, 229, 0.14)",
    fillDark: "rgba(129, 140, 248, 0.18)",
    barClass: "bg-indigo-600 dark:bg-indigo-400",
  },
  {
    light: "#b45309",
    dark: "#f59e0b",
    fillLight: "rgba(180, 83, 9, 0.14)",
    fillDark: "rgba(245, 158, 11, 0.16)",
    barClass: "bg-amber-700 dark:bg-amber-400",
  },
  {
    light: "#64748b",
    dark: "#94a3b8",
    fillLight: "rgba(100, 116, 139, 0.14)",
    fillDark: "rgba(148, 163, 184, 0.16)",
    barClass: "bg-slate-500 dark:bg-slate-400",
  },
];

export const COMPARISON_PRESETS = [
  { id: "big4-bank", label: "Big 4 Bank", symbols: ["BBCA", "BBRI", "BMRI", "BBNI"] },
  { id: "energy", label: "Energi & Tambang", symbols: ["ADRO", "PTBA", "ITMG", "ANTM"] },
  { id: "consumer", label: "Konsumer Utama", symbols: ["ICBP", "INDF", "AMRT", "KLBF"] },
  { id: "infra", label: "Telko & Infra", symbols: ["TLKM", "ISAT", "EXCL", "JSMR"] },
];

export const COMPARE_RANGES = [
  { id: "1mo", label: "1M" },
  { id: "3mo", label: "3M" },
  { id: "6mo", label: "6M" },
  { id: "1y", label: "1Y" },
  { id: "3y", label: "3Y" },
  { id: "5y", label: "5Y" },
];

export const METRIC_CATEGORIES = [
  { id: "core", label: "Inti" },
  { id: "all", label: "Semua" },
  { id: "price", label: "Harga & Pasar" },
  { id: "valuation", label: "Valuasi" },
  { id: "profitability", label: "Profitabilitas" },
  { id: "growth", label: "Pertumbuhan" },
  { id: "financial", label: "Keuangan" },
  { id: "leverage", label: "Utang" },
  { id: "dividend", label: "Dividen" },
];

export const formatIdrPrice = (val) => {
  const n = Number(val);
  if (val === null || val === undefined || !Number.isFinite(n) || n <= 0) return "-";
  return `Rp ${Math.round(n).toLocaleString("id-ID")}`;
};

export const formatCompactCurrency = (val, currency = "IDR") => {
  const n = Number(val);
  if (val === null || val === undefined || !Number.isFinite(n)) return "-";
  if (n === 0) return "0";
  const prefix = currency === "USD" ? "US$" : "Rp ";
  const abs = Math.abs(n);
  const sign = n < 0 ? "-" : "";
  if (abs >= 1e12) {
    return `${sign}${prefix}${(abs / 1e12).toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} T`;
  }
  if (abs >= 1e9) {
    return `${sign}${prefix}${(abs / 1e9).toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} M`;
  }
  if (abs >= 1e6) {
    return `${sign}${prefix}${(abs / 1e6).toLocaleString("id-ID", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} Jt`;
  }
  return `${sign}${prefix}${Math.round(abs).toLocaleString("id-ID")}`;
};

export const formatRatioX = (val) => {
  const n = Number(val);
  if (val === null || val === undefined || !Number.isFinite(n)) return "-";
  return `${n.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}x`;
};

export const formatPct = (val, { signed = false } = {}) => {
  const n = Number(val);
  if (val === null || val === undefined || !Number.isFinite(n)) return "-";
  const sign = signed && n > 0 ? "+" : "";
  return `${sign}${n.toLocaleString("id-ID", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}%`;
};

export const formatVolume = (val) => {
  const n = Number(val);
  if (val === null || val === undefined || !Number.isFinite(n) || n <= 0) return "-";
  if (n >= 1e9) {
    return `${(n / 1e9).toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} M`;
  }
  if (n >= 1e6) {
    return `${(n / 1e6).toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} Jt`;
  }
  if (n >= 1e3) {
    return `${(n / 1e3).toLocaleString("id-ID", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} Rb`;
  }
  return Math.round(n).toLocaleString("id-ID");
};

export const formatEps = (val, currency = "IDR") => {
  const n = Number(val);
  if (val === null || val === undefined || !Number.isFinite(n)) return "-";
  const prefix = currency === "USD" ? "US$" : "Rp ";
  return `${prefix}${n.toLocaleString("id-ID", {
    minimumFractionDigits: currency === "USD" ? 2 : 0,
    maximumFractionDigits: 2,
  })}`;
};

export const COMPARISON_METRICS = [
  // Harga & Pasar
  {
    id: "currentPrice",
    label: "Harga Terkini",
    group: "price",
    core: true,
    direction: "neutral",
    note: "Harga pasar terakhir di BEI.",
    extract: (s) => s?.price?.current ?? null,
    format: (v) => formatIdrPrice(v),
  },
  {
    id: "changePercent",
    label: "Perubahan Harian",
    group: "price",
    direction: "higher",
    note: "Selisih terhadap penutupan sebelumnya",
    extract: (s) => s?.price?.changePercent ?? null,
    format: (v) => formatPct(v, { signed: true }),
    isSignedDelta: true,
  },
  {
    id: "marketCap",
    label: "Kapitalisasi Pasar",
    group: "price",
    direction: "higher",
    note: "Skala nilai pasar perusahaan",
    extract: (s) => s?.fundamentals?.marketCap ?? null,
    format: (v) => formatCompactCurrency(v, "IDR"),
  },
  {
    id: "volume",
    label: "Volume Perdagangan",
    group: "price",
    direction: "higher",
    positiveOnly: true,
    note: "Jumlah lembar saham diperdagangkan pada sesi terakhir",
    extract: (s) => s?.price?.volume ?? null,
    format: (v) => formatVolume(v),
  },
  {
    id: "avgVolume",
    label: "Rata-rata Volume",
    group: "price",
    direction: "higher",
    positiveOnly: true,
    note: "Rata-rata jumlah saham diperdagangkan sepanjang periode aktif",
    extract: (s) => s?.price?.avgVolume ?? null,
    format: (v) => formatVolume(v),
  },
  {
    id: "periodReturn",
    label: "Return Periode",
    group: "price",
    direction: "higher",
    note: "Kinerja harga sesuai rentang grafik aktif",
    extract: (s) => s?.performance?.periodReturn ?? null,
    format: (v) => formatPct(v, { signed: true }),
    isSignedDelta: true,
  },
  {
    id: "annualizedVolatility",
    label: "Volatilitas Tahunan",
    group: "price",
    direction: "lower",
    positiveOnly: true,
    note: "Lebih rendah berarti fluktuasi harga lebih stabil",
    extract: (s) => s?.performance?.annualizedVolatility ?? null,
    format: (v) => formatPct(v),
    barMetric: true,
  },
  {
    id: "maxDrawdown",
    label: "Max Drawdown Periode",
    group: "price",
    direction: "higher",
    note: "Penurunan terdalam dari puncak ke lembah sepanjang periode",
    extract: (s) => s?.performance?.maxDrawdown ?? null,
    format: (v) => formatPct(v),
    isSignedDelta: true,
  },
  {
    id: "periodRange",
    label: "Rentang Harga (Low - High)",
    group: "price",
    direction: "neutral",
    note: "Harga terendah hingga tertinggi pada periode grafik aktif",
    extract: (s) =>
      s?.price?.periodLow && s?.price?.periodHigh
        ? `${formatIdrPrice(s.price.periodLow)} - ${formatIdrPrice(s.price.periodHigh)}`
        : null,
    format: (v) => (v ? String(v) : "-"),
  },

  // Valuasi
  {
    id: "peRatio",
    label: "P/E Ratio (PER)",
    group: "valuation",
    core: true,
    direction: "lower",
    positiveOnly: true,
    note: "Harga saham dibanding laba per saham. Semakin rendah (dan positif), harganya makin murah.",
    extract: (s) => s?.fundamentals?.peRatio ?? null,
    format: (v) => formatRatioX(v),
    barMetric: true,
  },
  {
    id: "pbvRatio",
    label: "Price to Book (PBV)",
    group: "valuation",
    core: true,
    direction: "lower",
    positiveOnly: true,
    note: "Harga saham dibanding modal bersih perusahaan. Semakin rendah, harganya makin mendekati nilai buku.",
    extract: (s) => s?.fundamentals?.pbvRatio ?? null,
    format: (v) => formatRatioX(v),
    barMetric: true,
  },
  {
    id: "eps",
    label: "EPS (Laba per Saham)",
    group: "valuation",
    direction: "higher",
    note: "Jatah laba bersih perusahaan untuk tiap satu lembar saham.",
    extract: (s) => s?.fundamentals?.eps ?? null,
    compareExtract: (s) => s?.fundamentals?.epsIdr ?? s?.fundamentals?.eps ?? null,
    format: (v, s) => formatEps(v, s?.fundamentals?.financialCurrency),
  },

  // Profitabilitas
  {
    id: "roe",
    label: "Return on Equity (ROE)",
    group: "profitability",
    core: true,
    direction: "higher",
    note: "Seberapa besar laba yang dicetak perusahaan dari modal sendiri.",
    extract: (s) => s?.fundamentals?.roe ?? null,
    format: (v) => formatPct(v),
    barMetric: true,
  },
  {
    id: "roa",
    label: "Return on Assets (ROA)",
    group: "profitability",
    core: true,
    direction: "higher",
    note: "Seberapa besar laba yang dicetak dari seluruh aset yang dimiliki.",
    extract: (s) => s?.fundamentals?.roa ?? null,
    format: (v) => formatPct(v),
    barMetric: true,
  },
  {
    id: "netProfitMargin",
    label: "Net Profit Margin",
    group: "profitability",
    core: true,
    direction: "higher",
    note: "Persentase sisa laba bersih dari total pendapatan perusahaan.",
    extract: (s) => s?.fundamentals?.netProfitMargin ?? null,
    format: (v) => formatPct(v),
    barMetric: true,
  },

  // Pertumbuhan
  {
    id: "revenueGrowth",
    label: "Pertumbuhan Pendapatan",
    group: "growth",
    direction: "higher",
    note: "Kenaikan atau penurunan pendapatan dibanding periode sebelumnya.",
    extract: (s) => s?.fundamentals?.revenueGrowth ?? null,
    format: (v) => formatPct(v, { signed: true }),
    isSignedDelta: true,
    barMetric: true,
  },
  {
    id: "netIncomeGrowth",
    label: "Pertumbuhan Laba Bersih",
    group: "growth",
    direction: "higher",
    note: "Kenaikan atau penurunan laba bersih dibanding periode sebelumnya.",
    extract: (s) => s?.fundamentals?.netIncomeGrowth ?? null,
    format: (v) => formatPct(v, { signed: true }),
    isSignedDelta: true,
  },

  // Laporan Keuangan
  {
    id: "revenue",
    label: "Pendapatan",
    group: "financial",
    core: true,
    direction: "higher",
    note: "Total pemasukan bisnis pada periode laporan terpilih.",
    extract: (s) => s?.fundamentals?.revenue ?? null,
    compareExtract: (s) => s?.fundamentals?.revenueIdr ?? s?.fundamentals?.revenue ?? null,
    format: (v, s) => formatCompactCurrency(v, s?.fundamentals?.financialCurrency),
  },
  {
    id: "netIncome",
    label: "Laba Bersih",
    group: "financial",
    core: true,
    direction: "higher",
    note: "Total keuntungan bersih perusahaan pada periode laporan terpilih.",
    extract: (s) => s?.fundamentals?.netIncome ?? null,
    compareExtract: (s) => s?.fundamentals?.netIncomeIdr ?? s?.fundamentals?.netIncome ?? null,
    format: (v, s) => formatCompactCurrency(v, s?.fundamentals?.financialCurrency),
  },
  {
    id: "totalAssets",
    label: "Total Aset",
    group: "financial",
    direction: "neutral",
    note: "Total aset konsolidasian",
    extract: (s) => s?.fundamentals?.totalAssets ?? null,
    compareExtract: (s) => s?.fundamentals?.totalAssetsIdr ?? s?.fundamentals?.totalAssets ?? null,
    format: (v, s) => formatCompactCurrency(v, s?.fundamentals?.financialCurrency),
  },
  {
    id: "totalEquity",
    label: "Total Ekuitas",
    group: "financial",
    direction: "neutral",
    note: "Nilai buku ekuitas pemegang saham",
    extract: (s) => s?.fundamentals?.totalEquity ?? null,
    compareExtract: (s) => s?.fundamentals?.totalEquityIdr ?? s?.fundamentals?.totalEquity ?? null,
    format: (v, s) => formatCompactCurrency(v, s?.fundamentals?.financialCurrency),
  },
  {
    id: "cashEquivalents",
    label: "Kas & Setara Kas",
    group: "financial",
    direction: "higher",
    note: "Likuiditas kas perusahaan",
    extract: (s) => s?.fundamentals?.cashEquivalents ?? null,
    compareExtract: (s) =>
      s?.fundamentals?.cashEquivalentsIdr ?? s?.fundamentals?.cashEquivalents ?? null,
    format: (v, s) => formatCompactCurrency(v, s?.fundamentals?.financialCurrency),
  },

  // Solvabilitas
  {
    id: "der",
    label: "Debt to Equity (DER)",
    group: "leverage",
    core: true,
    direction: "lower",
    positiveOnly: true,
    note: "Perbandingan utang terhadap modal sendiri. Bank umumnya punya DER lebih tinggi karena dana nasabah.",
    extract: (s) => s?.fundamentals?.der ?? null,
    format: (v) => formatRatioX(v),
    barMetric: true,
  },
  {
    id: "totalLiabilities",
    label: "Total Liabilitas",
    group: "leverage",
    direction: "neutral",
    note: "Total kewajiban dan utang perusahaan.",
    extract: (s) => s?.fundamentals?.totalLiabilities ?? null,
    format: (v, s) => formatCompactCurrency(v, s?.fundamentals?.financialCurrency),
  },

  // Dividen
  {
    id: "dividendYield",
    label: "Dividend Yield",
    group: "dividend",
    core: true,
    direction: "higher",
    note: "Persentase dividen tahunan dibanding harga saham saat ini.",
    extract: (s) => s?.fundamentals?.dividendYield ?? null,
    format: (v) => formatPct(v),
    barMetric: true,
  },
];

export const BAR_METRICS = COMPARISON_METRICS.filter((m) => m.barMetric);

export const GROUPED_BAR_GROUPS = [
  {
    id: "valuation",
    label: "Valuasi (x)",
    unit: "x",
    note: "Nilai positif lebih rendah menandakan harga saham lebih murah.",
    metrics: [
      { key: "PER", extract: (s) => s?.fundamentals?.peRatio ?? null },
      { key: "PBV", extract: (s) => s?.fundamentals?.pbvRatio ?? null },
    ],
  },
  {
    id: "profitability",
    label: "Profitabilitas (%)",
    unit: "%",
    note: "Semakin tinggi, semakin kuat perusahaan mencetak laba.",
    metrics: [
      { key: "ROE", extract: (s) => s?.fundamentals?.roe ?? null },
      { key: "ROA", extract: (s) => s?.fundamentals?.roa ?? null },
      { key: "Net Margin", extract: (s) => s?.fundamentals?.netProfitMargin ?? null },
    ],
  },
  {
    id: "growth",
    label: "Pertumbuhan (%)",
    unit: "%",
    note: "Perubahan pendapatan dan laba bersih dibanding periode sebelumnya.",
    metrics: [
      { key: "Pendapatan", extract: (s) => s?.fundamentals?.revenueGrowth ?? null },
      { key: "Laba Bersih", extract: (s) => s?.fundamentals?.netIncomeGrowth ?? null },
    ],
  },
];

export function getMetricLeader(stocks, metric) {
  if (!Array.isArray(stocks) || stocks.length < 2 || !metric || metric.direction === "neutral") {
    return null;
  }

  const candidates = stocks
    .map((stock) => {
      const raw = metric.compareExtract ? metric.compareExtract(stock) : metric.extract(stock);
      const val = raw === null || raw === undefined ? null : Number(raw);
      return { symbol: stock.symbol, val };
    })
    .filter(({ val }) => val !== null && Number.isFinite(val) && (!metric.positiveOnly || val > 0));

  if (candidates.length < 2) return null;

  candidates.sort((a, b) => (metric.direction === "lower" ? a.val - b.val : b.val - a.val));
  if (candidates[0].val === candidates[1].val) return null;
  return candidates[0].symbol;
}

export function buildGroundedInsights(stocks, rangeLabel = "1Y", periodLabel = "") {
  if (!Array.isArray(stocks) || stocks.length < 2) return [];
  const items = [];
  const periodPrefix = periodLabel ? `Di periode ${periodLabel}` : "Di laporan terbaru";

  const pickBest = (extractor, { mode = "max", positiveOnly = false } = {}) => {
    const valid = stocks
      .map((s) => ({ symbol: s.symbol, val: extractor(s) }))
      .filter((x) => x.val !== null && x.val !== undefined && Number.isFinite(Number(x.val)))
      .map((x) => ({ symbol: x.symbol, val: Number(x.val) }))
      .filter((x) => !positiveOnly || x.val > 0);
    if (valid.length < 2) return null;
    valid.sort((a, b) => (mode === "min" ? a.val - b.val : b.val - a.val));
    return { best: valid[0], last: valid[valid.length - 1] };
  };

  const pe = pickBest((s) => s?.fundamentals?.peRatio, { mode: "min", positiveOnly: true });
  const pbv = pickBest((s) => s?.fundamentals?.pbvRatio, { mode: "min", positiveOnly: true });
  if (pe) {
    items.push({
      category: "Harga & Valuasi",
      text: `${pe.best.symbol} paling murah terhadap laba (PER ${formatRatioX(pe.best.val)}) dibanding ${pe.last.symbol} (${formatRatioX(pe.last.val)})${
        pbv
          ? pbv.best.symbol === pe.best.symbol
            ? `, dengan PBV terendah juga di ${pbv.best.symbol} (${formatRatioX(pbv.best.val)}).`
            : `. Untuk nilai buku, PBV terendah ada di ${pbv.best.symbol} (${formatRatioX(pbv.best.val)}).`
          : "."
      }`,
    });
  }

  const roe = pickBest((s) => s?.fundamentals?.roe, { mode: "max" });
  const npm = pickBest((s) => s?.fundamentals?.netProfitMargin, { mode: "max" });
  if (roe) {
    items.push({
      category: "Kemampuan Cetak Laba",
      text: `${roe.best.symbol} paling kuat menghasilkan laba dari modal (ROE ${formatPct(roe.best.val)}) dibanding ${roe.last.symbol} (${formatPct(roe.last.val)})${
        npm
          ? `, dengan margin laba bersih tertinggi di ${npm.best.symbol} (${formatPct(npm.best.val)}).`
          : "."
      }`,
    });
  }

  const revG = pickBest((s) => s?.fundamentals?.revenueGrowth, { mode: "max" });
  const niG = pickBest((s) => s?.fundamentals?.netIncomeGrowth, { mode: "max" });
  if (revG || niG) {
    const parts = [];
    if (revG) {
      parts.push(
        `pendapatan ${revG.best.symbol} tumbuh paling cepat (${formatPct(revG.best.val, { signed: true })})`
      );
    }
    if (niG) {
      parts.push(
        `laba bersih tumbuh tertinggi di ${niG.best.symbol} (${formatPct(niG.best.val, { signed: true })})`
      );
    }
    items.push({
      category: "Pertumbuhan",
      text: `${periodPrefix}, ${parts.join(", sementara ")}.`,
    });
  }

  const der = pickBest((s) => s?.fundamentals?.der, { mode: "min", positiveOnly: true });
  if (der) {
    const sameSector = new Set(stocks.map((s) => s.sector)).size === 1;
    items.push({
      category: "Beban Utang",
      text: `${der.best.symbol} punya rasio utang paling ringan (DER ${formatRatioX(der.best.val)}) dibanding ${der.last.symbol} (${formatRatioX(der.last.val)})${
        sameSector ? "." : ". Perlu diingat, karakter utang tiap sektor bisnis bisa berbeda."
      }`,
    });
  }

  const perf = pickBest((s) => s?.performance?.periodReturn, { mode: "max" });
  const vol = pickBest((s) => s?.performance?.annualizedVolatility, { mode: "min", positiveOnly: true });
  if (perf) {
    items.push({
      category: `Pergerakan ${rangeLabel}`,
      text: `Selama ${rangeLabel}, pergerakan harga terbaik ada di ${perf.best.symbol} (${formatPct(perf.best.val, { signed: true })}) dibanding ${perf.last.symbol} (${formatPct(perf.last.val, { signed: true })})${
        vol
          ? `, dengan fluktuasi harga paling tenang pada ${vol.best.symbol} (volatilitas ${formatPct(vol.best.val)}).`
          : "."
      }`,
    });
  }

  return items;
}

export const RADAR_AXES = [
  {
    key: "VAL",
    shortLabel: "Valuasi",
    label: "Valuasi",
    formula: "Dari PER & PBV. Harga saham makin murah, skor makin tinggi.",
  },
  {
    key: "PROF",
    shortLabel: "Profit",
    label: "Profitabilitas",
    formula: "Gabungan ROE, ROA, dan margin laba bersih.",
  },
  {
    key: "GRW",
    shortLabel: "Tumbuh",
    label: "Pertumbuhan",
    formula: "Dari laju pertumbuhan pendapatan dan laba bersih.",
  },
  {
    key: "SOLV",
    shortLabel: "Utang",
    label: "Beban Utang",
    formula: "Dari rasio utang (DER), disesuaikan untuk bank dan non-bank.",
  },
  {
    key: "DIV",
    shortLabel: "Dividen",
    label: "Dividen",
    formula: "Dari besarnya imbal hasil dividen (Dividend Yield).",
  },
  {
    key: "MOM",
    shortLabel: "Stabil",
    label: "Stabilitas",
    formula: "Keseimbangan imbal hasil harga dan tingkat fluktuasi tahunan.",
  },
];

const clampScore = (val) => Math.max(10, Math.min(98, Math.round(val)));

const mapLinear = (value, inMin, inMax, outMin, outMax) => {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return null;
  const v = Number(value);
  const ratio = (v - inMin) / (inMax - inMin);
  const clampedRatio = Math.max(0, Math.min(1, ratio));
  return outMin + clampedRatio * (outMax - outMin);
};

const avgValid = (arr) => {
  const valid = arr.filter((v) => v !== null && Number.isFinite(v));
  if (valid.length === 0) return null;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
};

/**
 * Sumber kalibrasi tunggal untuk skor fundamental per emiten.
 * Dipakai bersama oleh Radar 6 Pilar dan Skor Laporan Keuangan agar selalu konsisten.
 */
function computeCorePillarScores(st) {
  const f = st.fundamentals || {};
  const p = st.performance || {};
  const isFinancial = /financ|bank/i.test(`${st.sector || ""} ${st.industry || ""}`);
  const cur = f.financialCurrency || "IDR";

  const peVal = Number(f.peRatio);
  const pbvVal = Number(f.pbvRatio);
  const peScore =
    f.peRatio !== null && f.peRatio !== undefined && peVal > 0
      ? mapLinear(peVal, 5, 35, 94, 18)
      : null;
  const pbvScore =
    f.pbvRatio !== null && f.pbvRatio !== undefined && pbvVal > 0
      ? mapLinear(pbvVal, 0.7, 6.5, 94, 18)
      : null;
  const valRaw = avgValid([peScore, pbvScore]);

  const roeScore = mapLinear(f.roe, 0, 26, 15, 95);
  const roaScore = mapLinear(f.roa, 0, isFinancial ? 4.5 : 15, 20, 95);
  const npmScore = mapLinear(f.netProfitMargin, 0, 42, 15, 95);
  const profRaw = avgValid([roeScore, roaScore, npmScore]);

  const revGScore = mapLinear(f.revenueGrowth, -15, 25, 16, 95);
  const niGScore = mapLinear(f.netIncomeGrowth, -20, 30, 16, 95);
  const grwRaw = avgValid([revGScore, niGScore]);

  const derVal = Number(f.der);
  const derScore =
    f.der !== null && f.der !== undefined && Number.isFinite(derVal) && derVal >= 0
      ? isFinancial
        ? mapLinear(derVal, 2.5, 11, 92, 24)
        : mapLinear(derVal, 0.15, 2.8, 95, 18)
      : null;

  const eqToAsset =
    f.totalEquity && f.totalAssets && Number(f.totalAssets) > 0
      ? (Number(f.totalEquity) / Number(f.totalAssets)) * 100
      : null;
  const eqScore =
    eqToAsset !== null
      ? isFinancial
        ? mapLinear(eqToAsset, 7, 22, 35, 94)
        : mapLinear(eqToAsset, 20, 75, 25, 95)
      : null;
  const solvReportRaw = avgValid([derScore, eqScore]);

  const epsIdrRaw = f.epsIdr ?? f.eps;
  const epsIdrNum = epsIdrRaw !== null && epsIdrRaw !== undefined ? Number(epsIdrRaw) : null;
  const earningsQuality =
    epsIdrNum !== null && Number.isFinite(epsIdrNum)
      ? epsIdrNum > 0
        ? mapLinear(Math.log10(epsIdrNum + 1), 1, 3.2, 55, 92)
        : 18
      : null;
  const growthScaleRaw = avgValid([revGScore, niGScore, earningsQuality]);

  const divRaw =
    f.dividendYield !== null && f.dividendYield !== undefined ? Number(f.dividendYield) : null;
  const divScore =
    divRaw !== null && Number.isFinite(divRaw)
      ? divRaw <= 0
        ? 12
        : mapLinear(divRaw, 0, 8.5, 18, 96)
      : null;

  const retScore = mapLinear(p.periodReturn, -35, 35, 18, 94);
  const volScore =
    p.annualizedVolatility !== null && p.annualizedVolatility !== undefined
      ? mapLinear(p.annualizedVolatility, 15, 65, 94, 18)
      : null;
  const momRaw = avgValid([retScore, volScore]);

  return {
    f,
    p,
    cur,
    isFinancial,
    eqToAsset,
    valRaw,
    profRaw,
    grwRaw,
    derScore,
    solvReportRaw,
    growthScaleRaw,
    divScore,
    momRaw,
  };
}

/**
 * Hitung profil 6 pilar (0–100) per emiten untuk Hexagonal Radar Overview.
 * Murni berbasis data fundamental & statistik harga aktual, bukan rekomendasi beli/jual.
 */
export function computeRadarProfiles(stocks) {
  if (!Array.isArray(stocks) || stocks.length === 0) return [];

  return stocks.map((st) => {
    const core = computeCorePillarScores(st);
    const { f, p, isFinancial } = core;

    const scores = {
      VAL: core.valRaw !== null ? clampScore(core.valRaw) : 0,
      PROF: core.profRaw !== null ? clampScore(core.profRaw) : 0,
      GRW: core.grwRaw !== null ? clampScore(core.grwRaw) : 0,
      SOLV: core.derScore !== null ? clampScore(core.derScore) : 0,
      DIV: core.divScore !== null ? clampScore(core.divScore) : 0,
      MOM: core.momRaw !== null ? clampScore(core.momRaw) : 0,
    };

    const validAxisValues = Object.values(scores).filter((v) => v > 0);
    const composite =
      validAxisValues.length > 0
        ? Math.round(validAxisValues.reduce((a, b) => a + b, 0) / validAxisValues.length)
        : 0;

    return {
      symbol: st.symbol,
      companyName: st.companyName,
      scores,
      composite,
      basis: {
        VAL: `PER ${formatRatioX(f.peRatio)}, PBV ${formatRatioX(f.pbvRatio)}`,
        PROF: `ROE ${formatPct(f.roe)}, Margin ${formatPct(f.netProfitMargin)}`,
        GRW: `Rev ${formatPct(f.revenueGrowth, { signed: true })}, Laba ${formatPct(f.netIncomeGrowth, { signed: true })}`,
        SOLV: `DER ${formatRatioX(f.der)}${isFinancial ? " (skala perbankan)" : ""}`,
        DIV: `Dividend Yield ${formatPct(f.dividendYield)}`,
        MOM: `Return ${formatPct(p.periodReturn, { signed: true })}, Vol ${formatPct(p.annualizedVolatility)}`,
      },
    };
  });
}

/**
 * Menyusun rekap poin faktual tiap emiten berbasis nilai laporan perusahaan:
 * 1) Skor Laporan Keuangan (0–100) dari 4 pilar fundamental perusahaan (Valuasi, Profitabilitas, Solvabilitas, Pertumbuhan & Skala)
 * 2) Poin Peringkat Multi-Rank (Borda: Peringkat #1 = N poin, #2 = N-1 poin, ..., #N = 1 poin) agar posisi Top 2, Top 3, dst. ikut dihitung
 * 3) Distribusi peringkat (#1, #2, #3, #4) dan rincian nilai laporan per pilar
 */
export function computeComparisonScoreboard(stocks) {
  if (!Array.isArray(stocks) || stocks.length === 0) return [];

  const fundamentalMetrics = COMPARISON_METRICS.filter(
    (m) => m.group !== "price" && m.direction !== "neutral"
  );

  const statsBySymbol = new Map(
    stocks.map((s) => [
      s.symbol,
      {
        rankPoints: 0,
        maxRankPoints: 0,
        evaluatedCount: 0,
        rankCounts: { 1: 0, 2: 0, 3: 0, 4: 0 },
        top1Metrics: [],
        top2Metrics: [],
      },
    ])
  );

  // 1. Hitung Poin Peringkat Multi-Rank (Borda) lintas indikator laporan keuangan (dalam mata uang setara IDR)
  for (const metric of fundamentalMetrics) {
    const candidates = stocks
      .map((st) => {
        const raw = metric.compareExtract ? metric.compareExtract(st) : metric.extract(st);
        const val = raw === null || raw === undefined ? null : Number(raw);
        return { symbol: st.symbol, val };
      })
      .filter(({ val }) => val !== null && Number.isFinite(val) && (!metric.positiveOnly || val > 0));

    if (candidates.length < 2) continue;

    candidates.sort((a, b) => (metric.direction === "lower" ? a.val - b.val : b.val - a.val));
    const n = candidates.length;
    const cleanLabel = metric.label.replace(/\s*\(.*?\)/g, "");

    let i = 0;
    while (i < n) {
      let j = i;
      while (j + 1 < n && candidates[j + 1].val === candidates[i].val) {
        j += 1;
      }
      const rank = i + 1;
      let ptsSum = 0;
      for (let k = i; k <= j; k += 1) {
        ptsSum += n - k;
      }
      const avgPts = ptsSum / (j - i + 1);

      for (let k = i; k <= j; k += 1) {
        const entry = statsBySymbol.get(candidates[k].symbol);
        if (!entry) continue;
        entry.rankPoints += avgPts;
        entry.maxRankPoints += n;
        entry.evaluatedCount += 1;
        if (rank >= 1 && rank <= 4) {
          entry.rankCounts[rank] += 1;
        }
        if (rank === 1) entry.top1Metrics.push(cleanLabel);
        if (rank === 2) entry.top2Metrics.push(cleanLabel);
      }

      i = j + 1;
    }
  }

  // 2. Hitung Skor Laporan Perusahaan (0–100) menggunakan sumber kalibrasi tunggal
  return stocks.map((st) => {
    const core = computeCorePillarScores(st);
    const { f, cur, eqToAsset } = core;

    const pillarBreakdown = [
      {
        id: "valuation",
        label: "Valuasi",
        score: core.valRaw !== null ? clampScore(core.valRaw) : 0,
        detail: `PER ${formatRatioX(f.peRatio)}, PBV ${formatRatioX(f.pbvRatio)}`,
      },
      {
        id: "profitability",
        label: "Profitabilitas",
        score: core.profRaw !== null ? clampScore(core.profRaw) : 0,
        detail: `ROE ${formatPct(f.roe)}, ROA ${formatPct(f.roa)}, NPM ${formatPct(f.netProfitMargin)}`,
      },
      {
        id: "solvency",
        label: "Solvabilitas",
        score: core.solvReportRaw !== null ? clampScore(core.solvReportRaw) : 0,
        detail: `DER ${formatRatioX(f.der)}${eqToAsset !== null ? `, Ekuitas/Aset ${eqToAsset.toFixed(1)}%` : ""}`,
      },
      {
        id: "growthScale",
        label: "Pertumbuhan & Skala",
        score: core.growthScaleRaw !== null ? clampScore(core.growthScaleRaw) : 0,
        detail: `Rev ${formatCompactCurrency(f.revenue, cur)} (${formatPct(f.revenueGrowth, { signed: true })}), Laba ${formatCompactCurrency(f.netIncome, cur)} (${formatPct(f.netIncomeGrowth, { signed: true })})`,
      },
    ];

    const validPillars = pillarBreakdown.filter((p) => p.score > 0);
    const reportScore =
      validPillars.length > 0
        ? Math.round(validPillars.reduce((acc, p) => acc + p.score, 0) / validPillars.length)
        : 0;

    const sortedPillars = [...validPillars].sort((a, b) => b.score - a.score);
    const rankStats = statsBySymbol.get(st.symbol);
    const rankPointsRounded = Number((rankStats?.rankPoints || 0).toFixed(1));
    const maxRankPoints = rankStats?.maxRankPoints || 0;
    const rankScorePct =
      maxRankPoints > 0 ? Math.round(((rankStats?.rankPoints || 0) / maxRankPoints) * 100) : 0;

    return {
      symbol: st.symbol,
      financialPeriod: f.financialPeriod || "FY Audit",
      reportScore,
      rankPoints: rankPointsRounded,
      maxRankPoints,
      rankScorePct,
      evaluatedCount: rankStats?.evaluatedCount || 0,
      rankCounts: rankStats?.rankCounts || { 1: 0, 2: 0, 3: 0, 4: 0 },
      top1Metrics: rankStats?.top1Metrics || [],
      top2Metrics: rankStats?.top2Metrics || [],
      pillarBreakdown,
      topPillars: sortedPillars.slice(0, 2),
    };
  });
}

const PERIOD_REPORT_FIELDS = [
  "revenue",
  "revenueIdr",
  "netIncome",
  "netIncomeIdr",
  "totalAssets",
  "totalAssetsIdr",
  "totalEquity",
  "totalEquityIdr",
  "totalLiabilities",
  "totalLiabilitiesIdr",
  "cashEquivalents",
  "cashEquivalentsIdr",
  "roe",
  "roa",
  "netProfitMargin",
  "der",
  "eps",
  "epsIdr",
  "revenueGrowth",
  "netIncomeGrowth",
];

/**
 * Terapkan periode laporan keuangan terpilih (TTM / FY2025 / FY2024 / Q3 2026 / dst.)
 * ke setiap emiten secara non-destruktif.
 * Jika suatu emiten belum memiliki laporan untuk periode tertentu, angka laporan
 * diset null (tampil "-") agar tidak mencampur data lintas tahun/kuartal.
 */
export function applyFinancialPeriod(stocks, periodKey) {
  if (!Array.isArray(stocks) || stocks.length === 0) return [];
  if (!periodKey || periodKey === "LATEST") return stocks;

  return stocks.map((st) => {
    const snap = st.financialPeriods?.[periodKey];
    const baseFund = st.fundamentals || {};

    if (!snap) {
      const hasAnyPeriods = st.financialPeriods && Object.keys(st.financialPeriods).length > 0;
      if (!hasAnyPeriods) return st;

      const cleared = {
        ...baseFund,
        financialPeriod: `${periodKey} (Belum tersedia)`,
        periodType: null,
      };
      for (const field of PERIOD_REPORT_FIELDS) {
        cleared[field] = null;
      }
      return { ...st, fundamentals: cleared };
    }

    const merged = {
      ...baseFund,
      financialPeriod: snap.label || periodKey,
      periodType: snap.periodType || null,
    };
    for (const field of PERIOD_REPORT_FIELDS) {
      merged[field] = snap[field] ?? null;
    }

    return { ...st, fundamentals: merged };
  });
}
