import React from "react";
import { AlertTriangle, Camera, Loader2 } from "lucide-react";

const ZONE_META = {
  HIGH_RISK: {
    color: "#F43F5E",
    badgeClass:
      "bg-rose-50 border-rose-200 text-rose-700 dark:bg-[#2a0e12] dark:border-[#4c151c] dark:text-[#f87171]",
  },
  MODERATE_RISK: {
    color: "#F59E0B",
    badgeClass:
      "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-700/60 dark:text-amber-300",
  },
  GOOD_HEALTH: {
    color: "#22C55E",
    badgeClass:
      "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]",
  },
  EXCELLENT: {
    color: "#10B981",
    badgeClass:
      "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]",
  },
};

export default function HealthScoreGauge({
  health,
  isRecording = false,
  onRecordSnapshot,
}) {
  const isInsufficient = !health || health.status === "DATA_INSUFFICIENT" || health.phsScore === null;
  const score = isInsufficient ? 0 : Math.max(0, Math.min(100, Number(health.phsScore) || 0));
  const zoneCode = health?.zone?.code || "MODERATE_RISK";
  const zoneMeta = ZONE_META[zoneCode] || ZONE_META.MODERATE_RISK;

  const size = 180;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  return (
    <section
      aria-label="Meteran Audit Portfolio Health Score"
      className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-6 flex flex-col items-center text-center space-y-5"
    >
      <div className="w-full flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-950 dark:text-white">
          Portfolio Health Score (PHS)
        </h2>
        <span className="text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
          n = {health?.periodReturnsCount ?? 0} periode
        </span>
      </div>

      {isInsufficient ? (
        <div className="w-full py-6 px-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200 dark:border-amber-800/50 space-y-3">
          <div className="w-11 h-11 rounded-xl bg-amber-100 dark:bg-amber-950/70 border border-amber-200 dark:border-amber-700/50 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-5 h-5 text-amber-700 dark:text-amber-300" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <div className="text-xs font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
              Skor Komposit Belum Tersedia
            </div>
            <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
              {health?.sufficiencyMessage ||
                "Data riwayat belum mencukupi untuk evaluasi risiko (Minimal 2 periode imbal hasil)"}
            </p>
            <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80">
              Saat ini tercatat {health?.snapshotsCount ?? 0} snapshot harian (dibutuhkan minimal 3 snapshot untuk menghasilkan 2 periode imbal hasil).
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4 w-full flex flex-col items-center">
          <div className="relative w-[180px] h-[180px] flex items-center justify-center">
            <svg
              width={size}
              height={size}
              viewBox={`0 0 ${size} ${size}`}
              className="-rotate-90"
              aria-hidden="true"
            >
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth={strokeWidth}
                className="text-slate-100 dark:text-[#1e1e1e]"
              />
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={zoneMeta.color}
                strokeWidth={strokeWidth}
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-extrabold font-mono tabular-nums text-slate-950 dark:text-white leading-none">
                {score}
              </span>
              <span className="text-[11px] font-mono text-slate-400 dark:text-slate-500 mt-1">
                / 100
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-md border text-xs font-bold ${zoneMeta.badgeClass}`}
            >
              {health?.zone?.label}
            </span>
            <p className="text-xs text-slate-600 dark:text-slate-400 max-w-xs leading-relaxed">
              {health?.zone?.description}
            </p>
          </div>
        </div>
      )}

      {onRecordSnapshot && (
        <button
          type="button"
          disabled={isRecording}
          onClick={onRecordSnapshot}
          className="w-full min-h-[42px] px-4 rounded-xl border border-slate-200 dark:border-[#272727] bg-slate-50 hover:bg-slate-100 dark:bg-[#151515] dark:hover:bg-[#1e1e1e] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
        >
          {isRecording ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Camera className="w-4 h-4" aria-hidden="true" />
          )}
          <span>
            {isRecording ? "Merekam Snapshot..." : "Rekam Snapshot Nilai Hari Ini"}
          </span>
        </button>
      )}
    </section>
  );
}
