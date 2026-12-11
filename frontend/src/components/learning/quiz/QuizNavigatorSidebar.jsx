import React, { useState } from "react";
import { ChevronDown, ChevronUp, History, Loader2, Send } from "lucide-react";

const formatAttemptDate = (iso) => {
  if (!iso) return "";
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return "";
  }
};

export default function QuizNavigatorSidebar({
  questions = [],
  activeIndex = 0,
  quizAnswers = {},
  viewMode = "focus",
  passingThreshold = 75,
  userStats = null,
  quizAttempts = [],
  onSelectIndex,
  onSubmitQuiz,
  isSubmittingQuiz = false,
}) {
  const [showHistory, setShowHistory] = useState(false);

  const totalQuestions = questions.length;
  const answeredCount = questions.filter((q) => Boolean(quizAnswers[q.id])).length;
  const remainingCount = Math.max(0, totalQuestions - answeredCount);

  return (
    <aside
      aria-label="Navigasi soal dan ringkasan evaluasi"
      className="space-y-4 lg:sticky lg:top-24"
    >
      {/* Kartu Peta Soal */}
      <section className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Peta Soal
          </h2>
          <span className="text-xs font-mono tabular-nums font-semibold text-slate-900 dark:text-white">
            {answeredCount}/{totalQuestions} Terjawab
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {questions.map((q, idx) => {
            const isActive = viewMode === "focus" && idx === activeIndex;
            const isAnswered = Boolean(quizAnswers[q.id]);
            const selectedKey = quizAnswers[q.id];

            return (
              <button
                key={q.id}
                type="button"
                aria-label={`Soal ${idx + 1}${isAnswered ? `, terjawab ${selectedKey}` : ", belum dijawab"}`}
                aria-current={isActive ? "step" : undefined}
                onClick={() => onSelectIndex(idx)}
                className={`min-h-[48px] rounded-xl border flex flex-col items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                  isActive
                    ? "bg-slate-950 border-slate-950 text-white dark:bg-white dark:border-white dark:text-slate-950"
                    : isAnswered
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]"
                      : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700 dark:bg-[#161616] dark:hover:bg-[#1e1e1e] dark:border-[#282828] dark:text-slate-300"
                }`}
              >
                <span className="text-xs font-mono font-bold leading-none">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-[10px] font-mono opacity-80 mt-1 leading-none">
                  {selectedKey || "-"}
                </span>
              </button>
            );
          })}
        </div>

        {/* Legenda status */}
        <div className="pt-3 border-t border-slate-100 dark:border-[#1c1c1c] flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-950 dark:bg-white shrink-0" aria-hidden="true" />
            <span>Sedang dibuka</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 shrink-0" aria-hidden="true" />
            <span>Terjawab ({answeredCount})</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm border border-slate-300 dark:border-[#3b3b3b] shrink-0" aria-hidden="true" />
            <span>Belum dijawab ({remainingCount})</span>
          </div>
        </div>
      </section>

      {/* Kartu Ringkasan Sesi & Aksi Kirim */}
      <section className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 space-y-4">
        <div className="space-y-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Syarat Kelulusan</span>
            <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
              Min. {passingThreshold}%
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Skor Terbaik Anda</span>
            <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
              {userStats?.attemptCount > 0 ? `${userStats.bestScore}%` : "Belum ada"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 dark:text-slate-400">Total Percobaan</span>
            <span className="font-mono font-semibold tabular-nums text-slate-700 dark:text-slate-300">
              {userStats?.attemptCount || 0}x
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={isSubmittingQuiz}
          onClick={onSubmitQuiz}
          className={`w-full min-h-[44px] px-4 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
            remainingCount === 0
              ? "bg-[#e3252f] hover:bg-[#c91f28] text-white"
              : "bg-slate-900 hover:bg-slate-800 dark:bg-[#1e1e1e] dark:hover:bg-[#282828] text-white border border-slate-800 dark:border-[#323232]"
          }`}
        >
          {isSubmittingQuiz ? (
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="w-4 h-4" aria-hidden="true" />
          )}
          <span>
            {isSubmittingQuiz
              ? "Memeriksa Jawaban..."
              : remainingCount === 0
                ? "Kirim Jawaban Evaluasi"
                : `Kirim (${remainingCount} Soal Tersisa)`}
          </span>
        </button>

        {quizAttempts.length > 0 && (
          <div className="pt-3 border-t border-slate-100 dark:border-[#1c1c1c]">
            <button
              type="button"
              onClick={() => setShowHistory((prev) => !prev)}
              aria-expanded={showHistory}
              className="w-full min-h-[36px] flex items-center justify-between text-xs font-semibold text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Riwayat Percobaan ({quizAttempts.length})</span>
              </span>
              {showHistory ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            {showHistory && (
              <div className="mt-2.5 space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
                {quizAttempts.map((att, idx) => {
                  const score = att.scorePercentage ?? att.score ?? 0;
                  const passed = Boolean(att.passed ?? score >= passingThreshold);
                  const dateLabel = formatAttemptDate(att.createdAt || att.completedAt);
                  const attemptNum = quizAttempts.length - idx;
                  return (
                    <div
                      key={att.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-slate-50 dark:bg-[#151515] border border-slate-200/70 dark:border-[#242424] text-[11px]"
                    >
                      <span className="text-slate-600 dark:text-slate-300 truncate">
                        {dateLabel || `Percobaan #${attemptNum}`}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                          {score}%
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded font-semibold ${
                            passed
                              ? "bg-emerald-50 text-emerald-700 dark:bg-[#062c19] dark:text-[#34d399]"
                              : "bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                          }`}
                        >
                          {passed ? "Lulus" : "Ulang"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </aside>
  );
}
