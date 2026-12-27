import React, { useState, useEffect, useRef } from "react";
import {
  MarketOverviewSection,
} from "@/components/ui/stock-market-tracker-chart";
import { fetchIdx80Catalog, fetchTickerTape } from "@/lib/api";
import TopMoversSection from "./TopMoversSection";
import MarketSentimentSummarySection from "./MarketSentimentSummarySection";
import LatestNewsSection from "./LatestNewsSection";
import SectorFolderSection from "./SectorFolderSection";

// Generate sharp linear SVG sparkline path persis tampilan Watchlist (Garis Tegas Hijau/Merah + Area Gradien + Grid Sumbu Y)
function generateWatchlistStyleChart(values, width = 280, height = 110) {
  const padLeft = 38;
  const padRight = 8;
  const padTop = 12;
  const padBottom = 12;

  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  let activeValues = Array.isArray(values) && values.length >= 2 ? [...values] : [4900, 4900];

  const minVal = Math.min(...activeValues);
  const maxVal = Math.max(...activeValues);

  // Jika harga stagnan tanpa fluktuasi, buat domain rata di tengah agar tidak memunculkan gelombang buatan
  const isFlat = minVal === maxVal;
  const min = isFlat ? minVal * 0.995 : minVal;
  const max = isFlat ? maxVal * 1.005 : maxVal;
  const range = max - min || 1;

  // Margin vertikal 6% agar garis tidak menempel di batas atas / bawah
  const padV = range * 0.06;
  const domainMin = min - padV;
  const domainMax = max + padV;
  const domainRange = domainMax - domainMin || 1;

  const points = activeValues.map((val, idx) => {
    const x = padLeft + (idx / (activeValues.length - 1)) * innerW;
    const y = padTop + innerH - ((val - domainMin) / domainRange) * innerH;
    return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)) };
  });

  const linePath = points
    .map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`))
    .join(" ");

  const baselineY = padTop + innerH;
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${baselineY} L ${points[0].x} ${baselineY} Z`;

  // 3 level grid horizontal dengan label harga persis Watchlist
  const gridLevels = [
    { val: max, y: padTop + innerH - ((max - domainMin) / domainRange) * innerH },
    { val: (min + max) / 2, y: padTop + innerH - (((min + max) / 2 - domainMin) / domainRange) * innerH },
    { val: min, y: padTop + innerH - ((min - domainMin) / domainRange) * innerH },
  ];

  return { linePath, areaPath, gridLevels, padLeft, innerW };
}

export default function DashboardView({
  onSelectStock,
  onOpenCategoryTable,
  onOpenMarketSentiment,
}) {
  const [stocks, setStocks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("ALL");
  const scrollContainerRef = useRef(null);

  // Drag-to-scroll state
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftState, setScrollLeftState] = useState(0);

  // Ambil data seluruh 80 saham IDX80 & harga dari backend
  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboardStocks() {
      try {
        setIsLoading(true);

        // Muat ticker-tape & katalog 80 saham secara paralel + deduplikasi cache
        const [tapeList, catalogList] = await Promise.all([
          fetchTickerTape({ signal: controller.signal }).catch(() => []),
          fetchIdx80Catalog({ signal: controller.signal }).catch(() => []),
        ]);

        const tickerMap = new Map();
        if (Array.isArray(tapeList)) {
          tapeList.forEach((item) => tickerMap.set(item.symbol, item));
        }

        if (!controller.signal.aborted && Array.isArray(catalogList) && catalogList.length > 0) {
          // Gabungkan data katalog dengan kuotasi live Yahoo Finance dari ticker-tape
          const combined = catalogList.map((s) => {
            const tapeItem = tickerMap.get(s.symbol);
            
            // Sparkline mingguan (5 hari bursa riil)
            const sparkline = (tapeItem?.sparkline && tapeItem.sparkline.length >= 2)
              ? tapeItem.sparkline
              : [Number(s.dailyPrice?.openPrice || s.dailyPrice?.closePrice || 5000), Number(s.dailyPrice?.closePrice || 5000)];

            const price = tapeItem?.price || Number(s.dailyPrice?.closePrice) || sparkline[sparkline.length - 1] || 5000;
            const startPrice = sparkline[0] || price;
            
            // Perubahan MINGGUAN (Weekly Performance) dari 5 hari bursa (sparkline):
            // Selisih harga akhir minggu vs awal minggu
            const change = tapeItem?.changeAmount !== undefined
              ? tapeItem.changeAmount
              : Number((price - startPrice).toFixed(2));

            const pct = tapeItem?.changePercent !== undefined
              ? tapeItem.changePercent
              : (startPrice > 0 ? Number(((change / startPrice) * 100).toFixed(2)) : 0);

            // Prioritaskan volume & OHLC harian live dari ticker-tape agar Top Volume & Most Volatile selalu konsisten
            const volume = Number(tapeItem?.volume || s.dailyPrice?.volume || 0);
            const high = Number(tapeItem?.highPrice || s.dailyPrice?.highPrice) || price;
            const low = Number(tapeItem?.lowPrice || s.dailyPrice?.lowPrice) || price;
            const open = Number(tapeItem?.openPrice || s.dailyPrice?.openPrice) || price;
            const volatility = low > 0 ? ((high - low) / low) * 100 : Math.abs(pct);
            const fund = s.fundamentals || null;

            return {
              symbol: s.symbol,
              companyName: s.companyName,
              sector: s.sector,
              logoUrl: s.logoUrl || `https://assets.stockbit.com/logos/companies/${s.symbol}.png`,
              price,
              changeAmount: change,
              changePercent: pct,
              volume,
              high,
              low,
              open,
              volatility,
              isUp: change >= 0,
              sparkline,
              per: fund?.peRatio != null ? Number(fund.peRatio) : null,
              pbv: fund?.pbvRatio != null ? Number(fund.pbvRatio) : null,
              roe: fund?.roe != null ? Number(fund.roe) : null,
              marketCap: fund?.marketCap != null ? Number(fund.marketCap) : null,
              dividendYield: fund?.dividendYield != null ? Number(fund.dividendYield) : null,
            };
          });

          // Urutkan saham populer di depan (BBCA, BBRI, BMRI, TLKM, ASII, dll.)
          const priorityOrder = ["BBCA", "BBRI", "BMRI", "TLKM", "ASII", "AMMN", "BREN", "GOTO", "ADRO", "ICBP", "BBNI", "KLBF", "UNVR", "MDKA", "PGAS"];
          combined.sort((a, b) => {
            const idxA = priorityOrder.indexOf(a.symbol);
            const idxB = priorityOrder.indexOf(b.symbol);
            if (idxA !== -1 && idxB !== -1) return idxA - idxB;
            if (idxA !== -1) return -1;
            if (idxB !== -1) return 1;
            return a.symbol.localeCompare(b.symbol);
          });

          setStocks(combined);
        }
      } catch (err) {
        if (err?.name !== "AbortError") {
          console.warn("Gagal memuat katalog dashboard:", err);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadDashboardStocks();

    return () => {
      controller.abort();
    };
  }, []);

  // Filter kategori sektor
  const filteredStocks = stocks.filter((s) => {
    if (activeFilter === "ALL") return true;
    if (activeFilter === "BANK") return s.sector === "Financials";
    if (activeFilter === "ENERGY") return s.sector === "Energy";
    if (activeFilter === "CONSUMER") return s.sector.includes("Consumer");
    if (activeFilter === "TECH_INFRA") return s.sector === "Technology" || s.sector === "Infrastructures";
    return true;
  });

  // Tombol Geser Panah
  const handleScroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollOffset = direction === "left" ? -340 : 340;
      scrollContainerRef.current.scrollBy({ left: scrollOffset, behavior: "smooth" });
    }
  };

  // Mouse Drag to Scroll handlers
  const handleMouseDown = (e) => {
    setIsDragging(true);
    setStartX(e.pageX - scrollContainerRef.current.offsetLeft);
    setScrollLeftState(scrollContainerRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - scrollContainerRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    scrollContainerRef.current.scrollLeft = scrollLeftState - walk;
  };

  return (
    <div className="space-y-8">
      {/* ========================================================
          BAGIAN 1: RINGKASAN INDEKS PASAR (MARKET OVERVIEW)
          ======================================================== */}
      <MarketOverviewSection />

      {/* ========================================================
          BAGIAN 2: SOROTAN PERGERAKAN SAHAM (TOP MOVERS IDX80)
          Top Gainers, Top Losers, Most Active
          ======================================================== */}
      <TopMoversSection
        stocks={stocks}
        isLoading={isLoading}
        onSelectStock={onSelectStock}
      />

      {/* ========================================================
          BAGIAN 2.5: RINGKASAN SENTIMEN & KONDISI PASAR IDX80
          Skor Fear & Greed, sebaran IDX80, sentimen berita 7H, sektor & acuan global
          ======================================================== */}
      <MarketSentimentSummarySection
        onOpenMarketSentiment={onOpenMarketSentiment}
        onOpenCategoryTable={onOpenCategoryTable}
      />

      {/* ========================================================
          BAGIAN 3: ARUS BERITA FINANSIAL TERKINI (LATEST NEWS)
          Label polaritas sentimen (Positif, Netral, Negatif) + Tombol Lihat Semua
          ======================================================== */}
      <LatestNewsSection />

      {/* ========================================================
          KLASTER BERKAS SEKTOR SAHAM IDX80 (GLASS FOLDER CARDS)
          Ditempatkan tepat di atas Pasar Saham IDX80
          ======================================================== */}
      <SectorFolderSection
        stocks={stocks}
        onSelectStock={onSelectStock}
        onOpenCategoryTable={onOpenCategoryTable}
      />

      {/* ========================================================
          BAGIAN 4: PASAR SAHAM IDX80 (CAROUSEL / SLIDER)
          Desain Sebelumnya (Foto ke-3 Diperbaiki Seperti Semula)
          ======================================================== */}
      <section className="space-y-4">
        {/* Header Bagian Atas: Kategori & Navigasi Geser */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Pasar Saham IDX80
              </h2>
             
            </div>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">
              Geser kartu untuk menjelajahi saham terdaftar. Klik kartu emiten mana saja untuk membuka analisis mendalam di Stock Detail.
            </p>
          </div>

          {/* Filter Sektor & Tombol Panah Geser */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 w-full sm:w-auto min-w-0">
            {/* Filter Kategori */}
            <div className="flex items-center gap-1 sm:gap-1.5 bg-slate-100 dark:bg-[#12151e] border border-slate-200 dark:border-slate-800 p-1 rounded-2xl max-w-full overflow-x-auto no-scrollbar">
              {[
                { id: "ALL", label: "Semua" },
                { id: "BANK", label: "Perbankan" },
                { id: "ENERGY", label: "Energi" },
                { id: "CONSUMER", label: "Konsumer" },
                { id: "TECH_INFRA", label: "Tekno & Infra" },
              ].map((btn) => (
                <button
                  key={btn.id}
                  onClick={() => setActiveFilter(btn.id)}
                  className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    activeFilter === btn.id
                      ? "bg-white text-slate-950 shadow-xs dark:bg-white dark:text-slate-950"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>

            {/* Tombol Geser Kiri / Kanan */}
            <div className="flex items-center gap-1.5 self-end sm:self-auto shrink-0">
              <button
                onClick={() => handleScroll("left")}
                className="w-9 h-9 rounded-xl bg-white dark:bg-[#12151e] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 flex items-center justify-center text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer shadow-xs"
                title="Geser Kiri"
                aria-label="Geser Kiri"
              >
                <svg className="w-4 h-4 stroke-slate-800 dark:stroke-white stroke-2 fill-none" viewBox="0 0 24 24">
                  <polyline points="15 18 9 12 15 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button
                onClick={() => handleScroll("right")}
                className="w-9 h-9 rounded-xl bg-white dark:bg-[#12151e] border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 flex items-center justify-center text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer shadow-xs"
                title="Geser Kanan"
                aria-label="Geser Kanan"
              >
                <svg className="w-4 h-4 stroke-slate-800 dark:stroke-white stroke-2 fill-none" viewBox="0 0 24 24">
                  <polyline points="9 18 15 12 9 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Horizontal Carousel Container: Sesuai Desain Gambar Referensi */}
        <div
          ref={scrollContainerRef}
          onMouseDown={handleMouseDown}
          onMouseLeave={handleMouseLeave}
          onMouseUp={handleMouseUp}
          onMouseMove={handleMouseMove}
          className="flex items-center gap-5 overflow-x-auto pb-6 pt-2 scrollbar-none scroll-smooth select-none cursor-grab active:cursor-grabbing px-1"
        >
          {isLoading
            ? // Skeleton Loading Cards
              Array.from({ length: 5 }).map((_, idx) => (
                <div
                  key={idx}
                  className="min-w-[268px] w-[78vw] max-w-[320px] sm:w-[320px] sm:min-w-[320px] h-[335px] sm:h-[370px] rounded-2xl sm:rounded-[30px] border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#12151e]/80 p-5 sm:p-6 flex flex-col justify-between animate-pulse shrink-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-13 h-13 rounded-2xl bg-slate-200 dark:bg-slate-800" />
                    <div className="space-y-2 flex-1">
                      <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-20" />
                      <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-32" />
                    </div>
                  </div>
                  <div className="h-28 bg-slate-100 dark:bg-slate-800/60 rounded-xl" />
                  <div className="space-y-2">
                    <div className="h-7 bg-slate-200 dark:bg-slate-800 rounded w-28" />
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-20" />
                  </div>
                </div>
              ))
            : filteredStocks.map((stock) => {
                const { linePath, areaPath, gridLevels, padLeft, innerW } = generateWatchlistStyleChart(stock.sparkline);
                const changeSign = stock.changeAmount > 0 ? "+" : (stock.changeAmount < 0 ? "-" : "");
                const formattedPrice = `Rp ${stock.price.toLocaleString("id-ID")}`;
                const formattedNominal = `${changeSign}${Math.abs(stock.changeAmount).toLocaleString("id-ID")}`;
                const formattedPercent = `(${changeSign}${Math.abs(stock.changePercent).toFixed(2)}%)`;
                const isPositive = stock.isUp || stock.changePercent >= 0;

                return (
                  <div
                    key={stock.symbol}
                    onClick={() => onSelectStock && onSelectStock(stock.symbol)}
                    className="group relative min-w-[268px] w-[78vw] max-w-[315px] sm:w-[315px] sm:min-w-[315px] h-[335px] sm:h-[370px] rounded-2xl sm:rounded-[30px] bg-white dark:bg-gradient-to-b dark:from-[#181c28] dark:via-[#10131d] dark:to-[#0a0c12] border border-slate-200/90 dark:border-slate-800/90 hover:border-slate-300 dark:hover:border-slate-700 shadow-md dark:shadow-2xl p-5 sm:p-7 flex flex-col justify-between flex-shrink-0 cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-cyan-950/20 overflow-hidden"
                  >
                    {/* Subtle Ambient Glow Aura pada latar belakang kartu */}
                    <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 rounded-full bg-blue-500/5 blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-48 h-48 rounded-full bg-emerald-500/5 blur-3xl pointer-events-none" />

                    {/* BAGIAN ATAS: Logo Emiten + Ticker + Nama */}
                    <div className="flex items-center gap-3.5 z-10">
                      <div className="w-13 h-13 rounded-2xl bg-slate-50 border border-slate-200/80 dark:border-transparent dark:bg-white p-2.5 flex items-center justify-center shadow-sm dark:shadow-lg dark:shadow-black/30 flex-shrink-0">
                        <img
                          src={stock.logoUrl}
                          alt={stock.symbol}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            e.target.style.display = "none";
                            e.target.parentNode.innerText = stock.symbol;
                          }}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <span className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white block leading-tight">
                          {stock.symbol}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block truncate mt-0.5">
                          {stock.companyName}
                        </span>
                      </div>
                    </div>

                    {/* BAGIAN TENGAH: Kurva Finansial Watchlist Style (Garis Glow Hijau/Merah + Area Gradien + Grid Sumbu Y) */}
                    <div className="my-auto py-2 z-10 w-full overflow-hidden">
                      <svg
                        viewBox="0 0 280 110"
                        className="w-full h-28 overflow-visible"
                      >
                        <defs>
                          <linearGradient id={`area-grad-${stock.symbol}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity="0.28" />
                            <stop offset="65%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity="0.06" />
                            <stop offset="100%" stopColor={isPositive ? "#10b981" : "#ef4444"} stopOpacity="0.00" />
                          </linearGradient>

                          <filter id={`stockCardGlow-${stock.symbol}`} x="-20%" y="-20%" width="140%" height="140%">
                            <feGaussianBlur stdDeviation="2.2" result="coloredBlur" />
                            <feMerge>
                              <feMergeNode in="coloredBlur" />
                              <feMergeNode in="SourceGraphic" />
                            </feMerge>
                          </filter>
                        </defs>

                        {/* Garis Grid Horizontal & Label Harga Sumbu Y Persis Watchlist */}
                        {gridLevels.map((g, idx) => (
                          <g key={idx}>
                            <line
                              x1={padLeft}
                              y1={g.y}
                              x2={padLeft + innerW}
                              y2={g.y}
                              className="stroke-slate-200/50 dark:stroke-slate-800/60"
                              strokeDasharray="2 3"
                              strokeWidth="1"
                            />
                            <text
                              x={padLeft - 6}
                              y={g.y + 3}
                              textAnchor="end"
                              className="fill-slate-400 dark:fill-slate-500 text-[9px] font-mono select-none"
                            >
                              {g.val >= 1000 ? Math.round(g.val) : g.val.toFixed(1)}
                            </text>
                          </g>
                        ))}

                        {/* Area Gradien Halus di Bawah Kurva */}
                        <path
                          d={areaPath}
                          fill={`url(#area-grad-${stock.symbol})`}
                          stroke="none"
                        />

                        {/* Garis Saham Tegas Hijau/Merah */}
                        <path
                          d={linePath}
                          fill="none"
                          stroke={isPositive ? "#10b981" : "#ef4444"}
                          strokeWidth="2.4"
                          filter={`url(#stockCardGlow-${stock.symbol})`}
                        />
                      </svg>
                    </div>

                    {/* BAGIAN BAWAH: Harga Besar + Perubahan Nominal & Persen */}
                    <div className="z-10 space-y-1.5">
                      <div className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-slate-900 dark:text-white">
                        {formattedPrice}
                      </div>

                      <div className="flex items-center gap-2">
                        <div
                          className={`text-xs sm:text-sm font-bold font-mono tracking-wide ${
                            stock.isUp ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {formattedNominal} {formattedPercent}
                        </div>
                        <span className="text-[10px] font-semibold font-mono tracking-wider px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-800/90 dark:text-slate-400 dark:border-slate-700/60 uppercase">
                          1 Minggu
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
        </div>
      </section>
    </div>
  );
}

