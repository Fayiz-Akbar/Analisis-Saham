import React, { useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  MessageSquare,
  Minimize2,
  Send,
} from "lucide-react";
import { aiTutorApi } from "../../services/apiClient";

const QUICK_AI_PROMPTS = [
  "Ringkas poin paling penting dari materi ini.",
  "Berikan contoh simulasi nyata di Bursa Efek Indonesia (BEI).",
  "Apa kesalahan umum investor pemula terkait topik ini?",
];

export default function AiTutorDrawer({
  defaultOpen = false,
  activeCourse,
  lessonDetail,
}) {
  const [expanded, setExpanded] = useState(Boolean(defaultOpen));
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Halo! Saya InvestPedia Tutor. Saya membaca materi yang sedang Anda pelajari. Tanyakan konsep, rumus, atau istilah pasar modal yang ingin Anda pahami lebih dalam.",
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
  }, [expanded]);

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
            heading: c.sectionTitle || c.heading || c.lessonTitle || "Materi Terkait",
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
            "Terjadi kendala saat menghubungi Tutor Pembelajaran. Silakan coba kembali.",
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

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 pointer-events-none px-2.5 sm:px-4 pb-2.5 sm:pb-3">
      <div className="max-w-5xl mx-auto pointer-events-auto">
        <div className="rounded-xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#272727] overflow-hidden">
          {expanded && (
            <div className="border-b border-slate-200 dark:border-[#242424]">
              <div className="px-4 py-2.5 bg-slate-950 text-white flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquare
                    className="w-4 h-4 text-[#e3252f] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-xs font-semibold truncate">
                    Tutor Materi InvestPedia
                  </span>
                  {lessonDetail?.title && (
                    <span className="hidden sm:inline-block text-[11px] font-mono text-slate-300 truncate max-w-xs px-2 py-0.5 rounded bg-white/10">
                      Konteks: {lessonDetail.title}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setExpanded(false)}
                  aria-label="Perkecil jendela tutor"
                  className="p-1.5 rounded hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
                >
                  <Minimize2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="max-h-[45dvh] sm:max-h-72 overflow-y-auto p-3.5 sm:p-4 space-y-3 bg-slate-50/70 dark:bg-[#0a0a0a]">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-2xl rounded-xl px-4 py-3 text-xs sm:text-sm space-y-2 ${
                        msg.role === "user"
                          ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-medium"
                          : "bg-white dark:bg-[#141414] border border-slate-200 dark:border-[#262626] text-slate-800 dark:text-slate-200"
                      }`}
                    >
                      <div className="whitespace-pre-line leading-relaxed">
                        {msg.text}
                      </div>

                      {Array.isArray(msg.sources) && msg.sources.length > 0 && (
                        <div className="pt-2 border-t border-slate-100 dark:border-[#222222] flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <span className="font-mono uppercase">Sumber:</span>
                          {msg.sources.map((src, idx) => (
                            <span
                              key={idx}
                              className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-[#1f1f1f] text-slate-700 dark:text-slate-300"
                            >
                              {src.heading}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isAsking && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin text-[#e3252f]" aria-hidden="true" />
                    <span>Menyusun penjelasan sesuai konteks materi...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="px-4 py-2 bg-white dark:bg-[#101010] border-t border-slate-100 dark:border-[#1e1e1e] flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {QUICK_AI_PROMPTS.map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleAskTutor(prompt)}
                      className="px-2.5 py-1 rounded-md text-xs bg-slate-100 dark:bg-[#1a1a1a] hover:bg-slate-200 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Edukasi konseptual, bukan rekomendasi beli/jual saham.
                </span>
              </div>
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleAskTutor();
            }}
            className="px-3 sm:px-4 py-2 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-label="Buka atau tutup asisten tutor pembelajaran"
              className="min-h-[42px] px-3 rounded-lg bg-[#e3252f]/10 text-[#e3252f] border border-[#e3252f]/25 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Tanya Tutor</span>
              {expanded ? (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <label htmlFor="ai-tutor-question-input" className="sr-only">
              Pertanyaan untuk Tutor Pembelajaran
            </label>
            <input
              id="ai-tutor-question-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => setExpanded(true)}
              placeholder={
                lessonDetail?.title
                  ? `Tanyakan konsep dari "${lessonDetail.title}"...`
                  : "Tanyakan konsep investasi saham ke Tutor..."
              }
              className="flex-1 min-h-[42px] px-3.5 rounded-lg text-xs sm:text-sm bg-slate-50 dark:bg-[#161616] border border-slate-200 dark:border-[#272727] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400"
            />

            <button
              type="submit"
              disabled={isAsking || !input.trim()}
              className="min-h-[42px] px-4 rounded-lg text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 inline-flex items-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Kirim</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
