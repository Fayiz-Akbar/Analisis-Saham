import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  MessageSquare,
  MoreVertical,
  Pencil,
  Pin,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";

/**
 * Logo emiten ringkas dengan fallback inisial ticker bila gambar gagal dimuat.
 */
export function AssistantStockLogo({
  symbol,
  logoUrl = null,
  sizeClass = "w-5 h-5 rounded-md",
  title = null,
}) {
  const [failedSrc, setFailedSrc] = useState(null);
  const sym = String(symbol || "").toUpperCase();
  const src = logoUrl || `https://assets.stockbit.com/logos/companies/${sym}.png`;
  const hasError = failedSrc === src;

  return (
    <span
      title={title || sym}
      className={`${sizeClass} bg-white border border-slate-200 dark:border-white/15 inline-flex items-center justify-center overflow-hidden shrink-0 p-0.5 shadow-xs`}
    >
      {!hasError ? (
        <img
          src={src}
          alt={sym}
          className="w-full h-full object-contain"
          onError={() => setFailedSrc(src)}
          loading="lazy"
        />
      ) : (
        <span className="font-mono font-bold text-[8px] leading-none text-slate-800">
          {sym.slice(0, 3)}
        </span>
      )}
    </span>
  );
}

function ThreadRow({
  thread,
  isActive,
  isEditing,
  isMenuOpen,
  draftTitle,
  stockLogoMap,
  onDraftChange,
  onSelectThread,
  onStartEditing,
  onCommitRename,
  onCancelRename,
  onTogglePinThread,
  onDeleteThread,
  onToggleMenu,
  onCloseMenu,
  onCloseMobile,
}) {
  const isPinned = Boolean(thread.isPinned);
  const syms = Array.isArray(thread.contextSymbols) ? thread.contextSymbols : [];
  const menuWrapRef = useRef(null);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const onPointerDown = (e) => {
      if (menuWrapRef.current?.contains(e.target)) return;
      onCloseMenu?.();
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") onCloseMenu?.();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isMenuOpen, onCloseMenu]);

  return (
    <div
      className={`group relative flex items-center gap-1 rounded-xl transition-colors ${
        isActive
          ? "bg-slate-200/80 dark:bg-white/[0.09]"
          : "hover:bg-slate-100 dark:hover:bg-white/[0.05]"
      }`}
    >
      {isEditing ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onCommitRename(thread.id);
          }}
          className="flex-1 min-w-0 flex items-center gap-1 px-2 py-1.5"
        >
          <input
            type="text"
            autoFocus
            maxLength={80}
            value={draftTitle}
            onChange={(e) => onDraftChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                onCancelRename();
              }
            }}
            onBlur={() => onCommitRename(thread.id)}
            aria-label="Ubah nama percakapan"
            className="flex-1 min-w-0 h-7 px-2 rounded-lg text-xs bg-white dark:bg-[#0a0b0e] border border-slate-900 dark:border-white text-slate-900 dark:text-white outline-none"
          />
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onCommitRename(thread.id)}
            aria-label="Simpan nama"
            className="w-7 h-7 rounded-md flex items-center justify-center text-slate-900 dark:text-white hover:bg-slate-200/70 dark:hover:bg-white/10 cursor-pointer shrink-0"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </form>
      ) : (
        <>
          <button
            type="button"
            onClick={() => {
              onSelectThread?.(thread.id);
              onCloseMobile?.();
            }}
            onDoubleClick={() => onStartEditing(thread)}
            className="flex-1 min-w-0 px-2.5 py-2 text-left cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-500"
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
              <div className="flex items-center flex-wrap gap-1 mt-1.5 pl-5">
                {syms.map((sym) => {
                  const meta = stockLogoMap?.[sym];
                  return (
                    <AssistantStockLogo
                      key={sym}
                      symbol={sym}
                      logoUrl={meta?.logoUrl || null}
                      title={
                        meta?.companyName ? `${sym} - ${meta.companyName}` : sym
                      }
                      sizeClass="w-5 h-5 rounded-md"
                    />
                  );
                })}
              </div>
            )}
          </button>

          {/* Desktop hover actions (lg+) */}
          <div className="hidden lg:flex items-center pr-1 shrink-0">
            <button
              type="button"
              onClick={() => onTogglePinThread?.(thread.id)}
              aria-label={
                isPinned
                  ? `Lepas sematan ${thread.title}`
                  : `Sematkan ${thread.title}`
              }
              title={isPinned ? "Lepas sematan" : "Sematkan ke atas"}
              className={`w-6 h-6 rounded-md flex items-center justify-center transition-opacity cursor-pointer ${
                isPinned
                  ? "text-slate-950 dark:text-white opacity-100"
                  : "text-slate-400 hover:text-slate-950 dark:text-zinc-500 dark:hover:text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
              }`}
            >
              <Pin
                className={`w-3.5 h-3.5 ${isPinned ? "fill-current" : ""}`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => onStartEditing(thread)}
              aria-label={`Ubah nama ${thread.title}`}
              title="Ubah nama"
              className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-950 dark:text-zinc-500 dark:hover:text-white opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
            >
              <Pencil className="w-3 h-3" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onDeleteThread?.(thread.id)}
              aria-label={`Hapus ${thread.title}`}
              title="Hapus percakapan"
              className="w-6 h-6 rounded-md flex items-center justify-center text-slate-400 hover:text-rose-600 dark:text-zinc-500 dark:hover:text-rose-400 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {/* Mobile/Touch (< lg): satu tombol titik tiga dengan menu Pin, Rename, Hapus */}
          <div ref={menuWrapRef} className="relative lg:hidden pr-1 shrink-0">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMenu?.(thread.id);
              }}
              aria-label={`Opsi untuk ${thread.title}`}
              aria-expanded={isMenuOpen}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-950 dark:text-zinc-400 dark:hover:text-white cursor-pointer"
            >
              <MoreVertical className="w-4 h-4" aria-hidden="true" />
            </button>

            {isMenuOpen && (
              <div
                role="menu"
                aria-label="Aksi percakapan"
                className="absolute right-0 top-9 z-40 w-44 py-1.5 rounded-xl bg-white dark:bg-[#18191f] border border-slate-200 dark:border-white/15 shadow-xl"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onTogglePinThread?.(thread.id);
                    onCloseMenu?.();
                  }}
                  className="w-full px-3 py-2 text-left text-xs font-medium text-slate-800 dark:text-zinc-100 hover:bg-slate-100 dark:hover:bg-white/[0.08] flex items-center gap-2.5 cursor-pointer"
                >
                  <Pin
                    className={`w-3.5 h-3.5 ${
                      isPinned
                        ? "fill-current text-slate-950 dark:text-white"
                        : "text-slate-500 dark:text-zinc-400"
                    }`}
                    aria-hidden="true"
                  />
                  <span>{isPinned ? "Lepas sematan" : "Sematkan"}</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onCloseMenu?.();
                    onStartEditing(thread);
                  }}
                  className="w-full px-3 py-2 text-left text-xs font-medium text-slate-800 dark:text-zinc-100 hover:bg-slate-100 dark:hover:bg-white/[0.08] flex items-center gap-2.5 cursor-pointer"
                >
                  <Pencil
                    className="w-3.5 h-3.5 text-slate-500 dark:text-zinc-400"
                    aria-hidden="true"
                  />
                  <span>Ubah nama</span>
                </button>

                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    onCloseMenu?.();
                    onDeleteThread?.(thread.id);
                  }}
                  className="w-full px-3 py-2 text-left text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 flex items-center gap-2.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function SidebarInner({
  threads,
  activeThreadId,
  stockLogoMap,
  onSelectThread,
  onCreateThread,
  onDeleteThread,
  onRenameThread,
  onTogglePinThread,
  onCloseMobile,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);

  const pinnedThreads = threads.filter((t) => Boolean(t.isPinned));
  const regularThreads = threads.filter((t) => !t.isPinned);

  const startEditing = (thread) => {
    setEditingId(thread.id);
    setDraftTitle(thread.title || "");
  };

  const commitRename = (threadId) => {
    const trimmed = String(draftTitle || "").trim();
    if (trimmed) {
      onRenameThread?.(threadId, trimmed);
    }
    setEditingId(null);
    setDraftTitle("");
  };

  const cancelRename = () => {
    setEditingId(null);
    setDraftTitle("");
  };

  const sharedRowProps = {
    stockLogoMap,
    onDraftChange: setDraftTitle,
    onSelectThread,
    onStartEditing: startEditing,
    onCommitRename: commitRename,
    onCancelRename: cancelRename,
    onTogglePinThread,
    onDeleteThread,
    onToggleMenu: (id) => setOpenMenuId((cur) => (cur === id ? null : id)),
    onCloseMenu: () => setOpenMenuId(null),
    onCloseMobile,
  };

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Tombol New chat bergaya netral */}
      <div className="p-3 shrink-0">
        <button
          type="button"
          onClick={() => {
            onCreateThread?.();
            onCloseMobile?.();
          }}
          className="w-full h-10 px-3 rounded-xl flex items-center gap-2.5 text-sm font-medium text-slate-800 dark:text-zinc-100 hover:bg-slate-200/70 dark:hover:bg-white/[0.07] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-500"
        >
          <SquarePen
            className="w-4 h-4 text-slate-600 dark:text-zinc-300 shrink-0"
            aria-hidden="true"
          />
          <span>New chat</span>
        </button>
      </div>

      {/* Daftar Disematkan & Riwayat Chat terpisah dengan scroll independen */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2 pb-4 space-y-3">
        {pinnedThreads.length > 0 && (
          <div>
            <div className="px-2 pb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-slate-950 dark:text-white">
              <Pin className="w-3 h-3 fill-current" aria-hidden="true" />
              <span>Disematkan</span>
            </div>
            <div className="space-y-0.5">
              {pinnedThreads.map((thread) => (
                <ThreadRow
                  key={thread.id}
                  thread={thread}
                  isActive={thread.id === activeThreadId}
                  isEditing={editingId === thread.id}
                  isMenuOpen={openMenuId === thread.id}
                  draftTitle={draftTitle}
                  {...sharedRowProps}
                />
              ))}
            </div>
            <div className="mt-3 mx-2 border-b border-slate-200 dark:border-white/[0.08]" />
          </div>
        )}

        <div>
          <div className="px-2 pb-1.5 text-[11px] font-medium text-slate-500 dark:text-zinc-500">
            Riwayat Chat
          </div>
          {regularThreads.length === 0 ? (
            <p className="px-2.5 py-2 text-[11px] text-slate-400 dark:text-zinc-600">
              Belum ada riwayat lain.
            </p>
          ) : (
            <div className="space-y-0.5">
              {regularThreads.map((thread) => (
                <ThreadRow
                  key={thread.id}
                  thread={thread}
                  isActive={thread.id === activeThreadId}
                  isEditing={editingId === thread.id}
                  isMenuOpen={openMenuId === thread.id}
                  draftTitle={draftTitle}
                  {...sharedRowProps}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function AiAssistantSidebar({
  threads = [],
  activeThreadId,
  stockLogoMap = {},
  onSelectThread,
  onCreateThread,
  onDeleteThread,
  onRenameThread,
  onTogglePinThread,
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
          stockLogoMap={stockLogoMap}
          onSelectThread={onSelectThread}
          onCreateThread={onCreateThread}
          onDeleteThread={onDeleteThread}
          onRenameThread={onRenameThread}
          onTogglePinThread={onTogglePinThread}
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
                stockLogoMap={stockLogoMap}
                onSelectThread={onSelectThread}
                onCreateThread={onCreateThread}
                onDeleteThread={onDeleteThread}
                onRenameThread={onRenameThread}
                onTogglePinThread={onTogglePinThread}
                onCloseMobile={onCloseMobile}
              />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
