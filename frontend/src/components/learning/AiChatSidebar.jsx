import React, { useEffect } from "react";
import { BookOpen, Plus, Trash2, X } from "lucide-react";

function SidebarBody({
  threads,
  activeThreadId,
  onSelectThread,
  onCreateThread,
  onDeleteThread,
  lessonsCatalog,
  activeContextSlug,
  onSelectContext,
}) {
  return (
    <div className="flex flex-col h-full">
      <div className="p-3.5 border-b border-slate-200 dark:border-[#22252e] space-y-3">
        <button
          type="button"
          onClick={onCreateThread}
          className="w-full min-h-[42px] px-3.5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#e3252f]"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Percakapan Baru</span>
        </button>

        <div className="space-y-1.5">
          <label
            htmlFor="ai-chat-context-select"
            className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-400"
          >
            <BookOpen className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <span>Konteks Materi Kurikulum</span>
          </label>
          <select
            id="ai-chat-context-select"
            value={activeContextSlug || ""}
            onChange={(e) => onSelectContext(e.target.value || null)}
            className="w-full min-h-[38px] px-2.5 rounded-lg text-xs bg-slate-50 dark:bg-[#15171e] border border-slate-200 dark:border-[#272b36] text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#e3252f]/30"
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

      <div className="flex-1 overflow-y-auto p-2.5 space-y-1">
        <div className="px-2 py-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
          Riwayat Percakapan
        </div>

        {threads.map((thread) => {
          const active = thread.id === activeThreadId;
          const msgCount = Array.isArray(thread.messages) ? thread.messages.length : 0;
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
                onClick={() => onSelectThread(thread.id)}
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
                <div className="text-[10px] font-mono tabular-nums text-slate-400 dark:text-slate-500">
                  {msgCount} pesan
                </div>
              </button>

              <button
                type="button"
                onClick={() => onDeleteThread(thread.id)}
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
  lessonsCatalog = [],
  activeContextSlug = null,
  onSelectContext,
  mobileOpen = false,
  onCloseMobile,
}) {
  useEffect(() => {
    if (!mobileOpen) return undefined;
    const handleEsc = (e) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      <aside
        aria-label="Riwayat percakapan AI Tutor"
        className="hidden lg:flex lg:w-72 shrink-0 flex-col border-r border-slate-200 dark:border-[#22252e] bg-white dark:bg-[#0c0d11]"
      >
        <SidebarBody
          threads={threads}
          activeThreadId={activeThreadId}
          onSelectThread={onSelectThread}
          onCreateThread={onCreateThread}
          onDeleteThread={onDeleteThread}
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
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-white dark:bg-[#0c0d11] border-r border-slate-200 dark:border-[#22252e] flex flex-col">
            <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-[#22252e] flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white">
                Percakapan Tutor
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
                onSelectThread={(id) => {
                  onSelectThread(id);
                  onCloseMobile();
                }}
                onCreateThread={() => {
                  onCreateThread();
                  onCloseMobile();
                }}
                onDeleteThread={onDeleteThread}
                lessonsCatalog={lessonsCatalog}
                activeContextSlug={activeContextSlug}
                onSelectContext={onSelectContext}
              />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
