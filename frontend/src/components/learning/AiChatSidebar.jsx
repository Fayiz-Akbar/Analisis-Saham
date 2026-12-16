import React, { useEffect } from "react";
import { BookOpen, Building2, Plus, Trash2, X } from "lucide-react";
import AiStockContextPicker from "./AiStockContextPicker";

function SidebarBody({
  threads,
  activeThreadId,
  onSelectThread,
  onCreateThread,
  onDeleteThread,
  stocksCatalog,
  activeContextSymbols,
  onAddSymbol,
  onRemoveSymbol,
  lessonsCatalog,
  activeContextSlug,
  onSelectContext,
  onCloseMobile,
}) {
  return (
    <div className="flex flex-col h-full">
      {/* Tombol Chat Baru + Panel Tambah Emiten & Konteks Materi */}
      <div className="p-3.5 border-b border-slate-200 dark:border-[#22252e] space-y-3.5">
        <button
          type="button"
          onClick={() => {
            onCreateThread?.();
            onCloseMobile?.();
          }}
          className="w-full min-h-[40px] px-3.5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Percakapan Baru</span>
        </button>

        {/* Cari & Tambah Emiten (mis. Mandiri -> BMRI) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              <span>Emiten Dibahas</span>
            </span>
            <span className="font-mono text-[10px] text-slate-400 dark:text-zinc-500">
              {activeContextSymbols.length}/4
            </span>
          </div>
          <AiStockContextPicker
            stocksCatalog={stocksCatalog}
            selectedSymbols={activeContextSymbols}
            onAddSymbol={onAddSymbol}
            onRemoveSymbol={onRemoveSymbol}
          />
        </div>

        {/* Konteks Materi Kurikulum */}
        <div className="space-y-1.5">
          <label
            htmlFor="ai-chat-context-select"
            className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Materi Kurikulum</span>
          </label>
          <select
            id="ai-chat-context-select"
            value={activeContextSlug || ""}
            onChange={(e) => onSelectContext?.(e.target.value || null)}
            className="w-full min-h-[36px] px-2.5 rounded-lg text-xs bg-slate-50 dark:bg-[#15171e] border border-slate-200 dark:border-[#272b36] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#e3252f]/30"
          >
            <option value="">Semua Materi Kurikulum</option>
            {lessonsCatalog.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Daftar Riwayat Chat di Kiri */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
        <div className="px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          Riwayat Percakapan
        </div>

        {threads.map((thread) => {
          const active = thread.id === activeThreadId;
          const msgCount = Array.isArray(thread.messages) ? thread.messages.length : 0;
          const syms = Array.isArray(thread.contextSymbols) ? thread.contextSymbols : [];

          return (
            <div
              key={thread.id}
              className={`group rounded-lg flex items-center gap-1 transition-colors ${
                active
                  ? "bg-slate-100 dark:bg-[#171a23]"
                  : "hover:bg-slate-50 dark:hover:bg-[#13151c]"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  onSelectThread?.(thread.id);
                  onCloseMobile?.();
                }}
                className="flex-1 min-w-0 min-h-[42px] px-2.5 py-2 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f] rounded-lg"
              >
                <div
                  className={`text-xs truncate ${
                    active
                      ? "font-semibold text-slate-950 dark:text-white"
                      : "font-medium text-slate-700 dark:text-slate-300"
                  }`}
                >
                  {thread.title}
                </div>
                <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                  <span className="text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                    {msgCount} pesan
                  </span>
                  {syms.map((sym) => (
                    <span
                      key={sym}
                      className="px-1 py-0.2 rounded text-[9px] font-mono font-semibold bg-slate-200/80 dark:bg-white/10 text-slate-700 dark:text-zinc-300"
                    >
                      {sym}
                    </span>
                  ))}
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDeleteThread?.(thread.id)}
                aria-label={`Hapus percakapan ${thread.title}`}
                className="w-8 h-8 rounded-md flex items-center justify-center text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 opacity-70 group-hover:opacity-100 shrink-0 mr-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function AiChatSidebar({
  threads = [],
  activeThreadId,
  onSelectThread,
  onCreateThread,
  onDeleteThread,
  stocksCatalog = [],
  activeContextSymbols = [],
  onAddSymbol,
  onRemoveSymbol,
  lessonsCatalog = [],
  activeContextSlug = null,
  onSelectContext,
  mobileOpen = false,
  onCloseMobile,
}) {
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === "Escape") onCloseMobile?.();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      <aside
        aria-label="Riwayat percakapan & konteks emiten AI Assistant"
        className="hidden lg:flex lg:w-76 shrink-0 flex-col border-r border-slate-200 dark:border-[#22252e] bg-white dark:bg-[#0c0d11]"
      >
        <SidebarBody
          threads={threads}
          activeThreadId={activeThreadId}
          onSelectThread={onSelectThread}
          onCreateThread={onCreateThread}
          onDeleteThread={onDeleteThread}
          stocksCatalog={stocksCatalog}
          activeContextSymbols={activeContextSymbols}
          onAddSymbol={onAddSymbol}
          onRemoveSymbol={onRemoveSymbol}
          lessonsCatalog={lessonsCatalog}
          activeContextSlug={activeContextSlug}
          onSelectContext={onSelectContext}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Tutup panel riwayat percakapan"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/55 cursor-pointer"
          />
          <aside className="relative z-10 w-80 max-w-[88vw] h-full bg-white dark:bg-[#0c0d11] border-r border-slate-200 dark:border-[#22252e] flex flex-col">
            <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-[#22252e] flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Percakapan & Konteks
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Tutup"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <SidebarBody
                threads={threads}
                activeThreadId={activeThreadId}
                onSelectThread={onSelectThread}
                onCreateThread={onCreateThread}
                onDeleteThread={onDeleteThread}
                stocksCatalog={stocksCatalog}
                activeContextSymbols={activeContextSymbols}
                onAddSymbol={onAddSymbol}
                onRemoveSymbol={onRemoveSymbol}
                lessonsCatalog={lessonsCatalog}
                activeContextSlug={activeContextSlug}
                onSelectContext={onSelectContext}
                onCloseMobile={onCloseMobile}
              />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
