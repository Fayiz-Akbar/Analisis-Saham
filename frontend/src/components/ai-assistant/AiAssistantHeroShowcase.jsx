import React, { useState } from "react";

const FEATURED_EMITENS = [
  {
    symbol: "BBCA",
    name: "Bank Central Asia",
    tilt: "-rotate-6 translate-y-2",
    fallbackBg: "bg-[#00529c]",
  },
  {
    symbol: "BMRI",
    name: "Bank Mandiri",
    tilt: "rotate-3 -translate-y-1.5",
    fallbackBg: "bg-[#003d79]",
  },
  {
    symbol: "TLKM",
    name: "Telkom Indonesia",
    tilt: "-rotate-3 translate-y-1.5",
    fallbackBg: "bg-[#e11d48]",
  },
];

function EmitenCoin3D({ emiten, logoUrl, onSelectSymbol }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const src =
    logoUrl || `https://assets.stockbit.com/logos/companies/${emiten.symbol}.png`;
  const hasError = failedSrc === src;

  return (
    <button
      type="button"
      onClick={() => onSelectSymbol?.(emiten.symbol)}
      title={`Tambahkan ${emiten.symbol} (${emiten.name})`}
      aria-label={`Tambahkan emiten ${emiten.symbol}`}
      className={`group relative w-14 h-14 sm:w-[70px] sm:h-[70px] lg:w-20 lg:h-20 rounded-full p-[4px] sm:p-[5px] ${emiten.tilt} hover:rotate-0 hover:-translate-y-2.5 hover:scale-105 transition-all duration-300 cursor-pointer bg-[#141720] ring-1 ring-white/10 shadow-[0_14px_24px_-8px_rgba(0,0,0,0.65)] shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400`}
    >
      {/* Ring dalam koin 3D dengan tepi gelap bersih */}
      <div
        className={`relative w-full h-full rounded-full overflow-hidden ${emiten.fallbackBg} flex items-center justify-center`}
      >
        {!hasError ? (
          <img
            src={src}
            alt={emiten.symbol}
            onError={() => setFailedSrc(src)}
            loading="lazy"
            className="w-full h-full object-cover scale-[1.3] select-none pointer-events-none"
          />
        ) : (
          <span className="font-mono font-bold text-xs text-white">
            {emiten.symbol}
          </span>
        )}
      </div>
    </button>
  );
}

function IndicatorObject3D({ src, alt, title, tilt }) {
  return (
    <div
      title={title}
      className={`relative w-16 h-16 sm:w-22 sm:h-22 lg:w-28 lg:h-28 ${tilt} hover:rotate-0 hover:-translate-y-2.5 hover:scale-105 transition-all duration-300 flex items-center justify-center`}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="w-full h-full object-contain select-none pointer-events-none drop-shadow-[0_14px_16px_rgba(2,6,23,0.38)] dark:drop-shadow-[0_16px_20px_rgba(0,0,0,0.7)]"
      />
    </div>
  );
}

/**
 * Deretan 5 elemen 3D melayang (3 koin logo emiten + 2 ikon 3D pilar analisis saham) pada state New chat.
 */
export default function AiAssistantHeroShowcase({
  stockLogoMap = {},
  onSelectSymbol,
}) {
  const [emitenA, emitenB, emitenC] = FEATURED_EMITENS;

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 lg:gap-6 py-2 select-none"
      aria-label="Sorotan emiten dan pilar analisis Investpedia"
    >
      {/* 1. Koin Emiten BBCA */}
      <EmitenCoin3D
        emiten={emitenA}
        logoUrl={stockLogoMap?.[emitenA.symbol]?.logoUrl || null}
        onSelectSymbol={onSelectSymbol}
      />

      {/* 2. Pilar Dinamika Harga & Teknikal (Candlestick, Tren & Kaca Pembesar) */}
      <IndicatorObject3D
        src="/images/ai-3d/obj-technical.png?v=2"
        alt="Analisis dinamika harga dan indikator teknikal"
        title="Dinamika Harga & Teknikal (MA, RSI-14, Volume)"
        tilt="rotate-6 -translate-y-1"
      />

      {/* 3. Koin Emiten BMRI */}
      <EmitenCoin3D
        emiten={emitenB}
        logoUrl={stockLogoMap?.[emitenB.symbol]?.logoUrl || null}
        onSelectSymbol={onSelectSymbol}
      />

      {/* 4. Pilar Fundamental & Valuasi (Donut Kaca, Grafik & Koin Laba) */}
      <IndicatorObject3D
        src="/images/ai-3d/obj-fundamental.png?v=2"
        alt="Analisis fundamental dan valuasi emiten"
        title="Fundamental & Valuasi (PER, PBV, ROE, DER)"
        tilt="-rotate-6 translate-y-1"
      />

      {/* 5. Koin Emiten TLKM (paling kanan) */}
      <EmitenCoin3D
        emiten={emitenC}
        logoUrl={stockLogoMap?.[emitenC.symbol]?.logoUrl || null}
        onSelectSymbol={onSelectSymbol}
      />
    </div>
  );
}
