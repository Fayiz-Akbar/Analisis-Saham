import React, { useState } from "react";

/**
 * Lanyard satin halus & klip karabiner metalik melengkung di puncak Kartu Investor Pass.
 * Light: pita satin pastel coral-amber-sky-mint + karabiner perak.
 * Dark : pita satin merah-hitam-putih khas Investpedia + karabiner gunmetal.
 */
export function LanyardClipRibbon({ className = "" }) {
  return (
    <div
      className={`flex flex-col items-center select-none pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 80 68" className="w-16 h-14 drop-shadow-sm" fill="none">
        <defs>
          <linearGradient id="esStrapLight" x1="18" y1="0" x2="62" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F87171" />
            <stop offset="35%" stopColor="#FBBF24" />
            <stop offset="70%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#60A5FA" />
          </linearGradient>
          <linearGradient id="esStrapDark" x1="20" y1="0" x2="60" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#34D399" />
            <stop offset="100%" stopColor="#818CF8" />
          </linearGradient>
          <linearGradient id="esMetalLight" x1="28" y1="24" x2="52" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#F1F5F9" />
            <stop offset="50%" stopColor="#94A3B8" />
            <stop offset="100%" stopColor="#CBD5E1" />
          </linearGradient>
          <linearGradient id="esMetalDark" x1="28" y1="24" x2="52" y2="62" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#52525B" />
            <stop offset="55%" stopColor="#27272A" />
            <stop offset="100%" stopColor="#71717A" />
          </linearGradient>
        </defs>

        {/* Pita Lanyard Satin */}
        <path
          d="M27 0H53L48 28H32L27 0Z"
          className="fill-[url(#esStrapLight)] dark:fill-[url(#esStrapDark)]"
        />
        <path
          d="M35 0H45L43 28H37L35 0Z"
          fill="#FFFFFF"
          fillOpacity="0.22"
        />

        {/* Ring Penghubung */}
        <rect
          x="30"
          y="26"
          width="20"
          height="7"
          rx="3.5"
          className="fill-[url(#esMetalLight)] dark:fill-[url(#esMetalDark)] stroke-slate-400/80 dark:stroke-white/30"
          strokeWidth="1.2"
        />

        {/* Karabiner Oval Halus */}
        <path
          d="M40 33C34.5 33 31 37 31 43V49C31 54.5 34.8 58 40 58C45.2 58 49 54.5 49 49V43C49 37 45.5 33 40 33ZM40 38C42.5 38 44 40 44 43V49C44 51.8 42.3 53.5 40 53.5C37.7 53.5 36 51.8 36 49V43C36 40 37.5 38 40 38Z"
          className="fill-[url(#esMetalLight)] dark:fill-[url(#esMetalDark)] stroke-slate-500/50 dark:stroke-white/25"
          strokeWidth="1.2"
        />

        {/* Slot penjepit pada kepala kartu */}
        <rect
          x="29"
          y="57"
          width="22"
          height="6"
          rx="3"
          className="fill-slate-300/90 dark:fill-white/20"
        />
      </svg>
    </div>
  );
}

/**
 * Ilustrasi Vektor Modern Halus: Skyline SCBD / Menara Bursa Efek Indonesia (IDX)
 * + kurva tren naik lembut + awan & pepohonan bulat minimalis.
 * Light: kaca biru langit & tren zamrud lembut.
 * Dark : kaca obsidian-perak bergaya malam Jakarta, cahaya jendela lembut, suar merah halus & kurva pertumbuhan zamrud.
 */
export function IdxSkylineIllustration({ className = "w-56 sm:w-64 h-auto" }) {
  return (
    <svg
      viewBox="0 0 320 120"
      className={`${className} shrink-0`}
      fill="none"
      role="img"
      aria-label="Ilustrasi skyline modern Bursa Efek Indonesia"
    >
      <defs>
        {/* Light Gradients */}
        <linearGradient id="esSkyTowerL" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#DBEAFE" />
        </linearGradient>
        <linearGradient id="esSkyTowerL2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#E0F2FE" />
        </linearGradient>
        <linearGradient id="esTrendL" x1="20" y1="95" x2="295" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#10B981" stopOpacity="0.95" />
        </linearGradient>

        {/* Dark Gradients (Obsidian Glass + Soft Silver Reflection + Subtle Emerald Trend) */}
        <linearGradient id="esSkyTowerD" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2B2D35" />
          <stop offset="55%" stopColor="#1A1B20" />
          <stop offset="100%" stopColor="#111114" />
        </linearGradient>
        <linearGradient id="esSkyTowerD2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#343742" />
          <stop offset="50%" stopColor="#1D1F26" />
          <stop offset="100%" stopColor="#111216" />
        </linearGradient>
        <linearGradient id="esTrendD" x1="20" y1="96" x2="275" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="48%" stopColor="#94A3B8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#34D399" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="esTrendAreaD" x1="0" y1="18" x2="0" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#34D399" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Pendaran halus di balik kurva pada mode gelap */}
      <path
        d="M18 96 C 68 92, 92 70, 128 74 C 166 78, 224 42, 272 18 V 108 H 18 Z"
        className="fill-transparent dark:fill-[url(#esTrendAreaD)]"
      />

      {/* Awan lembut */}
      <g className="fill-white/90 dark:fill-white/[0.05] stroke-slate-300/70 dark:stroke-white/14" strokeWidth="1.2">
        <path d="M24 38c0-4.4 3.6-8 8-8 1.3 0 2.5.3 3.6.9C37.2 26.8 41.2 24 46 24c6 0 11 4.6 11.4 10.5 3.2.6 5.6 3.4 5.6 6.8 0 3.7-3 6.7-6.7 6.7H32c-4.4 0-8-3.6-8-8z" />
        <path d="M244 50c0-3.3 2.7-6 6-6 1 0 2 .3 2.8.8 1.2-3 4.1-5.2 7.6-5.2 4.4 0 8 3.4 8.4 7.7 2.4.5 4.2 2.6 4.2 5.1 0 2.9-2.3 5.2-5.2 5.2H250c-3.3 0-6-2.7-6-6v-1.6z" />
      </g>

      {/* Kurva tren pasar melengkung halus */}
      <path
        d="M18 96 C 68 92, 92 70, 128 74 C 166 78, 224 42, 272 18"
        className="stroke-[url(#esTrendL)] dark:stroke-[url(#esTrendD)]"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M261 17 L 274 17 L 270 29"
        className="stroke-[#10B981] dark:stroke-[#34D399]"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Gedung Kiri */}
      <g>
        <rect
          x="58"
          y="50"
          width="36"
          height="58"
          rx="5"
          className="fill-white dark:fill-[url(#esSkyTowerD)] stroke-slate-400/75 dark:stroke-white/22"
          strokeWidth="1.3"
        />
        {/* Kilau kaca diagonal halus di dark mode */}
        <path d="M62 51 H76 L62 76 Z" className="fill-transparent dark:fill-white/[0.04]" />
        <rect x="64" y="59" width="24" height="2.6" rx="1.3" className="fill-sky-200 dark:fill-white/22" />
        <rect x="64" y="67" width="16" height="2.6" rx="1.3" className="fill-sky-200 dark:fill-white/45" />
        <rect x="64" y="75" width="24" height="2.6" rx="1.3" className="fill-sky-200 dark:fill-white/16" />
        <rect x="64" y="83" width="20" height="2.6" rx="1.3" className="fill-sky-200 dark:fill-white/28" />
      </g>

      {/* Menara Tengah Tinggi (SCBD Glass Spire) */}
      <g>
        <path
          d="M112 28 C 112 23, 122 18, 130 18 C 138 18, 148 23, 148 28 V 108 H 112 Z"
          className="fill-[url(#esSkyTowerL)] dark:fill-[url(#esSkyTowerD2)] stroke-slate-500/65 dark:stroke-white/30"
          strokeWidth="1.3"
        />
        <line x1="130" y1="11" x2="130" y2="18" className="stroke-slate-400 dark:stroke-white/50" strokeWidth="1.6" strokeLinecap="round" />
        {/* Titik suar merah lembut di puncak menara */}
        <circle cx="130" cy="10" r="2.2" className="fill-transparent dark:fill-[#F43F5E]" />
        {[34, 44, 54, 64, 74, 84, 94].map((y, idx) => (
          <line
            key={`m1-${y}`}
            x1="118"
            y1={y}
            x2={idx % 3 === 1 ? "136" : "142"}
            y2={y}
            className={
              idx === 1 || idx === 4
                ? "stroke-white/90 dark:stroke-white/50"
                : "stroke-white/80 dark:stroke-white/18"
            }
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Menara Kembar Lengkung Modern (IDX Tower) */}
      <g>
        <path
          d="M178 36 C 178 24, 196 14, 214 14 V 108 H 178 Z"
          className="fill-[url(#esSkyTowerL2)] dark:fill-[url(#esSkyTowerD2)] stroke-slate-500/65 dark:stroke-white/32"
          strokeWidth="1.3"
        />
        <path d="M180 36 C180 26 194 17 208 16 L180 64 Z" className="fill-transparent dark:fill-white/[0.05]" />
        <line x1="214" y1="8" x2="214" y2="14" className="stroke-slate-500 dark:stroke-white/55" strokeWidth="1.5" strokeLinecap="round" />
        {[32, 42, 52, 62, 72, 82, 92].map((y, i) => (
          <line
            key={`m2-${y}`}
            x1="184"
            y1={y}
            x2="208"
            y2={y}
            className={
              i === 1
                ? "stroke-emerald-500/75 dark:stroke-[#34D399]/80"
                : i === 3
                  ? "stroke-white/90 dark:stroke-white/45"
                  : "stroke-white/80 dark:stroke-white/18"
            }
            strokeWidth="2"
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Kubah & Gedung Kanan */}
      <g>
        <rect
          x="228"
          y="58"
          width="34"
          height="50"
          rx="5"
          className="fill-white/95 dark:fill-[url(#esSkyTowerD)] stroke-slate-400/70 dark:stroke-white/22"
          strokeWidth="1.3"
        />
        <path
          d="M150 96 C 150 86, 174 86, 174 96 V 108 H 150 Z"
          className="fill-emerald-100/90 dark:fill-white/[0.06] stroke-slate-400/70 dark:stroke-white/22"
          strokeWidth="1.2"
        />
        <rect x="234" y="67" width="22" height="2.6" rx="1.3" className="fill-sky-200 dark:fill-white/20" />
        <rect x="234" y="75" width="14" height="2.6" rx="1.3" className="fill-sky-200 dark:fill-white/45" />
        <rect x="234" y="83" width="22" height="2.6" rx="1.3" className="fill-sky-200 dark:fill-white/16" />
      </g>

      {/* Pohon bulat lembut di dasar skyline */}
      <g>
        <circle cx="44" cy="96" r="8.5" className="fill-emerald-200 dark:fill-emerald-500/15 stroke-emerald-500/40 dark:stroke-emerald-400/35" strokeWidth="1.2" />
        <line x1="44" y1="101" x2="44" y2="108" className="stroke-slate-400 dark:stroke-white/25" strokeWidth="1.5" />
        <circle cx="102" cy="98" r="6.5" className="fill-teal-200 dark:fill-white/[0.08] stroke-teal-500/40 dark:stroke-white/22" strokeWidth="1.2" />
        <line x1="102" y1="102" x2="102" y2="108" className="stroke-slate-400 dark:stroke-white/25" strokeWidth="1.4" />
        <circle cx="276" cy="96" r="8" className="fill-amber-200/90 dark:fill-white/[0.08] stroke-amber-500/40 dark:stroke-white/22" strokeWidth="1.2" />
        <line x1="276" y1="101" x2="276" y2="108" className="stroke-slate-400 dark:stroke-white/25" strokeWidth="1.5" />
        <circle cx="290" cy="99" r="5.5" className="fill-emerald-200 dark:fill-emerald-500/15 stroke-emerald-500/40 dark:stroke-emerald-400/30" strokeWidth="1.2" />
        <line x1="290" y1="103" x2="290" y2="108" className="stroke-slate-400 dark:stroke-white/25" strokeWidth="1.3" />
      </g>

      {/* Garis dasar tipis */}
      <line x1="14" y1="108" x2="306" y2="108" className="stroke-slate-300/90 dark:stroke-white/18" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Cincin Progres Modul Interaktif Ringan (pengganti dot matrix 10x10 pada hero ruang belajar).
 * Klik untuk beralih antara Progres Baca Modul dan Skor/Target Kuis.
 */
export function ModuleProgressOrbit({
  percent = 0,
  bestQuizScore = null,
  passingThreshold = 75,
  className = "w-28 h-28",
}) {
  const [mode, setMode] = useState("progress"); // "progress" | "quiz"
  const safeProgress = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
  const hasQuizScore = bestQuizScore !== null && bestQuizScore !== undefined;
  const quizDisplayVal = hasQuizScore
    ? Math.max(0, Math.min(100, Math.round(Number(bestQuizScore) || 0)))
    : Math.max(0, Math.min(100, Math.round(Number(passingThreshold) || 75)));

  const activeValue = mode === "progress" ? safeProgress : quizDisplayVal;
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (circumference * Math.max(activeValue, 4)) / 100;

  return (
    <button
      type="button"
      onClick={() => setMode((prev) => (prev === "progress" ? "quiz" : "progress"))}
      title="Klik untuk beralih tampilan progres materi dan skor kuis"
      className={`group relative inline-flex items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F06055] dark:focus-visible:ring-white transition-transform duration-200 hover:scale-[1.04] active:scale-[0.98] cursor-pointer shrink-0 ${className}`}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full" fill="none" aria-hidden="true">
        {/* Track dasar halus */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          className="stroke-slate-200/80 dark:stroke-white/10"
          strokeWidth="6"
        />
        {/* Busur progres animasi */}
        <circle
          cx="50"
          cy="50"
          r={radius}
          className={
            mode === "quiz"
              ? "stroke-emerald-500 dark:stroke-emerald-400 transition-[stroke-dashoffset] duration-500 ease-out"
              : "stroke-[#F06055] dark:stroke-sky-400 transition-[stroke-dashoffset] duration-500 ease-out"
          }
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform="rotate(-90 50 50)"
        />
        {/* Titik orbit halus berputar lambat */}
        <g className="edusim-orbit-ring">
          <circle
            cx="50"
            cy="10"
            r="3"
            className={
              mode === "quiz"
                ? "fill-emerald-500 dark:fill-emerald-300"
                : "fill-[#3B82F6] dark:fill-emerald-400"
            }
          />
        </g>
      </svg>

      <span className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <span className="edusim-mono tabular-nums text-lg font-extrabold text-slate-900 dark:text-white leading-none">
          {activeValue}%
        </span>
        <span className="text-[9.5px] font-semibold uppercase tracking-wider text-slate-400 dark:text-[#A1A1AA] mt-1">
          {mode === "progress" ? "Materi" : hasQuizScore ? "Skor Kuis" : "Target"}
        </span>
      </span>
    </button>
  );
}

/**
 * Visual Matriks 10x10 Titik Bulat Halus (1 Lot = 100 Lembar Saham)
 * langsung terinspirasi kartu utama pada referensi.
 */
export function LotMatrixVisual({ className = "w-36 h-36", showCaption = true }) {
  const dots = [];
  for (let row = 0; row < 10; row += 1) {
    for (let col = 0; col < 10; col += 1) {
      const idx = row * 10 + col;
      // Gradasi pastel lembut di light mode; merah-putih-abu halus di dark mode
      let cls = "fill-sky-400/80 dark:fill-sky-400/75";
      if (row < 3 && col < 7) cls = "fill-emerald-400/85 dark:fill-emerald-400/85";
      else if (col >= 7 && row < 6) cls = "fill-amber-400/85 dark:fill-amber-400/80";
      else if (row >= 7 && col >= 5) cls = "fill-rose-400/85 dark:fill-indigo-400/85";
      else if (row >= 6 && col < 5) cls = "fill-sky-400/80 dark:fill-sky-300/50";
      dots.push({ idx, x: 10 + col * 10, y: 10 + row * 10, cls });
    }
  }

  return (
    <div className={`inline-flex flex-col items-center gap-1.5 ${className}`}>
      <svg viewBox="0 0 110 110" className="w-full h-full" fill="none" aria-hidden="true">
        {dots.map((d) => (
          <circle key={d.idx} cx={d.x} cy={d.y} r="3.4" className={d.cls} />
        ))}
      </svg>
      {showCaption && (
        <span className="edusim-mono text-[10px] font-medium text-slate-500 dark:text-[#A1A1AA] whitespace-nowrap">
          10 × 10 = 100 Lembar
        </span>
      )}
    </div>
  );
}

/**
 * Ilustrasi Spot Vektor Modern Halus (menggantikan gaya pixel/robot).
 * Mendukung 5 varian kontekstual: megaphone, scholar, investor, trophy, compass.
 */
export function InvestMascotIllustration({
  variant = "megaphone",
  className = "w-24 h-24 sm:w-28 sm:h-28",
}) {
  if (variant === "megaphone") {
    return <LotMatrixVisual className={className} showCaption={true} />;
  }

  return (
    <svg
      viewBox="0 0 100 100"
      className={`${className} shrink-0`}
      fill="none"
      role="img"
      aria-label={`Ilustrasi ${variant} Investpedia`}
    >
      {/* Lingkaran kaca pastel/gelap latar */}
      <circle
        cx="50"
        cy="50"
        r="42"
        className="fill-sky-50/90 dark:fill-white/[0.04] stroke-slate-200/80 dark:stroke-white/12"
        strokeWidth="1.5"
      />

      {variant === "scholar" && (
        <g>
          {/* Buku modern terbuka & kurva analitik */}
          <rect x="24" y="30" width="24" height="38" rx="5" className="fill-white dark:fill-[#161619] stroke-slate-300 dark:stroke-white/25" strokeWidth="1.5" />
          <rect x="52" y="30" width="24" height="38" rx="5" className="fill-white dark:fill-[#161619] stroke-slate-300 dark:stroke-white/25" strokeWidth="1.5" />
          <line x1="30" y1="41" x2="42" y2="41" className="stroke-sky-400 dark:stroke-sky-400" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="30" y1="49" x2="40" y2="49" className="stroke-slate-300 dark:stroke-slate-500" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="30" y1="57" x2="38" y2="57" className="stroke-slate-300 dark:stroke-slate-600" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M57 58 L 62 50 L 66 53 L 72 42" className="stroke-emerald-500 dark:stroke-emerald-400" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {(variant === "investor" || variant === "trader") && (
        <g>
          {/* Grafik lilin halus modern */}
          <rect x="22" y="26" width="56" height="48" rx="10" className="fill-white dark:fill-[#151518] stroke-slate-200 dark:stroke-white/20" strokeWidth="1.5" />
          <line x1="34" y1="39" x2="34" y2="63" className="stroke-emerald-500 dark:stroke-white/80" strokeWidth="2" strokeLinecap="round" />
          <rect x="30" y="45" width="8" height="13" rx="3" className="fill-emerald-400 dark:fill-white" />
          <line x1="50" y1="34" x2="50" y2="60" className="stroke-rose-400 dark:stroke-white/60" strokeWidth="2" strokeLinecap="round" />
          <rect x="46" y="40" width="8" height="14" rx="3" className="fill-rose-400 dark:fill-white/60" />
          <line x1="66" y1="32" x2="66" y2="58" className="stroke-blue-500 dark:stroke-white/80" strokeWidth="2" strokeLinecap="round" />
          <rect x="62" y="36" width="8" height="16" rx="3" className="fill-blue-500 dark:fill-white/85" />
        </g>
      )}

      {variant === "trophy" && (
        <g>
          {/* Cincin progres kelulusan halus */}
          <circle cx="50" cy="50" r="28" className="stroke-emerald-200 dark:stroke-white/15" strokeWidth="6" />
          <circle
            cx="50"
            cy="50"
            r="28"
            className="stroke-emerald-500 dark:stroke-emerald-400"
            strokeWidth="6"
            strokeDasharray="145 180"
            strokeLinecap="round"
            transform="rotate(-90 50 50)"
          />
          <path d="M39 50 L 47 58 L 62 42" className="stroke-emerald-600 dark:stroke-white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}

      {variant === "compass" && (
        <g>
          {/* Kurva akumulasi DCA halus */}
          <rect x="20" y="24" width="60" height="52" rx="12" className="fill-white dark:fill-[#151518] stroke-slate-200 dark:stroke-white/20" strokeWidth="1.5" />
          <path d="M28 62 L 72 44" className="stroke-slate-300 dark:stroke-white/30" strokeWidth="2" strokeDasharray="4 4" strokeLinecap="round" />
          <path d="M28 62 C 38 58, 48 56, 56 46 C 62 39, 68 38, 73 34" className="stroke-emerald-500 dark:stroke-emerald-400" strokeWidth="3" strokeLinecap="round" />
          <circle cx="73" cy="34" r="4" className="fill-emerald-500 dark:fill-emerald-400" />
        </g>
      )}
    </svg>
  );
}

/**
 * Ikon Vektor Halus Minimalis untuk Ticket Stub.
 */
export function PixelTicketEmblem({ variant = "hourglass", className = "w-7 h-7" }) {
  return (
    <svg viewBox="0 0 28 28" className={`${className} shrink-0`} fill="none" aria-hidden="true">
      <rect x="2" y="2" width="24" height="24" rx="8" className="fill-white/80 dark:fill-white/10" />
      {variant === "candles" ? (
        <g strokeLinecap="round">
          <line x1="9" y1="8" x2="9" y2="20" className="stroke-emerald-600 dark:stroke-white" strokeWidth="2.2" />
          <line x1="14" y1="10" x2="14" y2="19" className="stroke-rose-500 dark:stroke-white/60" strokeWidth="2.2" />
          <line x1="19" y1="7" x2="19" y2="18" className="stroke-blue-500 dark:stroke-white" strokeWidth="2.2" />
        </g>
      ) : variant === "coins" ? (
        <g>
          <circle cx="12" cy="15" r="5" className="fill-amber-400/80 dark:fill-white/60" />
          <circle cx="17" cy="12" r="4.5" className="fill-emerald-400/85 dark:fill-white/85" />
        </g>
      ) : variant === "shield" ? (
        <path d="M14 6L8 8.5v5c0 4 2.7 6.8 6 8.5 3.3-1.7 6-4.5 6-8.5v-5L14 6z" className="stroke-emerald-600 dark:stroke-white" strokeWidth="2" strokeLinejoin="round" />
      ) : (
        <path d="M9 14l3.5 3.5L19.5 10" className="stroke-[#F06055] dark:stroke-white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

/**
 * Barcode vektor halus pada bagian bawah kartu Lanyard Glassmorphism.
 */
export function PassBarcodeStrip({ className = "w-full h-7", serialCode = "" }) {
  const bars = [
    [4, 2], [8, 1], [11, 3], [16, 1], [19, 2], [24, 1], [27, 2.5], [32, 1.5],
    [36, 1], [40, 2], [44, 3], [49, 1], [52, 2], [57, 1], [60, 2.5], [65, 2],
    [70, 1], [73, 2], [77, 1], [81, 3], [86, 1.5], [90, 1], [93, 2], [97, 3],
    [103, 1], [106, 2], [111, 2.5], [116, 1], [120, 2], [124, 1], [128, 3],
    [133, 2], [138, 1], [141, 2], [146, 2.5], [151, 1], [155, 2], [160, 2],
    [165, 1], [168, 3], [173, 1.5], [178, 1], [182, 2], [186, 2.5], [192, 1.5],
  ];

  return (
    <div className="space-y-1">
      <svg
        viewBox="0 0 200 24"
        preserveAspectRatio="none"
        className={className}
        fill="none"
        aria-hidden="true"
      >
        {bars.map(([x, w], idx) => (
          <rect
            key={idx}
            x={x}
            y="1"
            width={w}
            height="22"
            rx="0.5"
            className="fill-slate-800/85 dark:fill-white/75"
          />
        ))}
      </svg>
      {serialCode && (
        <p className="edusim-mono text-[9.5px] tracking-[0.18em] text-center uppercase text-slate-400 dark:text-[#71717A]">
          {serialCode}
        </p>
      )}
    </div>
  );
}
