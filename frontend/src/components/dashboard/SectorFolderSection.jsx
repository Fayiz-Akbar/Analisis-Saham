import React, { useEffect, useMemo, useRef, useState } from "react";
import GlassFolder from "@/components/ui/glass-folder-cards";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

const FOLDER_BLUEPRINTS = [
  {
    id: "ALL",
    sectorKey: "ALL",
    label: "Semua Sektor",
    defaultMeta: "80 Emiten IDX80",
    preferredSymbols: ["BBCA", "ASII", "TLKM", "ADRO"],
    matchSector: () => true,
    description: "Seluruh emiten konstituen likuid Bursa Efek Indonesia.",
  },
  {
    id: "FINANCIALS",
    sectorKey: "Financials",
    label: "Keuangan & Bank",
    defaultMeta: "Big 4 & Finansial",
    preferredSymbols: ["BBCA", "BBRI", "BMRI", "BBNI"],
    matchSector: (sec) => sec === "Financials",
    description: "Perbankan komersial, asuransi, dan sekuritas nasional.",
  },
  {
    id: "ENERGY",
    sectorKey: "Energy",
    label: "Energi & Tambang",
    defaultMeta: "Batubara & Migas",
    preferredSymbols: ["ADRO", "PTBA", "PGAS", "MEDC"],
    matchSector: (sec) => sec === "Energy",
    description: "Eksplorasi energi fosil, energi baru terbarukan, dan migas.",
  },
  {
    id: "CONSUMER",
    sectorKey: "Consumer Non-Cyclicals",
    label: "Konsumer & Ritel",
    defaultMeta: "Barang Konsumsi Primer",
    preferredSymbols: ["ICBP", "INDF", "UNVR", "AMRT"],
    matchSector: (sec) => String(sec || "").includes("Consumer"),
    description: "Industri makanan minuman, kebutuhan pokok, dan jaringan ritel.",
  },
  {
    id: "INFRA_TECH",
    sectorKey: "Infrastructures",
    label: "Infrastruktur & Tekno",
    defaultMeta: "Telko & Digital",
    preferredSymbols: ["TLKM", "ISAT", "TOWR", "GOTO"],
    matchSector: (sec) => sec === "Infrastructures" || sec === "Technology",
    description: "Jaringan serat optik, menara seluler, dan platform digital.",
  },
];

function formatLiveMeta(stock) {
  const parts = [];
  if (Number.isFinite(stock.per) && stock.per > 0 && stock.per < 500) {
    parts.push(`PER: ${stock.per.toFixed(1).replace(".", ",")}x`);
  }
  if (Number.isFinite(stock.roe)) {
    const roePct = Math.abs(stock.roe) <= 2 ? stock.roe * 100 : stock.roe;
    if (Math.abs(roePct) < 500) {
      parts.push(`ROE: ${roePct.toFixed(1).replace(".", ",")}%`);
    }
  }
  if (parts.length < 2 && Number.isFinite(stock.pbv) && stock.pbv > 0 && stock.pbv < 100) {
    parts.push(`PBV: ${stock.pbv.toFixed(1).replace(".", ",")}x`);
  }
  if (parts.length === 0 && Number.isFinite(stock.marketCap) && stock.marketCap > 0) {
    const trillion = stock.marketCap / 1e12;
    if (trillion >= 1) {
      parts.push(`Kap: Rp ${Math.round(trillion).toLocaleString("id-ID")} T`);
    }
  }
  return parts.slice(0, 2).join(" | ") || stock.sector || "IDX80";
}

function toFolderFile(stock) {
  const trend =
    Array.isArray(stock.sparkline) && stock.sparkline.length >= 2
      ? stock.sparkline
      : [stock.open || stock.price || 0, stock.price || 0];

  return {
    name: stock.symbol,
    ticker: stock.symbol,
    companyName: stock.companyName || stock.symbol,
    price: Number(stock.price) || 0,
    changePercent: Number(stock.changePercent) || 0,
    isPositive: Number(stock.changePercent) >= 0,
    logo: stock.logoUrl || `https://assets.stockbit.com/logos/companies/${stock.symbol}.png`,
    sector: stock.sector || "IDX80",
    meta: formatLiveMeta(stock),
    trend,
  };
}

/**
 * Klaster Berkas Kategori Saham IDX80 menggunakan Glass Folder Cards
 * Seluruh harga, perubahan %, dan rasio fundamental diambil langsung dari data live Dashboard.
 */
export default function SectorFolderSection({
  stocks = [],
  onSelectStock,
  onOpenCategoryTable,
}) {
  const scrollRef = useRef(null);
  const [folderWidth, setFolderWidth] = useState(() =>
    typeof window !== "undefined" && window.innerWidth < 430 ? 270 : 330
  );

  useEffect(() => {
    const updateWidth = () => {
      setFolderWidth(window.innerWidth < 430 ? 270 : 330);
    };
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const amount = window.innerWidth < 640 ? 300 : 380;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -amount : amount,
        behavior: "smooth",
      });
    }
  };

  const sectorFolders = useMemo(() => {
    const bySymbol = new Map();
    for (const s of stocks) {
      if (s?.symbol) bySymbol.set(s.symbol.toUpperCase(), s);
    }

    return FOLDER_BLUEPRINTS.map((bp) => {
      const sectorMatches = stocks.filter((s) => bp.matchSector(s.sector));
      const picked = [];
      const seen = new Set();

      for (const sym of bp.preferredSymbols) {
        const match = bySymbol.get(sym);
        if (match && !seen.has(match.symbol)) {
          picked.push(match);
          seen.add(match.symbol);
        }
      }

      for (const s of sectorMatches) {
        if (picked.length >= 4) break;
        if (!seen.has(s.symbol)) {
          picked.push(s);
          seen.add(s.symbol);
        }
      }

      return {
        id: bp.id,
        sectorKey: bp.sectorKey,
        label: bp.label,
        meta:
          sectorMatches.length > 0
            ? `${sectorMatches.length} Emiten IDX80`
            : bp.defaultMeta,
        tone: "dark",
        art: "none",
        files: picked.slice(0, 4).map(toFolderFile),
        description: bp.description,
      };
    });
  }, [stocks]);

  return (
    <section className="space-y-4 pt-2">
      {/* Header Bagian: Judul Bersih Kategori Saham + Tombol Geser */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Kategori Saham
          </h2>
        </div>

        {/* Panah Geser Kiri / Kanan */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => scroll("left")}
            className="p-1.5 rounded-xl border border-slate-200 dark:border-white/10 hover:border-slate-400 dark:hover:border-white/25 text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
            title="Geser ke kiri"
            aria-label="Geser ke kiri"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll("right")}
            className="p-1.5 rounded-xl border border-slate-200 dark:border-white/10 hover:border-slate-400 dark:hover:border-white/25 text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white transition-colors cursor-pointer"
            title="Geser ke kanan"
            aria-label="Geser ke kanan"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Row Horizontal Berkas Kategori (Glass Folder Cards) */}
      <div
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto no-scrollbar scroll-smooth pb-4 pt-1 snap-x snap-mandatory"
      >
        {sectorFolders.map((item, index) => (
          <div
            key={item.id}
            className="w-[calc(100vw-2.25rem)] max-w-[360px] sm:w-[370px] sm:max-w-none shrink-0 snap-start flex flex-col items-center p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl border border-slate-200 dark:border-white/10 bg-white/70 dark:bg-[#0c0e14]/90 backdrop-blur-md hover:border-slate-400 dark:hover:border-white/25 transition-colors group"
          >
            {/* Objek Glass Folder Interaktif */}
            <div className="flex justify-center w-full py-1.5 sm:py-2 overflow-hidden">
              <GlassFolder
                label={item.label}
                meta={item.meta}
                tone={item.tone}
                art={item.art}
                files={item.files}
                width={folderWidth}
                action="more"
                labelPlacement="bottom-left"
                appearDelay={index * 90}
                menu={[
                  {
                    label: `Buka ${item.label}`,
                    onSelect: () => onOpenCategoryTable?.(item.sectorKey),
                  },
                ]}
                onFileSelect={(file) => {
                  const targetSymbol = file?.ticker || file?.name;
                  if (targetSymbol) {
                    onSelectStock?.(targetSymbol);
                  }
                }}
              />
            </div>

            {/* Keterangan & Tombol Akses Buka Sektor */}
            <div className="w-full pt-3 mt-1 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-xs">
              <span className="text-slate-500 dark:text-slate-400 font-medium truncate max-w-[220px]">
                {item.description}
              </span>

              <button
                type="button"
                onClick={() => onOpenCategoryTable?.(item.sectorKey)}
                className="px-3.5 py-1.5 rounded-xl font-bold bg-slate-900 text-white dark:bg-white dark:text-slate-950 hover:opacity-90 transition-opacity flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <span>Buka</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
