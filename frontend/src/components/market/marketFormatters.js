export const MARKET_PERIOD_OPTIONS = [
  { id: "1d", label: "1H" },
  { id: "1w", label: "5H" },
  { id: "1m", label: "1B" },
  { id: "3m", label: "3B" },
  { id: "6m", label: "6B" },
  { id: "1y", label: "1T" },
];

export const DOMESTIC_INDEX_OPTIONS = [
  { id: "IHSG", label: "IHSG", subtitle: "Indeks Harga Saham Gabungan" },
  { id: "IDX80", label: "IDX80", subtitle: "80 Saham Terlikuid BEI" },
];

export const MACRO_FOCUS_PRESETS = [
  "Dampak komoditas energi dan emas ke emiten IDX hari ini",
  "Pengaruh bursa Wall Street & Asia terhadap arah IHSG",
  "Rotasi sektor IDX80 yang paling aktif hari ini",
];

const isFiniteNum = (val) =>
  val !== null && val !== undefined && val !== "" && Number.isFinite(Number(val));

export function formatMarketNumber(val, decimals = 2) {
  if (!isFiniteNum(val)) return "-";
  return Number(val).toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatSignedPoints(val, decimals = 2) {
  if (!isFiniteNum(val)) return "-";
  const num = Number(val);
  const sign = num > 0 ? "+" : "";
  return `${sign}${num.toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function formatSignedPct(val, decimals = 2) {
  if (!isFiniteNum(val)) return "0,00%";
  const num = Number(val);
  const sign = num > 0 ? "+" : "";
  return `${sign}${num.toLocaleString("id-ID", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function formatIdrStockPrice(val) {
  if (!isFiniteNum(val)) return "-";
  return `Rp ${Math.round(Number(val)).toLocaleString("id-ID")}`;
}

export function formatCompactIdr(val) {
  if (!isFiniteNum(val) || Number(val) <= 0) return "-";
  const num = Number(val);
  if (num >= 1e12) {
    return `Rp ${(num / 1e12).toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} T`;
  }
  if (num >= 1e9) {
    return `Rp ${(num / 1e9).toLocaleString("id-ID", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} M`;
  }
  if (num >= 1e6) {
    return `Rp ${(num / 1e6).toLocaleString("id-ID", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} Jt`;
  }
  return `Rp ${Math.round(num).toLocaleString("id-ID")}`;
}

export function formatCompactShares(val) {
  if (!isFiniteNum(val) || Number(val) <= 0) return "-";
  const num = Number(val);
  if (num >= 1e9) {
    return `${(num / 1e9).toLocaleString("id-ID", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })} M lbr`;
  }
  if (num >= 1e6) {
    return `${(num / 1e6).toLocaleString("id-ID", {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    })} Jt lbr`;
  }
  return `${Math.round(num).toLocaleString("id-ID")} lbr`;
}

export function formatRelativeTimeId(isoString) {
  if (!isoString) return "-";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "-";
  const diffMin = Math.floor((Date.now() - d.getTime()) / 60000);
  if (diffMin < 1) return "Baru saja";
  if (diffMin < 60) return `${diffMin} mnt lalu`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} jam lalu`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return "Kemarin";
  if (diffDay < 7) return `${diffDay} hari lalu`;
  return d.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

export function formatWibTime(isoString) {
  if (!isoString) return "-";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return "-";
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}.${mm} WIB`;
}

/**
 * Menentukan kelas warna perubahan finansial sesuai standar Investpedia.
 * Jika invertPolarity=true (contoh USD/IDR naik = Rupiah melemah), warna dibalik secara semantik.
 */
export function getDeltaTone(changeVal, { invertPolarity = false } = {}) {
  const num = isFiniteNum(changeVal) ? Number(changeVal) : 0;
  const effective = invertPolarity ? -num : num;

  if (effective > 0.0001) {
    return {
      text: "text-emerald-600 dark:text-[#34d399]",
      pill: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-[#062c19] dark:text-[#34d399] dark:border-[#0e4429]",
      stroke: "#10b981",
    };
  }
  if (effective < -0.0001) {
    return {
      text: "text-rose-600 dark:text-[#f87171]",
      pill: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-[#2a0e12] dark:text-[#f87171] dark:border-[#4c151c]",
      stroke: "#ef4444",
    };
  }
  return {
    text: "text-slate-500 dark:text-slate-400",
    pill: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-white/[0.06] dark:text-slate-300 dark:border-white/[0.08]",
    stroke: "#94a3b8",
  };
}

/**
 * Pil sentimen pucat tanpa garis tepi: teks gelap sewarna di atas tint tipis.
 * Netral memakai abu-abu, bukan kuning, karena netral bukan peringatan.
 */
export function getSentimentBadgeClass(sentimentCode = "NEUTRAL") {
  const code = String(sentimentCode || "").toUpperCase();
  if (code === "POSITIVE" || code.includes("POS")) {
    return "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300";
  }
  if (code === "NEGATIVE" || code.includes("NEG")) {
    return "bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300";
  }
  return "bg-slate-100 text-slate-700 dark:bg-white/[0.08] dark:text-slate-300";
}

export function getSentimentLabelId(sentiment = "neutral") {
  const s = String(sentiment || "").toLowerCase();
  if (s.includes("pos")) return "Positif";
  if (s.includes("neg")) return "Negatif";
  return "Netral";
}

/**
 * Warna teks & bar untuk zona Fear & Greed / Sentimen Berita (skala 0-100):
 * 0-24 Extreme Fear / Sangat negatif | 25-44 Bearish / Fear / Negatif
 * 45-55 Netral | 56-74 Greed / Positif | 75-100 Extreme Greed / Sangat positif
 */
export function getRegimeTone(regime = "Netral", score = null) {
  const num = isFiniteNum(score) ? Number(score) : null;
  const r = String(regime || "").toLowerCase();

  if (
    (num !== null && num >= 56) ||
    r.includes("greed") ||
    r.includes("bull") ||
    r.includes("positif")
  ) {
    return {
      text: "text-emerald-700 dark:text-emerald-300",
      badge: "bg-emerald-50 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300",
      bar: "bg-emerald-500 dark:bg-emerald-400",
    };
  }
  if (
    (num !== null && num <= 44) ||
    r.includes("fear") ||
    r.includes("bear") ||
    r.includes("negatif")
  ) {
    return {
      text: "text-rose-700 dark:text-rose-300",
      badge: "bg-rose-50 text-rose-800 dark:bg-rose-500/15 dark:text-rose-300",
      bar: "bg-rose-500 dark:bg-rose-400",
    };
  }
  return {
    text: "text-slate-700 dark:text-slate-300",
    badge: "bg-slate-100 text-slate-700 dark:bg-white/[0.08] dark:text-slate-300",
    bar: "bg-amber-500 dark:bg-amber-400",
  };
}
