import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Loader2, Menu, Plus, Send } from "lucide-react";
import { learningApi } from "../../services/apiClient";
import {
  STARTER_PROMPTS,
  createChatMessage,
  createNewThread,
  fetchFormattedTutorReply,
  loadStoredThreads,
  saveStoredThreads,
} from "../../utils/aiChatHelpers";
import { getDisplayLessonTitle } from "../../utils/learningHelpers";
import AiChatMessageItem from "./AiChatMessageItem";
import AiChatSidebar from "./AiChatSidebar";

export default function AiAssistantChatPage({ onOpenLesson = null }) {
  const [threads, setThreads] = useState(() => {
    const stored = loadStoredThreads();
    return stored.length > 0 ? stored : [createNewThread()];
  });
  const [activeThreadId, setActiveThreadId] = useState(() => threads[0]?.id || null);
  const [lessonsCatalog, setLessonsCatalog] = useState([]);
  const [input, setInput] = useState("");
  const [isAsking, setIsAsking] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    saveStoredThreads(threads);
  }, [threads]);

  useEffect(() => {
    const controller = new AbortController();
    learningApi
      .getCatalog({}, { signal: controller.signal })
      .then((res) => {
        const flat = [];
        for (const course of res?.data?.courses || []) {
          for (const mod of course.modules || []) {
            for (const les of mod.lessons || []) {
              flat.push({
                id: les.id,
                slug: les.slug,
                title: getDisplayLessonTitle(les, mod),
                moduleTitle: mod.title,
                level: les.difficultyLevel || mod.level || course.learningLevel,
              });
            }
          }
        }
        setLessonsCatalog(flat);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) || threads[0],
    [threads, activeThreadId]
  );

  const selectedContextLesson = useMemo(
    () => lessonsCatalog.find((l) => l.slug === activeThread?.contextSlug) || null,
    [lessonsCatalog, activeThread?.contextSlug]
  );

  const handleCreateThread = useCallback(() => {
    const fresh = createNewThread({
      contextSlug: activeThread?.contextSlug || null,
      contextTitle: activeThread?.contextTitle || null,
      contextLessonId: activeThread?.contextLessonId || null,
    });
    setThreads((prev) => [fresh, ...prev].slice(0, 20));
    setActiveThreadId(fresh.id);
    setInput("");
  }, [activeThread?.contextLessonId, activeThread?.contextSlug, activeThread?.contextTitle]);

  const handleDeleteThread = useCallback(
    (targetId) => {
      setThreads((prev) => {
        const remaining = prev.filter((t) => t.id !== targetId);
        if (remaining.length === 0) {
          const fresh = createNewThread();
          setActiveThreadId(fresh.id);
          return [fresh];
        }
        if (activeThreadId === targetId) setActiveThreadId(remaining[0].id);
        return remaining;
      });
    },
    [activeThreadId]
  );

  const handleSelectContext = useCallback(
    (slug) => {
      const lesson = lessonsCatalog.find((l) => l.slug === slug) || null;
      setThreads((prev) =>
        prev.map((t) =>
          t.id === activeThread?.id
            ? {
                ...t,
                contextSlug: lesson?.slug || null,
                contextTitle: lesson?.title || null,
                contextLessonId: lesson?.id || null,
              }
            : t
        )
      );
    },
    [activeThread?.id, lessonsCatalog]
  );

  const handleSend = useCallback(
    async (overrideText) => {
      const q = (overrideText ?? input).trim();
      if (!q || isAsking || !activeThread) return;

      const threadId = activeThread.id;
      const userMsg = createChatMessage({ role: "user", text: q });
      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                title: t.messages.length === 0 ? q.slice(0, 64) : t.title,
                messages: [...t.messages, userMsg],
                updatedAt: userMsg.createdAt,
              }
            : t
        )
      );
      if (!overrideText) setInput("");

      setIsAsking(true);
      const replyMsg = await fetchFormattedTutorReply({
        question: q,
        lessonId: selectedContextLesson?.id || activeThread.contextLessonId || null,
        lessonSlug: activeThread.contextSlug || null,
      });

      setThreads((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? { ...t, messages: [...t.messages, replyMsg], updatedAt: replyMsg.createdAt }
            : t
        )
      );
      setIsAsking(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 60);
    },
    [activeThread, input, isAsking, selectedContextLesson?.id]
  );

  const messages = activeThread?.messages || [];

  return (
    <div className="h-[calc(100vh-6.75rem)] min-h-[540px] flex bg-slate-50 dark:bg-[#080808] border-t border-slate-200 dark:border-[#1f222b] overflow-hidden">
      <AiChatSidebar
        threads={threads}
        activeThreadId={activeThread?.id}
        onSelectThread={setActiveThreadId}
        onCreateThread={handleCreateThread}
        onDeleteThread={handleDeleteThread}
        lessonsCatalog={lessonsCatalog}
        activeContextSlug={activeThread?.contextSlug || null}
        onSelectContext={handleSelectContext}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <section aria-label="Ruang percakapan Investpedia Tutor" className="flex-1 min-w-0 flex flex-col bg-white dark:bg-[#0a0b0e]">
        <header className="px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-[#22252e] bg-white dark:bg-[#0d0e12] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Buka riwayat percakapan"
              className="lg:hidden min-h-[38px] px-2.5 rounded-lg border border-slate-200 dark:border-[#272b36] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
              <span>Riwayat</span>
            </button>

            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-slate-950 dark:text-white truncate">
                Investpedia Tutor
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                Konteks: {selectedContextLesson?.title || activeThread?.contextTitle || "Semua Materi Kurikulum IDX"}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeThread?.contextSlug && onOpenLesson && (
              <button
                type="button"
                onClick={() => onOpenLesson(activeThread.contextSlug)}
                className="min-h-[36px] px-3 rounded-lg border border-slate-200 dark:border-[#272b36] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#171a22] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Buka Materi</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              onClick={handleCreateThread}
              className="lg:hidden min-h-[36px] px-3 rounded-lg bg-[#e3252f] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Baru</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-6">
              <div className="space-y-2">
                <div className="text-xs font-mono font-semibold text-[#e3252f]">TUTOR KURIKULUM IDX</div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                  Tanyakan konsep pasar modal IDX.
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Jawaban mengacu pada materi terpublikasi Investpedia, rumus fundamental, dan pengelolaan risiko berbasis lot.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {STARTER_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(prompt)}
                    className="min-h-[56px] p-3.5 rounded-xl border border-slate-200 dark:border-[#242834] bg-slate-50/70 dark:bg-[#11131a] hover:border-slate-400 dark:hover:border-slate-500 text-left text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
              {messages.map((msg) => (
                <AiChatMessageItem key={msg.id} message={msg} />
              ))}

              {isAsking && (
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <div className="w-7 h-7 rounded-lg bg-[#e3252f] text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                    IP
                  </div>
                  <div className="inline-flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#e3252f]" aria-hidden="true" />
                    <span>Menyusun penjelasan...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        <footer className="border-t border-slate-200 dark:border-[#22252e] bg-white dark:bg-[#0d0e12] px-4 sm:px-6 py-3.5 shrink-0">
          <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="max-w-3xl mx-auto space-y-1.5">
            <div className="flex items-end gap-2">
              <label htmlFor="ai-chat-composer-input" className="sr-only">
                Pertanyaan untuk Investpedia Tutor
              </label>
              <textarea
                id="ai-chat-composer-input"
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder="Tulis pertanyaan konsep saham, rasio keuangan, atau strategi DCA..."
                className="flex-1 min-h-[44px] max-h-32 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-[#15171e] border border-slate-200 dark:border-[#272b36] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-[#e3252f]/30 focus:border-slate-500"
              />
              <button
                type="submit"
                disabled={isAsking || !input.trim()}
                aria-label="Kirim pertanyaan"
                className="min-h-[44px] px-4 rounded-xl bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Kirim</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500">
              Edukasi literasi pasar modal, bukan sinyal beli atau jual saham. Enter untuk mengirim, Shift+Enter untuk baris baru.
            </p>
          </form>
        </footer>
      </section>
    </div>
  );
}
