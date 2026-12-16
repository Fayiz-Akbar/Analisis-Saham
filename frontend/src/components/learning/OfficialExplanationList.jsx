import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";

export default function OfficialExplanationList({ evaluations = [] }) {
  if (!Array.isArray(evaluations) || evaluations.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Pembahasan resmi per butir soal"
      className="space-y-3"
    >
      <h3 className="text-base font-bold text-slate-950 dark:text-white">
        Pembahasan Resmi ({evaluations.length} Soal)
      </h3>

      <div className="space-y-4">
        {evaluations.map((ev, idx) => {
          const isCorrect = Boolean(ev.isCorrect);
          const qNum = ev.questionNumber || idx + 1;
          const correctKey = ev.correctKey || ev.correctOption || "";
          const selectedKey = ev.selectedKey || ev.selectedOption || "";
          const correctText = ev.options?.[correctKey] || "";
          const selectedText = selectedKey ? ev.options?.[selectedKey] || "" : "";

          return (
            <article
              key={ev.questionId || idx}
              className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] p-5 sm:p-6 space-y-3.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  {isCorrect ? (
                    <CheckCircle2
                      className="w-5 h-5 text-emerald-600 dark:text-[#34d399] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircle
                      className="w-5 h-5 text-rose-600 dark:text-[#f87171] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                  <h4 className="text-sm sm:text-base font-semibold text-slate-950 dark:text-white leading-relaxed">
                    {qNum}. {ev.questionText}
                  </h4>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {ev.indicatorConcept && (
                    <span className="px-2.5 py-0.5 rounded bg-slate-100 dark:bg-[#1c1c1c] border border-slate-200 dark:border-[#2c2c2c] text-[11px] font-mono text-slate-700 dark:text-slate-300">
                      {ev.indicatorConcept}
                    </span>
                  )}
                  <span
                    className={`px-2.5 py-0.5 rounded border text-[11px] font-semibold ${
                      isCorrect
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]"
                        : "bg-rose-50 border-rose-200 text-rose-700 dark:bg-[#2a0e12] dark:border-[#4c151c] dark:text-[#f87171]"
                    }`}
                  >
                    {isCorrect ? "Benar" : "Kurang Tepat"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm sm:pl-7">
                <div className="rounded-xl bg-slate-50 dark:bg-[#151515] border border-slate-200 dark:border-[#242424] px-3.5 py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">
                    Jawaban Anda:{" "}
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {selectedKey ? `${selectedKey}${selectedText ? `. ${selectedText}` : ""}` : "Tidak dijawab"}
                  </span>
                </div>
                <div className="rounded-xl bg-slate-50 dark:bg-[#151515] border border-slate-200 dark:border-[#242424] px-3.5 py-2.5">
                  <span className="text-slate-500 dark:text-slate-400">
                    Kunci Resmi:{" "}
                  </span>
                  <span className="font-semibold text-emerald-700 dark:text-[#34d399]">
                    {correctKey}
                    {correctText ? `. ${correctText}` : ""}
                  </span>
                </div>
              </div>

              {(ev.explanationText || ev.explanation) && (
                <div className="sm:pl-7 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Pembahasan:{" "}
                  </span>
                  {ev.explanationText || ev.explanation}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
