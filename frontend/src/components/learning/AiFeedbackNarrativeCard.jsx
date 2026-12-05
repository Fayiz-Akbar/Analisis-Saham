import React from "react";
import { AlertTriangle, BookOpen, CheckCircle2, ChevronRight } from "lucide-react";

export default function AiFeedbackNarrativeCard({
  aiFeedback,
  onSelectRecommendedModule,
}) {
  if (!aiFeedback) return null;

  const isLlmSource = aiFeedback.source === "GEMINI_LLM";
  const masteredList = Array.isArray(aiFeedback.mastered_concepts)
    ? aiFeedback.mastered_concepts
    : [];
  const needsReviewList = Array.isArray(aiFeedback.needs_review)
    ? aiFeedback.needs_review
    : [];

  const recommendedModules =
    Array.isArray(aiFeedback.recommended_modules) &&
    aiFeedback.recommended_modules.length > 0
      ? aiFeedback.recommended_modules
      : aiFeedback.recommended_module
        ? [
            {
              slug: aiFeedback.recommended_module,
              title: aiFeedback.recommended_module,
              reason: "Pelajari kembali materi rujukan pada modul ini.",
            },
          ]
        : [];

  return (
    <section
      aria-label="Evaluasi pemahaman konsep berbantuan AI"
      className="rounded-xl bg-white dark:bg-[#12141a] border border-slate-200 dark:border-[#262b36] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-[#1e222c]">
        <h3 className="text-sm font-bold text-slate-950 dark:text-white">
          Evaluasi Pemahaman Konsep
        </h3>
        <span
          className={`px-2 py-0.5 rounded border text-[11px] font-mono ${
            isLlmSource
              ? "bg-slate-900 border-slate-900 text-white dark:bg-white dark:border-white dark:text-slate-950"
              : "bg-slate-100 border-slate-200 text-slate-700 dark:bg-[#191c24] dark:border-[#2c313d] dark:text-slate-300"
          }`}
        >
          {isLlmSource ? "Gemini Evaluator" : "Fallback Deterministik"}
        </span>
      </div>

      {aiFeedback.summary_narrative && (
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
          {aiFeedback.summary_narrative}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Konsep Dikuasai */}
        <div className="rounded-lg bg-slate-50 dark:bg-[#161922] border border-slate-200/80 dark:border-[#242834] p-3.5 space-y-2">
          <div className="text-xs font-semibold text-emerald-700 dark:text-[#34d399]">
            Konsep Dikuasai
          </div>
          {masteredList.length > 0 ? (
            <ul className="space-y-1.5">
              {masteredList.map((concept, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200"
                >
                  <CheckCircle2
                    className="w-3.5 h-3.5 text-emerald-600 dark:text-[#34d399] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{concept}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Belum ada indikator konsep yang terjawab benar.
            </p>
          )}
        </div>

        {/* Perlu Ditinjau Ulang */}
        <div className="rounded-lg bg-slate-50 dark:bg-[#161922] border border-slate-200/80 dark:border-[#242834] p-3.5 space-y-2">
          <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">
            Perlu Ditinjau Ulang
          </div>
          {needsReviewList.length > 0 ? (
            <ul className="space-y-2.5">
              {needsReviewList.map((item, idx) => {
                const isObj = item && typeof item === "object";
                const title = isObj ? item.indicator_concept : "Konsep Terkait";
                const detail = isObj ? item.gap_explanation : String(item || "");
                const tip = isObj ? item.study_tip : "";
                return (
                  <li key={idx} className="space-y-0.5 text-xs">
                    <div className="flex items-start gap-1.5 font-semibold text-slate-900 dark:text-white">
                      <AlertTriangle
                        className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{title}</span>
                    </div>
                    {detail && (
                      <p className="text-slate-600 dark:text-slate-300 pl-5 leading-relaxed">
                        {detail}
                      </p>
                    )}
                    {tip && (
                      <p className="text-slate-500 dark:text-slate-400 pl-5">
                        {tip}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Tidak ada indikator konsep yang perlu diulang.
            </p>
          )}
        </div>
      </div>

      {/* Rekomendasi Modul Rujukan */}
      {recommendedModules.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
            Rekomendasi Modul Rujukan
          </div>
          <div className="space-y-2">
            {recommendedModules.map((rec) => (
              <button
                key={rec.slug}
                type="button"
                onClick={() =>
                  onSelectRecommendedModule && onSelectRecommendedModule(rec.slug)
                }
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-[#272b36] bg-slate-50/70 dark:bg-[#161922] hover:border-slate-400 dark:hover:border-slate-500 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <BookOpen
                    className="w-4 h-4 text-[#e3252f] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                      {rec.title || rec.slug}
                    </div>
                    {rec.reason && (
                      <div className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">
                        {rec.reason}
                      </div>
                    )}
                  </div>
                </div>
                <ChevronRight
                  className="w-4 h-4 text-slate-400 shrink-0"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>
        </div>
      )}

      {aiFeedback.disclaimer && (
        <p className="pt-2 border-t border-slate-100 dark:border-[#1e222c] text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          {aiFeedback.disclaimer}
        </p>
      )}
    </section>
  );
}
