/**
 * Formatter finansial standar Indonesia untuk modul Watchlist.
 */

export const formatPriceIDR = (price) => {
  if (price === null || price === undefined || Number.isNaN(Number(price))) {
    return "Rp -";
  }
  return `Rp ${Number(price).toLocaleString("id-ID")}`;
};

export const formatChangeIDR = (change) => {
  if (change === null || change === undefined || Number.isNaN(Number(change))) {
    return null;
  }
  const num = Number(change);
  const sign = num > 0 ? "+" : num < 0 ? "-" : "";
  return `${sign}Rp ${Math.abs(num).toLocaleString("id-ID")}`;
};

export const formatPercentage = (percentage) => {
  if (
    percentage === null ||
    percentage === undefined ||
    Number.isNaN(Number(percentage))
  ) {
    return "0,00%";
  }
  const num = Number(percentage);
  const sign = num > 0 ? "+" : "";
  return `${sign}${num.toFixed(2).replace(".", ",")}%`;
};

export const formatRatioMultiple = (val) => {
  if (val === null || val === undefined || Number.isNaN(Number(val))) {
    return "-";
  }
  const num = Number(val);
  if (!Number.isFinite(num)) return "-";
  return `${num.toFixed(2).replace(".", ",")}x`;
};

export const formatMarketCapIDR = (marketCap) => {
  if (
    marketCap === null ||
    marketCap === undefined ||
    Number.isNaN(Number(marketCap)) ||
    Number(marketCap) <= 0
  ) {
    return "-";
  }
  const num = Number(marketCap);
  if (num >= 1e12) return `Rp ${(num / 1e12).toFixed(2).replace(".", ",")} T`;
  if (num >= 1e9) return `Rp ${(num / 1e9).toFixed(1).replace(".", ",")} M`;
  return `Rp ${num.toLocaleString("id-ID")}`;
};

export const formatVolumeShares = (volume) => {
  if (
    volume === null ||
    volume === undefined ||
    Number.isNaN(Number(volume)) ||
    Number(volume) <= 0
  ) {
    return "-";
  }
  const num = Number(volume);
  if (num >= 1e9) return `${(num / 1e9).toFixed(2).replace(".", ",")} M Lbr`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2).replace(".", ",")} Jt Lbr`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(1).replace(".", ",")} Rb Lbr`;
  return `${num.toLocaleString("id-ID")} Lbr`;
};

export const formatCandleTime = (time) => {
  if (!time) return "";
  try {
    const d = new Date(time * 1000);
    return (
      d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) +
      " WIB"
    );
  } catch {
    return "";
  }
};
