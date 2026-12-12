import React, { useEffect } from "react";
import { MessageSquare, SquarePen, Trash2, X } from "lucide-react";

function SidebarInner({
  threads,
  activeThreadId,
  onSelectThread,
  onCreateThread,
  onDeleteThread,
  onCloseMobile,
}) {
  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Tombol New chat bergaya netral (Gemini-style) */}
      <div className="p-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            onCreateThread?.();
            onCloseMobile?.();
          }}
          className="w-full h-10 px-3 rounded-xl flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-zinc-100 hover:bg-slate-200/70 dark:hover:bg-white/[0.07] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
        >
          <SquarePen className="w-4 h-4 text-slate-600 dark:text-zinc-300 shrink-0" aria-hidden="true" />
          <span>New chat</span>
        </button>
      </div>

      {/* Daftar Riwayat Chat dengan scroll independen (tidak menggeser area konten kanan) */}
      <div className="px-3 pb-1.5 text-[11px] font-medium text-slate-500 dark:text-zinc-500 shrink-0">
        Riwayat Chat
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-2 pb-4 space-y-0.5">
        {threads.map((thread) => {
          const isActive = thread.id === activeThreadId;
          const syms = Array.isArray(thread.contextSymbols)
            ? thread.contextSymbols
            : [];

          return (
            <div
              key={thread.id}
              className={`group flex items-center gap-1 rounded-xl transition-colors ${
                isActive
                  ? "bg-slate-200/80 dark:bg-white/[0.09]"
                  : "hover:bg-slate-100 dark:hover:bg-white/[0.05]"
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  onSelectThread?.(thread.id);
                  onCloseMobile?.();
                }}
                className="flex-1 min-w-0 px-2.5 py-2 text-left cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-sky-500"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MessageSquare
                    className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0"
                    aria-hidden="true"
                  />
                  <span
                    className={`text-xs truncate ${
                      isActive
                        ? "font-semibold text-slate-950 dark:text-white"
                        : "font-normal text-slate-700 dark:text-zinc-300"
                    }`}
                  >
                    {thread.title}
                  </span>
                </div>
                {syms.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1 pl-5">
                    {syms.map((sym) => (
                      <span
                        key={sym}
                        className="px-1.5 py-0.2 rounded text-[10px] font-mono font-semibold bg-white/80 dark:bg-white/[0.08] text-slate-700 dark:text-zinc-300"
                      >
                        {sym}
                      </span>
                    ))}
                  </div>
                )}
              </button>

              <button
                type="button"
                onClick={() => onDeleteThread?.(thread.id)}
                aria-label={`Hapus ${thread.title}`}
                className="w-7 h-7 mr-1 rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-600 dark:text-zinc-500 dark:hover:text-rose-400 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity shrink-0 cursor-pointer"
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

export default function AiAssistantSidebar({
  threads = [],
  activeThreadId,
  onSelectThread,
  onCreateThread,
  onDeleteThread,
  mobileOpen = false,
  onCloseMobile,
}) {
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onCloseMobile?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      <aside
        aria-label="Riwayat chat AI Financial Assistant"
        className="hidden lg:flex lg:w-64 xl:w-72 h-full shrink-0 flex-col border-r border-slate-200 dark:border-white/[0.08] bg-slate-50 dark:bg-[#111215] overflow-hidden"
      >
        <SidebarInner
          threads={threads}
          activeThreadId={activeThreadId}
          onSelectThread={onSelectThread}
          onCreateThread={onCreateThread}
          onDeleteThread={onDeleteThread}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Tutup riwayat chat"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/55 cursor-pointer"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-slate-50 dark:bg-[#111215] border-r border-slate-200 dark:border-white/[0.08] flex flex-col overflow-hidden">
            <div className="px-3 py-2.5 border-b border-slate-200 dark:border-white/[0.08] flex items-center justify-between shrink-0">
              <span className="text-xs font-semibold text-slate-900 dark:text-white">
                Riwayat Chat
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Tutup"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 min-h-0">
              <SidebarInner
                threads={threads}
                activeThreadId={activeThreadId}
                onSelectThread={onSelectThread}
                onCreateThread={onCreateThread}
                onDeleteThread={onDeleteThread}
                onCloseMobile={onCloseMobile}
              />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
