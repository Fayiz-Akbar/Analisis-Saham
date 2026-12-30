import React from "react";
import { Camera, Check, CircleDot } from "lucide-react";
import { LoadingMark } from "@/components/ui/InvestpediaLoader";

const ZONE_META = {
  HIGH_RISK: {
    color: "#F43F5E",
    badgeClass:
      "bg-rose-50 border-rose-200/80 text-rose-700 dark:bg-white/[0.08] dark:border-white/25 dark:text-white",
  },
  MODERATE_RISK: {
    color: "#F59E0B",
    badgeClass:
      "bg-amber-50 border-amber-200/80 text-amber-800 dark:bg-amber-950/50 dark:border-amber-700/50 dark:text-amber-300",
  },
  GOOD_HEALTH: {
    color: "#10B981",
    badgeClass:
      "bg-emerald-50 border-emerald-200/80 text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-800/60 dark:text-[#34d399]",
  },
  EXCELLENT: {
    color: "#10B981",
    badgeClass:
      "bg-emerald-50 border-emerald-200/80 text-emerald-700 dark:bg-emerald-950/50 dark:border-emerald-800/60 dark:text-[#34d399]",
  },
};

const REQUIRED_SNAPSHOTS = 3;

export default function HealthScoreGauge({
  health,
  isRecording = false,
  onRecordSnapshot,
}) {
  const isInsufficient =
    !health || health.status === "DATA_INSUFFICIENT" || health.phsScore === null;
  const snapshotsCount = Math.max(0, Number(health?.snapshotsCount) || 0);
  const clampedSnaps = Math.min(REQUIRED_SNAPSHOTS, snapshotsCount);
  const remainingSnaps = Math.max(0, REQUIRED_SNAPSHOTS - clampedSnaps);
  const readinessPct = Math.round((clampedSnaps / REQUIRED_SNAPSHOTS) * 100);

  const score = isInsufficient
    ? 0
    : Math.max(0, Math.min(100, Number(health.phsScore) || 0));
  const zoneCode = health?.zone?.code || "MODERATE_RISK";
  const zoneMeta = ZONE_META[zoneCode] || ZONE_META.MODERATE_RISK;

  const size = 176;
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ringPercent = isInsufficient ? Math.max(readinessPct, 8) : score;
  const dashOffset = circumference - (ringPercent / 100) * circumference;

  const milestones = [
    { step: 1, label: "Hari 1" },
    { step: 2, label: "Hari 2" },
    { step: 3, label: "Hari 3" },
  ];

  return (
    <section
      aria-label="Meteran Audit Portfolio Health Score"
      className="edusim-paper p-5 sm:p-6 flex flex-col items-center text-center space-y-5"
    >
      <div className="w-full flex items-center justify-between gap-2">
        <h2 className="edusim-heading text-sm font-extrabold text-slate-900 dark:text-white">
          Skor Kesehatan (PHS)
        </h2>
        <span className="px-2.5 py-0.5 rounded-full bg-slate-100/90 dark:bg-white/[0.08] edusim-mono tabular-nums text-[11px] font-semibold text-slate-600 dark:text-[#D4D4D8]">
          n = {health?.periodReturnsCount ?? 0}
        </span>
      </div>

      {/* Cincin Progres Kesiapan Data / Skor PHS */}
      <div className="relative w-[176px] h-[176px] flex items-center justify-center">
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="w-full h-full"
          aria-hidden="true"
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-slate-200/75 dark:text-white/[0.08]"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={isInsufficient ? undefined : zoneMeta.color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            className={
              isInsufficient
                ? "stroke-[#F06055] dark:stroke-[#E3252F] transition-[stroke-dashoffset] duration-500 ease-out"
                : "transition-[stroke-dashoffset] duration-500 ease-out"
            }
          />
          {isInsufficient && (
            <g className="edusim-orbit-ring">
              <circle
                cx={size / 2}
                cy={strokeWidth / 2}
                r="4"
                className="fill-[#3B82F6] dark:fill-white"
              />
            </g>
          )}
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {isInsufficient ? (
            <>
              <span className="edusim-mono tabular-nums text-3xl font-extrabold text-slate-900 dark:text-white leading-none">
                {clampedSnaps}/{REQUIRED_SNAPSHOTS}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#A1A1AA] mt-1.5">
                Snapshot Harian
              </span>
            </>
          ) : (
            <>
              <span className="edusim-mono tabular-nums text-4xl font-extrabold text-slate-900 dark:text-white leading-none">
                {score}
              </span>
              <span className="edusim-mono text-[11px] font-semibold text-slate-400 dark:text-[#A1A1AA] mt-1">
                / 100
              </span>
            </>
          )}
        </div>
      </div>

      {isInsufficient ? (
        <div className="w-full space-y-4">
          {/* Stepper 3 Hari Menuju Pembukaan Skor PHS */}
          <div className="grid grid-cols-3 gap-2">
            {milestones.map((m) => {
              const done = clampedSnaps >= m.step;
              const isNext = clampedSnaps + 1 === m.step;
              return (
                <div
                  key={m.step}
                  className={`rounded-xl px-2 py-2.5 border flex flex-col items-center gap-1 transition-colors ${
                    done
                      ? "bg-emerald-50/85 dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-800/50 text-emerald-700 dark:text-[#34d399]"
                      : isNext
                        ? "bg-rose-50/75 dark:bg-white/[0.08] border-rose-200/80 dark:border-white/25 text-[#E3252F] dark:text-white"
                        : "bg-slate-50/80 dark:bg-white/[0.03] border-slate-200/70 dark:border-white/10 text-slate-400 dark:text-[#71717A]"
                  }`}
                >
                  {done ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.6]" aria-hidden="true" />
                  ) : (
                    <CircleDot className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span className="edusim-mono text-[10px] font-bold">
                    {m.label}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="text-xs text-slate-500 dark:text-[#A1A1AA] leading-relaxed">
            {remainingSnaps > 0
              ? `Butuh ${remainingSnaps} snapshot pada hari berbeda lagi untuk mengaktifkan skor komposit PHS.`
              : "Data snapshot siap untuk kalkulasi skor PHS."}
          </p>
        </div>
      ) : (
        <div className="space-y-1.5">
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-bold ${zoneMeta.badgeClass}`}
          >
            {health?.zone?.label}
          </span>
          <p className="text-xs text-slate-500 dark:text-[#A1A1AA] max-w-xs leading-relaxed">
            {health?.zone?.description}
          </p>
        </div>
      )}

      {onRecordSnapshot && (
        <button
          type="button"
          disabled={isRecording}
          onClick={onRecordSnapshot}
          className="edusim-btn-primary w-full min-h-[44px] px-4 text-xs font-bold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {isRecording ? (
            <LoadingMark size="xs" className="text-current" />
          ) : (
            <Camera className="w-4 h-4" aria-hidden="true" />
          )}
          <span>
            {isRecording ? "Merekam Snapshot..." : "Rekam Snapshot Hari Ini"}
          </span>
        </button>
      )}
    </section>
  );
}
