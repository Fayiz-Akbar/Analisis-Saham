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
    direction: "lower",
    positiveOnly: true,
    note: "Perbandingan harga saham terhadap laba per saham; nilai positif yang lebih rendah umumnya menandakan valuasi relatif lebih murah.",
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
    note: "Perbandingan harga saham terhadap nilai buku ekuitas per saham untuk menilai seberapa mahal pasar menghargai aset bersih perusahaan.",
    extract: (s) => s?.fundamentals?.pbvRatio ?? null,
    format: (v) => formatRatioX(v),
    barMetric: true,
  },
  {
    id: "eps",
    label: "EPS (Laba per Saham)",
    group: "valuation",
    direction: "higher",
    note: "Besarnya laba bersih perusahaan yang dialokasikan untuk setiap lembar saham beredar.",
    extract: (s) => s?.fundamentals?.eps ?? null,
    format: (v, s) => formatEps(v, s?.fundamentals?.financialCurrency),
  },

  // Profitabilitas
  {
    id: "roe",
    label: "Return on Equity (ROE)",
    group: "profitability",
    direction: "higher",
    note: "Mengukur seberapa efektif perusahaan menghasilkan laba bersih dari modal sendiri (ekuitas) pemegang saham.",
    extract: (s) => s?.fundamentals?.roe ?? null,
    format: (v) => formatPct(v),
    barMetric: true,
  },
  {
    id: "roa",
    label: "Return on Assets (ROA)",
    group: "profitability",
    direction: "higher",
    note: "Mengukur efisiensi perusahaan dalam memanfaatkan seluruh asetnya untuk menghasilkan laba bersih.",
    extract: (s) => s?.fundamentals?.roa ?? null,
    format: (v) => formatPct(v),
    barMetric: true,
  },
  {
    id: "netProfitMargin",
    label: "Net Profit Margin",
    group: "profitability",
    direction: "higher",
    note: "Persentase laba bersih yang berhasil dipertahankan perusahaan dari setiap rupiah pendapatan.",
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

export const GROUPED_BAR_GROUPS = [
  {
    id: "valuation",
    label: "Valuasi (x)",
    unit: "x",
    note: "Perbandingan PER dan PBV berdampingan — nilai positif lebih rendah menandakan valuasi relatif lebih murah.",
    metrics: [
      { key: "PER", extract: (s) => s?.fundamentals?.peRatio ?? null },
      { key: "PBV", extract: (s) => s?.fundamentals?.pbvRatio ?? null },
    ],
  },
  {
    id: "profitability",
    label: "Profitabilitas (%)",
    unit: "%",
    note: "Perbandingan ROE, ROA, dan Net Margin berdampingan untuk melihat efisiensi cetak laba antaremiten.",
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
    note: "Perbandingan laju pertumbuhan pendapatan dan laba bersih tahunan (YoY).",
    metrics: [
      { key: "Rev. Growth", extract: (s) => s?.fundamentals?.revenueGrowth ?? null },
      { key: "Laba Growth", extract: (s) => s?.fundamentals?.netIncomeGrowth ?? null },
    ],
  },
];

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

export const RADAR_AXES = [
  {
    key: "VAL",
    label: "Valuasi",
    formula: "Berdasarkan efisiensi PER & PBV terhadap kisaran wajar BEI (lebih rendah bernilai lebih tinggi).",
  },
  {
    key: "PROF",
    label: "Profitabilitas",
    formula: "Gabungan skor ROE, ROA, dan Net Profit Margin laporan tahunan terbaru.",
  },
  {
    key: "GRW",
    label: "Pertumbuhan",
    formula: "Berdasarkan pertumbuhan pendapatan (Revenue YoY) dan laba bersih (Net Income YoY).",
  },
  {
    key: "SOLV",
    label: "Solvabilitas",
    formula: "Berdasarkan Debt to Equity Ratio (dikalibrasi khusus sektor perbankan vs non-bank).",
  },
  {
    key: "DIV",
    label: "Dividen",
    formula: "Berdasarkan Dividend Yield tahunan terhadap harga pasar terkini.",
  },
  {
    key: "MOM",
    label: "Stabilitas",
    formula: "Keseimbangan antara return periode aktif dan ketahanan terhadap volatilitas tahunan.",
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
 * Hitung profil 6 pilar (0–100) per emiten untuk Hexagonal Radar Overview.
 * Murni berbasis data fundamental & statistik harga aktual, bukan rekomendasi beli/jual.
 */
export function computeRadarProfiles(stocks) {
  if (!Array.isArray(stocks) || stocks.length === 0) return [];

  return stocks.map((st) => {
    const f = st.fundamentals || {};
    const p = st.performance || {};
    const isFinancial = /financ|bank/i.test(`${st.sector || ""} ${st.industry || ""}`);

    // 1. VAL — PER & PBV (semakin rendah > 0, skor semakin tinggi)
    const peVal = Number(f.peRatio);
    const pbvVal = Number(f.pbvRatio);
    const peScore = f.peRatio !== null && f.peRatio !== undefined && peVal > 0
      ? mapLinear(peVal, 5, 35, 94, 18)
      : null;
    const pbvScore = f.pbvRatio !== null && f.pbvRatio !== undefined && pbvVal > 0
      ? mapLinear(pbvVal, 0.7, 6.5, 94, 18)
      : null;
    const valScore = avgValid([peScore, pbvScore]);

    // 2. PROF — ROE, Net Profit Margin, ROA
    const roeScore = mapLinear(f.roe, 0, 26, 15, 95);
    const npmScore = mapLinear(f.netProfitMargin, 0, 42, 15, 95);
    const roaScore = mapLinear(f.roa, 0, isFinancial ? 4.5 : 15, 20, 95);
    const profScore = avgValid([roeScore, npmScore, roaScore]);

    // 3. GRW — Revenue Growth & Net Income Growth
    const revScore = mapLinear(f.revenueGrowth, -15, 25, 16, 95);
    const niScore = mapLinear(f.netIncomeGrowth, -20, 30, 16, 95);
    const grwScore = avgValid([revScore, niScore]);

    // 4. SOLV — DER (dikalibrasi khusus bank vs non-bank)
    const derVal = Number(f.der);
    const solvScore =
      f.der !== null && f.der !== undefined && Number.isFinite(derVal) && derVal >= 0
        ? isFinancial
          ? mapLinear(derVal, 2.5, 11, 92, 24)
          : mapLinear(derVal, 0.15, 2.8, 95, 18)
        : null;

    // 5. DIV — Dividend Yield
    const divRaw = f.dividendYield !== null && f.dividendYield !== undefined ? Number(f.dividendYield) : null;
    const divScore = divRaw !== null && Number.isFinite(divRaw)
      ? divRaw <= 0
        ? 12
        : mapLinear(divRaw, 0, 8.5, 18, 96)
      : null;

    // 6. MOM — Return Periode & Stabilitas Volatilitas
    const retScore = mapLinear(p.periodReturn, -35, 35, 18, 94);
    const volScore =
      p.annualizedVolatility !== null && p.annualizedVolatility !== undefined
        ? mapLinear(p.annualizedVolatility, 15, 65, 94, 18)
        : null;
    const momScore = avgValid([retScore, volScore]);

    const scores = {
      VAL: valScore !== null ? clampScore(valScore) : 0,
      PROF: profScore !== null ? clampScore(profScore) : 0,
      GRW: grwScore !== null ? clampScore(grwScore) : 0,
      SOLV: solvScore !== null ? clampScore(solvScore) : 0,
      DIV: divScore !== null ? clampScore(divScore) : 0,
      MOM: momScore !== null ? clampScore(momScore) : 0,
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
