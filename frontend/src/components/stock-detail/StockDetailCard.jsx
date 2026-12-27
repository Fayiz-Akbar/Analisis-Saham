import React, { useState, useEffect, useCallback, useMemo } from "react";
import { ArrowRightLeft, GitCompareArrows, HelpCircle, Star } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";
import { useWatchlist } from "@/lib/watchlist";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import VirtualTradingModal from "../virtual-trading/VirtualTradingModal";
import TradingViewChart from "./TradingViewChart";
import CompanyProfileSection from "./CompanyProfileSection";
import FundamentalPillars from "./FundamentalPillars";
import FinancialStatementsTable from "./FinancialStatementsTable";
import FundamentalGlossary from "./FundamentalGlossary";
import CompanyNewsSection from "./CompanyNewsSection";
import StockPeerComparisonSection from "./StockPeerComparisonSection";

const MARKET_TERM_TIPS = {
  previousClose: "Harga penutupan saham pada hari bursa sebelumnya sebagai acuan perhitungan perubahan hari ini.",
  open: "Harga transaksi pertama yang terbentuk saat bursa dibuka pada sesi perdagangan hari ini.",
  bid: "Harga penawaran beli tertinggi yang saat ini diajukan pembeli di pasar beserta jumlah lot/lembarnya.",
  ask: "Harga penawaran jual terendah yang saat ini ditawarkan penjual di pasar beserta jumlah lot/lembarnya.",
  daysRange: "Rentang harga terendah hingga tertinggi yang terjadi selama sesi perdagangan hari ini.",
  week52Range: "Rentang harga terendah hingga tertinggi saham dalam 52 minggu (1 tahun) terakhir.",
  volume: "Total jumlah lembar saham yang diperdagangkan selama sesi perdagangan berlangsung.",
  avgVolume: "Rata-rata jumlah lembar saham yang diperdagangkan per hari sebagai ukuran likuiditas.",
  marketCap: "Kapitalisasi pasar: nilai total perusahaan di bursa (Harga Saham x Total Saham Beredar).",
  beta: "Ukuran sensitivitas gerak harga saham terhadap pasar (IHSG). Beta > 1 berarti lebih fluktuatif dari pasar.",
  peRatio: "Price-to-Earnings Ratio (12 bulan terakhir): perbandingan harga saham terhadap laba bersih per lembar.",
  eps: "Earnings Per Share (12 bulan terakhir): porsi laba bersih perusahaan untuk setiap 1 lembar saham.",
  earningsDate: "Perkiraan tanggal rilis laporan keuangan kuartalan/tahunan perusahaan berikutnya.",
  forwardDiv: "Perkiraan dividen tunai per lembar setahun ke depan dan persentase imbal hasilnya terhadap harga kini.",
  exDivDate: "Tanggal batas pembelian: investor yang membeli mulai tanggal ini tidak berhak atas dividen periode berjalan.",
  targetEst: "Rata-rata estimasi harga wajar 1 tahun ke depan dari konsensus analis (bersifat referensi, bukan kepastian).",
};

function MarketTermLabel({ label, tipKey }) {
  const tip = MARKET_TERM_TIPS[tipKey];
  if (!tip) {
    return <span className="text-slate-500 dark:text-slate-400">{label}</span>;
  }
  return (
    <span className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-400 min-w-0">
      <span className="truncate">{label}</span>
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={`Penjelasan ${label}`}
            className="inline-flex items-center justify-center w-5 h-5 -my-1 rounded text-slate-400 hover:text-slate-800 dark:text-slate-500 dark:hover:text-slate-200 transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-400"
          >
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          side="top"
          className="w-64 p-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#141720] text-xs leading-relaxed text-slate-700 dark:text-slate-200 shadow-lg"
        >
          <p className="font-semibold text-slate-950 dark:text-white mb-1">{label}</p>
          <p>{tip}</p>
        </PopoverContent>
      </Popover>
    </span>
  );
}

export default function StockDetailCard({
  stockData,
  candles,
  range,
  onRangeChange,
  subTab,
  onSubTabChange,
  onCompareStocks,
  onSelectStock,
  isDarkMode,
  isLoading,
  error,
  onRetry,
}) {
  const [localSubTab, setLocalSubTab] = useState(subTab || "pillars");
  const activeSubTab = subTab !== undefined ? subTab : localSubTab;
  const setActiveSubTab = (next) => {
    setLocalSubTab(next);
    if (onSubTabChange) onSubTabChange(next);
  };
  const [fundamentalData, setFundamentalData] = useState(null);
  const [financialHistory, setFinancialHistory] = useState(null);
  const [selectedPillarPeriod, setSelectedPillarPeriod] = useState(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [historyError, setHistoryError] = useState(null);
  const [virtualTradeOpen, setVirtualTradeOpen] = useState(false);

  const { watchlistSymbols, toggleWatchlist } = useWatchlist();

  const fetchFinancialHistory = useCallback((sym, signalObj = { active: true }) => {
    if (!sym) return;
    setIsLoadingHistory(true);
    setHistoryError(null);

    fetch(`${API_BASE_URL}/api/stocks/${sym}/financial-history`)
      .then((res) => res.json())
      .then((json) => {
        if (!signalObj.active) return;
        if (!json.success || !json.data) {
          setHistoryError(json.message || "Gagal memuat riwayat laporan keuangan.");
          return;
        }

        setFinancialHistory(json.data);
        const annual = json.data.annual;
        if (!Array.isArray(annual) || annual.length === 0) return;

        const audit = annual[annual.length - 1];
        const auditIdx = annual.length - 1;
        const prevAudit = auditIdx > 0 ? annual[auditIdx - 1] : null;

        let revGrowth = null;
        let netGrowth = null;
        if (prevAudit?.revenue && audit?.revenue) {
          revGrowth = Number(
            (((audit.revenue - prevAudit.revenue) / Math.abs(prevAudit.revenue)) * 100).toFixed(1)
          );
        }
        if (prevAudit?.netIncome && audit?.netIncome) {
          netGrowth = Number(
            (((audit.netIncome - prevAudit.netIncome) / Math.abs(prevAudit.netIncome)) * 100).toFixed(1)
          );
        }

        const stats = json.data.keyStatistics || {};

        setFundamentalData((prev) => ({
          ...(prev || {}),
          ...stats,
          revenue: audit.revenue,
          netIncome: audit.netIncome,
          totalAssets: audit.totalAssets,
          totalEquity: audit.totalEquity,
          totalLiabilities: audit.totalLiabilities,
          cashEquivalents: audit.cashEquivalents,
          netProfitMargin: audit.netProfitMargin,
          roe: audit.roe,
          roa: audit.roa ?? stats.roa ?? prev?.roa ?? null,
          der: audit.der,
          eps: audit.eps !== null && audit.eps !== undefined ? audit.eps : stats.eps,
          epsTtm: json.data.ttm?.eps ?? stats.eps ?? prev?.epsTtm ?? null,
          epsTtmIdr: json.data.ttm?.epsIdr ?? stats.epsIdr ?? prev?.epsTtmIdr ?? null,
          revenueGrowth: revGrowth !== null ? revGrowth : prev?.revenueGrowth,
          netIncomeGrowth: netGrowth !== null ? netGrowth : prev?.netIncomeGrowth,
          financialPeriod: `${audit.period} Audit (Konsolidasian)`,
        }));
      })
      .catch((err) => {
        if (!signalObj.active) return;
        console.warn("Gagal sync financial-history di StockDetailCard:", err);
        setHistoryError("Tidak dapat terhubung ke layanan laporan keuangan.");
      })
      .finally(() => {
        if (signalObj.active) setIsLoadingHistory(false);
      });
  }, []);

  // Sync tunggal data fundamental & histori laporan keuangan resmi
  useEffect(() => {
    if (stockData?.stock?.fundamentals) {
      setFundamentalData(stockData.stock.fundamentals);
    } else {
      setFundamentalData(null);
    }
    setFinancialHistory(null);

    const sym = stockData?.quote?.symbol;
    if (!sym) return;

    const signalObj = { active: true };
    fetchFinancialHistory(sym, signalObj);

    return () => {
      signalObj.active = false;
    };
  }, [stockData?.quote?.symbol, stockData?.stock?.fundamentals, fetchFinancialHistory]);

  const effectiveFundamentals = fundamentalData || stockData?.stock?.fundamentals || null;

  // Periode laporan dinamis khusus untuk 4 Pilar Fundamental (Tahunan, 4 Kuartal Terakhir, dan TTM)
  const pillarAvailablePeriods = useMemo(() => {
    if (!financialHistory) return null;
    const hasTtm = Boolean(financialHistory.ttm);
    const annual = (Array.isArray(financialHistory.annual) ? financialHistory.annual : [])
      .map((a) => a.period)
      .filter(Boolean)
      .sort((a, b) => {
        const ya = Number(String(a).match(/(\d{4})/)?.[1] || 0);
        const yb = Number(String(b).match(/(\d{4})/)?.[1] || 0);
        return yb - ya;
      });
    const quarterly = (Array.isArray(financialHistory.quarterly) ? financialHistory.quarterly : [])
      .map((q) => q.period)
      .filter(Boolean)
      .sort((a, b) => {
        const ma = String(a).match(/Q([1-4])\s*(\d{4})/i);
        const mb = String(b).match(/Q([1-4])\s*(\d{4})/i);
        const va = ma ? Number(ma[2]) * 10 + Number(ma[1]) : 0;
        const vb = mb ? Number(mb[2]) * 10 + Number(mb[1]) : 0;
        return vb - va;
      })
      .slice(0, 4);

    if (!hasTtm && annual.length === 0 && quarterly.length === 0) return null;
    return {
      hasTtm,
      annual,
      quarterly,
      defaultPeriod: annual[0] || (hasTtm ? "TTM" : quarterly[0] || "LATEST"),
    };
  }, [financialHistory]);

  const activePillarPeriod = useMemo(() => {
    if (!pillarAvailablePeriods) return "LATEST";
    const allValid = [
      ...(pillarAvailablePeriods.hasTtm ? ["TTM"] : []),
      ...(pillarAvailablePeriods.annual || []),
      ...(pillarAvailablePeriods.quarterly || []),
    ];
    if (selectedPillarPeriod && allValid.includes(selectedPillarPeriod)) {
      return selectedPillarPeriod;
    }
    return pillarAvailablePeriods.defaultPeriod;
  }, [pillarAvailablePeriods, selectedPillarPeriod]);

  const pillarFundamentals = useMemo(() => {
    if (!effectiveFundamentals) return null;
    if (!financialHistory || activePillarPeriod === "LATEST") return effectiveFundamentals;

    const calcGrowth = (curr, prev) => {
      if (curr === null || curr === undefined || prev === null || prev === undefined) return null;
      const c = Number(curr);
      const p = Number(prev);
      if (!Number.isFinite(c) || !Number.isFinite(p) || p === 0) return null;
      return Number((((c - p) / Math.abs(p)) * 100).toFixed(1));
    };

    const annualList = Array.isArray(financialHistory.annual) ? financialHistory.annual : [];
    const quarterlyList = Array.isArray(financialHistory.quarterly) ? financialHistory.quarterly : [];
    const currency =
      financialHistory.financialCurrency || effectiveFundamentals.financialCurrency || "IDR";
    const usdRate = Number(
      financialHistory.usdToIdrRate || effectiveFundamentals.usdToIdrRate || 16200
    );
    const currentPrice = Number(
      stockData?.quote?.regularMarketPrice || stockData?.quote?.closePrice || 0
    );
    const marketCap = Number(effectiveFundamentals.marketCap || stockData?.quote?.marketCap || 0);

    let snap = null;
    let prevSnap = null;
    let periodMode = "annual";
    let periodLabel = effectiveFundamentals.financialPeriod || "Audit Konsolidasian Terkini";

    if (activePillarPeriod === "TTM" && financialHistory.ttm) {
      snap = financialHistory.ttm;
      const latestAnnual = annualList.length > 0 ? annualList[annualList.length - 1] : null;
      const prevAnnual = annualList.length > 1 ? annualList[annualList.length - 2] : null;
      prevSnap =
        latestAnnual && snap.date && latestAnnual.date === snap.date ? prevAnnual : latestAnnual;
      periodMode = "ttm";
      const qSpan =
        quarterlyList.length >= 2
          ? `${quarterlyList[0].period} - ${quarterlyList[quarterlyList.length - 1].period}`
          : "4 Kuartal Terakhir";
      periodLabel = `TTM (${qSpan})`;
    } else {
      const aIdx = annualList.findIndex((a) => a.period === activePillarPeriod);
      if (aIdx >= 0) {
        snap = annualList[aIdx];
        prevSnap = aIdx > 0 ? annualList[aIdx - 1] : null;
        periodMode = "annual";
        periodLabel = `${snap.period} Audit (Konsolidasian)`;
      } else {
        const qIdx = quarterlyList.findIndex((q) => q.period === activePillarPeriod);
        if (qIdx >= 0) {
          snap = quarterlyList[qIdx];
          prevSnap = qIdx > 0 ? quarterlyList[qIdx - 1] : null;
          periodMode = "quarterly";
          periodLabel = `${snap.period} (Kuartalan)`;
        }
      }
    }

    if (!snap) return effectiveFundamentals;

    const epsIdrVal =
      snap.epsIdr !== null && snap.epsIdr !== undefined
        ? Number(snap.epsIdr)
        : snap.eps !== null && snap.eps !== undefined
          ? currency === "USD"
            ? Number(snap.eps) * usdRate
            : Number(snap.eps)
          : null;

    const equityIdrVal =
      snap.totalEquityIdr !== null && snap.totalEquityIdr !== undefined
        ? Number(snap.totalEquityIdr)
        : snap.totalEquity !== null && snap.totalEquity !== undefined
          ? currency === "USD"
            ? Number(snap.totalEquity) * usdRate
            : Number(snap.totalEquity)
          : null;

    const isLatestAnnual =
      periodMode === "annual" &&
      annualList.length > 0 &&
      annualList[annualList.length - 1]?.period === snap.period;

    const derivedPe =
      periodMode === "annual" && !isLatestAnnual
        ? currentPrice > 0 && epsIdrVal !== null && epsIdrVal > 0
          ? Number((currentPrice / epsIdrVal).toFixed(2))
          : null
        : effectiveFundamentals.peRatio;

    const derivedPbv =
      marketCap > 0 && equityIdrVal !== null && equityIdrVal > 0
        ? Number((marketCap / equityIdrVal).toFixed(2))
        : effectiveFundamentals.pbvRatio;

    return {
      ...effectiveFundamentals,
      financialCurrency: currency,
      usdToIdrRate: usdRate,
      revenue: snap.revenue ?? null,
      revenueIdr: snap.revenueIdr ?? null,
      netIncome: snap.netIncome ?? null,
      netIncomeIdr: snap.netIncomeIdr ?? null,
      totalAssets: snap.totalAssets ?? null,
      totalAssetsIdr: snap.totalAssetsIdr ?? null,
      totalEquity: snap.totalEquity ?? null,
      totalEquityIdr: snap.totalEquityIdr ?? null,
      totalLiabilities: snap.totalLiabilities ?? null,
      totalLiabilitiesIdr: snap.totalLiabilitiesIdr ?? null,
      cashEquivalents: snap.cashEquivalents ?? null,
      cashEquivalentsIdr: snap.cashEquivalentsIdr ?? null,
      netProfitMargin: snap.netProfitMargin ?? null,
      roe: snap.roe ?? null,
      roa: snap.roa ?? null,
      der: snap.der ?? null,
      eps: snap.eps ?? null,
      epsIdr: snap.epsIdr ?? epsIdrVal,
      peRatio: derivedPe,
      pbvRatio: derivedPbv,
      revenueGrowth: calcGrowth(snap.revenue, prevSnap?.revenue),
      netIncomeGrowth: calcGrowth(snap.netIncome, prevSnap?.netIncome),
      financialPeriod: periodLabel,
      periodMode,
      periodKey: activePillarPeriod,
    };
  }, [
    effectiveFundamentals,
    financialHistory,
    activePillarPeriod,
    stockData?.quote?.regularMarketPrice,
    stockData?.quote?.closePrice,
    stockData?.quote?.marketCap,
  ]);

  if (isLoading) {
    return (
      <div className="p-6 sm:p-8 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] animate-pulse space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-slate-800" />
            <div className="space-y-2">
              <div className="h-7 bg-slate-200 dark:bg-slate-800 rounded-md w-28" />
              <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-48" />
            </div>
          </div>
          <div className="space-y-2 text-right">
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-md w-36 ml-auto" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-24 ml-auto" />
          </div>
        </div>
        <div className="h-[420px] bg-slate-100 dark:bg-slate-800/50 rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-10 text-center rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 space-y-3">
        <div className="text-base font-semibold">{error}</div>
        <p className="text-xs text-rose-600/80 dark:text-rose-400/80">
          Pastikan server backend aktif di port 5000 dan emiten berstatus aktif di bursa.
        </p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="px-4 py-2 rounded-lg text-xs font-semibold bg-[#c52838] text-white hover:bg-[#b91c1c] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
          >
            Muat Ulang Data
          </button>
        )}
      </div>
    );
  }

  if (!stockData || !stockData.quote) {
    return (
      <div className="p-12 text-center rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] text-slate-500 text-sm">
        Pilih saham emiten untuk memuat data analisis.
      </div>
    );
  }

  const { stock, quote } = stockData;
  const normalizedSymbol = String(quote.symbol || "").trim().toUpperCase();
  const isWatched = watchlistSymbols.includes(normalizedSymbol);

  const handleToggleWatchlist = () => {
    toggleWatchlist(normalizedSymbol);
  };

  const changeVal = Number(quote.changeAmount || 0);
  const changePct = Number(quote.changePercent || 0);
  const isUp = changeVal > 0;
  const isDown = changeVal < 0;

  const formattedNominal = isUp
    ? `+Rp ${Math.abs(changeVal).toLocaleString("id-ID")}`
    : isDown
    ? `-Rp ${Math.abs(changeVal).toLocaleString("id-ID")}`
    : "Rp 0";

  const formattedPercent = isUp
    ? `+${Math.abs(changePct).toFixed(2).replace(".", ",")}%`
    : isDown
    ? `-${Math.abs(changePct).toFixed(2).replace(".", ",")}%`
    : "0,00%";

  const changeColorClass = isUp
    ? "text-emerald-600 dark:text-[#2fe695]"
    : isDown
    ? "text-rose-600 dark:text-[#f87171]"
    : "text-slate-500 dark:text-slate-400";

  const formatUpdateTime = (dateString) => {
    if (!dateString) return "Pembaruan terakhir -";
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return "Pembaruan terakhir -";
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `Diperbarui ${hours}.${minutes} WIB`;
  };

  const formatMarketCap = (val) => {
    if (!val || isNaN(val)) return "-";
    const num = Number(val);
    if (Math.abs(num) >= 1e12) {
      return `Rp ${(num / 1e12).toLocaleString("id-ID", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} T`;
    }
    if (Math.abs(num) >= 1e9) {
      return `Rp ${(num / 1e9).toLocaleString("id-ID", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} M`;
    }
    return `Rp ${num.toLocaleString("id-ID")}`;
  };

  const effectiveProfile = financialHistory?.companyProfile || stock?.companyProfile || null;

  const SUB_TABS = [
    { id: "pillars", label: "4 Pilar Fundamental" },
    { id: "statements", label: "Laporan Keuangan" },
    { id: "compare", label: "Komparasi" },
    { id: "news", label: "Berita Emiten" },
    { id: "glossary", label: "Panduan Indikator" },
    { id: "all", label: "Semua Analisis" },
  ];

  return (
    <div className="w-full bg-transparent p-0 border-0 shadow-none space-y-6">
      {/* ========================================================
          1. STOCK OVERVIEW HEADER
          ======================================================== */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3.5 sm:gap-5 pb-4 sm:pb-5 border-b border-slate-200 dark:border-white/[0.08]">
        {/* Kelompok Kiri: Logo, Ticker, Nama Perusahaan, Sektor */}
        <div className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white border border-slate-200 dark:border-white/10 p-1.5 flex items-center justify-center flex-shrink-0 overflow-hidden">
            <img
              src={stock?.logoUrl || `https://assets.stockbit.com/logos/companies/${quote.symbol}.png`}
              alt={quote.symbol}
              className="w-full h-full object-contain"
              onError={(e) => {
                e.target.style.display = "none";
                e.target.parentNode.innerText = quote.symbol;
              }}
            />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100 leading-none">
                {quote.symbol}
              </h1>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08] select-none">
                {stock?.exchange || "IDX"}
              </span>
              <button
                type="button"
                onClick={handleToggleWatchlist}
                aria-pressed={isWatched}
                title={isWatched ? "Hapus dari Watchlist" : "Simpan ke Watchlist"}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                  isWatched
                    ? "bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30 hover:bg-amber-500/20"
                    : "bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.08]"
                }`}
              >
                <Star
                  className={`w-3.5 h-3.5 ${
                    isWatched ? "fill-amber-400 text-amber-400" : "text-slate-400"
                  }`}
                  aria-hidden="true"
                />
                <span>{isWatched ? "Di Watchlist" : "Watchlist"}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveSubTab("compare")}
                title={`Bandingkan ${normalizedSymbol} dengan emiten lain`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer bg-slate-50 dark:bg-white/[0.03] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
              >
                <GitCompareArrows className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" aria-hidden="true" />
                <span>Bandingkan</span>
              </button>
              <button
                type="button"
                onClick={() => setVirtualTradeOpen(true)}
                title={`Beli atau jual virtual saham ${normalizedSymbol}`}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold border transition-colors cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500"
              >
                <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Beli Virtual / Simulasi</span>
              </button>
            </div>

            <h2 className="text-sm sm:text-base text-slate-700 dark:text-slate-300 font-medium line-clamp-2 sm:truncate">
              {stock?.companyName || quote.symbol}
            </h2>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
              <span>
                Sektor:{" "}
                <strong className="font-medium text-slate-700 dark:text-slate-200">
                  {stock?.sector || "-"}
                </strong>
              </span>
              <span className="text-slate-300 dark:text-slate-700">/</span>
              <span>
                Industri:{" "}
                <strong className="font-medium text-slate-700 dark:text-slate-200">
                  {stock?.industry || "-"}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Kelompok Kanan: Harga Terkini, Perubahan Nominal & %, Waktu Pembaruan */}
        <div className="flex flex-col md:items-end justify-start md:text-right shrink-0">
          <div className="text-2xl sm:text-4xl font-extrabold font-mono tracking-tight text-slate-900 dark:text-slate-100 tabular-nums leading-none">
            Rp {Number(quote.regularMarketPrice).toLocaleString("id-ID")}
          </div>

          <div
            className={`inline-flex items-center md:justify-end gap-2 mt-2 font-mono text-sm font-semibold tabular-nums ${changeColorClass}`}
          >
            <span>{formattedNominal}</span>
            <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-white/[0.05] text-xs">
              {isUp ? "▲ " : isDown ? "▼ " : ""}
              {formattedPercent}
            </span>
          </div>

          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 font-sans">
            {formatUpdateTime(quote.lastUpdated)}
          </div>
        </div>
      </div>

      {/* ========================================================
          2. CANDLESTICK CHART TRADINGVIEW
          ======================================================== */}
      <div>
        <TradingViewChart
          symbol={quote.symbol}
          candles={candles}
          range={range}
          onRangeChange={onRangeChange}
          isDarkMode={isDarkMode}
        />
      </div>

      {/* ========================================================
          3. RINGKASAN DATA PASAR TERKELOMPOK (4 KARTU)
          ======================================================== */}
      <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        {/* Kartu 1: Ringkasan Perdagangan */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] flex flex-col justify-between">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 pb-2 mb-2 border-b border-slate-100 dark:border-white/[0.06]">
            Ringkasan Perdagangan
          </div>
          <div className="divide-y divide-slate-100 dark:divide-white/[0.04]">
            <div className="py-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="Previous Close" tipKey="previousClose" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {effectiveFundamentals?.previousClose
                  ? Number(effectiveFundamentals.previousClose).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : quote.chartPreviousClose
                  ? Number(quote.chartPreviousClose).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : "-"}
              </span>
            </div>
            <div className="py-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="Open" tipKey="open" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {effectiveFundamentals?.open
                  ? Number(effectiveFundamentals.open).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : quote.regularMarketOpen
                  ? Number(quote.regularMarketOpen).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : "-"}
              </span>
            </div>
            <div className="py-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="Bid" tipKey="bid" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {effectiveFundamentals?.bid || quote.bid
                  ? `${Number(effectiveFundamentals?.bid || quote.bid).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })} ${
                      effectiveFundamentals?.bidSize || quote.bidSize
                        ? `x ${effectiveFundamentals?.bidSize || quote.bidSize}`
                        : "x 100"
                    }`
                  : "-"}
              </span>
            </div>
            <div className="pt-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="Ask" tipKey="ask" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {effectiveFundamentals?.ask || quote.ask
                  ? `${Number(effectiveFundamentals?.ask || quote.ask).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })} ${
                      effectiveFundamentals?.askSize || quote.askSize
                        ? `x ${effectiveFundamentals?.askSize || quote.askSize}`
                        : "x 100"
                    }`
                  : "-"}
              </span>
            </div>
          </div>
        </div>

        {/* Kartu 2: Rentang & Likuiditas */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] flex flex-col justify-between">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pb-2 mb-2 border-b border-slate-100 dark:border-white/[0.06]">
            Rentang & Likuiditas
          </div>
          <div className="divide-y divide-slate-100 dark:divide-white/[0.04]">
            <div className="py-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="Day's Range" tipKey="daysRange" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {(effectiveFundamentals?.dayLow || quote.regularMarketDayLow) &&
                (effectiveFundamentals?.dayHigh || quote.regularMarketDayHigh)
                  ? `${Number(effectiveFundamentals?.dayLow || quote.regularMarketDayLow).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })} - ${Number(effectiveFundamentals?.dayHigh || quote.regularMarketDayHigh).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`
                  : "-"}
              </span>
            </div>
            <div className="py-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="52 Week Range" tipKey="week52Range" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {(effectiveFundamentals?.fiftyTwoWeekLow || quote.fiftyTwoWeekLow) &&
                (effectiveFundamentals?.fiftyTwoWeekHigh || quote.fiftyTwoWeekHigh)
                  ? `${Number(effectiveFundamentals?.fiftyTwoWeekLow || quote.fiftyTwoWeekLow).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })} - ${Number(effectiveFundamentals?.fiftyTwoWeekHigh || quote.fiftyTwoWeekHigh).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}`
                  : "-"}
              </span>
            </div>
            <div className="py-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="Volume" tipKey="volume" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {effectiveFundamentals?.volume || quote.regularMarketVolume
                  ? Number(effectiveFundamentals?.volume || quote.regularMarketVolume).toLocaleString("id-ID")
                  : "-"}
              </span>
            </div>
            <div className="pt-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="Avg. Volume" tipKey="avgVolume" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {effectiveFundamentals?.averageVolume || quote.averageVolume
                  ? Number(effectiveFundamentals?.averageVolume || quote.averageVolume).toLocaleString("id-ID")
                  : "-"}
              </span>
            </div>
          </div>
        </div>

        {/* Kartu 3: Valuasi Pasar (TTM) */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] flex flex-col justify-between">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pb-2 mb-2 border-b border-slate-100 dark:border-white/[0.06]">
            Valuasi Pasar (TTM)
          </div>
          <div className="divide-y divide-slate-100 dark:divide-white/[0.04]">
            <div className="py-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="Market Cap" tipKey="marketCap" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {formatMarketCap(effectiveFundamentals?.marketCap || quote.marketCap)}
              </span>
            </div>
            <div className="py-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="Beta (5Y Monthly)" tipKey="beta" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {effectiveFundamentals?.beta !== null && effectiveFundamentals?.beta !== undefined
                  ? Number(effectiveFundamentals.beta).toFixed(2)
                  : quote.beta !== null && quote.beta !== undefined
                  ? Number(quote.beta).toFixed(2)
                  : "-"}
              </span>
            </div>
            <div className="py-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="PE Ratio (TTM)" tipKey="peRatio" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {effectiveFundamentals?.peRatio !== null && effectiveFundamentals?.peRatio !== undefined
                  ? Number(effectiveFundamentals.peRatio).toFixed(2)
                  : quote.peRatio !== null && quote.peRatio !== undefined
                  ? Number(quote.peRatio).toFixed(2)
                  : "-"}
              </span>
            </div>
            <div className="pt-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="EPS (TTM)" tipKey="eps" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {(() => {
                  const isForeign = effectiveFundamentals?.financialCurrency === "USD";
                  const epsValIdr = effectiveFundamentals?.epsTtmIdr ?? effectiveFundamentals?.epsIdr;
                  const epsVal =
                    effectiveFundamentals?.epsTtm !== null &&
                    effectiveFundamentals?.epsTtm !== undefined
                      ? effectiveFundamentals.epsTtm
                      : effectiveFundamentals?.eps ?? quote.eps;
                  if (epsVal === null || epsVal === undefined) return "-";
                  if (isForeign && epsValIdr !== null && epsValIdr !== undefined) {
                    return (
                      <span title={`Asli: $ ${Number(epsVal).toFixed(4)}`}>
                        Rp {Number(epsValIdr).toLocaleString("id-ID", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    );
                  }
                  if (isForeign) {
                    return `$ ${Number(epsVal).toFixed(4)}`;
                  }
                  return Number(epsVal).toLocaleString("id-ID", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  });
                })()}
              </span>
            </div>
          </div>
        </div>

        {/* Kartu 4: Dividen & Proyeksi */}
        <div className="p-4 rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] flex flex-col justify-between">
          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 pb-2 mb-2 border-b border-slate-100 dark:border-white/[0.06]">
            Dividen & Proyeksi
          </div>
          <div className="divide-y divide-slate-100 dark:divide-white/[0.04]">
            <div className="py-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="Earnings Date" tipKey="earningsDate" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums truncate text-right">
                {effectiveFundamentals?.earningsDate || quote.earningsDate || "-"}
              </span>
            </div>
            <div className="py-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="Forward Div & Yield" tipKey="forwardDiv" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {(() => {
                  const dy =
                    effectiveFundamentals?.dividendYield !== null &&
                    effectiveFundamentals?.dividendYield !== undefined
                      ? effectiveFundamentals.dividendYield
                      : quote.dividendYield;
                  const dr =
                    effectiveFundamentals?.dividendRate !== null &&
                    effectiveFundamentals?.dividendRate !== undefined
                      ? effectiveFundamentals.dividendRate
                      : quote.dividendRate;
                  if (!dy || Number(dy) <= 0) return "-";
                  return `${dr ? `${Number(dr).toLocaleString("id-ID")} ` : ""}(${Number(dy).toFixed(2)}%)`;
                })()}
              </span>
            </div>
            <div className="py-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="Ex-Dividend Date" tipKey="exDivDate" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums truncate text-right">
                {effectiveFundamentals?.exDividendDate || quote.exDividendDate || "-"}
              </span>
            </div>
            <div className="pt-1.5 flex items-center justify-between gap-2">
              <MarketTermLabel label="1y Target Est" tipKey="targetEst" />
              <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums text-right">
                {effectiveFundamentals?.targetMeanPrice || quote.targetMeanPrice
                  ? Number(effectiveFundamentals?.targetMeanPrice || quote.targetMeanPrice).toLocaleString("id-ID", {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })
                  : "-"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================
          3B. PROFIL PERUSAHAAN & PENJELASAN BISNIS (YAHOO FINANCE API)
          ======================================================== */}
      <CompanyProfileSection
        key={normalizedSymbol}
        symbol={normalizedSymbol}
        profile={effectiveProfile}
        isLoading={isLoadingHistory && !effectiveProfile}
        error={historyError}
        onRetry={() => fetchFinancialHistory(quote.symbol)}
      />

      {/* ========================================================
          4. SUB-TAB NAVIGASI MODUL ANALISIS MENDALAM
          ======================================================== */}
      <div className="pt-4 border-t border-slate-200 dark:border-white/[0.08] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
        <div
          role="tablist"
          aria-label="Navigasi modul analisis saham"
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-1 sm:pb-0 sm:flex-wrap"
        >
          {SUB_TABS.map((tab) => {
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveSubTab(tab.id)}
                className={`min-h-[36px] px-3 sm:px-3.5 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 transition-colors cursor-pointer border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ${
                  isActive
                    ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950 border-transparent font-bold"
                    : "bg-slate-100 dark:bg-[#0c0e14] text-slate-600 dark:text-slate-400 border-slate-200 dark:border-white/[0.08] hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-white/[0.04] font-semibold"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="text-[11px] font-mono px-2.5 py-1 rounded-md bg-slate-100 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/[0.08] w-fit shrink-0">
          Periode: {pillarFundamentals?.financialPeriod || "Audit Konsolidasian Terkini"}
        </div>
      </div>

      {/* ========================================================
          5. KONTEN MODUL ANALISIS DETAIL
          ======================================================== */}
      <div className="space-y-8 pt-1">
        {(activeSubTab === "all" || activeSubTab === "pillars") && (
          <section id="fundamental-pillars">
            <FundamentalPillars
              fundamentals={pillarFundamentals}
              availablePeriods={pillarAvailablePeriods}
              activePeriod={activePillarPeriod}
              onSelectPeriod={setSelectedPillarPeriod}
              stock={stock}
              quote={quote}
            />
          </section>
        )}

        {(activeSubTab === "all" || activeSubTab === "statements") && (
          <section id="financial-statements">
            <FinancialStatementsTable
              fundamentals={effectiveFundamentals}
              stock={stock}
              quote={quote}
              apiHistory={financialHistory}
              isLoadingHistory={isLoadingHistory}
              historyError={historyError}
              onRetryHistory={() => fetchFinancialHistory(quote.symbol)}
            />
          </section>
        )}

        {(activeSubTab === "all" || activeSubTab === "compare") && (
          <section id="peer-comparison">
            <StockPeerComparisonSection
              symbol={quote.symbol}
              sector={stock?.sector}
              onCompareFull={(symbols) => onCompareStocks?.(symbols)}
              onSelectStock={onSelectStock}
            />
          </section>
        )}

        {(activeSubTab === "all" || activeSubTab === "glossary") && (
          <section id="fundamental-glossary">
            <FundamentalGlossary
              fundamentals={effectiveFundamentals}
              symbol={quote.symbol}
            />
          </section>
        )}

        {(activeSubTab === "all" || activeSubTab === "news") && (
          <section id="company-news">
            <CompanyNewsSection
              symbol={quote.symbol}
              companyName={stock?.companyName || quote.symbol}
            />
          </section>
        )}
      </div>
      <VirtualTradingModal
        open={virtualTradeOpen}
        symbol={normalizedSymbol}
        initialType="BUY"
        onClose={() => setVirtualTradeOpen(false)}
      />
    </div>
  );
}
