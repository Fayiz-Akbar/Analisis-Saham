import React, { useState } from "react";
import { INTERACTIVE_VISUAL_DATA, TRACK_EDITORIAL_META } from "../../utils/catalogHelpers";
import { LEVEL_ORDER } from "../../utils/learningHelpers";

export default function CatalogInteractiveVisual({
  selectedLevel = "BEGINNER",
  onSelectLevel,
  volumes = [],
  onJumpToLevel,
  isLoading = false,
}) {
  const [lotCount, setLotCount] = useState(1);
  const [activePillarId, setActivePillarId] = useState("ROE");
  const [activeMilestoneId, setActiveMilestoneId] = useState("m6");

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Memuat grafik konsep interaktif"
        className="h-72 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] animate-pulse motion-reduce:animate-none"
      />
    );
  }

  const activeVol = volumes.find((v) => v.level === selectedLevel) || volumes[0] || null;
  const activeMeta = TRACK_EDITORIAL_META[selectedLevel] || TRACK_EDITORIAL_META.BEGINNER;
  const activePillar =
    INTERACTIVE_VISUAL_DATA.fundamentalPillars.find((p) => p.id === activePillarId) ||
    INTERACTIVE_VISUAL_DATA.fundamentalPillars[2];
  const activeMilestone =
    INTERACTIVE_VISUAL_DATA.dcaMilestones.find((m) => m.id === activeMilestoneId) ||
    INTERACTIVE_VISUAL_DATA.dcaMilestones[1];

  return (
    <div className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] overflow-hidden">
      <div className={`h-0.5 w-full ${activeMeta.accentBarClass}`} />

      {/* Pemilih 3 Visual Interaktif per Level */}
      <div
        role="tablist"
        aria-label="Pilih visual konsep kurikulum"
        className="px-4 py-3 border-b border-slate-200 dark:border-[#20232b] flex flex-wrap items-center gap-1.5"
      >
        {LEVEL_ORDER.map((lvl) => {
          const meta = TRACK_EDITORIAL_META[lvl];
          const active = selectedLevel === lvl;
          return (
            <button
              key={lvl}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectLevel(lvl)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                active
                  ? "bg-slate-950 text-white dark:bg-white dark:text-slate-950"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#171920]"
              }`}
            >
              {meta.visualTab}
            </button>
          );
        })}
      </div>

      {/* Kanvas Visual SVG Interaktif */}
      <div className="p-5 sm:p-6 min-h-[216px] flex flex-col justify-between gap-4">
        {selectedLevel === "BEGINNER" && (
          <>
            <svg viewBox="0 0 320 120" role="img" aria-label="Diagram interaktif satuan lot saham BEI" className="w-full h-32">
              {Array.from({ length: Math.min(lotCount, 5) }).map((_, stackIdx) => {
                if (stackIdx === 0) return null;
                const offset = stackIdx * 10;
                return (
                  <rect
                    key={stackIdx}
                    x={36 + offset}
                    y={14 + offset * 0.45}
                    width="96"
                    height="92"
                    rx="10"
                    className="fill-slate-100 dark:fill-[#161922] stroke-slate-300 dark:stroke-[#2b3140]"
                    strokeWidth="1.5"
                  />
                );
              })}
              <rect x="24" y="10" width="96" height="92" rx="10" className="fill-white dark:fill-[#0e1015] stroke-slate-900 dark:stroke-slate-200" strokeWidth="1.75" />
              {Array.from({ length: 100 }).map((_, idx) => {
                const col = idx % 10;
                const row = Math.floor(idx / 10);
                const highlight = row === 0 && col === 0;
                return (
                  <circle
                    key={idx}
                    cx={36 + col * 8}
                    cy={21 + row * 7.8}
                    r={highlight ? 2.4 : 1.7}
                    className={highlight ? "fill-[#e3252f]" : "fill-slate-400 dark:fill-slate-500"}
                  />
                );
              })}
              <line x1="176" y1="56" x2="198" y2="56" className="stroke-slate-300 dark:stroke-slate-700" strokeWidth="1.5" strokeDasharray="3 3" />
              <rect x="204" y="26" width="98" height="60" rx="10" className="fill-slate-50 dark:fill-[#151820] stroke-slate-200 dark:stroke-[#282d3a]" strokeWidth="1.5" />
              <text x="253" y="53" textAnchor="middle" className="fill-slate-950 dark:fill-white font-mono text-[18px] font-bold">
                {lotCount * 100}
              </text>
              <text x="253" y="70" textAnchor="middle" className="fill-slate-500 dark:fill-slate-400 text-[10px] font-medium">
                lembar saham
              </text>
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {INTERACTIVE_VISUAL_DATA.lotSteps.map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={lotCount === n}
                    onClick={() => setLotCount(n)}
                    className={`min-h-[34px] px-3 rounded-md text-xs font-mono tabular-nums font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                      lotCount === n
                        ? "bg-[#e3252f] border-[#e3252f] text-white"
                        : "bg-slate-50 dark:bg-[#15171e] border-slate-200 dark:border-[#272b36] text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {n} Lot
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                {lotCount} Lot = {lotCount * 100} Lembar
              </span>
            </div>
          </>
        )}

        {selectedLevel === "INTERMEDIATE" && (
          <>
            <svg viewBox="0 0 320 120" role="img" aria-label="Diagram interaktif 4 pilar rasio fundamental" className="w-full h-32">
              <line x1="28" y1="96" x2="292" y2="96" className="stroke-slate-200 dark:stroke-[#272b36]" strokeWidth="1.5" />
              {INTERACTIVE_VISUAL_DATA.fundamentalPillars.map((pillar, i) => {
                const barW = 40;
                const x = 44 + i * 64;
                const barH = Math.round((pillar.heightPct / 100) * 72);
                const y = 96 - barH;
                const active = pillar.id === activePillar.id;
                return (
                  <g key={pillar.id}>
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx="6"
                      className={active ? "fill-emerald-600 dark:fill-[#34d399]" : "fill-slate-200 dark:fill-[#222632]"}
                    />
                    {active && <circle cx={x + barW / 2} cy={y - 8} r="3.5" className="fill-[#e3252f]" />}
                    <text
                      x={x + barW / 2}
                      y="112"
                      textAnchor="middle"
                      className={`font-mono text-[10px] font-bold ${active ? "fill-slate-950 dark:fill-white" : "fill-slate-500 dark:fill-slate-400"}`}
                    >
                      {pillar.code}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {INTERACTIVE_VISUAL_DATA.fundamentalPillars.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={p.id === activePillar.id}
                    onClick={() => setActivePillarId(p.id)}
                    className={`min-h-[34px] px-2.5 rounded-md text-xs font-mono font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                      p.id === activePillar.id
                        ? "bg-emerald-600 border-emerald-600 text-white"
                        : "bg-slate-50 dark:bg-[#15171e] border-slate-200 dark:border-[#272b36] text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {p.code}
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono text-slate-700 dark:text-slate-300">
                {activePillar.code} = {activePillar.formula}
              </span>
            </div>
          </>
        )}

        {selectedLevel === "ADVANCED" && (
          <>
            <svg viewBox="0 0 320 120" role="img" aria-label="Grafik interaktif fluktuasi harga terhadap rata-rata biaya DCA" className="w-full h-32">
              <line x1="28" y1="62" x2="296" y2="62" className="stroke-slate-200 dark:stroke-[#232732]" strokeWidth="1" strokeDasharray="4 4" />
              <polyline fill="none" points="32,48 76,34 120,76 162,96 218,64 278,32" className="stroke-slate-400 dark:stroke-slate-500" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 32 58 Q 100 68, 162 72 T 278 52" fill="none" className="stroke-emerald-600 dark:stroke-[#34d399]" strokeWidth="2.5" strokeLinecap="round" />
              <line x1={activeMilestone.cx} y1={Math.min(activeMilestone.cy, activeMilestone.priceY)} x2={activeMilestone.cx} y2={Math.max(activeMilestone.cy, activeMilestone.priceY)} className="stroke-[#e3252f]/60" strokeWidth="1.5" strokeDasharray="2 2" />
              <circle cx={activeMilestone.cx} cy={activeMilestone.priceY} r="4" className="fill-slate-400 dark:fill-slate-500" />
              <circle cx={activeMilestone.cx} cy={activeMilestone.cy} r="6" className="fill-[#e3252f]" />
              <circle cx={activeMilestone.cx} cy={activeMilestone.cy} r="10" className="fill-[#e3252f]/15" />
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {INTERACTIVE_VISUAL_DATA.dcaMilestones.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={m.id === activeMilestone.id}
                    onClick={() => setActiveMilestoneId(m.id)}
                    className={`min-h-[34px] px-3 rounded-md text-xs font-mono font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                      m.id === activeMilestone.id
                        ? "bg-amber-600 border-amber-600 text-white"
                        : "bg-slate-50 dark:bg-[#15171e] border-slate-200 dark:border-[#272b36] text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <span className="text-xs text-slate-700 dark:text-slate-300">
                {activeMilestone.caption}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Footer Ringkas */}
      {activeVol && (
        <div className="px-5 py-3 border-t border-slate-100 dark:border-[#1e2028] bg-slate-50/70 dark:bg-[#0c0d11] flex items-center justify-between gap-2 text-xs">
          <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
            Level {activeVol.meta.label} · {activeVol.modules.length} modul · {activeVol.totalMinutes} mnt
          </span>
          <button
            type="button"
            onClick={() => onJumpToLevel(activeVol.level)}
            className="font-semibold text-slate-900 dark:text-white hover:text-[#e3252f] dark:hover:text-[#f87171] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] rounded"
          >
            Lihat Jilid {activeVol.meta.volumeCode}
          </button>
        </div>
      )}
    </div>
  );
}
