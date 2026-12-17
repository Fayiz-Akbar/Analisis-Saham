import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Edit3,
  Lock,
  NotebookPen,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  getDisplayLessonTitle,
  getEffectiveLessonStatus,
} from "../../utils/learningHelpers";
import ProgressBarWidget from "./ProgressBarWidget";

function LessonRowIcon({ status, isActive }) {
  if (status === "COMPLETED") {
    return (
      <CheckCircle2
        className="w-4 h-4 text-emerald-600 dark:text-[#34d399] shrink-0"
        aria-hidden="true"
      />
    );
  }
  if (status === "IN_PROGRESS" || isActive) {
    return (
      <span
        className="w-4 h-4 rounded-full border-2 border-[#e3252f] flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[#e3252f]" />
      </span>
    );
  }
  return (
    <Circle
      className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0"
      aria-hidden="true"
    />
  );
}

export default function LearningSidebar({
  activeCourse,
  courses,
  activeLessonSlug,
  stats,
  isAuthenticated,
  guestProgressMap,
  onSelectLesson,
  onSelectCourse,
  onBackToRoadmap,
  notes,
  isSavingNote,
  noteError,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  mobileOpen,
  onCloseMobile,
}) {
  const [sidebarTab, setSidebarTab] = useState("modules");
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedModules, setCollapsedModules] = useState({});
  const [newNoteText, setNewNoteText] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editingNoteText, setEditingNoteText] = useState("");

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onCloseMobile();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const toggleModuleCollapse = (moduleId) => {
    setCollapsedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  const handleSubmitNewNote = async (e) => {
    e.preventDefault();
    const ok = await onCreateNote(newNoteText);
    if (ok) setNewNoteText("");
  };

  const handleSaveEdit = async (noteId) => {
    const ok = await onUpdateNote(noteId, editingNoteText);
    if (ok) {
      setEditingNoteId(null);
      setEditingNoteText("");
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  return (
    <aside
      aria-label="Navigasi kurikulum dan catatan belajar"
      onClick={(e) => {
        if (mobileOpen && e.target === e.currentTarget) onCloseMobile?.();
      }}
      className={`${
        mobileOpen
          ? "edusim-drawer-backdrop fixed inset-0 z-50 flex items-start p-3 bg-slate-950/25 dark:bg-black/55 backdrop-blur-md lg:p-0 lg:sticky lg:top-20 lg:self-start lg:inset-auto lg:z-20 lg:bg-transparent lg:dark:bg-transparent lg:backdrop-blur-none"
          : "hidden lg:block lg:sticky lg:top-20 lg:self-start lg:z-20"
      } lg:w-80 shrink-0`}
    >
      <div className={`${mobileOpen ? "edusim-drawer-card" : ""} w-80 max-w-[86vw] max-h-[calc(100dvh-1.5rem)] lg:max-h-[calc(100vh-6rem)] edusim-pass flex flex-col overflow-hidden`}>
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
        <div className="flex items-center justify-between gap-2">
          <a
            href="/learn"
            onClick={(e) => {
              e.preventDefault();
              onBackToRoadmap();
              onCloseMobile();
            }}
            className="min-h-[40px] px-3 rounded-lg border border-slate-200 dark:border-[#243247] bg-slate-50 dark:bg-[#0f172a] hover:bg-slate-100 dark:hover:bg-[#162033] text-xs font-semibold text-slate-800 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Roadmap</span>
          </a>

          {mobileOpen && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup daftar materi"
              className="w-10 h-10 rounded-lg border border-slate-200 dark:border-[#243247] flex items-center justify-center text-slate-600 dark:text-slate-300 lg:hidden cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Pemilih Tingkat Kurikulum */}
        {courses.length > 0 && (
          <div className="space-y-1.5">
            <label
              htmlFor="sidebar-course-select"
              className="block text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-slate-400"
            >
              Tingkat Kurikulum
            </label>
            <select
              id="sidebar-course-select"
              value={activeCourse?.slug || ""}
              onChange={(e) => {
                const chosen = courses.find((c) => c.slug === e.target.value);
                if (chosen) {
                  onSelectCourse(chosen);
                  onCloseMobile();
                }
              }}
              className="w-full min-h-[44px] px-3 rounded-lg text-xs font-semibold bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-[#243247] text-slate-900 dark:text-slate-100 cursor-pointer focus:outline-none focus:border-slate-900 dark:focus:border-slate-400"
            >
              {courses.map((course) => {
                const courseLocked =
                  isAuthenticated &&
                  (course.modules || []).length > 0 &&
                  (course.modules || []).every((m) => m.isUnlocked === false);
                return (
                  <option
                    key={course.id}
                    value={course.slug}
                    disabled={courseLocked}
                  >
                    {course.title}
                    {courseLocked ? " (Terkunci)" : ""}
                  </option>
                );
              })}
            </select>
          </div>
        )}

        <ProgressBarWidget
          stats={stats}
          compact={true}
          isAuthenticated={isAuthenticated}
        />

        {/* Tab Daftar Materi vs Catatan Saya */}
        <div
          role="tablist"
          aria-label="Menu sidebar pembelajaran"
          className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#162033] border border-slate-200 dark:border-[#243247]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={sidebarTab === "modules"}
            onClick={() => setSidebarTab("modules")}
            className={`min-h-[38px] rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              sidebarTab === "modules"
                ? "bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white border border-slate-200 dark:border-[#334155]"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Materi</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={sidebarTab === "notes"}
            onClick={() => setSidebarTab("notes")}
            className={`min-h-[38px] rounded-md text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
              sidebarTab === "notes"
                ? "bg-white dark:bg-[#1e293b] text-slate-900 dark:text-white border border-slate-200 dark:border-[#334155]"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
            }`}
          >
            <NotebookPen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Catatan ({notes.length})</span>
          </button>
        </div>

        {sidebarTab === "modules" ? (
          <div className="space-y-3">
            <div className="relative">
              <label htmlFor="sidebar-lesson-search" className="sr-only">
                Filter daftar materi
              </label>
              <Search
                className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="sidebar-lesson-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter topik..."
                className="w-full min-h-[40px] pl-8 pr-3 rounded-lg text-xs bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-[#243247] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400"
              />
            </div>

            <div className="space-y-2">
              {(activeCourse?.modules || []).map((mod) => {
                const filteredLessons = (mod.lessons || []).filter(
                  (l) =>
                    !normalizedQuery ||
                    getDisplayLessonTitle(l, mod).toLowerCase().includes(normalizedQuery) ||
                    mod.title.toLowerCase().includes(normalizedQuery)
                );
                if (filteredLessons.length === 0) return null;
                const isCollapsed = Boolean(collapsedModules[mod.id]);
                const isModuleLocked = isAuthenticated && mod.isUnlocked === false;

                return (
                  <div
                    key={mod.id}
                    className={`rounded-lg border overflow-hidden ${
                      isModuleLocked
                        ? "border-slate-200/80 dark:border-[#243247] opacity-75"
                        : "border-slate-200 dark:border-[#243247]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleModuleCollapse(mod.id)}
                      aria-expanded={!isCollapsed}
                      className="w-full px-3 py-2.5 bg-slate-50 dark:bg-[#0f172a] flex items-center justify-between gap-2 text-left text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        {isModuleLocked && (
                          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                        )}
                        <span className="truncate">{mod.title}</span>
                      </span>
                      {isCollapsed ? (
                        <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
                      )}
                    </button>

                    {!isCollapsed && (
                      <div className="divide-y divide-slate-100 dark:divide-[#1d1d1d]">
                        {filteredLessons.map((lesson) => {
                          const isActive = lesson.slug === activeLessonSlug;
                          const effectiveStatus = getEffectiveLessonStatus(
                            lesson,
                            isAuthenticated,
                            guestProgressMap
                          );

                          if (isModuleLocked) {
                            return (
                              <div
                                key={lesson.id}
                                aria-disabled="true"
                                title={
                                  mod.lockReason ||
                                  "Selesaikan modul sebelumnya dan lulus kuis minimal 75% untuk membuka modul ini"
                                }
                                className="min-h-[42px] px-3 py-2 flex items-center gap-2.5 text-xs text-slate-400 dark:text-slate-500 bg-slate-50/50 dark:bg-[#0b111b] cursor-not-allowed select-none"
                              >
                                <Lock
                                  className="w-3.5 h-3.5 text-slate-400 shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="flex-1 line-clamp-2">
                                  {getDisplayLessonTitle(lesson, mod)}
                                </span>
                              </div>
                            );
                          }

                          return (
                            <a
                              key={lesson.id}
                              href={`/learn/${encodeURIComponent(lesson.slug)}`}
                              onClick={(e) => {
                                e.preventDefault();
                                onSelectLesson(lesson.slug);
                                onCloseMobile();
                              }}
                              aria-current={isActive ? "page" : undefined}
                              className={`min-h-[42px] px-3 py-2 flex items-center gap-2.5 text-xs transition-colors cursor-pointer ${
                                isActive
                                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-semibold"
                                  : "text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#162033]"
                              }`}
                            >
                              <LessonRowIcon
                                status={effectiveStatus}
                                isActive={isActive}
                              />
                              <span className="flex-1 line-clamp-2">
                                {getDisplayLessonTitle(lesson, mod)}
                              </span>
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <form onSubmit={handleSubmitNewNote} className="space-y-2">
              <label
                htmlFor="sidebar-new-note"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Tambah Catatan Materi Ini
              </label>
              <textarea
                id="sidebar-new-note"
                rows={3}
                value={newNoteText}
                onChange={(e) => setNewNoteText(e.target.value)}
                placeholder="Tulis rangkuman atau rumus penting..."
                className="w-full p-2.5 rounded-lg text-xs bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-[#243247] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 dark:focus:border-slate-400"
              />
              {noteError && (
                <p className="text-xs text-rose-600 dark:text-rose-400">
                  {noteError}
                </p>
              )}
              <button
                type="submit"
                disabled={isSavingNote || !newNoteText.trim()}
                className="w-full min-h-[40px] rounded-lg bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 text-white dark:text-slate-950 text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isSavingNote ? "Menyimpan..." : "Simpan Catatan"}</span>
              </button>
            </form>

            {notes.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-4 text-center">
                Belum ada catatan untuk materi ini.
              </p>
            ) : (
              <div className="space-y-2">
                {notes.map((note) => (
                  <div
                    key={note.id}
                    className="p-3 rounded-lg bg-slate-50 dark:bg-[#0f172a] border border-slate-200 dark:border-[#243247] space-y-2"
                  >
                    {editingNoteId === note.id ? (
                      <div className="space-y-2">
                        <label
                          htmlFor={`edit-note-${note.id}`}
                          className="sr-only"
                        >
                          Edit catatan
                        </label>
                        <textarea
                          id={`edit-note-${note.id}`}
                          rows={3}
                          value={editingNoteText}
                          onChange={(e) => setEditingNoteText(e.target.value)}
                          className="w-full p-2 rounded-md text-xs bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-[#243247] text-slate-900 dark:text-slate-100"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingNoteId(null)}
                            className="px-2.5 py-1.5 rounded text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={isSavingNote || !editingNoteText.trim()}
                            onClick={() => handleSaveEdit(note.id)}
                            className="px-3 py-1.5 rounded text-xs font-semibold bg-slate-900 text-white dark:bg-white dark:text-slate-950 cursor-pointer disabled:opacity-50"
                          >
                            Simpan
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                          {note.content}
                        </p>
                        <div className="flex items-center justify-end gap-1 pt-1">
                          <button
                            type="button"
                            aria-label="Edit catatan"
                            onClick={() => {
                              setEditingNoteId(note.id);
                              setEditingNoteText(note.content);
                            }}
                            className="p-1.5 rounded text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            aria-label="Hapus catatan"
                            onClick={() => onDeleteNote(note.id)}
                            className="p-1.5 rounded text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
        </div>
      </div>
    </aside>
  );
}
