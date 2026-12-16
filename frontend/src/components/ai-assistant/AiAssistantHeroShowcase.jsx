import React, { useState } from "react";

const FEATURED_EMITENS = [
  {
    symbol: "BBCA",
    name: "Bank Central Asia",
    tilt: "-rotate-6 translate-y-2",
    cardBg: "from-[#061836] via-[#09234e] to-[#041024]",
    accentGlow: "rgba(59, 130, 246, 0.28)",
    ringTint: "border-sky-400/25",
    fallbackBg: "bg-[#00529c]",
  },
  {
    symbol: "BMRI",
    name: "Bank Mandiri",
    tilt: "rotate-3 -translate-y-1.5",
    cardBg: "from-[#081733] via-[#0d244d] to-[#050f24]",
    accentGlow: "rgba(250, 204, 21, 0.22)",
    ringTint: "border-amber-300/25",
    fallbackBg: "bg-[#003d79]",
  },
  {
    symbol: "TLKM",
    name: "Telkom Indonesia",
    tilt: "-rotate-3 translate-y-1.5",
    cardBg: "from-[#2a090d] via-[#3d0e15] to-[#170508]",
    accentGlow: "rgba(244, 63, 94, 0.26)",
    ringTint: "border-rose-400/25",
    fallbackBg: "bg-[#e11d48]",
  },
];

function ShowcaseLogoCircle({ emiten, logoUrl }) {
  const [failedSrc, setFailedSrc] = useState(null);
  const src =
    logoUrl || `https://assets.stockbit.com/logos/companies/${emiten.symbol}.png`;
  const hasError = failedSrc === src;

  return (
    <div
      className={`w-9 h-9 sm:w-11 sm:h-11 lg:w-14 lg:h-14 rounded-full overflow-hidden ${emiten.fallbackBg} ring-1 ring-white/25 shadow-md flex items-center justify-center`}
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
        <span className="font-mono font-bold text-[10px] text-white">
          {emiten.symbol}
        </span>
      )}
    </div>
  );
}

function EmitenCard3D({ emiten, logoUrl, onSelectSymbol }) {
  return (
    <button
      type="button"
      onClick={() => onSelectSymbol?.(emiten.symbol)}
      title={`Tambahkan ${emiten.symbol} (${emiten.name})`}
      style={{
        boxShadow: `0 18px 34px -12px rgba(2, 6, 23, 0.55), 0 0 24px -8px ${emiten.accentGlow}`,
      }}
      className={`group relative w-14 h-16 sm:w-[74px] sm:h-[82px] lg:w-[92px] lg:h-[102px] rounded-2xl ${emiten.tilt} hover:rotate-0 hover:-translate-y-2.5 hover:scale-105 transition-all duration-300 cursor-pointer bg-gradient-to-br ${emiten.cardBg} border ${emiten.ringTint} overflow-hidden flex flex-col items-center justify-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400`}
    >
      {/* Kilau kaca halus di tepi atas */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
      />
      <ShowcaseLogoCircle emiten={emiten} logoUrl={logoUrl} />
      <span className="font-mono text-[9px] font-bold tracking-wider text-white/90">
        {emiten.symbol}
      </span>
    </button>
  );
}

function IndicatorObject3D({ src, alt, title, tilt }) {
  return (
    <div
      title={title}
      className={`relative w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 ${tilt} hover:rotate-0 hover:-translate-y-2.5 hover:scale-105 transition-all duration-300 flex items-center justify-center`}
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
 * Deretan 6 kartu 3D melayang (3 logo emiten + 3 kartu ilustrasi 3D pilar analisis saham) pada state New chat.
 */
export default function AiAssistantHeroShowcase({
  stockLogoMap = {},
  onSelectSymbol,
}) {
  const [emitenA, emitenB, emitenC] = FEATURED_EMITENS;

  return (
    <div
      className="flex flex-wrap items-center justify-center gap-2 sm:gap-3.5 lg:gap-5 py-2 select-none"
      aria-label="Sorotan emiten dan pilar analisis Investpedia"
    >
      {/* 1. Emiten BBCA */}
      <EmitenCard3D
        emiten={emitenA}
        logoUrl={stockLogoMap?.[emitenA.symbol]?.logoUrl || null}
        onSelectSymbol={onSelectSymbol}
      />

      {/* 2. Pilar Dinamika Harga & Teknikal (Candlestick, Tren & Kaca Pembesar) */}
      <IndicatorObject3D
        src="/images/ai-3d/obj-technical.png"
        alt="Analisis dinamika harga dan indikator teknikal"
        title="Dinamika Harga & Teknikal (MA, RSI-14, Volume)"
        tilt="rotate-6 -translate-y-1"
      />

      {/* 3. Emiten BMRI */}
      <EmitenCard3D
        emiten={emitenB}
        logoUrl={stockLogoMap?.[emitenB.symbol]?.logoUrl || null}
        onSelectSymbol={onSelectSymbol}
      />

      {/* 4. Pilar Sentimen Berita & Makro */}
      <IndicatorObject3D
        src="/images/ai-3d/obj-sentiment.png"
        alt="Sentimen berita dan kondisi pasar makro"
        title="Sentimen Berita & Kondisi Pasar Makro (IHSG)"
        tilt="-rotate-6 translate-y-1.5"
      />

      {/* 5. Emiten TLKM (paling kanan) */}
      <EmitenCard3D
        emiten={emitenC}
        logoUrl={stockLogoMap?.[emitenC.symbol]?.logoUrl || null}
        onSelectSymbol={onSelectSymbol}
      />
    </div>
  );
}
