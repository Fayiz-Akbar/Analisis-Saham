import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Maximize2, Send, X } from "lucide-react";
import {
  createChatMessage,
  fetchFormattedTutorReply,
} from "../../utils/aiChatHelpers";
import AiChatMessageItem from "./AiChatMessageItem";

const buildContextualPrompts = (lessonTitle) => {
  if (lessonTitle) {
    return [
      `Jelaskan konsep inti dan rumus dari materi "${lessonTitle}".`,
      "Berikan contoh kasus nyata penerapannya pada saham BEI.",
      "Apa risiko utama yang perlu diperhatikan dari konsep ini?",
    ];
  }
  return [
    "Ringkas poin paling penting materi ini beserta rumusnya.",
    "Berikan contoh penerapannya di saham BEI dan cara membacanya.",
    "Apa risiko yang harus diwaspadai investor pemula?",
  ];
};

export default function AiTutorDrawer({
  expanded = false,
  onExpandedChange = null,
  onOpenFullAiChat = null,
  activeCourse,
  lessonDetail,
}) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isAsking, setIsAsking] = useState(false);
  const chatEndRef = useRef(null);

  const closePanel = useCallback(() => {
    if (onExpandedChange) onExpandedChange(false);
  }, [onExpandedChange]);

  useEffect(() => {
    if (!expanded) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") closePanel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [expanded, closePanel]);

  const handleAskTutor = useCallback(
    async (questionText) => {
      const q = (questionText ?? input).trim();
      if (!q || isAsking) return;

      const userMsg = createChatMessage({ role: "user", text: q });
      setMessages((prev) => [...prev, userMsg]);
      if (!questionText) setInput("");

      setIsAsking(true);
      const replyMsg = await fetchFormattedTutorReply({
        question: q,
        courseSlug: activeCourse?.slug || null,
        moduleId: lessonDetail?.moduleId || null,
        lessonId: lessonDetail?.id || null,
        lessonSlug: lessonDetail?.slug || null,
        contextText: lessonDetail?.summary || activeCourse?.description || null,
      });

      setMessages((prev) => [...prev, replyMsg]);
      setIsAsking(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 60);
    },
    [
      activeCourse?.description,
      activeCourse?.slug,
      input,
      isAsking,
      lessonDetail?.id,
      lessonDetail?.moduleId,
      lessonDetail?.slug,
      lessonDetail?.summary,
    ]
  );

  const quickPrompts = buildContextualPrompts(lessonDetail?.title);

  if (!expanded) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Tutup panel percakapan tutor"
        onClick={closePanel}
        className="fixed inset-0 bg-black/55 cursor-pointer"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-label="Percakapan Investpedia Tutor"
        className="relative z-10 w-full sm:w-[460px] md:w-[520px] h-full bg-white dark:bg-[#0d0e12] border-l border-slate-200 dark:border-[#242834] flex flex-col"
      >
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-[#22252e] flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-slate-950 dark:text-white truncate">
              Investpedia Tutor
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {lessonDetail?.title || activeCourse?.title || "Kurikulum Pasar Modal IDX"}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onOpenFullAiChat && (
              <button
                type="button"
                onClick={() => {
                  closePanel();
                  onOpenFullAiChat();
                }}
                className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 dark:border-[#272b36] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#171a22] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Layar Penuh</span>
              </button>
            )}
            <button
              type="button"
              onClick={closePanel}
              aria-label="Tutup panel tutor"
              className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-950 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#1c1f27] cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-white dark:bg-[#0a0b0e]">
          {messages.length === 0 ? (
            <div className="py-8 space-y-4">
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                  Diskusikan materi yang sedang dibaca.
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Tanyakan rumus, definisi, atau contoh penerapan dari topik aktif ini.
                </p>
              </div>
              <div className="space-y-2">
                {quickPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleAskTutor(prompt)}
                    className="w-full min-h-[42px] px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-[#242834] bg-slate-50/70 dark:bg-[#11131a] hover:border-slate-400 dark:hover:border-slate-500 text-left text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg) => <AiChatMessageItem key={msg.id} message={msg} />)
          )}

          {isAsking && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#e3252f]" aria-hidden="true" />
              <span>Menyusun penjelasan...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAskTutor();
          }}
          className="p-4 border-t border-slate-200 dark:border-[#22252e] bg-white dark:bg-[#0d0e12] space-y-1.5 shrink-0"
        >
          <div className="flex items-end gap-2">
            <label htmlFor="ai-tutor-panel-input" className="sr-only">
              Pertanyaan untuk Tutor Pembelajaran
            </label>
            <textarea
              id="ai-tutor-panel-input"
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleAskTutor();
                }
              }}
              placeholder="Tanyakan konsep materi ini..."
              className="flex-1 min-h-[42px] max-h-28 px-3.5 py-2 rounded-xl text-xs bg-slate-50 dark:bg-[#15171e] border border-slate-200 dark:border-[#272b36] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 resize-none focus:outline-none focus:border-slate-500"
            />
            <button
              type="submit"
              disabled={isAsking || !input.trim()}
              aria-label="Kirim pertanyaan ke Tutor"
              className="w-10 h-10 rounded-xl bg-[#e3252f] hover:bg-[#c91f28] text-white flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
          <p className="text-[10px] text-slate-400 dark:text-slate-500">
            Edukasi konseptual, bukan saran beli atau jual saham.
          </p>
        </form>
      </section>
    </div>
  );
}
