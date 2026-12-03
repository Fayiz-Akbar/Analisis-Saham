import React, { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, MessageSquare, Send, X } from "lucide-react";
import { aiTutorApi } from "../../services/apiClient";

const QUICK_PROMPTS = [
  "Ringkas poin paling penting materi ini.",
  "Berikan contoh penerapannya di saham BEI.",
];

export default function AiTutorDrawer({
  defaultOpen = false,
  expanded: controlledExpanded = undefined,
  onExpandedChange = null,
  activeCourse,
  lessonDetail,
}) {
  const [internalExpanded, setInternalExpanded] = useState(Boolean(defaultOpen));
  const isControlled = controlledExpanded !== undefined;
  const expanded = isControlled ? Boolean(controlledExpanded) : internalExpanded;
  const setExpanded = useCallback(
    (nextVal) => {
      if (isControlled && onExpandedChange) {
        onExpandedChange(nextVal);
      } else {
        setInternalExpanded(nextVal);
      }
    },
    [isControlled, onExpandedChange]
  );

  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Tanyakan konsep, rumus, atau istilah pasar modal yang sedang Anda pelajari.",
      sources: [],
    },
  ]);
  const [isAsking, setIsAsking] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (!expanded) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setExpanded(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [expanded, setExpanded]);

  const handleAskTutor = async (questionText) => {
    const q = (questionText ?? input).trim();
    if (!q || isAsking) return;

    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, role: "user", text: q },
    ]);
    setInput("");
    setExpanded(true);

    try {
      setIsAsking(true);
      const res = await aiTutorApi.askTutor({
        question: q,
        courseSlug: activeCourse?.slug || null,
        moduleId: lessonDetail?.moduleId || null,
        lessonId: lessonDetail?.id || null,
        lessonSlug: lessonDetail?.slug || null,
      });
      const data = res?.data;
      const chunksUsed = data?.context?.chunksUsed || data?.sources || [];

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "assistant",
          text:
            data?.answer ||
            "Berikut penjelasan berdasarkan materi pembelajaran InvestPedia.",
          sources: chunksUsed.map((c) => ({
            heading:
              c.sectionTitle || c.heading || c.lessonTitle || "Materi Terkait",
          })),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          role: "assistant",
          text:
            err.message ||
            "Terjadi kendala saat menghubungi Tutor Pembelajaran. Silakan coba lagi.",
          sources: [],
        },
      ]);
    } finally {
      setIsAsking(false);
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  };

  if (!expanded) {
    return (
      <button
        type="button"
        onClick={() => setExpanded(true)}
        aria-label="Buka asisten tutor pembelajaran"
        className="fixed bottom-5 right-5 z-40 min-h-[44px] px-4 rounded-lg bg-white dark:bg-[#141414] border border-slate-200 dark:border-[#2a2a2a] hover:border-slate-400 dark:hover:border-slate-500 text-xs font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
      >
        <MessageSquare className="w-4 h-4 text-[#e3252f]" aria-hidden="true" />
        <span>Tutor</span>
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Tutor Materi InvestPedia"
      className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2rem)] sm:w-[400px] max-h-[75dvh] rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] flex flex-col overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-slate-200 dark:border-[#222222] bg-slate-50 dark:bg-[#141414] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <MessageSquare
            className="w-4 h-4 text-[#e3252f] shrink-0"
            aria-hidden="true"
          />
          <span className="text-xs font-semibold text-slate-900 dark:text-white truncate">
            Tutor Materi
          </span>
        </div>
        <button
          type="button"
          onClick={() => setExpanded(false)}
          aria-label="Tutup panel tutor"
          className="w-8 h-8 rounded-md flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-[#222222] cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-white dark:bg-[#0c0c0c]">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${
              msg.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-xs leading-relaxed space-y-1.5 ${
                msg.role === "user"
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-medium"
                  : "bg-slate-50 dark:bg-[#141414] border border-slate-200 dark:border-[#242424] text-slate-800 dark:text-slate-200"
              }`}
            >
              <div className="whitespace-pre-line">{msg.text}</div>

              {Array.isArray(msg.sources) && msg.sources.length > 0 && (
                <div className="pt-1.5 border-t border-slate-200/70 dark:border-[#242424] flex flex-wrap gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                  {msg.sources.map((src, idx) => (
                    <span
                      key={idx}
                      className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1e1e1e]"
                    >
                      {src.heading}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {messages.length === 1 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {QUICK_PROMPTS.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleAskTutor(prompt)}
                className="px-2.5 py-1.5 rounded-md text-[11px] bg-slate-100 dark:bg-[#161616] hover:bg-slate-200 dark:hover:bg-[#202020] text-slate-700 dark:text-slate-300 text-left cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}

        {isAsking && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Loader2
              className="w-3.5 h-3.5 animate-spin text-[#e3252f]"
              aria-hidden="true"
            />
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
        className="p-3 border-t border-slate-200 dark:border-[#222222] bg-white dark:bg-[#101010] space-y-1.5"
      >
        <div className="flex items-center gap-2">
          <label htmlFor="ai-tutor-question-input" className="sr-only">
            Pertanyaan untuk Tutor Pembelajaran
          </label>
          <input
            id="ai-tutor-question-input"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Tanyakan konsep materi..."
            className="flex-1 min-h-[40px] px-3 rounded-lg text-xs bg-slate-50 dark:bg-[#161616] border border-slate-200 dark:border-[#272727] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-500"
          />
          <button
            type="submit"
            disabled={isAsking || !input.trim()}
            aria-label="Kirim pertanyaan ke Tutor"
            className="w-10 h-10 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
        <p className="text-[10px] text-slate-400 dark:text-slate-500">
          Edukasi konseptual, bukan saran beli atau jual saham.
        </p>
      </form>
    </div>
  );
}
