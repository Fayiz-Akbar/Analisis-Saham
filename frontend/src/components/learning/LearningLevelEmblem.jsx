import React from "react";
import { BarChart3, BookOpen, ShieldCheck } from "lucide-react";

const LEVEL_EMBLEM_CONFIG = {
  BEGINNER: {
    Icon: BookOpen,
    track: "01",
    wrapperClass:
      "bg-sky-50 border-sky-200/80 text-sky-700 dark:bg-sky-950/40 dark:border-sky-800/40 dark:text-sky-300",
  },
  INTERMEDIATE: {
    Icon: BarChart3,
    track: "02",
    wrapperClass:
      "bg-emerald-50 border-emerald-200/80 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800/40 dark:text-emerald-300",
  },
  ADVANCED: {
    Icon: ShieldCheck,
    track: "03",
    wrapperClass:
      "bg-amber-50 border-amber-200/80 text-amber-700 dark:bg-amber-950/40 dark:border-amber-800/40 dark:text-amber-300",
  },
};

const SIZE_CLASSES = {
  sm: "w-10 h-10 rounded-lg",
  md: "w-14 h-14 rounded-xl",
  lg: "w-16 h-16 rounded-2xl",
};

const ICON_SIZE_CLASSES = {
  sm: "w-4 h-4",
  md: "w-5 h-5",
  lg: "w-6 h-6",
};

export default function LearningLevelEmblem({ level = "BEGINNER", size = "md" }) {
  const cfg = LEVEL_EMBLEM_CONFIG[level] || LEVEL_EMBLEM_CONFIG.BEGINNER;
  const IconComp = cfg.Icon;
  const boxClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const iconClass = ICON_SIZE_CLASSES[size] || ICON_SIZE_CLASSES.md;

  return (
    <div
      className={`${boxClass} border flex flex-col items-center justify-center shrink-0 relative ${cfg.wrapperClass}`}
      aria-hidden="true"
    >
      <IconComp className={iconClass} />
      {size !== "sm" && (
        <span className="text-[10px] font-mono tabular-nums font-semibold leading-none mt-1 opacity-80">
          {cfg.track}
        </span>
      )}
    </div>
  );
}
