export const SERIES_PALETTE = [
  { light: "#0f172a", dark: "#f8fafc", barClass: "bg-slate-900 dark:bg-white" },
  { light: "#2563eb", dark: "#60a5fa", barClass: "bg-blue-600 dark:bg-blue-400" },
  { light: "#d97706", dark: "#fbbf24", barClass: "bg-amber-600 dark:bg-amber-400" },
  { light: "#059669", dark: "#34d399", barClass: "bg-emerald-600 dark:bg-emerald-400" },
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
  { id: "all", label: "Semua" },
  { id: "price", label: "Harga & Pasar" },
  { id: "valuation", label: "Valuasi" },
  { id: "profitability", label: "Profitabilitas" },
  { id: "growth", label: "Pertumbuhan" },
  { id: "financial", label: "Keuangan" },
  { id: "leverage", label: "Solvabilitas" },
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
    direction: "neutral",
    note: "Harga pasar terakhir BEI",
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
  },

  // Valuasi
  {
    id: "peRatio",
    label: "P/E Ratio (PER)",
    group: "valuation",
    direction: "lower",
    positiveOnly: true,
    note: "Lebih rendah (> 0) cenderung lebih murah relatif terhadap laba",
    extract: (s) => s?.fundamentals?.peRatio ?? null,
    format: (v) => formatRatioX(v),
    barMetric: true,
  },
  {
    id: "pbvRatio",
    label: "Price to Book (PBV)",
    group: "valuation",
    direction: "lower",
    positiveOnly: true,
    note: "Rasio harga terhadap nilai buku ekuitas",
    extract: (s) => s?.fundamentals?.pbvRatio ?? null,
    format: (v) => formatRatioX(v),
    barMetric: true,
  },
  {
    id: "eps",
    label: "EPS (Laba per Saham)",
    group: "valuation",
    direction: "higher",
    note: "Laba bersih per lembar saham",
    extract: (s) => s?.fundamentals?.eps ?? null,
    format: (v, s) => formatEps(v, s?.fundamentals?.financialCurrency),
  },

  // Profitabilitas
  {
    id: "roe",
    label: "Return on Equity (ROE)",
    group: "profitability",
    direction: "higher",
    note: "Efisiensi menghasilkan laba dari modal ekuitas",
    extract: (s) => s?.fundamentals?.roe ?? null,
    format: (v) => formatPct(v),
    barMetric: true,
  },
  {
    id: "roa",
    label: "Return on Assets (ROA)",
    group: "profitability",
    direction: "higher",
    note: "Efisiensi pemanfaatan total aset perusahaan",
    extract: (s) => s?.fundamentals?.roa ?? null,
    format: (v) => formatPct(v),
    barMetric: true,
  },
  {
    id: "netProfitMargin",
    label: "Net Profit Margin",
    group: "profitability",
    direction: "higher",
    note: "Persentase laba bersih dari total pendapatan",
    extract: (s) => s?.fundamentals?.netProfitMargin ?? null,
    format: (v) => formatPct(v),
    barMetric: true,
  },

  // Pertumbuhan
  {
    id: "revenueGrowth",
    label: "Pertumbuhan Pendapatan (YoY)",
    group: "growth",
    direction: "higher",
    note: "Laju pertumbuhan pendapatan tahunan",
    extract: (s) => s?.fundamentals?.revenueGrowth ?? null,
    format: (v) => formatPct(v, { signed: true }),
    isSignedDelta: true,
    barMetric: true,
  },
  {
    id: "netIncomeGrowth",
    label: "Pertumbuhan Laba Bersih (YoY)",
    group: "growth",
    direction: "higher",
    note: "Laju pertumbuhan laba bersih tahunan",
    extract: (s) => s?.fundamentals?.netIncomeGrowth ?? null,
    format: (v) => formatPct(v, { signed: true }),
    isSignedDelta: true,
  },

  // Laporan Keuangan
  {
    id: "revenue",
    label: "Pendapatan (Revenue)",
    group: "financial",
    direction: "higher",
    note: "Total pendapatan periode audit terbaru",
    extract: (s) => s?.fundamentals?.revenue ?? null,
    format: (v, s) => formatCompactCurrency(v, s?.fundamentals?.financialCurrency),
  },
  {
    id: "netIncome",
    label: "Laba Bersih (Net Income)",
    group: "financial",
    direction: "higher",
    note: "Total laba bersih tahunan terbaru",
    extract: (s) => s?.fundamentals?.netIncome ?? null,
    format: (v, s) => formatCompactCurrency(v, s?.fundamentals?.financialCurrency),
  },
  {
    id: "totalAssets",
    label: "Total Aset",
    group: "financial",
    direction: "neutral",
    note: "Total aset konsolidasian",
    extract: (s) => s?.fundamentals?.totalAssets ?? null,
    format: (v, s) => formatCompactCurrency(v, s?.fundamentals?.financialCurrency),
  },
  {
    id: "totalEquity",
    label: "Total Ekuitas",
    group: "financial",
    direction: "neutral",
    note: "Nilai buku ekuitas pemegang saham",
    extract: (s) => s?.fundamentals?.totalEquity ?? null,
    format: (v, s) => formatCompactCurrency(v, s?.fundamentals?.financialCurrency),
  },
  {
    id: "cashEquivalents",
    label: "Kas & Setara Kas",
    group: "financial",
    direction: "higher",
    note: "Likuiditas kas perusahaan",
    extract: (s) => s?.fundamentals?.cashEquivalents ?? null,
    format: (v, s) => formatCompactCurrency(v, s?.fundamentals?.financialCurrency),
  },

  // Solvabilitas
  {
    id: "der",
    label: "Debt to Equity (DER)",
    group: "leverage",
    direction: "lower",
    positiveOnly: true,
    note: "Beban utang terhadap ekuitas (sektor bank umumnya lebih tinggi)",
    extract: (s) => s?.fundamentals?.der ?? null,
    format: (v) => formatRatioX(v),
    barMetric: true,
  },
  {
    id: "totalLiabilities",
    label: "Total Liabilitas",
    group: "leverage",
    direction: "neutral",
    note: "Total kewajiban perusahaan",
    extract: (s) => s?.fundamentals?.totalLiabilities ?? null,
    format: (v, s) => formatCompactCurrency(v, s?.fundamentals?.financialCurrency),
  },

  // Dividen
  {
    id: "dividendYield",
    label: "Dividend Yield",
    group: "dividend",
    direction: "higher",
    note: "Imbal hasil dividen tahunan terhadap harga saham",
    extract: (s) => s?.fundamentals?.dividendYield ?? null,
    format: (v) => formatPct(v),
    barMetric: true,
  },
];

export const BAR_METRICS = COMPARISON_METRICS.filter((m) => m.barMetric);

export function getMetricLeader(stocks, metric) {
  if (!Array.isArray(stocks) || stocks.length < 2 || !metric || metric.direction === "neutral") {
    return null;
  }

  const candidates = stocks
    .map((stock) => {
      const raw = metric.extract(stock);
      const val = raw === null || raw === undefined ? null : Number(raw);
      return { symbol: stock.symbol, val };
    })
    .filter(({ val }) => val !== null && Number.isFinite(val) && (!metric.positiveOnly || val > 0));

  if (candidates.length < 2) return null;

  candidates.sort((a, b) => (metric.direction === "lower" ? a.val - b.val : b.val - a.val));
  if (candidates[0].val === candidates[1].val) return null;
  return candidates[0].symbol;
}

export function buildGroundedInsights(stocks, rangeLabel = "1Y") {
  if (!Array.isArray(stocks) || stocks.length < 2) return [];
  const items = [];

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
      category: "Valuasi",
      text: `${pe.best.symbol} tercatat memiliki PER terendah (${formatRatioX(pe.best.val)}) dibandingkan ${pe.last.symbol} (${formatRatioX(pe.last.val)})${
        pbv ? `, sementara PBV terendah berada pada ${pbv.best.symbol} (${formatRatioX(pbv.best.val)}).` : "."
      }`,
    });
  }

  const roe = pickBest((s) => s?.fundamentals?.roe, { mode: "max" });
  const npm = pickBest((s) => s?.fundamentals?.netProfitMargin, { mode: "max" });
  if (roe) {
    items.push({
      category: "Profitabilitas",
      text: `${roe.best.symbol} mencatat ROE tertinggi (${formatPct(roe.best.val)}) dibanding ${roe.last.symbol} (${formatPct(roe.last.val)})${
        npm ? `, dengan Net Profit Margin tertinggi pada ${npm.best.symbol} (${formatPct(npm.best.val)}).` : "."
      }`,
    });
  }

  const revG = pickBest((s) => s?.fundamentals?.revenueGrowth, { mode: "max" });
  const niG = pickBest((s) => s?.fundamentals?.netIncomeGrowth, { mode: "max" });
  if (revG || niG) {
    const parts = [];
    if (revG) parts.push(`pertumbuhan pendapatan tertinggi dipegang ${revG.best.symbol} (${formatPct(revG.best.val, { signed: true })})`);
    if (niG) parts.push(`pertumbuhan laba bersih tertinggi pada ${niG.best.symbol} (${formatPct(niG.best.val, { signed: true })})`);
    items.push({
      category: "Pertumbuhan",
      text: `Berdasarkan laporan tahunan terbaru, ${parts.join(" dan ")}.`,
    });
  }

  const der = pickBest((s) => s?.fundamentals?.der, { mode: "min", positiveOnly: true });
  if (der) {
    const sameSector = new Set(stocks.map((s) => s.sector)).size === 1;
    items.push({
      category: "Solvabilitas",
      text: `${der.best.symbol} memiliki rasio utang terhadap ekuitas (DER) paling konservatif (${formatRatioX(der.best.val)}) dibanding ${der.last.symbol} (${formatRatioX(der.last.val)})${
        sameSector ? "." : ". Perhatikan perbedaan sektor saat membandingkan struktur modal."
      }`,
    });
  }

  const perf = pickBest((s) => s?.performance?.periodReturn, { mode: "max" });
  const vol = pickBest((s) => s?.performance?.annualizedVolatility, { mode: "min", positiveOnly: true });
  if (perf) {
    items.push({
      category: `Performa ${rangeLabel}`,
      text: `Dalam rentang ${rangeLabel}, ${perf.best.symbol} membukukan return relatif tertinggi (${formatPct(perf.best.val, { signed: true })}) dibanding ${perf.last.symbol} (${formatPct(perf.last.val, { signed: true })})${
        vol ? `, sedangkan volatilitas tahunan paling rendah dicatat ${vol.best.symbol} (${formatPct(vol.best.val)}).` : "."
      }`,
    });
  }

  return items;
}
