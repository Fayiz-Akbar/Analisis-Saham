import React from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Flag,
  LayoutList,
  Loader2,
  Send,
  Square,
} from "lucide-react";

function OptionButton({ option, isSelected, onSelect }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={isSelected}
      onClick={() => onSelect(option.key)}
      className={`group w-full min-h-[64px] px-4 sm:px-5 py-4 rounded-xl border text-left flex items-start gap-4 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
        isSelected
          ? "bg-slate-950/[0.04] dark:bg-white/[0.06] border-slate-950 dark:border-white text-slate-950 dark:text-white"
          : "bg-white dark:bg-[#121212] border-slate-200 dark:border-[#242424] text-slate-800 dark:text-slate-200 hover:border-slate-400 dark:hover:border-slate-500 hover:bg-slate-50/70 dark:hover:bg-[#171717]"
      }`}
    >
      <span
        className={`w-9 h-9 rounded-lg border text-sm font-mono font-bold flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
          isSelected
            ? "bg-[#e3252f] border-[#e3252f] text-white"
            : "bg-slate-50 dark:bg-[#191919] border-slate-200 dark:border-[#2d2d2d] text-slate-700 dark:text-slate-300 group-hover:border-slate-400 dark:group-hover:border-slate-500"
        }`}
      >
        {option.key}
      </span>

      <span className="flex-1 text-sm sm:text-base leading-relaxed font-medium pt-1">
        {option.text}
      </span>

      <span
        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-2 transition-colors ${
          isSelected
            ? "bg-[#e3252f] border-[#e3252f] text-white"
            : "border-slate-300 dark:border-[#333333] bg-transparent"
        }`}
        aria-hidden="true"
      >
        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
      </span>
    </button>
  );
}

export default function QuizQuestionCanvas({
  questions = [],
  activeIndex = 0,
  quizAnswers = {},
  flaggedIds = {},
  viewMode = "focus",
  onChangeViewMode,
  onSelectAnswer,
  onToggleFlag,
  onSelectIndex,
  onSubmitQuiz,
  isSubmittingQuiz = false,
  validationError = null,
}) {
  const totalQuestions = questions.length;
  const safeIndex = Math.min(Math.max(0, activeIndex), Math.max(0, totalQuestions - 1));
  const activeQuestion = questions[safeIndex] || null;
  const firstUnansweredIndex = questions.findIndex((q) => !quizAnswers[q.id]);
  const allAnswered = totalQuestions > 0 && firstUnansweredIndex === -1;

  const renderQuestionSheet = (question, idx, isCompactHeader = false) => {
    const selectedKey = quizAnswers[question.id] || null;
    const isFlagged = Boolean(flaggedIds[question.id]);
    const displayNum = String(idx + 1).padStart(2, "0");
    const displayTotal = String(totalQuestions).padStart(2, "0");

    return (
      <article
        key={question.id}
        id={`quiz-question-${question.id}`}
        className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 sm:p-8 lg:p-10 space-y-7"
      >
        {/* Baris meta soal: motif garis merah kiri + nomor tabular + tombol tandai ragu */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100 dark:border-[#1d1d1d]">
          <div className="flex items-center gap-3">
            <span
              className="w-1 h-6 rounded-full bg-[#e3252f] shrink-0"
              aria-hidden="true"
            />
            <div className="flex items-baseline gap-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                Soal {displayNum}
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-400 dark:text-slate-500">
                / {displayTotal}
              </span>
            </div>
            {selectedKey && (
              <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-[#062c19] border border-emerald-200 dark:border-[#0e4429] text-[11px] font-semibold text-emerald-700 dark:text-[#34d399]">
                Terjawab ({selectedKey})
              </span>
            )}
          </div>

          <button
            type="button"
            aria-pressed={isFlagged}
            onClick={() => onToggleFlag(question.id)}
            className={`min-h-[38px] px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
              isFlagged
                ? "bg-amber-50 border-amber-300 text-amber-800 dark:bg-amber-950/60 dark:border-amber-700/70 dark:text-amber-300"
                : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600 dark:bg-[#161616] dark:hover:bg-[#1e1e1e] dark:border-[#282828] dark:text-slate-300"
            }`}
          >
            <Flag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isFlagged ? "Ditandai Ragu-Ragu" : "Tandai Ragu-Ragu"}</span>
          </button>
        </div>

        {/* Teks pertanyaan dengan tipografi lega dan tanpa spoiler indikator konsep */}
        <div className="space-y-2">
          <h2
            className={`${
              isCompactHeader
                ? "text-lg sm:text-xl"
                : "text-xl sm:text-2xl lg:text-[26px]"
            } font-bold text-slate-950 dark:text-white leading-[1.45] tracking-tight`}
          >
            {question.questionText}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pilih satu jawaban yang paling tepat dari opsi A sampai D.
          </p>
        </div>

        {/* Daftar pilihan jawaban A-D */}
        <div
          role="radiogroup"
          aria-label={`Pilihan jawaban untuk soal ${question.number || idx + 1}`}
          className="space-y-3"
        >
          {(question.options || []).map((opt) => (
            <OptionButton
              key={opt.key}
              option={opt}
              isSelected={selectedKey === opt.key}
              onSelect={(letter) => onSelectAnswer(question.id, letter)}
            />
          ))}
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-5">
      {/* Strip navigasi cepat & toggle mode untuk layar mobile / tablet */}
      <div className="lg:hidden rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5">
          {questions.map((q, idx) => {
            const isActive = viewMode === "focus" && idx === safeIndex;
            const isAnswered = Boolean(quizAnswers[q.id]);
            const isFlagged = Boolean(flaggedIds[q.id]);
            return (
              <button
                key={q.id}
                type="button"
                aria-label={`Lompat ke soal ${idx + 1}`}
                aria-current={isActive ? "step" : undefined}
                onClick={() => onSelectIndex(idx)}
                className={`min-w-[40px] min-h-[40px] rounded-lg border text-xs font-mono font-bold relative transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] ${
                  isActive
                    ? "bg-slate-950 border-slate-950 text-white dark:bg-white dark:border-white dark:text-slate-950"
                    : isAnswered
                      ? "bg-emerald-50 border-emerald-300 text-emerald-800 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]"
                      : "bg-slate-50 border-slate-200 text-slate-700 dark:bg-[#161616] dark:border-[#292929] dark:text-slate-300"
                }`}
              >
                {String(idx + 1).padStart(2, "0")}
                {isFlagged && (
                  <span
                    className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-500"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onChangeViewMode(viewMode === "focus" ? "all" : "focus")}
          className="min-h-[38px] px-2.5 rounded-lg border border-slate-200 dark:border-[#272727] bg-slate-50 dark:bg-[#161616] text-xs font-semibold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
        >
          {viewMode === "focus" ? (
            <>
              <LayoutList className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Semua</span>
            </>
          ) : (
            <>
              <Square className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Fokus</span>
            </>
          )}
        </button>
      </div>

      {/* Pesan validasi jika masih ada soal kosong */}
      {validationError && (
        <div
          role="alert"
          className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800/70 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-amber-900 dark:text-amber-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{validationError}</span>
          </div>
          {firstUnansweredIndex >= 0 && (
            <button
              type="button"
              onClick={() => onSelectIndex(firstUnansweredIndex)}
              className="min-h-[38px] px-3 rounded-lg bg-amber-900 hover:bg-amber-950 dark:bg-amber-400 dark:hover:bg-amber-300 text-white dark:text-slate-950 text-xs font-semibold shrink-0 cursor-pointer"
            >
              Ke Soal {String(firstUnansweredIndex + 1).padStart(2, "0")}
            </button>
          )}
        </div>
      )}

      {/* Kanvas soal utama */}
      {viewMode === "focus" && activeQuestion ? (
        <>
          {renderQuestionSheet(activeQuestion, safeIndex, false)}

          {/* Bar navigasi bawah mode fokus */}
          <div className="space-y-2.5">
            <div className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] px-5 sm:px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <button
                type="button"
                disabled={safeIndex <= 0}
                onClick={() => onSelectIndex(safeIndex - 1)}
                className="min-h-[44px] px-4 rounded-xl border border-slate-200 dark:border-[#272727] bg-slate-50 hover:bg-slate-100 dark:bg-[#161616] dark:hover:bg-[#1f1f1f] text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Soal Sebelumnya</span>
              </button>

              <span className="hidden sm:inline text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {String(safeIndex + 1).padStart(2, "0")} / {String(totalQuestions).padStart(2, "0")}
              </span>

              {safeIndex < totalQuestions - 1 ? (
                <button
                  type="button"
                  onClick={() => onSelectIndex(safeIndex + 1)}
                  className="min-h-[44px] px-5 rounded-xl bg-slate-950 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                >
                  <span>Soal Berikutnya</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSubmittingQuiz}
                  onClick={onSubmitQuiz}
                  className="min-h-[44px] px-5 rounded-xl bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                >
                  {isSubmittingQuiz ? (
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
                  ) : (
                    <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                  )}
                  <span>
                    {isSubmittingQuiz
                      ? "Memeriksa Jawaban..."
                      : allAnswered
                        ? "Kirim Jawaban Evaluasi"
                        : "Periksa & Kirim Jawaban"}
                  </span>
                </button>
              )}
            </div>

            <p className="hidden lg:block text-center text-[11px] font-mono text-slate-400 dark:text-slate-500">
              Pintasan keyboard: tombol A sampai D untuk memilih jawaban, panah kiri dan kanan untuk berpindah soal.
            </p>
          </div>
        </>
      ) : (
        /* Mode Tinjau Semua Soal */
        <div className="space-y-6">
          {questions.map((q, idx) => renderQuestionSheet(q, idx, true))}

          <div className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#222222] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-sm font-bold text-slate-950 dark:text-white">
                Siap Mengirim Evaluasi?
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pastikan seluruh soal telah terjawab sebelum hasil dinilai secara deterministik.
              </p>
            </div>
            <button
              type="button"
              disabled={isSubmittingQuiz}
              onClick={onSubmitQuiz}
              className="min-h-[44px] px-6 rounded-xl bg-[#e3252f] hover:bg-[#c91f28] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 transition-colors cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
            >
              {isSubmittingQuiz ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Send className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {isSubmittingQuiz ? "Memeriksa Jawaban..." : "Kirim Jawaban Evaluasi"}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
