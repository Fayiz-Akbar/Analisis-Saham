import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Bot, LogIn, MoreVertical, UserPlus } from "lucide-react";
import { ThinkingState } from "@/components/ui/ai-agent-response";
import { IconStack } from "@/components/ui/reui-icon-stack";
import { useAuth } from "@/context/AuthContext";
import { fetchIdx80Catalog } from "@/lib/api";
import { aiTutorApi, stocksApi } from "@/services/apiClient";
import { createChatMessage } from "@/utils/aiChatHelpers";
import PromptComposer from "@/components/ui/prompt-composer";
import AiChatMessageItem from "@/components/learning/AiChatMessageItem";
import AiAssistantSidebar, { AssistantStockLogo } from "./AiAssistantSidebar";
import AiAssistantHeroShowcase from "./AiAssistantHeroShowcase";

const LEGACY_ASSISTANT_STORAGE_KEY = "investpedia_ai_financial_assistant_threads_v1";
const LEGACY_ASSISTANT_STORAGE_PREFIX = "investpedia_ai_financial_assistant_threads_v2_";

const ASSISTANT_MODELS = ["Ringkas", "Mendalam"];
const ASSISTANT_MODEL_NOTES = [
  "Padat & langsung ke inti",
  "Analisis detail & risiko",
];

const ASSISTANT_PROMPTS = [
  "Bedah fundamental BMRI (Bank Mandiri) dari valuasi, profitabilitas, dan utang...",
  "Bagaimana kondisi IHSG dan sentimen berita pasar hari ini?",
  "Bandingkan kinerja fundamental BBCA dan BMRI secara objektif...",
  "Jelaskan dinamika harga dan volatilitas TLKM dalam 3 bulan terakhir...",
];

const createDraftThread = (contextSymbols = []) => ({
  id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  isDraft: true,
  title: "New chat",
  isPinned: false,
  contextSymbols: Array.isArray(contextSymbols) ? contextSymbols : [],
  messages: [],
  updatedAt: new Date().toISOString(),
});

const cleanupLegacyLocalThreads = (ownerKey) => {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(LEGACY_ASSISTANT_STORAGE_KEY);
    if (ownerKey) {
      localStorage.removeItem(`${LEGACY_ASSISTANT_STORAGE_PREFIX}${ownerKey}`);
    }
  } catch {
    // Abaikan kegagalan akses localStorage
  }
};

function AiAssistantWorkspace({ ownerKey, user, onSelectStock = null, onOpenSettings = null }) {
  const activeInvestorProfile =
    user?.investorProfile === "EXPERIENCED" ? "EXPERIENCED" : "BEGINNER";
  const activeProfileLabel =
    activeInvestorProfile === "EXPERIENCED" ? "Berpengalaman" : "Pemula";
  const [threads, setThreads] = useState(() => [createDraftThread()]);
  const [activeThreadId, setActiveThreadId] = useState(() => threads[0]?.id || null);
  const [stocksCatalog, setStocksCatalog] = useState([]);
  const [isAsking, setIsAsking] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const chatEndRef = useRef(null);
  const chatScrollRef = useRef(null);

  const scrollToBottom = useCallback((behavior = "smooth") => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior });
      return;
    }
    chatEndRef.current?.scrollIntoView({ behavior, block: "end" });
  }, []);

  // Muat riwayat percakapan dari database PostgreSQL agar sinkron lintas perangkat
  useEffect(() => {
    cleanupLegacyLocalThreads(ownerKey);
    const controller = new AbortController();
    aiTutorApi
      .listAssistantThreads({ signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        const dbThreads = Array.isArray(res?.data?.threads)
          ? res.data.threads.map((t) => ({
              ...t,
              isDraft: false,
              isPinned: Boolean(t.isPinned),
              contextSymbols: Array.isArray(t.contextSymbols) ? t.contextSymbols : [],
              messages: Array.isArray(t.messages) ? t.messages : [],
            }))
          : [];
        if (dbThreads.length > 0) {
          setThreads(dbThreads);
          setActiveThreadId(dbThreads[0].id);
        } else {
          const fresh = createDraftThread();
          setThreads([fresh]);
          setActiveThreadId(fresh.id);
        }
      })
      .catch(() => {
        // Pertahankan draft lokal jika sementara gagal memuat
      });
    return () => controller.abort();
  }, [ownerKey]);

  useEffect(() => {
    const controller = new AbortController();
    fetchIdx80Catalog({ signal: controller.signal })
      .then((list) => {
        if (!controller.signal.aborted && Array.isArray(list)) {
          setStocksCatalog(
            list.map((s) => ({
              symbol: s.symbol,
              companyName: s.companyName,
              sector: s.sector,
              logoUrl: s.logoUrl || null,
              price: s.dailyPrice?.closePrice ?? null,
            }))
          );
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const handleSearchStocksRemote = useCallback(async (q) => {
    const res = await stocksApi.searchStocks(q, { includeAll: true });
    if (!res?.success || !Array.isArray(res.data)) return [];
    const mapped = res.data.map((s) => ({
      symbol: s.symbol,
      companyName: s.companyName,
      sector: s.sector,
      logoUrl: s.logoUrl || null,
    }));
    setStocksCatalog((prev) => {
      const seen = new Set(prev.map((item) => item.symbol));
      const additions = mapped.filter((item) => item.symbol && !seen.has(item.symbol));
      return additions.length > 0 ? [...prev, ...additions] : prev;
    });
    return mapped;
  }, []);

  const stockLogoMap = useMemo(() => {
    const map = {};
    for (const s of stocksCatalog) {
      if (s?.symbol) {
        map[s.symbol.toUpperCase()] = {
          symbol: s.symbol.toUpperCase(),
          companyName: s.companyName || null,
          logoUrl: s.logoUrl || null,
        };
      }
    }
    return map;
  }, [stocksCatalog]);

  const sortedThreads = useMemo(() => {
    const pinned = [];
    const others = [];
    for (const t of threads) {
      if (t.isPinned) pinned.push(t);
      else others.push(t);
    }
    return [...pinned, ...others];
  }, [threads]);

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

  const handleCreateThread = useCallback(() => {
    setThreads((prev) => {
      const existingEmptyDraft = prev.find((t) => t.isDraft && t.messages.length === 0);
      if (existingEmptyDraft) {
        setActiveThreadId(existingEmptyDraft.id);
        return prev;
      }
      const fresh = createDraftThread([]);
      setActiveThreadId(fresh.id);
      return [fresh, ...prev].slice(0, 30);
    });
  }, []);

  const handleDeleteThread = useCallback(
    (targetId) => {
      const target = threads.find((t) => t.id === targetId);
      setThreads((prev) => {
        const remaining = prev.filter((t) => t.id !== targetId);
        if (remaining.length === 0) {
          const fresh = createDraftThread([]);
          setActiveThreadId(fresh.id);
          return [fresh];
        }
        if (activeThreadId === targetId) setActiveThreadId(remaining[0].id);
        return remaining;
      });
      if (target && !target.isDraft) {
        aiTutorApi.deleteAssistantThread(targetId).catch(() => {});
      }
    },
    [activeThreadId, threads]
  );

  const handleRenameThread = useCallback(
    (targetId, nextTitle) => {
      const cleaned = String(nextTitle || "").trim().slice(0, 80);
      if (!cleaned) return;
      const target = threads.find((t) => t.id === targetId);
      setThreads((prev) =>
        prev.map((t) => (t.id === targetId ? { ...t, title: cleaned } : t))
      );
      if (target && !target.isDraft) {
        aiTutorApi.updateAssistantThread(targetId, { title: cleaned }).catch(() => {});
      }
    },
    [threads]
  );

  const handleTogglePinThread = useCallback(
    (targetId) => {
      const target = threads.find((t) => t.id === targetId);
      if (!target) return;
      const nextPinned = !target.isPinned;
      setThreads((prev) =>
        prev.map((t) => (t.id === targetId ? { ...t, isPinned: nextPinned } : t))
      );
      if (!target.isDraft) {
        aiTutorApi
          .updateAssistantThread(targetId, { isPinned: nextPinned })
          .catch(() => {});
      }
    },
    [threads]
  );

  const handleAddSymbol = useCallback(
    (symbol) => {
      const sym = String(symbol || "").trim().toUpperCase();
      if (!sym || !activeThreadKey) return;
      let nextSymbols = null;
      const isDraft = Boolean(activeThread?.isDraft);
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id !== activeThreadKey) return t;
          const cur = Array.isArray(t.contextSymbols) ? t.contextSymbols : [];
          if (cur.includes(sym) || cur.length >= 4) return t;
          nextSymbols = [...cur, sym];
          return { ...t, contextSymbols: nextSymbols };
        })
      );
      if (!isDraft && nextSymbols) {
        aiTutorApi
          .updateAssistantThread(activeThreadKey, { contextSymbols: nextSymbols })
          .catch(() => {});
      }
    },
    [activeThread?.isDraft, activeThreadKey]
  );

  const handleRemoveSymbol = useCallback(
    (symbol) => {
      const sym = String(symbol || "").trim().toUpperCase();
      if (!sym || !activeThreadKey) return;
      let nextSymbols = null;
      const isDraft = Boolean(activeThread?.isDraft);
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id !== activeThreadKey) return t;
          const cur = Array.isArray(t.contextSymbols) ? t.contextSymbols : [];
          nextSymbols = cur.filter((item) => item !== sym);
          return {
            ...t,
            contextSymbols: nextSymbols,
          };
        })
      );
      if (!isDraft && nextSymbols) {
        aiTutorApi
          .updateAssistantThread(activeThreadKey, { contextSymbols: nextSymbols })
          .catch(() => {});
      }
    },
    [activeThread?.isDraft, activeThreadKey]
  );

  const handleSubmitPrompt = useCallback(
    async ({ prompt, platform, model, symbols }) => {
      const q = String(prompt || "").trim();
      if (!q || isAsking || !activeThread) return;

      const localThreadId = activeThread.id;
      const persistedThreadId = activeThread.isDraft ? null : activeThread.id;
      const userMsg = createChatMessage({ role: "user", text: q });

      setThreads((prev) =>
        prev.map((t) =>
          t.id === localThreadId
            ? {
                ...t,
                title: t.messages.length === 0 ? q.slice(0, 56) : t.title,
                messages: [...t.messages, userMsg],
                updatedAt: userMsg.createdAt,
              }
            : t
        )
      );

      setIsAsking(true);
      window.requestAnimationFrame(() => {
        scrollToBottom("smooth");
        window.setTimeout(() => scrollToBottom("smooth"), 80);
      });
      try {
        const res = await aiTutorApi.askAssistant({
          question: q,
          symbols: Array.isArray(symbols) ? symbols : activeContextSymbols,
          focusMode: platform || "Analisis Lengkap",
          responseStyle: model || "Ringkas",
          investorProfile: activeInvestorProfile,
          threadId: persistedThreadId,
          autoSaveThread: true,
        });
        const data = res?.data;
        const savedThread = data?.thread || null;

        if (savedThread?.id) {
          const normalizedSaved = {
            ...savedThread,
            isDraft: false,
            isPinned: Boolean(savedThread.isPinned),
            contextSymbols: Array.isArray(savedThread.contextSymbols)
              ? savedThread.contextSymbols
              : [],
            messages: Array.isArray(savedThread.messages) ? savedThread.messages : [],
          };
          setThreads((prev) =>
            prev.map((t) => (t.id === localThreadId ? normalizedSaved : t))
          );
          setActiveThreadId(normalizedSaved.id);
        } else {
          const pillars = Array.isArray(data?.context?.activePillars)
            ? data.context.activePillars.map((p) => ({ heading: p }))
            : [];
          const stocksAnalyzed = Array.isArray(data?.context?.stocksAnalyzed)
            ? data.context.stocksAnalyzed
            : [];

          const replyMsg = createChatMessage({
            role: "assistant",
            text:
              data?.answer ||
              "Analisis berhasil disusun berdasarkan Context Data Bucket Investpedia.",
            sources: pillars,
            stocksAnalyzed,
            disclaimer: data?.disclaimer || null,
            source: data?.source || null,
            model: data?.model || null,
            guardrailTriggered: Boolean(data?.guardrailTriggered),
            trace: Array.isArray(data?.trace) ? data.trace : [],
            widgets: Array.isArray(data?.widgets) ? data.widgets : [],
          });

          const resolvedTickers = stocksAnalyzed
            .map((s) => s.symbol)
            .filter(Boolean);

          setThreads((prev) =>
            prev.map((t) => {
              if (t.id !== localThreadId) return t;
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
        }
      } catch (err) {
        const errMsg = createChatMessage({
          role: "assistant",
          text:
            err?.message ||
            "Terjadi kendala saat menghubungi AI Financial Assistant. Silakan coba lagi.",
        });
        setThreads((prev) =>
          prev.map((t) =>
            t.id === localThreadId
              ? {
                  ...t,
                  messages: [...t.messages, errMsg],
                  updatedAt: errMsg.createdAt,
                }
              : t
          )
        );
      } finally {
        setIsAsking(false);
        window.requestAnimationFrame(() => {
          scrollToBottom("smooth");
          window.setTimeout(() => scrollToBottom("smooth"), 80);
        });
      }
    },
    [activeContextSymbols, activeInvestorProfile, activeThread, isAsking, scrollToBottom]
  );

  const messages = activeThread?.messages || [];
  const hasMessages = messages.length > 0;

  useEffect(() => {
    if (!hasMessages) return;
    const raf = window.requestAnimationFrame(() => scrollToBottom("smooth"));
    return () => window.cancelAnimationFrame(raf);
  }, [hasMessages, messages.length, isAsking, scrollToBottom]);

  return (
    <div className="w-full h-[calc(100dvh-6rem)] lg:h-[calc(100dvh-6.5rem)] min-h-0 flex bg-white dark:bg-[#0a0b0e] overflow-hidden">
      {/* Panel Kiri: New chat & Riwayat Chat (scroll independen) */}
      <AiAssistantSidebar
        threads={sortedThreads}
        activeThreadId={activeThread?.id}
        stockLogoMap={stockLogoMap}
        onSelectThread={setActiveThreadId}
        onCreateThread={handleCreateThread}
        onDeleteThread={handleDeleteThread}
        onRenameThread={handleRenameThread}
        onTogglePinThread={handleTogglePinThread}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Area Konten Kanan: Full-bleed ke ujung layar, teks terpusat rapi */}
      <section
        aria-label="Ruang percakapan AI Financial Assistant"
        className="relative flex-1 min-w-0 h-full flex flex-col bg-white dark:bg-[#0a0b0e] overflow-hidden"
      >
        {/* Bar atas tipis: tombol riwayat chat (HP) + indikator mode Pemula/Berpengalaman (HP & Laptop) */}
        <div className="px-3 sm:px-5 pt-2 pb-1 shrink-0 flex items-center justify-between lg:justify-end gap-2">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="Buka riwayat chat"
            className="lg:hidden min-h-[36px] min-w-[36px] p-1.5 text-slate-700 hover:text-slate-950 dark:text-zinc-300 dark:hover:text-white inline-flex items-center justify-center rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
          >
            <MoreVertical className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onOpenSettings?.()}
            disabled={!onOpenSettings}
            title="Ubah profil investor di Pengaturan Akun"
            className="min-h-[28px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/[0.1] bg-slate-50/90 dark:bg-white/[0.04] text-[11px] font-medium text-slate-700 dark:text-zinc-300 hover:border-slate-300 dark:hover:border-white/25 hover:text-slate-950 dark:hover:text-white transition-colors cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
          >
            Mode: <span className="font-semibold text-slate-950 dark:text-white">{activeProfileLabel}</span>
          </button>
        </div>

        {!hasMessages ? (
          /* State Kosong: Bersih & Fokus Langsung ke Kotak Prompt */
          <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center px-4 sm:px-6 py-8">
            <div className="w-full max-w-[840px] mx-auto space-y-6">
              <div className="text-center space-y-3">
                {activeContextSymbols.length > 0 ? (
                  <>
                    <h1 className="sr-only">
                      {`Analisis ${activeContextSymbols.join(", ")}`}
                    </h1>
                    <div
                      className="flex items-center justify-center flex-wrap gap-2.5"
                      aria-label={`Emiten dipilih: ${activeContextSymbols.join(", ")}`}
                    >
                      {activeContextSymbols.map((sym) => {
                        const meta = stockLogoMap[sym];
                        return (
                          <AssistantStockLogo
                            key={sym}
                            symbol={sym}
                            logoUrl={meta?.logoUrl || null}
                            title={
                              meta?.companyName
                                ? `${sym} - ${meta.companyName}`
                                : sym
                            }
                            sizeClass="w-12 h-12 rounded-2xl p-1.5 shadow-sm"
                          />
                        );
                      })}
                    </div>
                  </>
                ) : (
                  <>
                    <AiAssistantHeroShowcase
                      stockLogoMap={stockLogoMap}
                      onSelectSymbol={handleAddSymbol}
                    />
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                      Mau analisis saham apa hari ini?
                    </h1>
                  </>
                )}
                <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400">
                  Berbasis data aktual berita, fundamental, dinamika harga, dan kondisi pasar IDX.
                </p>
              </div>

              <PromptComposer
                prompts={ASSISTANT_PROMPTS}
                placeholder={
                  activeContextSymbols.length > 0
                    ? `Tanyakan analisis ${activeContextSymbols.join(", ")}...`
                    : "Tulis nama emiten (mis. Mandiri) atau klik + Emiten di bawah..."
                }
                platforms={[]}
                models={ASSISTANT_MODELS}
                modelNotes={ASSISTANT_MODEL_NOTES}
                stocks={stocksCatalog}
                selectedSymbols={activeContextSymbols}
                onAddSymbol={handleAddSymbol}
                onRemoveSymbol={handleRemoveSymbol}
                onSearchStocks={handleSearchStocksRemote}
                disabled={isAsking}
                accent="ice"
                hintText="Analisis data aktual, bukan sinyal beli/jual"
                onSubmit={handleSubmitPrompt}
              />
            </div>
          </div>
        ) : (
          /* State Aktif: Pesan scroll independen di tengah + PromptComposer di bawah */
          <>
            <div ref={chatScrollRef} className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6">
              <div className="max-w-[840px] mx-auto py-6 space-y-6">
                {messages.map((msg) => (
                  <AiChatMessageItem
                    key={msg.id}
                    message={msg}
                    onSelectStock={onSelectStock}
                    assistantName="AI Financial Assistant"
                    showContextPills={false}
                    compactHeader
                  />
                ))}

                {isAsking && (
                  <div className="flex items-start">
                    <div className="flex-1 min-w-0 pt-0.5">
                      <ThinkingState
                        isWorking
                        defaultExpanded
                        workingLabel="Menghimpun 4 pilar & menyusun analisis..."
                        nodes={[
                          {
                            id: "live-reasoning",
                            type: "reasoning",
                            sentences: [
                              "Menganalisis maksud pertanyaan dan memetakan emiten terkait dari Context Data Bucket.",
                            ],
                          },
                          {
                            id: "live-p1",
                            type: "search",
                            primary: "Pilar 1 & 2",
                            secondary: "Mengambil berita terkini & fundamental emiten",
                            status: "running",
                          },
                          {
                            id: "live-p3",
                            type: "tool",
                            toolName: "chart",
                            primary: "Pilar 3 & 4",
                            secondary: "Menyinkronkan harga live, teknikal & sentimen IDX80",
                            status: "running",
                          },
                        ]}
                      />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            </div>

            <div className="shrink-0 px-3 sm:px-6 pb-2.5 sm:pb-4 pt-1.5 sm:pt-2 bg-gradient-to-t from-white via-white to-transparent dark:from-[#0a0b0e] dark:via-[#0a0b0e]">
              <PromptComposer
                prompts={ASSISTANT_PROMPTS}
                placeholder={
                  activeContextSymbols.length > 0
                    ? `Lanjutkan pembahasan ${activeContextSymbols.join(", ")}...`
                    : "Tanyakan lanjutan atau tambah emiten lewat + Emiten..."
                }
                platforms={[]}
                models={ASSISTANT_MODELS}
                modelNotes={ASSISTANT_MODEL_NOTES}
                stocks={stocksCatalog}
                selectedSymbols={activeContextSymbols}
                onAddSymbol={handleAddSymbol}
                onRemoveSymbol={handleRemoveSymbol}
                onSearchStocks={handleSearchStocksRemote}
                disabled={isAsking}
                accent="ice"
                hintText="Analisis data aktual, bukan sinyal beli/jual"
                onSubmit={handleSubmitPrompt}
              />
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default function AiFinancialAssistantPage({
  onSelectStock = null,
  onOpenSettings = null,
}) {
  const { user, isAuthenticated, isLoading: isAuthLoading, openAuthModal } = useAuth();
  const ownerKey = isAuthenticated
    ? String(user?.id || user?.email || "").trim()
    : "";

  if (isAuthLoading) {
    return (
      <div className="w-full h-[calc(100dvh-6rem)] lg:h-[calc(100dvh-6.5rem)] min-h-0 bg-white dark:bg-[#0a0b0e]" />
    );
  }

  if (!isAuthenticated || !ownerKey) {
    return (
      <div className="w-full h-[calc(100dvh-6rem)] lg:h-[calc(100dvh-6.5rem)] min-h-0 flex items-center justify-center bg-white dark:bg-[#0a0b0e] px-4 py-10">
        <div className="w-full max-w-md flex flex-col items-center text-center gap-6">
          <div className="flex flex-col items-center gap-4">
            <IconStack aria-hidden="true" className="h-28 w-24">
              <Bot className="w-6 h-6 text-slate-900 dark:text-white" aria-hidden="true" />
            </IconStack>

            <div className="space-y-1.5">
              <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-950 dark:text-white">
                AI Financial Assistant
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-zinc-400 leading-relaxed max-w-sm">
                Masuk atau buat akun terlebih dahulu untuk menganalisis saham IDX dari data fundamental, harga, berita, dan sentimen pasar.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="min-h-[38px] px-4 rounded-lg bg-slate-950 text-white hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-zinc-200 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <LogIn className="w-4 h-4" aria-hidden="true" />
              <span>Login</span>
            </button>
            <button
              type="button"
              onClick={() => openAuthModal("register")}
              className="min-h-[38px] px-4 rounded-lg border border-slate-300 text-slate-900 hover:bg-slate-100 dark:border-white/20 dark:text-white dark:hover:bg-white/[0.08] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Daftar</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AiAssistantWorkspace
      key={ownerKey}
      ownerKey={ownerKey}
      user={user}
      onSelectStock={onSelectStock}
      onOpenSettings={onOpenSettings}
    />
  );
}
