import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowLeft,
  Bold,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  FileQuestion,
  Image as ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  ListTree,
  Minus,
  MoreHorizontal,
  Plus,
  Redo2,
  RefreshCw,
  Search,
  ShieldCheck,
  Sparkles,
  Strikethrough,
  Table as TableIcon,
  Trash2,
  Underline,
  Undo2,
  X,
} from "lucide-react";
import { LoadingMark, SectionLoader } from "@/components/ui/InvestpediaLoader";
import { Button } from "@/components/ui/button";
import { adminApi } from "../../services/apiClient";
import {
  blocksToEditableHtml,
  createDefaultBlock,
  decodeBlockPayload,
  escapeHtml,
  parseEditableHtmlToBlocks,
  renderStructuredBlockWidgetHtml,
} from "../../utils/adminLessonBlockConverter";
import {
  createDocumentSnapshot,
  pushHistorySnapshot,
  stepHistoryRedo,
  stepHistoryUndo,
} from "../../utils/adminLessonHistory";
import { getSafeExternalUrl } from "../../utils/safeUrl";
import StructuredLessonRenderer from "../learning/StructuredLessonRenderer";
import {
  AdminEditorialHeaderMeta,
  AdminReferencesSection,
} from "./AdminLessonEditorialPanel";
import AdminStructuredBlockModal from "./AdminStructuredBlockModal";
import { LevelBadge, slugifyTitle } from "./adminConstants";

const EDTECH_BLOCK_INSERT_ITEMS = [
  { type: "callout", label: "Kotak Catatan / Pemantik / Intisari" },
  { type: "formula", label: "Formula Finansial + Variabel" },
  { type: "quote", label: "Kutipan Otoritatif + Penulis" },
  { type: "myth_vs_fact", label: "Mitos vs Fakta Pasar Modal" },
  { type: "interactive_quiz", label: "Uji Pemahaman Singkat (Mini Quiz)" },
  { type: "steps", label: "Langkah-Langkah Terstruktur (Steps)" },
  { type: "accordion", label: "Accordion / Penjelasan Tambahan" },
  { type: "practice_mission", label: "Misi Praktik Investpedia" },
];

const PREVIEW_TIER_BADGES = {
  TIER_1_REGULATOR: {
    label: "Regulator & Otoritas RI",
    className:
      "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-[#062c19] dark:border-[#0e4429] dark:text-[#34d399]",
  },
  TIER_2_ACADEMIC: {
    label: "Literatur Akademik & Profesi",
    className:
      "bg-slate-100 border-slate-200 text-slate-700 dark:bg-[#162033] dark:border-[#243247] dark:text-slate-300",
  },
  TIER_3_PRIMARY_DATA: {
    label: "Data Primer Emiten",
    className:
      "bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/60 dark:border-amber-800/60 dark:text-amber-300",
  },
};

function formatPreviewDate(rawDate) {
  if (!rawDate) return null;
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return String(rawDate);
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(parsed);
  } catch {
    return String(rawDate).slice(0, 10);
  }
}

function ReferenceStatusPill({ status }) {
  const isPublished = String(status || "").toUpperCase() === "PUBLISHED";
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
        isPublished
          ? "bg-emerald-100/90 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300"
          : "bg-amber-100/90 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300"
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isPublished ? "bg-emerald-500" : "bg-amber-500"
        }`}
      />
      {isPublished ? "Published" : "Draft"}
    </span>
  );
}

export default function LearningContentStudio({
  initialLessonId = null,
  onClearInitialLessonId,
  onOpenModuleQuizzes,
  onModulesChanged,
  onNotify,
  onBreadcrumbChange,
  onUnsavedStateChange,
  onFullPageEditorChange,
}) {
  const [viewMode, setViewMode] = useState(
    initialLessonId ? "editor" : "library"
  ); // "library" | "editor" | "preview"
  const [courses, setCourses] = useState([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(true);

  // Library Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedIds, setSelectedIds] = useState([]);
  const [openMenuId, setOpenMenuId] = useState(null);

  // Active Material in Full-Page Editor
  const [selectedLessonId, setSelectedLessonId] = useState(initialLessonId);
  const [isLoadingLesson, setIsLoadingLesson] = useState(false);

  // Document Fields
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [submoduleTitle, setSubmoduleTitle] = useState("Materi Utama");
  const [level, setLevel] = useState("BEGINNER");
  const [estimatedMinutes, setEstimatedMinutes] = useState(5);
  const [status, setStatus] = useState("PUBLISHED");
  const [moduleId, setModuleId] = useState("");
  const [learningObjectives, setLearningObjectives] = useState([]);
  const [keywordsText, setKeywordsText] = useState("");
  const [references, setReferences] = useState([]);
  const [contentBlocks, setContentBlocks] = useState([]);
  const [editorialMeta, setEditorialMeta] = useState({
    verifiedAt: "",
    reviewedBy: "Tim Kurikulum Pasar Modal Investpedia",
    regulatoryBasis: "",
    bloomLevel: "C1-C2",
  });
  const [lessonVersion, setLessonVersion] = useState(1);

  // EdTech Block Insert Menu & Structured Block Editor Modal
  const [blockInsertMenuOpen, setBlockInsertMenuOpen] = useState(false);
  const [editingWidgetBlock, setEditingWidgetBlock] = useState(null);
  const editingWidgetDomNodeRef = useRef(null);
  const loadedLessonIdRef = useRef(null);
  const prevViewModeRef = useRef(viewMode);

  // Single Unified ContentEditable Surface Ref
  const editorSurfaceRef = useRef(null);
  const titleInputRef = useRef(null);
  const summaryInputRef = useRef(null);
  const savedSelectionRangeRef = useRef(null);
  const inlineImageInputRef = useRef(null);
  const autosaveTimerRef = useRef(null);
  const isHydratingRef = useRef(false);

  const [saveState, setSaveState] = useState("saved"); // "saved" | "unsaved" | "saving" | "failed"
  const [blockFormatTag, setBlockFormatTag] = useState("p");

  // Unified Full-Document Undo / Redo History Stack (mencakup seluruh field & blok materi)
  const historyStackRef = useRef([]);
  const historyIndexRef = useRef(-1);
  const historyDebounceTimerRef = useRef(null);
  const pendingSnapshotOverridesRef = useRef(null);
  const docStateRef = useRef({
    title: "",
    summary: "",
    level: "BEGINNER",
    estimatedMinutes: 5,
    status: "PUBLISHED",
    submoduleTitle: "Materi Utama",
    editorialMeta: {
      verifiedAt: "",
      reviewedBy: "Tim Kurikulum Pasar Modal Investpedia",
      regulatoryBasis: "",
      bloomLevel: "C1-C2",
    },
    learningObjectives: [],
    references: [],
  });
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);

  const syncHistoryFlags = useCallback(() => {
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(
      historyIndexRef.current >= 0 &&
        historyIndexRef.current < historyStackRef.current.length - 1
    );
  }, []);

  const captureCurrentSnapshot = useCallback((overrides = null) => {
    const base = docStateRef.current;
    const merged = overrides ? { ...base, ...overrides } : base;
    const bodyHtml =
      overrides && overrides.bodyHtml !== undefined
        ? overrides.bodyHtml
        : editorSurfaceRef.current?.innerHTML ?? "";
    return createDocumentSnapshot({ ...merged, bodyHtml });
  }, []);

  const commitHistorySnapshot = useCallback(
    (overrides = null) => {
      if (isHydratingRef.current) return;
      if (historyDebounceTimerRef.current) {
        clearTimeout(historyDebounceTimerRef.current);
        historyDebounceTimerRef.current = null;
      }
      pendingSnapshotOverridesRef.current = null;

      const snapshot = captureCurrentSnapshot(overrides);
      const res = pushHistorySnapshot(
        historyStackRef.current,
        historyIndexRef.current,
        snapshot,
        80
      );
      if (res.changed) {
        historyStackRef.current = res.stack;
        historyIndexRef.current = res.index;
        syncHistoryFlags();
      }
    },
    [captureCurrentSnapshot, syncHistoryFlags]
  );

  const flushPendingHistory = useCallback(() => {
    if (historyDebounceTimerRef.current) {
      clearTimeout(historyDebounceTimerRef.current);
      historyDebounceTimerRef.current = null;
      const pending = pendingSnapshotOverridesRef.current;
      pendingSnapshotOverridesRef.current = null;
      const snapshot = captureCurrentSnapshot(pending);
      const res = pushHistorySnapshot(
        historyStackRef.current,
        historyIndexRef.current,
        snapshot,
        80
      );
      if (res.changed) {
        historyStackRef.current = res.stack;
        historyIndexRef.current = res.index;
        syncHistoryFlags();
      }
    }
  }, [captureCurrentSnapshot, syncHistoryFlags]);

  const scheduleHistorySnapshot = useCallback(
    (overrides = null) => {
      if (isHydratingRef.current) return;
      pendingSnapshotOverridesRef.current = overrides
        ? { ...(pendingSnapshotOverridesRef.current || {}), ...overrides }
        : pendingSnapshotOverridesRef.current;
      if (historyDebounceTimerRef.current) {
        clearTimeout(historyDebounceTimerRef.current);
      }
      historyDebounceTimerRef.current = setTimeout(() => {
        historyDebounceTimerRef.current = null;
        const pending = pendingSnapshotOverridesRef.current;
        pendingSnapshotOverridesRef.current = null;
        commitHistorySnapshot(pending);
      }, 350);
    },
    [commitHistorySnapshot]
  );

  // Alias kompatibel untuk aksi diskret (tombol toolbar, modal blok, hapus blok, dsb.)
  const recordEditorHistory = useCallback(
    (overridesOrHtml = null) => {
      if (isHydratingRef.current) return;
      // Jika ada pengetikan tertunda sebelumnya, commit dulu agar tidak tergabung dengan aksi tombol baru
      flushPendingHistory();
      if (typeof overridesOrHtml === "string") {
        commitHistorySnapshot({ bodyHtml: overridesOrHtml });
      } else {
        commitHistorySnapshot(overridesOrHtml);
      }
    },
    [flushPendingHistory, commitHistorySnapshot]
  );

  // Helper pembaruan field non-body agar selalu sinkron ke docStateRef + Undo/Redo stack + markDirty
  const applyDocFieldChange = useCallback(
    (fieldKey, nextValue, { debounced = false } = {}) => {
      docStateRef.current = {
        ...docStateRef.current,
        [fieldKey]: nextValue,
      };
      if (debounced) {
        scheduleHistorySnapshot({ [fieldKey]: nextValue });
      } else {
        recordEditorHistory({ [fieldKey]: nextValue });
      }
    },
    [scheduleHistorySnapshot, recordEditorHistory]
  );

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newSummary, setNewSummary] = useState("");
  const [newLevel, setNewLevel] = useState("BEGINNER");
  const [newModuleId, setNewModuleId] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  const [linkModalOpen, setLinkModalOpen] = useState(false);
  const [linkLabel, setLinkLabel] = useState("");
  const [linkUrl, setLinkUrl] = useState("https://");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const notify = useCallback(
    (msg, type = "success") => {
      if (onNotify) onNotify(msg, type);
    },
    [onNotify]
  );

  // Notify parent when Full-Page Editor / Preview is active so Sidebar & Topbar hide!
  useEffect(() => {
    const isFullPage = viewMode === "editor" || viewMode === "preview";
    if (onFullPageEditorChange) {
      onFullPageEditorChange(isFullPage);
    }
    if (typeof window !== "undefined") {
      if (isFullPage && selectedLessonId) {
        const editPath = `/admin/materi/${selectedLessonId}/edit`;
        if (window.location.pathname !== editPath) {
          window.history.pushState({ lessonId: selectedLessonId }, "", editPath);
        }
      } else if (!isFullPage && window.location.pathname.startsWith("/admin/materi/")) {
        window.history.pushState({}, "", "/admin");
      }
    }
    return () => {
      if (onFullPageEditorChange) onFullPageEditorChange(false);
    };
  }, [viewMode, selectedLessonId, onFullPageEditorChange]);

  useEffect(() => {
    if (!onBreadcrumbChange) return;
    if (viewMode === "library") {
      onBreadcrumbChange("Konten / Materi Pembelajaran");
    } else if (viewMode === "preview") {
      onBreadcrumbChange("Konten / Pratinjau Materi");
    } else {
      onBreadcrumbChange("Konten / Edit Materi");
    }
  }, [viewMode, onBreadcrumbChange]);

  useEffect(() => {
    if (onUnsavedStateChange) {
      onUnsavedStateChange(viewMode === "editor" && saveState === "unsaved");
    }
  }, [viewMode, saveState, onUnsavedStateChange]);

  const loadLibrary = useCallback(async () => {
    try {
      setIsLoadingLibrary(true);
      const res = await adminApi.getCmsTree();
      setCourses(res?.data?.courses || []);
    } catch (err) {
      notify(err.message || "Gagal memuat daftar materi.", "error");
    } finally {
      setIsLoadingLibrary(false);
    }
  }, [notify]);

  useEffect(() => {
    loadLibrary();
  }, [loadLibrary]);

  const allModulesFlat = useMemo(() => {
    const list = [];
    for (const c of courses) {
      for (const m of c.modules || []) {
        list.push({
          ...m,
          courseId: c.id,
          courseTitle: c.title,
          courseLevel: c.learningLevel || m.level || "BEGINNER",
        });
      }
    }
    return list;
  }, [courses]);

  const allLessonsFlat = useMemo(() => {
    const list = [];
    for (const c of courses) {
      for (const m of c.modules || []) {
        for (const l of m.lessons || []) {
          const rawBlocks = Array.isArray(l.contentBlocks?.blocks)
            ? l.contentBlocks.blocks
            : Array.isArray(l.contentBlocks)
              ? l.contentBlocks
              : [];
          const firstImage =
            rawBlocks.find((b) => b.type === "image" && b.url)?.url || null;

          list.push({
            ...l,
            moduleId: m.id,
            moduleTitle: m.title,
            moduleQuizCount: m.quizCount ?? 0,
            courseId: c.id,
            courseTitle: c.title,
            level: l.difficultyLevel || m.level || c.learningLevel || "BEGINNER",
            thumbnailUrl: firstImage,
          });
        }
      }
    }
    return list;
  }, [courses]);

  const filteredLessons = useMemo(() => {
    return allLessonsFlat.filter((item) => {
      if (levelFilter !== "ALL" && item.level !== levelFilter) return false;
      const isPub = String(item.status || "").toUpperCase() === "PUBLISHED";
      if (statusFilter === "PUBLISHED" && !isPub) return false;
      if (statusFilter === "DRAFT" && isPub) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const matchTitle = item.title?.toLowerCase().includes(q);
        const matchModule = item.moduleTitle?.toLowerCase().includes(q);
        if (!matchTitle && !matchModule) return false;
      }
      return true;
    });
  }, [allLessonsFlat, levelFilter, statusFilter, searchQuery]);

  useEffect(() => {
    if (initialLessonId) {
      setSelectedLessonId(initialLessonId);
      setViewMode("editor");
      if (onClearInitialLessonId) onClearInitialLessonId();
    }
  }, [initialLessonId, onClearInitialLessonId]);

  // Load Lesson Detail & Hydrate Single Continuous Document Surface
  const loadLessonDetail = useCallback(
    async (lessonId) => {
      if (!lessonId) return;
      try {
        setIsLoadingLesson(true);
        isHydratingRef.current = true;
        const res = await adminApi.getLessonDetail(lessonId);
        const lesson = res?.data?.lesson;
        if (!lesson) return;

        const hydratedTitle = lesson.title || "";
        const hydratedSummary = lesson.summary || "";
        const hydratedSubmoduleTitle = lesson.submoduleTitle || "Materi Utama";
        const hydratedLevel = lesson.difficultyLevel || lesson.level || "BEGINNER";
        const hydratedMinutes =
          lesson.estimatedDuration || lesson.estimatedMinutes || 5;
        const hydratedStatus =
          lesson.status || (lesson.isPublished ? "PUBLISHED" : "DRAFT");
        const hydratedObjectives =
          Array.isArray(lesson.learningObjectives) &&
          lesson.learningObjectives.length > 0
            ? lesson.learningObjectives
            : ["Memahami konsep utama materi secara terstruktur"];
        const hydratedReferences = Array.isArray(lesson.references)
          ? lesson.references
          : [];
        const rawMeta =
          lesson.contentBlocks &&
          typeof lesson.contentBlocks === "object" &&
          lesson.contentBlocks.meta &&
          typeof lesson.contentBlocks.meta === "object"
            ? lesson.contentBlocks.meta
            : {};
        const hydratedMeta = {
          verifiedAt: rawMeta.verifiedAt || "",
          reviewedBy: rawMeta.reviewedBy || "Tim Kurikulum Pasar Modal Investpedia",
          regulatoryBasis: rawMeta.regulatoryBasis || "",
          bloomLevel: rawMeta.bloomLevel || "C1-C2",
          ...(rawMeta.curriculumVersion
            ? { curriculumVersion: rawMeta.curriculumVersion }
            : {}),
        };

        setTitle(hydratedTitle);
        setSlug(lesson.slug || "");
        setSummary(hydratedSummary);
        setSubmoduleTitle(hydratedSubmoduleTitle);
        setLevel(hydratedLevel);
        setEstimatedMinutes(hydratedMinutes);
        setStatus(hydratedStatus);
        setModuleId(lesson.moduleId || "");
        setLearningObjectives(hydratedObjectives);
        setKeywordsText(
          Array.isArray(lesson.keywords) ? lesson.keywords.join(", ") : ""
        );
        setReferences(hydratedReferences);
        setLessonVersion(lesson.version || 1);
        setEditorialMeta(hydratedMeta);

        docStateRef.current = {
          title: hydratedTitle,
          summary: hydratedSummary,
          level: hydratedLevel,
          estimatedMinutes: hydratedMinutes,
          status: hydratedStatus,
          submoduleTitle: hydratedSubmoduleTitle,
          editorialMeta: hydratedMeta,
          learningObjectives: hydratedObjectives,
          references: hydratedReferences,
        };

        const rawBlocks = Array.isArray(lesson.contentBlocks?.blocks)
          ? lesson.contentBlocks.blocks
          : Array.isArray(lesson.contentBlocks)
            ? lesson.contentBlocks
            : [];
        setContentBlocks(rawBlocks);
        loadedLessonIdRef.current = lessonId;

        // Set HTML into single unified contentEditable surface & inisialisasi baseline snapshot Undo/Redo
        const initialHtml = blocksToEditableHtml(rawBlocks);
        const baselineSnapshot = createDocumentSnapshot({
          ...docStateRef.current,
          bodyHtml: initialHtml,
        });
        setTimeout(() => {
          if (editorSurfaceRef.current) {
            editorSurfaceRef.current.innerHTML = initialHtml;
          }
          if (historyDebounceTimerRef.current) {
            clearTimeout(historyDebounceTimerRef.current);
            historyDebounceTimerRef.current = null;
          }
          pendingSnapshotOverridesRef.current = null;
          historyStackRef.current = [baselineSnapshot];
          historyIndexRef.current = 0;
          syncHistoryFlags();
          isHydratingRef.current = false;
        }, 60);

        setSaveState("saved");
      } catch (err) {
        notify(err.message || "Gagal memuat detail materi.", "error");
        isHydratingRef.current = false;
      } finally {
        setIsLoadingLesson(false);
      }
    },
    [notify, syncHistoryFlags]
  );

  useEffect(() => {
    const prevMode = prevViewModeRef.current;
    prevViewModeRef.current = viewMode;

    if (viewMode === "library") {
      loadedLessonIdRef.current = null;
      return;
    }

    if (!selectedLessonId) return;

    if (loadedLessonIdRef.current !== selectedLessonId) {
      loadLessonDetail(selectedLessonId);
      return;
    }

    // Hanya re-hidrasi DOM saat kembali dari Pratinjau -> Editor (bukan saat autosave berjalan)
    if (prevMode === "preview" && viewMode === "editor" && editorSurfaceRef.current) {
      const localHtml = blocksToEditableHtml(contentBlocks);
      isHydratingRef.current = true;
      editorSurfaceRef.current.innerHTML = localHtml;
      setTimeout(() => {
        isHydratingRef.current = false;
      }, 30);
    }
  }, [selectedLessonId, viewMode, loadLessonDetail, contentBlocks]);

  // Synchronize contentEditable HTML to contentBlocks when switching to preview or saving
  const readBlocksFromSurface = useCallback(() => {
    if (editorSurfaceRef.current) {
      const parsed = parseEditableHtmlToBlocks(
        editorSurfaceRef.current.innerHTML
      );
      setContentBlocks(parsed);
      return parsed;
    }
    return contentBlocks;
  }, [contentBlocks]);

  const buildLessonPayload = useCallback(
    (overrideStatus = null, blocksToSave = null) => {
      const targetStatus = overrideStatus || status;
      const keywords = keywordsText
        .split(",")
        .map((k) => k.trim())
        .filter(Boolean);
      const finalBlocks = blocksToSave || readBlocksFromSurface();

      const cleanMeta = {};
      if (editorialMeta?.verifiedAt) cleanMeta.verifiedAt = String(editorialMeta.verifiedAt).trim();
      if (editorialMeta?.reviewedBy) cleanMeta.reviewedBy = String(editorialMeta.reviewedBy).trim();
      if (editorialMeta?.regulatoryBasis) {
        cleanMeta.regulatoryBasis = String(editorialMeta.regulatoryBasis).trim();
      }
      if (editorialMeta?.bloomLevel) cleanMeta.bloomLevel = String(editorialMeta.bloomLevel).trim();
      if (editorialMeta?.curriculumVersion) {
        cleanMeta.curriculumVersion = String(editorialMeta.curriculumVersion).trim();
      }

      return {
        moduleId,
        submoduleTitle: submoduleTitle.trim() || "Materi Utama",
        title: title.trim() || "Materi Tanpa Judul",
        slug: slug.trim() || slugifyTitle(title || "materi-baru"),
        summary: summary.trim(),
        level,
        difficultyLevel: level,
        estimatedMinutes: Math.max(1, Number(estimatedMinutes) || 5),
        estimatedDuration: Math.max(1, Number(estimatedMinutes) || 5),
        status: targetStatus,
        isPublished: targetStatus === "PUBLISHED",
        learningObjectives: learningObjectives
          .map((o) => o.trim())
          .filter(Boolean),
        keywords,
        tags: keywords,
        references: references.filter((r) => r && r.title?.trim()),
        contentBlocks: {
          schemaVersion: 1,
          ...(Object.keys(cleanMeta).length > 0 ? { meta: cleanMeta } : {}),
          blocks: finalBlocks,
        },
        changeSummary: "Pembaruan materi pembelajaran",
      };
    },
    [
      moduleId,
      submoduleTitle,
      title,
      slug,
      summary,
      level,
      estimatedMinutes,
      status,
      learningObjectives,
      keywordsText,
      references,
      editorialMeta,
      readBlocksFromSurface,
    ]
  );

  const handleSaveLesson = useCallback(
    async ({ overrideStatus = null, isAuto = false } = {}) => {
      if (!selectedLessonId) return;
      try {
        setSaveState("saving");
        const latestBlocks = readBlocksFromSurface();
        const payload = buildLessonPayload(overrideStatus, latestBlocks);
        const res = await adminApi.updateLesson(selectedLessonId, {
          ...payload,
          isAutosave: isAuto,
        });
        const updated = res?.data?.lesson;
        if (updated) {
          if (overrideStatus) setStatus(updated.status);
          if (updated.version) setLessonVersion(updated.version);
        }
        setSaveState("saved");
        if (!isAuto) {
          notify(`Perubahan materi "${payload.title}" berhasil disimpan.`);
          await loadLibrary();
          if (onModulesChanged) onModulesChanged();
        }
      } catch (err) {
        setSaveState("failed");
        if (!isAuto) {
          notify(err.message || "Gagal menyimpan perubahan.", "error");
        }
      }
    },
    [
      selectedLessonId,
      readBlocksFromSurface,
      buildLessonPayload,
      notify,
      loadLibrary,
      onModulesChanged,
    ]
  );

  const markDirty = useCallback(() => {
    if (isHydratingRef.current || !selectedLessonId) return;
    setSaveState("unsaved");
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = setTimeout(() => {
      handleSaveLesson({ isAuto: true });
    }, 3500);
  }, [selectedLessonId, handleSaveLesson]);

  useEffect(() => {
    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
      if (historyDebounceTimerRef.current) clearTimeout(historyDebounceTimerRef.current);
    };
  }, []);

  // Auto-resize Judul Materi & Ringkasan Pengantar textareas so long titles always wrap completely without clipping!
  useEffect(() => {
    if (titleInputRef.current) {
      titleInputRef.current.style.height = "auto";
      titleInputRef.current.style.height = `${titleInputRef.current.scrollHeight}px`;
    }
  }, [title, viewMode]);

  useEffect(() => {
    if (summaryInputRef.current) {
      summaryInputRef.current.style.height = "auto";
      summaryInputRef.current.style.height = `${summaryInputRef.current.scrollHeight}px`;
    }
  }, [summary, viewMode]);

  // ==========================================================================
  // CONTINUOUS WYSIWYG DOCUMENT COMMANDS (Single Surface)
  // ==========================================================================
  const getActiveTopLevelBlock = () => {
    const surface = editorSurfaceRef.current;
    if (!surface || typeof window === "undefined") return null;
    const sel = window.getSelection();
    let anchor =
      sel && sel.rangeCount > 0 && surface.contains(sel.anchorNode)
        ? sel.anchorNode
        : savedSelectionRangeRef.current?.startContainer || null;

    while (anchor && anchor !== surface) {
      if (anchor.parentNode === surface && anchor.nodeType === Node.ELEMENT_NODE) {
        return anchor;
      }
      anchor = anchor.parentNode;
    }
    return null;
  };

  const syncBlockFormatTagFromCursor = () => {
    const activeBlock = getActiveTopLevelBlock();
    if (!activeBlock) {
      setBlockFormatTag("p");
      return;
    }
    const tag = activeBlock.tagName.toLowerCase();
    if (tag === "h1" || tag === "h2" || tag === "h3") {
      setBlockFormatTag(tag);
    } else if (tag === "pre") {
      setBlockFormatTag("formula");
    } else if (tag === "blockquote") {
      setBlockFormatTag("callout");
    } else {
      setBlockFormatTag("p");
    }
  };

  const saveCurrentSelection = () => {
    if (typeof window === "undefined") return;
    const sel = window.getSelection();
    if (
      sel &&
      sel.rangeCount > 0 &&
      editorSurfaceRef.current &&
      editorSurfaceRef.current.contains(sel.anchorNode)
    ) {
      savedSelectionRangeRef.current = sel.getRangeAt(0).cloneRange();
      syncBlockFormatTagFromCursor();
    }
  };

  const restoreSavedSelection = () => {
    if (typeof window === "undefined") return;
    editorSurfaceRef.current?.focus();
    if (savedSelectionRangeRef.current) {
      const sel = window.getSelection();
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(savedSelectionRangeRef.current);
      }
    }
  };

  const applyRestoredSnapshot = useCallback(
    (snapshot) => {
      if (!snapshot) return;
      isHydratingRef.current = true;
      docStateRef.current = {
        title: snapshot.title,
        summary: snapshot.summary,
        level: snapshot.level,
        estimatedMinutes: snapshot.estimatedMinutes,
        status: snapshot.status,
        submoduleTitle: snapshot.submoduleTitle,
        editorialMeta: snapshot.editorialMeta,
        learningObjectives: snapshot.learningObjectives,
        references: snapshot.references,
      };
      setTitle(snapshot.title);
      setSummary(snapshot.summary);
      setLevel(snapshot.level);
      setEstimatedMinutes(snapshot.estimatedMinutes);
      setStatus(snapshot.status);
      setSubmoduleTitle(snapshot.submoduleTitle);
      setEditorialMeta(snapshot.editorialMeta);
      setLearningObjectives(snapshot.learningObjectives);
      setReferences(snapshot.references);

      if (editorSurfaceRef.current) {
        editorSurfaceRef.current.innerHTML = snapshot.bodyHtml;
      }
      setContentBlocks(parseEditableHtmlToBlocks(snapshot.bodyHtml));
      isHydratingRef.current = false;
      syncHistoryFlags();
      markDirty();
    },
    [syncHistoryFlags, markDirty]
  );

  const handleUndo = useCallback(() => {
    flushPendingHistory();
    const stepped = stepHistoryUndo(
      historyStackRef.current,
      historyIndexRef.current
    );
    if (!stepped) return;
    historyIndexRef.current = stepped.index;
    applyRestoredSnapshot(stepped.snapshot);
  }, [flushPendingHistory, applyRestoredSnapshot]);

  const handleRedo = useCallback(() => {
    flushPendingHistory();
    const stepped = stepHistoryRedo(
      historyStackRef.current,
      historyIndexRef.current
    );
    if (!stepped) return;
    historyIndexRef.current = stepped.index;
    applyRestoredSnapshot(stepped.snapshot);
  }, [flushPendingHistory, applyRestoredSnapshot]);

  // Global keyboard shortcuts Ctrl+Z / Cmd+Z (Undo) & Ctrl+Y / Ctrl+Shift+Z (Redo) di seluruh fitur editor
  useEffect(() => {
    if (viewMode !== "editor") return undefined;
    const isModalOpen = Boolean(
      editingWidgetBlock || linkModalOpen || createModalOpen || deleteTarget
    );
    if (isModalOpen) return undefined;

    const handleGlobalUndoRedoKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener("keydown", handleGlobalUndoRedoKey);
    return () => window.removeEventListener("keydown", handleGlobalUndoRedoKey);
  }, [
    viewMode,
    editingWidgetBlock,
    linkModalOpen,
    createModalOpen,
    deleteTarget,
    handleUndo,
    handleRedo,
  ]);

  const execEditorCommand = (command, value = null) => {
    restoreSavedSelection();
    document.execCommand(command, false, value);
    saveCurrentSelection();
    recordEditorHistory();
    markDirty();
  };

  const insertBlockNodeAfterCurrentBlock = (htmlElement) => {
    const surface = editorSurfaceRef.current;
    if (!surface) return;
    surface.focus();

    let targetBlock = null;
    if (typeof window !== "undefined") {
      const sel = window.getSelection();
      let anchor =
        sel && sel.rangeCount > 0 && surface.contains(sel.anchorNode)
          ? sel.anchorNode
          : savedSelectionRangeRef.current?.startContainer || null;

      while (anchor && anchor !== surface) {
        if (anchor.parentNode === surface) {
          targetBlock = anchor;
          break;
        }
        anchor = anchor.parentNode;
      }
    }

    const trailingParagraph = document.createElement("p");
    trailingParagraph.innerHTML = "<br/>";

    if (targetBlock && targetBlock.parentNode === surface) {
      targetBlock.after(htmlElement, trailingParagraph);
    } else {
      surface.appendChild(htmlElement);
      surface.appendChild(trailingParagraph);
    }

    if (typeof window !== "undefined") {
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(htmlElement);
      range.collapse(false);
      if (sel) {
        sel.removeAllRanges();
        sel.addRange(range);
      }
      savedSelectionRangeRef.current = range.cloneRange();
    }
    recordEditorHistory();
    markDirty();
  };

  const selectAndFocusElement = (el) => {
    if (!el || typeof window === "undefined") return;
    const sel = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    if (sel) {
      sel.removeAllRanges();
      sel.addRange(range);
    }
    savedSelectionRangeRef.current = range.cloneRange();
    syncBlockFormatTagFromCursor();
  };

  const handleFormatBlockChange = (tagValue) => {
    const surface = editorSurfaceRef.current;
    if (!surface) return;
    restoreSavedSelection();

    const activeBlock = getActiveTopLevelBlock();
    const activeTag = activeBlock ? activeBlock.tagName.toLowerCase() : "";

    if (tagValue === "formula") {
      handleInsertStructuredBlock("formula");
      return;
    }

    if (tagValue === "callout") {
      handleInsertStructuredBlock("callout");
      return;
    }

    // Mengubah dari Kotak Rumus (<pre>), Kotak Catatan (<blockquote>), atau blok lain ke Teks Normal (<p>) / Heading (<h1>/<h2>/<h3>)
    if (
      activeBlock &&
      (activeTag === "pre" ||
        activeTag === "blockquote" ||
        activeTag === "p" ||
        activeTag === "h1" ||
        activeTag === "h2" ||
        activeTag === "h3" ||
        activeTag === "div")
    ) {
      const targetTag = ["p", "h1", "h2", "h3"].includes(tagValue) ? tagValue : "p";
      const newEl = document.createElement(targetTag);

      if (activeTag === "pre") {
        // Konversi isi kotak rumus ke paragraf/heading normal (baris baru tetap rapi dengan <br/>)
        const lines = (activeBlock.textContent || "")
          .split("\n")
          .map((l) => escapeHtml(l.trim()))
          .filter(Boolean);
        newEl.innerHTML = lines.length > 0 ? lines.join("<br/>") : "<br/>";
      } else if (activeTag === "blockquote") {
        const cleaned = (activeBlock.innerHTML || "").replace(
          /^<strong>[^<]*:?<\/strong>\s*/i,
          ""
        );
        newEl.innerHTML = cleaned.trim() || "<br/>";
      } else {
        newEl.innerHTML = activeBlock.innerHTML || "<br/>";
      }

      activeBlock.replaceWith(newEl);
      setBlockFormatTag(targetTag);
      selectAndFocusElement(newEl);
      recordEditorHistory();
      markDirty();
      return;
    }

    setBlockFormatTag(tagValue);
    document.execCommand("formatBlock", false, `<${tagValue}>`);
    saveCurrentSelection();
    recordEditorHistory();
    markDirty();
  };

  const handleInsertStructuredBlock = (blockType) => {
    setBlockInsertMenuOpen(false);
    const newBlock = createDefaultBlock(blockType);
    // Buka modal dulu tanpa menyisipkan template kosong ke DOM; saat "Terapkan ke Dokumen"
    // diklik, blok disisipkan dalam 1 langkah atomik sehingga Undo/Redo bekerja sekali klik.
    editingWidgetDomNodeRef.current = null;
    setEditingWidgetBlock(newBlock);
  };

  const handleSurfaceClick = (e) => {
    const actionBtn = e.target.closest?.("[data-widget-action]");
    if (!actionBtn) return;

    e.preventDefault();
    e.stopPropagation();

    const widgetEl = actionBtn.closest?.('[data-structured-block="true"]');
    if (!widgetEl) return;

    const action = actionBtn.getAttribute("data-widget-action");
    if (action === "delete") {
      widgetEl.remove();
      recordEditorHistory();
      markDirty();
      return;
    }

    if (action === "edit") {
      const decoded = decodeBlockPayload(widgetEl.getAttribute("data-block-payload"));
      if (decoded) {
        editingWidgetDomNodeRef.current = widgetEl;
        setEditingWidgetBlock(decoded);
      }
    }
  };

  const handleSaveStructuredBlockModal = (updatedBlock) => {
    const targetNode = editingWidgetDomNodeRef.current;
    const holder = document.createElement("div");
    holder.innerHTML = renderStructuredBlockWidgetHtml(updatedBlock);
    const nextNode = holder.firstElementChild;

    if (targetNode && targetNode.parentNode && nextNode) {
      targetNode.replaceWith(nextNode);
    } else if (nextNode) {
      insertBlockNodeAfterCurrentBlock(nextNode);
    }

    editingWidgetDomNodeRef.current = null;
    setEditingWidgetBlock(null);
    recordEditorHistory();
    markDirty();
  };

  const insertHtmlAtCursor = (htmlSnippet) => {
    restoreSavedSelection();
    document.execCommand("insertHTML", false, htmlSnippet);
    saveCurrentSelection();
    recordEditorHistory();
    markDirty();
  };

  const handleConfirmInsertLink = (e) => {
    e.preventDefault();
    const label = linkLabel.trim() || "Tautan Referensi";
    const url = linkUrl.trim() || "https://www.idx.co.id";
    insertHtmlAtCursor(
      `<a href="${escapeHtml(
        url
      )}" target="_blank" rel="noopener noreferrer" class="text-[#E5242A] underline font-medium">${escapeHtml(
        label
      )}</a>&nbsp;`
    );
    setLinkModalOpen(false);
    setLinkLabel("");
    setLinkUrl("https://");
  };

  const handleInlineImageUpload = (file) => {
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      notify("Ukuran gambar maksimal 2.5 MB.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const altText = file.name.replace(/\.[^.]+$/, "");
      insertHtmlAtCursor(
        `<figure data-block-type="image"><img src="${dataUrl}" alt="${escapeHtml(
          altText
        )}" /><figcaption>${escapeHtml(altText)}</figcaption></figure><p><br/></p>`
      );
    };
    reader.readAsDataURL(file);
  };

  const handleInsertTable = () => {
    insertHtmlAtCursor(
      `<table><thead><tr><th>Indikator</th><th>Penjelasan</th><th>Standar Ideal</th></tr></thead><tbody><tr><td>ROE</td><td>Return on Equity</td><td>&gt; 15%</td></tr><tr><td>DER</td><td>Debt to Equity Ratio</td><td>&lt; 1.0x</td></tr></tbody></table><p><br/></p>`
    );
  };

  // Library Create / Duplicate / Delete
  const handleOpenCreateModal = () => {
    setNewTitle("");
    setNewSummary("");
    const firstMod = allModulesFlat[0];
    setNewLevel(firstMod?.level || "BEGINNER");
    setNewModuleId(firstMod?.id || "");
    setCreateModalOpen(true);
  };

  const handleConfirmCreate = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    try {
      setIsCreating(true);
      const targetMod =
        allModulesFlat.find((m) => m.id === newModuleId) || allModulesFlat[0];
      const res = await adminApi.createLesson({
        courseId: targetMod?.courseId || courses[0]?.id,
        moduleId: targetMod?.id || undefined,
        submoduleTitle: targetMod?.submoduleTitle || "Materi Utama",
        title: newTitle.trim(),
        slug: slugifyTitle(newTitle.trim()),
        summary: newSummary.trim(),
        difficultyLevel: newLevel,
        estimatedDuration: 5,
        status: "DRAFT",
        contentBlocks: {
          schemaVersion: 1,
          blocks: [
            {
              id: `blk-${Date.now()}-1`,
              type: "heading",
              level: 2,
              text: newTitle.trim(),
              content: newTitle.trim(),
              align: "left",
            },
            {
              id: `blk-${Date.now()}-2`,
              type: "paragraph",
              text: "Tuliskan isi pembahasan materi pembelajaran di sini...",
              content: "Tuliskan isi pembahasan materi pembelajaran di sini...",
              align: "left",
            },
          ],
        },
      });
      const created = res?.data?.lesson;
      setCreateModalOpen(false);
      notify(`Materi "${newTitle.trim()}" berhasil dibuat.`);
      await loadLibrary();
      if (onModulesChanged) onModulesChanged();
      if (created?.id) {
        setSelectedLessonId(created.id);
        setViewMode("editor");
      }
    } catch (err) {
      notify(err.message || "Gagal membuat materi.", "error");
    } finally {
      setIsCreating(false);
    }
  };

  const handleDuplicateMaterial = async (lessonId) => {
    try {
      setOpenMenuId(null);
      await adminApi.duplicateLesson(lessonId);
      notify("Materi berhasil diduplikasi sebagai Draft.");
      await loadLibrary();
      if (onModulesChanged) onModulesChanged();
    } catch (err) {
      notify(err.message || "Gagal menduplikasi materi.", "error");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await adminApi.deleteLesson(deleteTarget.id);
      notify(`Materi "${deleteTarget.title}" berhasil dihapus.`);
      setDeleteTarget(null);
      await loadLibrary();
      if (onModulesChanged) onModulesChanged();
    } catch (err) {
      notify(err.message || "Gagal menghapus materi.", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  // ==========================================================================
  // SCREEN A: DAFTAR MATERI PEMBELAJARAN (CONTENT LIBRARY)
  // ==========================================================================
  if (viewMode === "library") {
    const allSelected =
      filteredLessons.length > 0 &&
      filteredLessons.every((l) => selectedIds.includes(l.id));

    return (
      <div className="space-y-6">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Materi Pembelajaran
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Kelola semua materi atau modul pembelajaran di platform Investpedia Anda.
            </p>
          </div>

          <Button
            type="button"
            onClick={handleOpenCreateModal}
            className="h-10 px-4 rounded-xl text-xs font-semibold bg-[#E5242A] hover:bg-[#C91E25] text-white shadow-sm inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Materi</span>
          </Button>
        </div>

        {/* Main White Card Container */}
        <div className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200/80 dark:border-[#242424] shadow-xs overflow-visible">
          <div className="p-4 border-b border-slate-100 dark:border-[#202020] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari materi..."
                className="w-full h-10 pl-10 pr-8 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-[#161616] border border-slate-200/80 dark:border-[#2a2a2a] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-slate-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={levelFilter}
                onChange={(e) => setLevelFilter(e.target.value)}
                className="h-10 px-3.5 rounded-xl text-xs font-medium bg-slate-50 dark:bg-[#161616] border border-slate-200/80 dark:border-[#2a2a2a] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <option value="ALL">Semua Tingkat</option>
                <option value="BEGINNER">Pemula</option>
                <option value="INTERMEDIATE">Menengah</option>
                <option value="ADVANCED">Mahir</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-10 px-3.5 rounded-xl text-xs font-medium bg-slate-50 dark:bg-[#161616] border border-slate-200/80 dark:border-[#2a2a2a] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <option value="ALL">Semua Status</option>
                <option value="PUBLISHED">Published</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>
          </div>

          {isLoadingLibrary ? (
            <div className="p-6">
              <SectionLoader
                variant="compact"
                title="Memuat pustaka materi kurikulum"
                subtitle="Mengambil daftar kursus, modul, dan status publikasi."
              />
            </div>
          ) : filteredLessons.length === 0 ? (
            <div className="py-14 px-6 text-center space-y-3">
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                Belum ada materi yang sesuai filter
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tambahkan materi baru atau ubah kata kunci pencarian Anda.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-[#202020] bg-slate-50/60 dark:bg-[#141414] text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <th className="py-3.5 pl-5 pr-2 w-10">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedIds(filteredLessons.map((l) => l.id));
                          } else {
                            setSelectedIds([]);
                          }
                        }}
                        className="rounded border-slate-300 accent-[#E5242A] cursor-pointer"
                      />
                    </th>
                    <th className="py-3.5 px-4">Judul</th>
                    <th className="py-3.5 px-4 w-32">Tingkat</th>
                    <th className="py-3.5 px-4 w-32">Status</th>
                    <th className="py-3.5 px-4 w-36">Tanggal</th>
                    <th className="py-3.5 px-5 text-right w-28">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1e1e1e] text-xs sm:text-sm">
                  {filteredLessons.map((item) => {
                    const isChecked = selectedIds.includes(item.id);
                    const formattedDate = item.updatedAt
                      ? new Date(item.updatedAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })
                      : "21 Nov 2026";

                    return (
                      <tr
                        key={item.id}
                        className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="py-3.5 pl-5 pr-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedIds((prev) => [...prev, item.id]);
                              } else {
                                setSelectedIds((prev) =>
                                  prev.filter((id) => id !== item.id)
                                );
                              }
                            }}
                            className="rounded border-slate-300 accent-[#E5242A] cursor-pointer"
                          />
                        </td>

                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3.5">
                            <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-[#1a1a1a] border border-slate-200/70 dark:border-[#2a2a2a] flex items-center justify-center overflow-hidden shrink-0">
                              {item.thumbnailUrl ? (
                                <img
                                  src={item.thumbnailUrl}
                                  alt={item.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <BookOpen className="w-5 h-5 text-[#E5242A]" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedLessonId(item.id);
                                  setViewMode("editor");
                                }}
                                className="text-left font-semibold text-slate-900 dark:text-slate-100 hover:text-[#E5242A] dark:hover:text-[#f87171] break-words transition-colors cursor-pointer"
                              >
                                {item.title}
                              </button>
                              <div className="text-xs text-slate-500 dark:text-slate-400 break-words mt-0.5">
                                {item.moduleTitle} • {item.estimatedDuration || 5} menit baca
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <LevelBadge level={item.level} />
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <ReferenceStatusPill status={item.status} />
                        </td>

                        <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600 dark:text-slate-400 font-medium">
                          {formattedDate}
                        </td>

                        <td className="py-3.5 px-5 whitespace-nowrap text-right relative">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedLessonId(item.id);
                                setViewMode("editor");
                              }}
                              className="h-8 px-3 rounded-lg text-xs font-semibold bg-slate-100 dark:bg-[#1a1a1a] hover:bg-slate-200 dark:hover:bg-[#242424] text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setOpenMenuId(openMenuId === item.id ? null : item.id)
                              }
                              aria-label="Menu aksi materi"
                              className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-[#1e1e1e] inline-flex items-center justify-center text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                            >
                              <MoreHorizontal className="w-4 h-4" />
                            </button>
                          </div>

                          {openMenuId === item.id && (
                            <div className="absolute right-5 mt-1 w-44 rounded-xl bg-white dark:bg-[#161616] border border-slate-200 dark:border-[#2a2a2a] shadow-xl p-1.5 z-30 text-left text-xs space-y-0.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setSelectedLessonId(item.id);
                                  setViewMode("preview");
                                }}
                                className="w-full px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#222222] text-slate-700 dark:text-slate-200 flex items-center gap-2 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Pratinjau</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDuplicateMaterial(item.id)}
                                className="w-full px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#222222] text-slate-700 dark:text-slate-200 flex items-center gap-2 cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>Duplikasi</span>
                              </button>
                              {onOpenModuleQuizzes && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onOpenModuleQuizzes({
                                      id: item.moduleId,
                                      title: item.moduleTitle,
                                    });
                                  }}
                                  className="w-full px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-[#222222] text-slate-700 dark:text-slate-200 flex items-center gap-2 cursor-pointer"
                                >
                                  <FileQuestion className="w-3.5 h-3.5" />
                                  <span>Bank Soal ({item.moduleQuizCount})</span>
                                </button>
                              )}
                              <div className="my-1 border-t border-slate-100 dark:border-[#262626]" />
                              <button
                                type="button"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  setDeleteTarget({
                                    id: item.id,
                                    title: item.title,
                                  });
                                }}
                                className="w-full px-3 py-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center gap-2 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal Tambah Materi Baru */}
        {createModalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          >
            <form
              onSubmit={handleConfirmCreate}
              className="w-full max-w-md rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Tambah Materi Baru
                </h3>
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Judul Materi *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Contoh: Mengenal Saham & Satuan Lot BEI"
                  className="w-full h-10 px-3.5 rounded-xl text-xs sm:text-sm bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-[#272727]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Tingkat
                  </label>
                  <select
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl text-xs bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-[#272727]"
                  >
                    <option value="BEGINNER">Pemula</option>
                    <option value="INTERMEDIATE">Menengah</option>
                    <option value="ADVANCED">Mahir</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                    Modul
                  </label>
                  <select
                    value={newModuleId}
                    onChange={(e) => setNewModuleId(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl text-xs bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-[#272727]"
                  >
                    {allModulesFlat.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 block">
                  Ringkasan Singkat
                </label>
                <textarea
                  rows={2}
                  value={newSummary}
                  onChange={(e) => setNewSummary(e.target.value)}
                  placeholder="Gambaran singkat materi..."
                  className="w-full p-3 rounded-xl text-xs bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-[#272727]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCreateModalOpen(false)}
                  className="h-9 px-3.5 text-xs rounded-xl cursor-pointer"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={isCreating || !newTitle.trim()}
                  className="h-9 px-4 text-xs font-semibold rounded-xl bg-[#E5242A] hover:bg-[#C91E25] text-white cursor-pointer"
                >
                  {isCreating ? "Menyimpan..." : "Buat & Buka Editor"}
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Modal Konfirmasi Hapus */}
        {deleteTarget && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          >
            <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] p-6 space-y-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                Hapus Materi?
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Apakah Anda yakin ingin menghapus{" "}
                <strong className="text-slate-900 dark:text-white">
                  &ldquo;{deleteTarget.title}&rdquo;
                </strong>
                ?
              </p>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDeleteTarget(null)}
                  className="h-9 px-3.5 text-xs rounded-xl cursor-pointer"
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className="h-9 px-4 text-xs font-semibold rounded-xl bg-rose-600 text-white cursor-pointer"
                >
                  {isDeleting ? "Menghapus..." : "Hapus"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================================================
  // SCREEN B: FULL-PAGE PRATINJAU MATERI (1:1 IDENTIK DENGAN HALAMAN PUBLIK)
  // ==========================================================================
  if (viewMode === "preview") {
    const previewToc = (contentBlocks || [])
      .filter(
        (b) => b && b.type === "heading" && Number(b.level || 2) <= 2 && (b.content || b.text)
      )
      .map((b, idx) => ({
        id: b.id || `block-${idx}`,
        label: b.content || b.text,
      }));
    const verifiedDateText = formatPreviewDate(editorialMeta?.verifiedAt);

    return (
      <div className="min-h-screen bg-[#F4F6FA] dark:bg-[#080808] py-6 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto space-y-5">
          <div className="px-5 py-3.5 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <button
              type="button"
              onClick={() => setViewMode("editor")}
              className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white hover:text-[#E5242A] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Halaman Edit Materi</span>
            </button>

            <Button
              type="button"
              onClick={() => handleSaveLesson({ overrideStatus: status })}
              className="h-9 px-4 rounded-xl text-xs font-semibold bg-[#E5242A] hover:bg-[#C91E25] text-white cursor-pointer"
            >
              Simpan Perubahan
            </Button>
          </div>

          <article className="rounded-2xl bg-white dark:bg-[#0b111b] border border-slate-200 dark:border-[#243247] p-6 sm:p-10 space-y-6 shadow-xs">
            <header className="space-y-3.5 border-b border-slate-200 dark:border-[#243247] pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <LevelBadge level={level} />
                <span>•</span>
                <span>{submoduleTitle}</span>
                <span>•</span>
                <span className="font-mono">{estimatedMinutes} mnt baca</span>
                <span>•</span>
                <ReferenceStatusPill status={status} />
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-snug">
                {title}
              </h1>

              {/* Editorial Trust Strip Ringkas (1:1 Halaman Publik) */}
              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-emerald-200 dark:border-[#0e4429] bg-emerald-50 dark:bg-[#062c19] text-emerald-800 dark:text-[#34d399] font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    {verifiedDateText
                      ? `Diverifikasi ${verifiedDateText}`
                      : "Materi Terkurasi"}
                  </span>
                </span>
                {editorialMeta?.regulatoryBasis &&
                  (references.filter((r) => r?.title?.trim()).length > 0 ? (
                    <a
                      href="#preview-referensi-sumber-otoritatif"
                      onClick={(e) => {
                        e.preventDefault();
                        const el = document.getElementById(
                          "preview-referensi-sumber-otoritatif"
                        );
                        if (el) {
                          el.scrollIntoView({ behavior: "smooth", block: "start" });
                        }
                      }}
                      className="inline-flex items-center px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-[#243247] bg-slate-50 dark:bg-[#0f172a] hover:border-slate-400 dark:hover:border-slate-500 text-slate-700 dark:text-slate-300 font-medium transition-colors cursor-pointer"
                    >
                      Acuan: {editorialMeta.regulatoryBasis}
                    </a>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md border border-slate-200 dark:border-[#243247] bg-slate-50 dark:bg-[#0f172a] text-slate-700 dark:text-slate-300 font-medium">
                      Acuan: {editorialMeta.regulatoryBasis}
                    </span>
                  ))}
              </div>

              {summary && (
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {summary}
                </p>
              )}

              {learningObjectives.filter((o) => o?.trim()).length > 0 && (
                <div className="border-l-2 border-slate-300 dark:border-[#334155] pl-4 py-1 space-y-1.5">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Tujuan Pembelajaran
                  </div>
                  <ul className="space-y-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 list-disc pl-4">
                    {learningObjectives
                      .filter((o) => o?.trim())
                      .map((obj, idx) => (
                        <li key={idx}>{obj}</li>
                      ))}
                  </ul>
                </div>
              )}

              {previewToc.length >= 2 && (
                <div className="pt-1 space-y-2">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-500">
                    <ListTree className="w-3.5 h-3.5" />
                    <span>Daftar Bagian Materi</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {previewToc.map((item) => (
                      <span
                        key={item.id}
                        className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#243247] bg-slate-50 dark:bg-[#0f172a] text-xs text-slate-700 dark:text-slate-300"
                      >
                        {item.label}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </header>

            <StructuredLessonRenderer
              contentBlocks={{
                schemaVersion: 1,
                meta: editorialMeta,
                blocks: contentBlocks,
              }}
            />

            {references.filter((r) => r?.title?.trim()).length > 0 && (
              <section
                id="preview-referensi-sumber-otoritatif"
                className="pt-5 border-t border-slate-200 dark:border-[#242424] space-y-3 scroll-mt-24"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-[#34d399]" />
                    <h2 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                      Referensi & Sumber Otoritatif
                    </h2>
                  </div>
                  {editorialMeta?.reviewedBy && (
                    <span className="text-[11px] text-slate-500">
                      Kurator: {editorialMeta.reviewedBy}
                    </span>
                  )}
                </div>
                <ul className="grid grid-cols-1 gap-2.5">
                  {references
                    .filter((r) => r?.title?.trim())
                    .map((ref, idx) => {
                      const safeHref = getSafeExternalUrl(ref.url);
                      const tier = PREVIEW_TIER_BADGES[ref.authorityTier] || null;
                      return (
                        <li
                          key={ref.id || idx}
                          className="p-3.5 rounded-xl border border-slate-200 dark:border-[#243247] bg-slate-50/70 dark:bg-[#0f172a] space-y-1.5"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {tier && (
                                <span
                                  className={`inline-flex items-center px-2 py-0.5 rounded border text-[10px] font-semibold ${tier.className}`}
                                >
                                  {tier.label}
                                </span>
                              )}
                              {ref.documentCode && (
                                <span className="text-[10px] font-mono text-slate-500">
                                  {ref.documentCode}
                                  {ref.publishedYear ? ` (${ref.publishedYear})` : ""}
                                </span>
                              )}
                            </div>
                            {ref.verifiedAt && (
                              <span className="text-[10px] font-mono text-slate-400">
                                Cek: {formatPreviewDate(ref.verifiedAt)}
                              </span>
                            )}
                          </div>
                          <div className="text-xs sm:text-sm">
                            {safeHref ? (
                              <a
                                href={safeHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 font-semibold text-slate-900 dark:text-slate-100 underline underline-offset-4"
                              >
                                <span>{ref.title}</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            ) : (
                              <span className="font-semibold text-slate-800 dark:text-slate-200">
                                {ref.title}
                              </span>
                            )}
                            {ref.source && (
                              <span className="ml-1.5 text-xs text-slate-500">
                                ({ref.source})
                              </span>
                            )}
                          </div>
                          {ref.scopeNote && (
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                              {ref.scopeNote}
                            </p>
                          )}
                        </li>
                      );
                    })}
                </ul>
              </section>
            )}

            <p className="pt-4 border-t border-slate-100 dark:border-[#1e293b] text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
              Disclaimer Edukasi: Seluruh materi pembelajaran, ilustrasi numerik, dan studi kasus pada Investpedia disusun untuk meningkatkan literasi pasar modal berdasarkan regulasi dan literatur keuangan resmi, bukan merupakan saran jual/beli saham maupun jasa Penasihat Investasi berizin OJK.
            </p>
          </article>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // SCREEN C: DEDICATED FULL-PAGE EDIT MATERI (TANPA SIDEBAR & TANPA SECTION SAMPING!)
  // Seluruh isi materi langsung dapat diedit dalam 1 dokumen menyatu tanpa
  // dipisah menjadi kotak paragraf/heading.
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#F4F6FA] dark:bg-[#080808] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* ====================================================================
          TOP FULL-PAGE EDITOR BAR (Kembali, Pengaturan Ringkas Inline, Pratinjau, & Simpan)
          ==================================================================== */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#101010]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#242424] px-4 sm:px-8 py-3">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Kiri: Tombol Kembali & Indikator Simpan */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setViewMode("library");
                loadLibrary();
              }}
              className="h-9 px-3.5 rounded-xl bg-slate-100 dark:bg-[#1a1a1a] hover:bg-slate-200 dark:hover:bg-[#242424] text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Daftar Materi</span>
            </button>

            <span className="px-2.5 py-1 rounded-full text-xs bg-slate-50 dark:bg-[#161616] border border-slate-200 dark:border-[#262626] inline-flex items-center gap-1.5 text-slate-500">
              {saveState === "saving" ? (
                <>
                  <LoadingMark size="xs" />
                  <span>Menyimpan...</span>
                </>
              ) : saveState === "unsaved" ? (
                <>
                  <Clock className="w-3.5 h-3.5 text-amber-500" />
                  <span className="text-amber-600 dark:text-amber-400">
                    Belum disimpan
                  </span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Tersimpan</span>
                </>
              )}
            </span>
          </div>

          {/* Kanan: Kontrol Ringkas (Tingkat, Waktu Baca, Status, Pratinjau, Simpan) */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={level}
              onChange={(e) => {
                const nextVal = e.target.value;
                setLevel(nextVal);
                applyDocFieldChange("level", nextVal);
                markDirty();
              }}
              aria-label="Tingkat Materi"
              className="h-9 px-3 rounded-xl text-xs font-medium bg-slate-50 dark:bg-[#161616] border border-slate-200 dark:border-[#2a2a2a] cursor-pointer"
            >
              <option value="BEGINNER">Tingkat: Pemula</option>
              <option value="INTERMEDIATE">Tingkat: Menengah</option>
              <option value="ADVANCED">Tingkat: Mahir</option>
            </select>

            <div className="h-9 px-2.5 rounded-xl bg-slate-50 dark:bg-[#161616] border border-slate-200 dark:border-[#2a2a2a] inline-flex items-center gap-1 text-xs">
              <input
                type="number"
                min={1}
                max={180}
                value={estimatedMinutes}
                onChange={(e) => {
                  const nextVal = e.target.value;
                  setEstimatedMinutes(nextVal);
                  applyDocFieldChange("estimatedMinutes", nextVal, { debounced: true });
                  markDirty();
                }}
                className="w-10 font-mono font-semibold text-center bg-transparent focus:outline-none"
              />
              <span className="text-slate-400">mnt</span>
            </div>

            <select
              value={status}
              onChange={(e) => {
                const nextVal = e.target.value;
                setStatus(nextVal);
                applyDocFieldChange("status", nextVal);
                markDirty();
              }}
              aria-label="Status Publikasi"
              className="h-9 px-3 rounded-xl text-xs font-semibold bg-slate-50 dark:bg-[#161616] border border-slate-200 dark:border-[#2a2a2a] cursor-pointer"
            >
              <option value="PUBLISHED">● Published (Terbit)</option>
              <option value="DRAFT">● Draft</option>
            </select>

            <Button
              type="button"
              variant="outline"
              onClick={() => {
                flushPendingHistory();
                readBlocksFromSurface();
                setViewMode("preview");
              }}
              className="h-9 px-3.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#141414] border-slate-200 dark:border-[#282828] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Pratinjau</span>
            </Button>

            <Button
              type="button"
              disabled={saveState === "saving"}
              onClick={() => handleSaveLesson({ overrideStatus: status })}
              className="h-9 px-5 rounded-xl text-xs font-semibold bg-[#E5242A] hover:bg-[#C91E25] text-white shadow-sm cursor-pointer"
            >
              {saveState === "saving" ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </div>
        </div>
      </header>

      {/* ====================================================================
          FULL-PAGE CENTERED DOCUMENT WORKSPACE (Fokus 100% ke Edit Materi)
          ==================================================================== */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-6">
        {isLoadingLesson ? (
          <div className="p-14 rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] text-center text-xs text-slate-500">
            Memuat dokumen materi pembelajaran...
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#101010] border border-slate-200/90 dark:border-[#242424] shadow-sm overflow-visible">
            {/* ==============================================================
                1 SINGLE STICKY FORMATTING BAR (Mengontrol dokumen menyatu)
                ============================================================== */}
            <div className="sticky top-[61px] z-20 px-4 py-2.5 bg-slate-50/95 dark:bg-[#151515]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#262626] rounded-t-2xl flex flex-wrap items-center gap-1.5">
              {/* Undo & Redo Buttons */}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleUndo}
                disabled={!canUndo}
                title="Urungkan (Undo / Ctrl+Z)"
                aria-label="Urungkan (Undo)"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-200 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={handleRedo}
                disabled={!canRedo}
                title="Ulangi (Redo / Ctrl+Y)"
                aria-label="Ulangi (Redo)"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-200 disabled:opacity-35 disabled:pointer-events-none cursor-pointer"
              >
                <Redo2 className="w-4 h-4" />
              </button>

              <span className="w-px h-5 bg-slate-200 dark:bg-[#2a2a2a] mx-1" />

              {/* Format Teks & Konversi Tipe Blok (Teks Normal <-> Heading <-> Kotak Catatan <-> Kotak Rumus) */}
              <select
                value={blockFormatTag}
                onMouseDown={() => saveCurrentSelection()}
                onChange={(e) => handleFormatBlockChange(e.target.value)}
                aria-label="Format Baris"
                className="h-8 px-2.5 rounded-lg text-xs font-semibold bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-[#2a2a2a] text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
              >
                <option value="p">Teks Normal</option>
                <option value="h1">Judul Besar (H1)</option>
                <option value="h2">Subjudul (H2)</option>
                <option value="h3">Sub-bagian (H3)</option>
                <option value="callout">Kotak Catatan</option>
                <option value="formula">Kotak Rumus</option>
              </select>

              <span className="w-px h-5 bg-slate-200 dark:bg-[#2a2a2a] mx-1" />

              {/* Bold, Italic, Underline, Strikethrough */}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execEditorCommand("bold")}
                title="Tebal (Ctrl+B)"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Bold className="w-4 h-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execEditorCommand("italic")}
                title="Miring (Ctrl+I)"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Italic className="w-4 h-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execEditorCommand("underline")}
                title="Garis Bawah (Ctrl+U)"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Underline className="w-4 h-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execEditorCommand("strikeThrough")}
                title="Coret"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Strikethrough className="w-4 h-4" />
              </button>

              <span className="w-px h-5 bg-slate-200 dark:bg-[#2a2a2a] mx-1" />

              {/* Alignment */}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execEditorCommand("justifyLeft")}
                title="Rata Kiri"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <AlignLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execEditorCommand("justifyCenter")}
                title="Rata Tengah"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <AlignCenter className="w-4 h-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execEditorCommand("justifyRight")}
                title="Rata Kanan"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <AlignRight className="w-4 h-4" />
              </button>

              <span className="w-px h-5 bg-slate-200 dark:bg-[#2a2a2a] mx-1" />

              {/* Bullet & Numbered Lists */}
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execEditorCommand("insertUnorderedList")}
                title="Daftar Poin (Bullet List)"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => execEditorCommand("insertOrderedList")}
                title="Daftar Bernomor (Numbered List)"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <ListOrdered className="w-4 h-4" />
              </button>

              <span className="w-px h-5 bg-slate-200 dark:bg-[#2a2a2a] mx-1" />

              {/* Sematkan Link, Gambar, Tabel, Rumus, Pemisah */}
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  saveCurrentSelection();
                }}
                onClick={() => setLinkModalOpen(true)}
                title="Sematkan Link"
                className="h-8 px-2.5 rounded-lg text-xs font-medium bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-[#2a2a2a] hover:border-slate-400 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5 text-[#E5242A]" />
                <span>Link</span>
              </button>

              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  saveCurrentSelection();
                }}
                onClick={() => inlineImageInputRef.current?.click()}
                title="Unggah & Sisipkan Gambar"
                className="h-8 px-2.5 rounded-lg text-xs font-medium bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-[#2a2a2a] hover:border-slate-400 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#E5242A]" />
                <span>Gambar</span>
              </button>
              <input
                ref={inlineImageInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleInlineImageUpload(e.target.files?.[0])}
                className="hidden"
              />

              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  saveCurrentSelection();
                }}
                onClick={handleInsertTable}
                title="Sisipkan Tabel"
                className="h-8 px-2.5 rounded-lg text-xs font-medium bg-white dark:bg-[#0c0c0c] border border-slate-200 dark:border-[#2a2a2a] hover:border-slate-400 text-slate-700 dark:text-slate-200 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <TableIcon className="w-3.5 h-3.5 text-[#E5242A]" />
                <span>Tabel</span>
              </button>

              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  saveCurrentSelection();
                }}
                onClick={() =>
                  insertHtmlAtCursor("<hr /><p><br/></p>")
                }
                title="Sisipkan Garis Pemisah"
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-[#242424] text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>

              <span className="w-px h-5 bg-slate-200 dark:bg-[#2a2a2a] mx-1" />

              {/* Dropdown Sisipkan Blok EdTech Publik (Callout, Formula, Quote, Mitos vs Fakta, Mini Quiz, Steps, Accordion, Misi Praktik) */}
              <div className="relative">
                <button
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    saveCurrentSelection();
                  }}
                  onClick={() => setBlockInsertMenuOpen((prev) => !prev)}
                  aria-expanded={blockInsertMenuOpen}
                  className="h-8 px-3 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#f87171] dark:text-[#E5242A]" />
                  <span>+ Blok EdTech</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {blockInsertMenuOpen && (
                  <div className="absolute right-0 sm:left-0 mt-1.5 w-64 rounded-xl bg-white dark:bg-[#141414] border border-slate-200 dark:border-[#2a2a2a] shadow-xl p-1.5 z-40 space-y-0.5">
                    {EDTECH_BLOCK_INSERT_ITEMS.map((item) => (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => handleInsertStructuredBlock(item.type)}
                        className="w-full px-3 py-2 rounded-lg text-left text-xs font-medium text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#222222] transition-colors cursor-pointer"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* ==============================================================
                ONE CONTINUOUS DOCUMENT PAPER (Judul + Trust + Tujuan + Isi + Referensi!)
                ============================================================== */}
            <div className="px-6 sm:px-14 py-8 sm:py-12">
              <div className="max-w-3xl mx-auto space-y-6">
                {/* Bagian Atas Kertas: Judul Materi, Ringkasan, Trust Strip & Tujuan Pembelajaran */}
                <div className="space-y-4 pb-6 border-b border-slate-200 dark:border-[#222222]">
                  <textarea
                    ref={titleInputRef}
                    rows={1}
                    value={title}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setTitle(nextVal);
                      applyDocFieldChange("title", nextVal, { debounced: true });
                      e.target.style.height = "auto";
                      e.target.style.height = `${e.target.scrollHeight}px`;
                      markDirty();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        summaryInputRef.current?.focus();
                      }
                    }}
                    placeholder="Judul Materi Pembelajaran..."
                    className="w-full text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight leading-snug text-slate-900 dark:text-white bg-transparent focus:outline-none resize-none overflow-hidden break-words"
                  />

                  <textarea
                    ref={summaryInputRef}
                    rows={2}
                    value={summary}
                    onChange={(e) => {
                      const nextVal = e.target.value;
                      setSummary(nextVal);
                      applyDocFieldChange("summary", nextVal, { debounced: true });
                      e.target.style.height = "auto";
                      e.target.style.height = `${e.target.scrollHeight}px`;
                      markDirty();
                    }}
                    placeholder="Tuliskan ringkasan pengantar materi (opsional)..."
                    className="w-full text-sm sm:text-base text-slate-500 dark:text-slate-400 bg-transparent focus:outline-none resize-none overflow-hidden leading-relaxed break-words"
                  />

                  <AdminEditorialHeaderMeta
                    editorialMeta={editorialMeta}
                    onChangeEditorialMeta={(nextMeta) => {
                      setEditorialMeta(nextMeta);
                      applyDocFieldChange("editorialMeta", nextMeta, { debounced: true });
                      markDirty();
                    }}
                    version={lessonVersion}
                    submoduleTitle={submoduleTitle}
                    onChangeSubmoduleTitle={(val) => {
                      setSubmoduleTitle(val);
                      applyDocFieldChange("submoduleTitle", val, { debounced: true });
                      markDirty();
                    }}
                    learningObjectives={learningObjectives}
                    onChangeLearningObjectives={(nextObjs) => {
                      const isListCountChanged = nextObjs.length !== learningObjectives.length;
                      setLearningObjectives(nextObjs);
                      applyDocFieldChange("learningObjectives", nextObjs, {
                        debounced: !isListCountChanged,
                      });
                      markDirty();
                    }}
                  />
                </div>

                {/* ============================================================
                    SINGLE CONTINUOUS CONTENTEDITABLE DOCUMENT SURFACE
                    Teks mengalir diedit langsung inline; blok EdTech terstruktur
                    dirender 1:1 publik dengan tombol Edit Blok & Hapus.
                    ============================================================ */}
                <div
                  ref={editorSurfaceRef}
                  contentEditable
                  suppressContentEditableWarning
                  onClick={handleSurfaceClick}
                  onInput={() => {
                    saveCurrentSelection();
                    scheduleHistorySnapshot();
                    markDirty();
                  }}
                  onKeyUp={saveCurrentSelection}
                  onMouseUp={saveCurrentSelection}
                  aria-label="Isi dokumen materi pembelajaran"
                  className="min-h-[420px] focus:outline-none text-base leading-[1.8] text-slate-800 dark:text-slate-200
                    [&_h1]:text-2xl [&_h1]:sm:text-3xl [&_h1]:font-bold [&_h1]:text-slate-900 [&_h1]:dark:text-white [&_h1]:mt-7 [&_h1]:mb-3
                    [&_h2]:text-xl [&_h2]:sm:text-2xl [&_h2]:font-bold [&_h2]:text-slate-900 [&_h2]:dark:text-white [&_h2]:mt-6 [&_h2]:mb-2.5 [&_h2]:pb-1.5 [&_h2]:border-b [&_h2]:border-slate-200 [&_h2]:dark:border-[#242424]
                    [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-slate-900 [&_h3]:dark:text-white [&_h3]:mt-5 [&_h3]:mb-2
                    [&_p]:my-3 [&_p]:leading-[1.8]
                    [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:my-3 [&_ul]:space-y-1.5
                    [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:my-3 [&_ol]:space-y-1.5
                    [&_blockquote]:my-4 [&_blockquote]:p-4 [&_blockquote]:rounded-xl [&_blockquote]:bg-slate-50 [&_blockquote]:dark:bg-[#151515] [&_blockquote]:border [&_blockquote]:border-slate-200 [&_blockquote]:dark:border-[#282828] [&_blockquote]:border-l-4 [&_blockquote]:border-l-[#E5242A] [&_blockquote]:text-slate-800 [&_blockquote]:dark:text-slate-200
                    [&_pre]:my-4 [&_pre]:p-4 [&_pre]:rounded-xl [&_pre]:bg-slate-100/90 [&_pre]:dark:bg-[#141720] [&_pre]:border [&_pre]:border-slate-200 [&_pre]:dark:border-[#262b38] [&_pre]:border-l-4 [&_pre]:border-l-slate-700 [&_pre]:dark:border-l-slate-300 [&_pre]:text-slate-900 [&_pre]:dark:text-slate-100 [&_pre]:font-mono [&_pre]:text-sm [&_pre]:leading-relaxed [&_pre]:whitespace-pre-wrap [&_pre]:overflow-x-auto
                    [&_table]:w-full [&_table]:my-5 [&_table]:border-collapse [&_table]:text-sm
                    [&_th]:bg-slate-100 [&_th]:dark:bg-[#181818] [&_th]:border [&_th]:border-slate-200 [&_th]:dark:border-[#2a2a2a] [&_th]:px-3.5 [&_th]:py-2.5 [&_th]:text-left [&_th]:font-semibold
                    [&_td]:border [&_td]:border-slate-200 [&_td]:dark:border-[#262626] [&_td]:px-3.5 [&_td]:py-2.5
                    [&_figure]:my-5 [&_figure]:text-center
                    [&_img]:max-h-80 [&_img]:mx-auto [&_img]:rounded-xl [&_img]:border [&_img]:border-slate-200 [&_img]:dark:border-[#262626]
                    [&_figcaption]:text-xs [&_figcaption]:text-slate-500 [&_figcaption]:mt-2
                    [&_hr]:my-6 [&_hr]:border-slate-200 [&_hr]:dark:border-[#262626]"
                />

                {/* Bagian Bawah Kertas: Referensi & Sumber Otoritatif (1:1 Posisi Publik) */}
                <AdminReferencesSection
                  references={references}
                  onChangeReferences={(nextRefs) => {
                    const isListCountChanged = nextRefs.length !== references.length;
                    setReferences(nextRefs);
                    applyDocFieldChange("references", nextRefs, {
                      debounced: !isListCountChanged,
                    });
                    markDirty();
                  }}
                  reviewedBy={editorialMeta?.reviewedBy}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modal Editor Blok EdTech Terstruktur */}
      {editingWidgetBlock && (
        <AdminStructuredBlockModal
          block={editingWidgetBlock}
          onSave={handleSaveStructuredBlockModal}
          onClose={() => {
            editingWidgetDomNodeRef.current = null;
            setEditingWidgetBlock(null);
          }}
        />
      )}

      {/* Modal Sematkan Link */}
      {linkModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
        >
          <form
            onSubmit={handleConfirmInsertLink}
            className="w-full max-w-sm rounded-2xl bg-white dark:bg-[#101010] border border-slate-200 dark:border-[#242424] p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Sematkan Tautan (Link)
              </h3>
              <button
                type="button"
                onClick={() => setLinkModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block">
                Teks Tautan
              </label>
              <input
                type="text"
                autoFocus
                required
                value={linkLabel}
                onChange={(e) => setLinkLabel(e.target.value)}
                placeholder="Contoh: Panduan Resmi BEI"
                className="w-full h-9 px-3 rounded-xl text-xs bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-[#272727]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600 dark:text-slate-300 block">
                Alamat URL
              </label>
              <input
                type="url"
                required
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://www.idx.co.id"
                className="w-full h-9 px-3 rounded-xl text-xs font-mono bg-slate-50 dark:bg-[#0a0a0a] border border-slate-200 dark:border-[#272727]"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLinkModalOpen(false)}
                className="h-8 px-3 text-xs rounded-xl cursor-pointer"
              >
                Batal
              </Button>
              <Button
                type="submit"
                className="h-8 px-3.5 text-xs font-semibold rounded-xl bg-[#E5242A] text-white cursor-pointer"
              >
                Sisipkan
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
