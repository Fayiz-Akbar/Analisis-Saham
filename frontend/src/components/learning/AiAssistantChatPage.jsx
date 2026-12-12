import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Loader2, Menu, Plus, X } from "lucide-react";
import { fetchIdx80Catalog } from "../../lib/api";
import { learningApi } from "../../services/apiClient";
import {
  buildSmartStarters,
  createChatMessage,
  createNewThread,
  fetchFormattedTutorReply,
  loadStoredThreads,
  saveStoredThreads,
} from "../../utils/aiChatHelpers";
import { getDisplayLessonTitle } from "../../utils/learningHelpers";
import PromptComposer from "@/components/ui/prompt-composer";
import AiChatMessageItem from "./AiChatMessageItem";
import AiChatSidebar from "./AiChatSidebar";
import AiStockContextPicker from "./AiStockContextPicker";

const COMPOSER_PLATFORMS = [
  { label: "Tanya Bebas", icon: "spark" },
  { label: "Analisis Emiten", icon: "bars" },
  { label: "Kondisi Pasar", icon: "eye" },
  { label: "Edukasi Konsep", icon: "chat" },
];

const COMPOSER_MODELS = ["Ringkas", "Seimbang", "Mendalam"];
const COMPOSER_MODEL_NOTES = [
  "Jawaban padat & cepat",
  "Standar edukasi IDX",
  "Analisis & contoh rinci",
];

const COMPOSER_EXAMPLE_PROMPTS = [
  "Analisis fundamental BMRI (Bank Mandiri) dari sisi PER, PBV, dan ROE...",
  "Bagaimana kondisi IHSG dan sentimen berita pasar hari ini?",
  "Bandingkan profitabilitas dan utang BBCA dengan BMRI secara objektif...",
  "Jelaskan cara menghitung modal beli lot dan strategi DCA untuk pemula...",
];

export default function AiAssistantChatPage({
  onOpenLesson = null,
  onSelectStock = null,
}) {
  const [threads, setThreads] = useState(() => {
    const stored = loadStoredThreads();
    return stored.length > 0 ? stored : [createNewThread()];
  });
  const [activeThreadId, setActiveThreadId] = useState(() => threads[0]?.id || null);
  const [lessonsCatalog, setLessonsCatalog] = useState([]);
  const [stocksCatalog, setStocksCatalog] = useState([]);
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
        if (controller.signal.aborted) return;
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

    fetchIdx80Catalog({ signal: controller.signal })
      .then((list) => {
        if (!controller.signal.aborted && Array.isArray(list)) {
          setStocksCatalog(list);
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) || threads[0],
    [threads, activeThreadId]
  );

  const activeThreadKey = activeThread?.id || null;

  const activeContextSymbols = useMemo(
    () =>
      Array.isArray(activeThread?.contextSymbols)
        ? activeThread.contextSymbols
        : [],
    [activeThread]
  );

  const selectedContextLesson = useMemo(
    () => lessonsCatalog.find((l) => l.slug === activeThread?.contextSlug) || null,
    [lessonsCatalog, activeThread?.contextSlug]
  );

  const stockInfoMap = useMemo(() => {
    const map = new Map();
    for (const s of stocksCatalog) {
      if (s?.symbol) map.set(String(s.symbol).toUpperCase(), s);
    }
    return map;
  }, [stocksCatalog]);

  const handleCreateThread = useCallback(() => {
    const fresh = createNewThread({
      contextSymbols: activeThread?.contextSymbols || [],
      contextSlug: activeThread?.contextSlug || null,
      contextTitle: activeThread?.contextTitle || null,
      contextLessonId: activeThread?.contextLessonId || null,
    });
    setThreads((prev) => [fresh, ...prev].slice(0, 20));
    setActiveThreadId(fresh.id);
  }, [
    activeThread?.contextLessonId,
    activeThread?.contextSlug,
    activeThread?.contextSymbols,
    activeThread?.contextTitle,
  ]);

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

  const handleAddSymbol = useCallback(
    (symbol) => {
      const sym = String(symbol || "").trim().toUpperCase();
      if (!sym || !activeThreadKey) return;
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id !== activeThreadKey) return t;
          const current = Array.isArray(t.contextSymbols) ? t.contextSymbols : [];
          if (current.includes(sym) || current.length >= 4) return t;
          return { ...t, contextSymbols: [...current, sym] };
        })
      );
    },
    [activeThreadKey]
  );

  const handleRemoveSymbol = useCallback(
    (symbol) => {
      const sym = String(symbol || "").trim().toUpperCase();
      if (!sym || !activeThreadKey) return;
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id !== activeThreadKey) return t;
          const current = Array.isArray(t.contextSymbols) ? t.contextSymbols : [];
          return {
            ...t,
            contextSymbols: current.filter((item) => item !== sym),
          };
        })
      );
    },
    [activeThreadKey]
  );

  const handleSend = useCallback(
    async (
      rawText,
      { focusMode = null, responseStyle = null, files = [] } = {}
    ) => {
      const q = String(rawText || "").trim();
      if (!q || isAsking || !activeThread) return;

      const threadId = activeThread.id;
      const currentSymbols = Array.isArray(activeThread.contextSymbols)
        ? activeThread.contextSymbols
        : [];
      const attachmentNote =
        Array.isArray(files) && files.length > 0
          ? `Lampiran referensi pengguna: ${files.join(", ")}`
          : null;

      const userMsg = createChatMessage({
        role: "user",
        text: q,
        attachments: Array.isArray(files) ? files : [],
      });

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

      setIsAsking(true);
      const replyMsg = await fetchFormattedTutorReply({
        question: q,
        symbols: currentSymbols,
        focusMode,
        responseStyle,
        lessonId: selectedContextLesson?.id || activeThread.contextLessonId || null,
        lessonSlug: activeThread.contextSlug || null,
        contextText: attachmentNote,
      });

      const resolvedTickers = Array.isArray(replyMsg.stocksAnalyzed)
        ? replyMsg.stocksAnalyzed.map((s) => s.symbol).filter(Boolean)
        : [];

      setThreads((prev) =>
        prev.map((t) => {
          if (t.id !== threadId) return t;
          const mergedSyms = [...(t.contextSymbols || [])];
          for (const sym of resolvedTickers) {
            if (!mergedSyms.includes(sym) && mergedSyms.length < 4) {
              mergedSyms.push(sym);
            }
          }
          return {
            ...t,
            contextSymbols: mergedSyms,
            messages: [...t.messages, replyMsg],
            updatedAt: replyMsg.createdAt,
          };
        })
      );
      setIsAsking(false);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: "smooth" }), 60);
    },
    [activeThread, isAsking, selectedContextLesson?.id]
  );

  const messages = activeThread?.messages || [];
  const smartStarters = useMemo(
    () => buildSmartStarters(activeContextSymbols),
    [activeContextSymbols]
  );

  return (
    <div className="h-[calc(100vh-6.75rem)] min-h-[560px] flex bg-slate-50 dark:bg-[#080808] border-t border-slate-200 dark:border-[#1f222b] overflow-hidden">
      <AiChatSidebar
        threads={threads}
        activeThreadId={activeThread?.id}
        onSelectThread={setActiveThreadId}
        onCreateThread={handleCreateThread}
        onDeleteThread={handleDeleteThread}
        stocksCatalog={stocksCatalog}
        activeContextSymbols={activeContextSymbols}
        onAddSymbol={handleAddSymbol}
        onRemoveSymbol={handleRemoveSymbol}
        lessonsCatalog={lessonsCatalog}
        activeContextSlug={activeThread?.contextSlug || null}
        onSelectContext={handleSelectContext}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <section
        aria-label="Ruang percakapan Investpedia AI Assistant"
        className="flex-1 min-w-0 flex flex-col bg-white dark:bg-[#0a0b0e]"
      >
        <header className="px-4 sm:px-6 py-3 border-b border-slate-200 dark:border-[#22252e] bg-white dark:bg-[#0d0e12] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              aria-label="Buka riwayat percakapan & pencarian emiten"
              className="lg:hidden min-h-[38px] px-2.5 rounded-lg border border-slate-200 dark:border-[#272b36] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Menu className="w-4 h-4" aria-hidden="true" />
              <span>Chat & Emiten</span>
            </button>

            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-slate-950 dark:text-white truncate">
                Investpedia AI Assistant
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {selectedContextLesson?.title ||
                  activeThread?.contextTitle ||
                  "Emiten IDX, Sentimen Pasar & Kurikulum"}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {activeContextSymbols.map((sym) => {
              const info = stockInfoMap.get(sym);
              return (
                <div
                  key={sym}
                  className="inline-flex items-center gap-1 pl-2.5 pr-1 py-1 rounded-lg bg-slate-100 dark:bg-white/[0.07] border border-slate-200 dark:border-white/[0.12] text-xs"
                >
                  <button
                    type="button"
                    onClick={() => onSelectStock?.(sym)}
                    title={info?.companyName || `Buka detail ${sym}`}
                    className="font-mono font-bold text-slate-900 dark:text-white hover:underline cursor-pointer"
                  >
                    {sym}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveSymbol(sym)}
                    aria-label={`Hapus ${sym} dari percakapan`}
                    className="p-0.5 rounded text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              );
            })}

            {activeThread?.contextSlug && onOpenLesson && (
              <button
                type="button"
                onClick={() => onOpenLesson(activeThread.contextSlug)}
                className="min-h-[34px] px-3 rounded-lg border border-slate-200 dark:border-[#272b36] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#171a22] inline-flex items-center gap-1 cursor-pointer"
              >
                <span>Buka Materi</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={handleCreateThread}
              className="lg:hidden min-h-[34px] px-3 rounded-lg bg-[#e3252f] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Baru</span>
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
              <div className="space-y-2">
                <div className="text-xs font-mono font-semibold text-[#e3252f]">
                  {activeContextSymbols.length > 0
                    ? `KONTEKS AKTIF: ${activeContextSymbols.join(" · ")}`
                    : "ASISTEN ANALISIS & LITERASI IDX"}
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white">
                  {activeContextSymbols.length > 0
                    ? `Bahas ${activeContextSymbols.join(" & ")} berdasarkan data aktual.`
                    : "Tanyakan saham IDX, kondisi pasar, atau konsep fundamental."}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                  Pilih emiten di panel kiri (misalnya ketik Mandiri untuk BMRI), atau langsung tulis pertanyaan Anda di kotak prompt di bawah.
                </p>
              </div>

              {/* Pencarian cepat emiten langsung dari area selamat datang (khususnya berguna di mobile) */}
              <div className="lg:hidden">
                <AiStockContextPicker
                  stocksCatalog={stocksCatalog}
                  selectedSymbols={activeContextSymbols}
                  onAddSymbol={handleAddSymbol}
                  onRemoveSymbol={handleRemoveSymbol}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {smartStarters.map((promptText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(promptText)}
                    className="min-h-[56px] p-3.5 rounded-xl border border-slate-200 dark:border-[#242834] bg-slate-50/70 dark:bg-[#11131a] hover:border-slate-400 dark:hover:border-slate-500 text-left text-xs font-medium text-slate-800 dark:text-slate-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
                  >
                    {promptText}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
              {messages.map((msg) => (
                <AiChatMessageItem
                  key={msg.id}
                  message={msg}
                  onSelectStock={onSelectStock}
                />
              ))}

              {isAsking && (
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <div className="w-7 h-7 rounded-lg bg-[#e3252f] text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                    IP
                  </div>
                  <div className="inline-flex items-center gap-2">
                    <Loader2
                      className="w-3.5 h-3.5 animate-spin text-[#e3252f]"
                      aria-hidden="true"
                    />
                    <span>Menyusun analisis berdasarkan data aktual...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}
        </div>

        <footer className="border-t border-slate-200 dark:border-[#22252e] bg-slate-50/70 dark:bg-[#090a0e] px-3 sm:px-6 py-3 shrink-0">
          <PromptComposer
            prompts={COMPOSER_EXAMPLE_PROMPTS}
            placeholder={
              activeContextSymbols.length > 0
                ? `Tanyakan tentang ${activeContextSymbols.join(", ")} (PER, PBV, laba, utang, sentimen)...`
                : "Tulis nama emiten (mis. Mandiri) atau pertanyaan konsep pasar modal..."
            }
            platforms={COMPOSER_PLATFORMS}
            models={COMPOSER_MODELS}
            modelNotes={COMPOSER_MODEL_NOTES}
            simulate={false}
            disabled={isAsking}
            accent="ice"
            ariaLabel="Pertanyaan untuk Investpedia AI Assistant"
            hintText={
              <>
                <kbd>Enter</kbd> kirim <span aria-hidden="true">/</span>{" "}
                <kbd>Shift</kbd> + <kbd>Enter</kbd> baris baru{" "}
                <span aria-hidden="true">·</span> Edukasi objektif, bukan sinyal beli/jual
              </>
            }
            onSubmit={({ prompt, platform, model, files }) =>
              handleSend(prompt, {
                focusMode: platform,
                responseStyle: model,
                files,
              })
            }
          />
        </footer>
      </section>
    </div>
  );
}
