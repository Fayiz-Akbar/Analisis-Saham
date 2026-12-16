import React from "react";

const CONTAINER_STYLES = {
  BEGINNER:
    "bg-slate-50 border-slate-200 dark:bg-[#15171d] dark:border-[#262a35]",
  INTERMEDIATE:
    "bg-emerald-50/60 border-emerald-200/80 dark:bg-[#0d1c17] dark:border-[#1b3a2e]",
  ADVANCED:
    "bg-amber-50/60 border-amber-200/80 dark:bg-[#1d170c] dark:border-[#3a2e18]",
};

export default function CatalogTopicIllustration({
  topicKey = "lot",
  level = "BEGINNER",
}) {
  const frameClass = CONTAINER_STYLES[level] || CONTAINER_STYLES.BEGINNER;

  return (
    <div
      aria-hidden="true"
      className={`w-14 h-14 rounded-xl border flex items-center justify-center shrink-0 transition-transform motion-reduce:transition-none group-hover:scale-[1.03] ${frameClass}`}
    >
      <svg viewBox="0 0 40 40" className="w-8 h-8">
        {topicKey === "lot" && (
          <g>
            {[0, 1, 2].map((r) =>
              [0, 1, 2].map((c) => {
                const isAccent = r === 0 && c === 2;
                return (
                  <rect
                    key={`${r}-${c}`}
                    x={7 + c * 9}
                    y={7 + r * 9}
                    width="7"
                    height="7"
                    rx="1.5"
                    className={
                      isAccent
                        ? "fill-[#e3252f]"
                        : "fill-slate-700/80 dark:fill-slate-300/80"
                    }
                  />
                );
              })
            )}
          </g>
        )}

        {topicKey === "index" && (
          <g>
            <line
              x1="10"
              y1="14"
              x2="10"
              y2="30"
              className="stroke-slate-700 dark:stroke-slate-300"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <rect
              x="8"
              y="18"
              width="4"
              height="8"
              rx="1"
              className="fill-slate-700 dark:fill-slate-300"
            />
            <line
              x1="20"
              y1="10"
              x2="20"
              y2="28"
              className="stroke-slate-700 dark:stroke-slate-300"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <rect
              x="18"
              y="14"
              width="4"
              height="9"
              rx="1"
              className="fill-slate-700 dark:fill-slate-300"
            />
            <line
              x1="30"
              y1="8"
              x2="30"
              y2="24"
              className="stroke-[#e3252f]"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <rect x="28" y="10" width="4" height="8" rx="1" className="fill-[#e3252f]" />
          </g>
        )}

        {topicKey === "profitability" && (
          <g>
            <rect
              x="7"
              y="22"
              width="6"
              height="10"
              rx="1.5"
              className="fill-slate-400 dark:fill-slate-500"
            />
            <rect
              x="17"
              y="16"
              width="6"
              height="16"
              rx="1.5"
              className="fill-slate-600 dark:fill-slate-400"
            />
            <rect
              x="27"
              y="10"
              width="6"
              height="22"
              rx="1.5"
              className="fill-emerald-600 dark:fill-[#34d399]"
            />
            <circle cx="30" cy="6.5" r="2.2" className="fill-[#e3252f]" />
          </g>
        )}

        {topicKey === "valuation" && (
          <g>
            <line
              x1="8"
              y1="28"
              x2="32"
              y2="28"
              className="stroke-slate-400 dark:stroke-slate-500"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <line
              x1="20"
              y1="10"
              x2="20"
              y2="28"
              className="stroke-slate-700 dark:stroke-slate-300"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <line
              x1="9"
              y1="14"
              x2="31"
              y2="11"
              className="stroke-emerald-600 dark:stroke-[#34d399]"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="11" cy="18.5" r="3.2" className="fill-slate-700 dark:fill-slate-300" />
            <circle cx="29" cy="15.5" r="3.2" className="fill-[#e3252f]" />
          </g>
        )}

        {topicKey === "portfolio" && (
          <g>
            <circle
              cx="20"
              cy="20"
              r="11"
              fill="none"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="4"
            />
            <circle
              cx="20"
              cy="20"
              r="11"
              fill="none"
              className="stroke-amber-600 dark:stroke-amber-400"
              strokeWidth="4"
              strokeDasharray="44 69"
              strokeLinecap="round"
            />
            <circle cx="20" cy="20" r="3.2" className="fill-[#e3252f]" />
          </g>
        )}
      </svg>
    </div>
  );
}
