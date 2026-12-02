import { useCallback, useEffect, useMemo, useState } from "react";
import { learningApi } from "../services/apiClient";
import {
  GUEST_NOTES_STORAGE_KEY,
  GUEST_PROGRESS_STORAGE_KEY,
  computeCurriculumStats,
  findLessonContextBySlug,
  getEffectiveLessonStatus,
  getEffectiveModuleStatus,
  getRecommendedNextLesson,
} from "../utils/learningHelpers";

const readGuestStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeGuestStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Abaikan jika storage penuh atau diblokir browser
  }
};

export function useLearningCurriculum({ activeLessonSlug, isAuthenticated }) {
  const [courses, setCourses] = useState([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [catalogNonce, setCatalogNonce] = useState(0);

  const [lessonDetailState, setLessonDetailState] = useState(null);
  const [isLoadingLessonState, setIsLoadingLessonState] = useState(false);
  const [lessonErrorState, setLessonErrorState] = useState(null);
  const [lessonNonce, setLessonNonce] = useState(0);

  const [guestProgressMap, setGuestProgressMap] = useState(() =>
    readGuestStorage(GUEST_PROGRESS_STORAGE_KEY, {})
  );
  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);
  const [progressFeedback, setProgressFeedback] = useState(null);

  const [notesState, setNotesState] = useState([]);
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [noteError, setNoteError] = useState(null);

  const reloadCatalog = useCallback(() => {
    setCatalogNonce((prev) => prev + 1);
  }, []);

  const reloadLesson = useCallback(() => {
    setLessonNonce((prev) => prev + 1);
  }, []);

  // 1. Muat katalog kurikulum 3 level (AbortController cleanup)
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    const fetchCatalog = async () => {
      try {
        setIsLoadingCatalog(true);
        setCatalogError(null);
        const res = await learningApi.getCatalog({}, { signal: controller.signal });
        if (!cancelled) {
          setCourses(res?.data?.courses || []);
        }
      } catch (err) {
        if (err.name === "AbortError" || cancelled) return;
        setCatalogError(err.message || "Gagal memuat katalog kurikulum pembelajaran.");
      } finally {
        if (!cancelled) {
          setIsLoadingCatalog(false);
        }
      }
    };

    fetchCatalog();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [catalogNonce, isAuthenticated]);

  // 2. Muat detail materi saat activeLessonSlug berubah
  useEffect(() => {
    if (!activeLessonSlug) return undefined;

    const controller = new AbortController();
    let cancelled = false;

    const fetchLesson = async () => {
      try {
        setIsLoadingLessonState(true);
        setLessonErrorState(null);
        setProgressFeedback(null);
        const res = await learningApi.getLessonDetail(activeLessonSlug, {
          signal: controller.signal,
        });
        if (!cancelled) {
          setLessonDetailState(res?.data?.lesson || null);
        }
      } catch (err) {
        if (err.name === "AbortError" || cancelled) return;
        setLessonDetailState(null);
        setLessonErrorState(
          err.message || "Materi pembelajaran tidak ditemukan atau gagal dimuat."
        );
      } finally {
        if (!cancelled) {
          setIsLoadingLessonState(false);
        }
      }
    };

    fetchLesson();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeLessonSlug, lessonNonce, isAuthenticated]);

  const lessonDetail = activeLessonSlug ? lessonDetailState : null;
  const isLoadingLesson = activeLessonSlug ? isLoadingLessonState : false;
  const lessonError = activeLessonSlug ? lessonErrorState : null;
  const activeLessonId = lessonDetail?.id || null;

  // 3. Muat catatan belajar untuk materi aktif secara sinkron dengan API/storage
  const refreshNotes = useCallback(
    async (lessonId) => {
      if (!lessonId) {
        setNotesState([]);
        return;
      }
      if (!isAuthenticated) {
        const allGuest = readGuestStorage(GUEST_NOTES_STORAGE_KEY, []);
        setNotesState(allGuest.filter((n) => n.lessonId === lessonId));
        return;
      }
      try {
        setNoteError(null);
        const res = await learningApi.getNotes(lessonId);
        setNotesState(res?.data?.notes || []);
      } catch (err) {
        setNotesState([]);
        setNoteError(err.message || "Gagal memuat catatan belajar.");
      }
    },
    [isAuthenticated]
  );

  useEffect(() => {
    if (!activeLessonId) return undefined;

    const controller = new AbortController();
    let cancelled = false;

    const fetchNotesForLesson = async () => {
      if (!isAuthenticated) {
        const allGuest = readGuestStorage(GUEST_NOTES_STORAGE_KEY, []);
        if (!cancelled) {
          setNotesState(allGuest.filter((n) => n.lessonId === activeLessonId));
        }
        return;
      }
      try {
        setNoteError(null);
        const res = await learningApi.getNotes(activeLessonId, {
          signal: controller.signal,
        });
        if (!cancelled) {
          setNotesState(res?.data?.notes || []);
        }
      } catch (err) {
        if (err.name === "AbortError" || cancelled) return;
        setNotesState([]);
        setNoteError(err.message || "Gagal memuat catatan belajar.");
      }
    };

    fetchNotesForLesson();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeLessonId, isAuthenticated]);

  const notes = activeLessonId ? notesState : [];

  // 4. Statistik progres 3 tingkat + konteks materi aktif
  const stats = useMemo(
    () => computeCurriculumStats(courses, isAuthenticated, guestProgressMap),
    [courses, isAuthenticated, guestProgressMap]
  );

  const recommendedLesson = useMemo(
    () => getRecommendedNextLesson(courses, isAuthenticated, guestProgressMap),
    [courses, isAuthenticated, guestProgressMap]
  );

  const lessonContext = useMemo(
    () =>
      findLessonContextBySlug(
        courses,
        activeLessonSlug,
        isAuthenticated,
        guestProgressMap
      ),
    [courses, activeLessonSlug, isAuthenticated, guestProgressMap]
  );

  // 5. Toggle status selesai baca materi (persisten DB / fallback guest localStorage)
  const toggleLessonCompleted = useCallback(
    async (targetLesson = lessonDetail) => {
      const targetId = targetLesson?.id;
      if (!targetId || isUpdatingProgress) return;

      const currentStatus = getEffectiveLessonStatus(
        targetLesson,
        isAuthenticated,
        guestProgressMap
      );
      const nextStatus = currentStatus === "COMPLETED" ? "IN_PROGRESS" : "COMPLETED";
      const nextPercent = nextStatus === "COMPLETED" ? 100 : 50;

      try {
        setIsUpdatingProgress(true);
        setProgressFeedback(null);

        if (isAuthenticated) {
          await learningApi.updateLessonProgress(targetId, {
            status: nextStatus,
            progressPercent: nextPercent,
          });
          setCourses((prev) =>
            prev.map((course) => ({
              ...course,
              modules: (course.modules || []).map((mod) => ({
                ...mod,
                lessons: (mod.lessons || []).map((les) =>
                  les.id === targetId
                    ? { ...les, progressStatus: nextStatus }
                    : les
                ),
              })),
            }))
          );
        } else {
          const updatedMap = {
            ...guestProgressMap,
            [targetId]: nextStatus,
          };
          setGuestProgressMap(updatedMap);
          writeGuestStorage(GUEST_PROGRESS_STORAGE_KEY, updatedMap);
        }

        if (activeLessonId === targetId) {
          setLessonDetailState((prev) =>
            prev ? { ...prev, progressStatus: nextStatus } : prev
          );
        }

        setProgressFeedback({
          type: "success",
          message:
            nextStatus === "COMPLETED"
              ? "Materi ditandai selesai dibaca."
              : "Status baca dikembalikan ke sedang dipelajari.",
        });
      } catch (err) {
        setProgressFeedback({
          type: "error",
          message: err.message || "Gagal memperbarui status selesai baca.",
        });
      } finally {
        setIsUpdatingProgress(false);
      }
    },
    [
      lessonDetail,
      activeLessonId,
      isUpdatingProgress,
      isAuthenticated,
      guestProgressMap,
    ]
  );

  // 6. Toggle status selesai baca seluruh modul
  const toggleModuleCompleted = useCallback(
    async (mod) => {
      if (!mod?.id || isUpdatingProgress) return;
      const currentModStatus = getEffectiveModuleStatus(
        mod,
        isAuthenticated,
        guestProgressMap
      );
      const nextCompleted = currentModStatus !== "COMPLETED";
      const nextLessonStatus = nextCompleted ? "COMPLETED" : "IN_PROGRESS";

      try {
        setIsUpdatingProgress(true);
        setProgressFeedback(null);

        if (isAuthenticated) {
          await learningApi.updateModuleProgress(mod.id, {
            completed: nextCompleted,
          });
          setCourses((prev) =>
            prev.map((course) => ({
              ...course,
              modules: (course.modules || []).map((m) =>
                m.id === mod.id
                  ? {
                      ...m,
                      isCompleted: nextCompleted,
                      lessons: (m.lessons || []).map((les) => ({
                        ...les,
                        progressStatus: nextLessonStatus,
                      })),
                    }
                  : m
              ),
            }))
          );
        } else {
          const updatedMap = { ...guestProgressMap };
          for (const les of mod.lessons || []) {
            updatedMap[les.id] = nextLessonStatus;
          }
          setGuestProgressMap(updatedMap);
          writeGuestStorage(GUEST_PROGRESS_STORAGE_KEY, updatedMap);
        }
      } catch (err) {
        setProgressFeedback({
          type: "error",
          message: err.message || "Gagal memperbarui progres modul.",
        });
      } finally {
        setIsUpdatingProgress(false);
      }
    },
    [isUpdatingProgress, isAuthenticated, guestProgressMap]
  );

  // 7. CRUD Catatan Belajar
  const createNote = useCallback(
    async (content) => {
      const trimmed = String(content || "").trim();
      if (!trimmed || !activeLessonId) return false;

      try {
        setIsSavingNote(true);
        setNoteError(null);
        if (isAuthenticated) {
          await learningApi.createNote({
            lessonId: activeLessonId,
            content: trimmed,
          });
          await refreshNotes(activeLessonId);
        } else {
          const all = readGuestStorage(GUEST_NOTES_STORAGE_KEY, []);
          const newNote = {
            id: `guest-note-${Date.now()}`,
            lessonId: activeLessonId,
            content: trimmed,
            updatedAt: new Date().toISOString(),
          };
          const updated = [newNote, ...all];
          writeGuestStorage(GUEST_NOTES_STORAGE_KEY, updated);
          setNotesState(updated.filter((n) => n.lessonId === activeLessonId));
        }
        return true;
      } catch (err) {
        setNoteError(err.message || "Gagal menyimpan catatan.");
        return false;
      } finally {
        setIsSavingNote(false);
      }
    },
    [activeLessonId, isAuthenticated, refreshNotes]
  );

  const updateNote = useCallback(
    async (noteId, content) => {
      const trimmed = String(content || "").trim();
      if (!trimmed || !activeLessonId) return false;

      try {
        setIsSavingNote(true);
        setNoteError(null);
        if (isAuthenticated) {
          await learningApi.updateNote(noteId, { content: trimmed });
          await refreshNotes(activeLessonId);
        } else {
          const all = readGuestStorage(GUEST_NOTES_STORAGE_KEY, []);
          const updated = all.map((n) =>
            n.id === noteId
              ? { ...n, content: trimmed, updatedAt: new Date().toISOString() }
              : n
          );
          writeGuestStorage(GUEST_NOTES_STORAGE_KEY, updated);
          setNotesState(updated.filter((n) => n.lessonId === activeLessonId));
        }
        return true;
      } catch (err) {
        setNoteError(err.message || "Gagal memperbarui catatan.");
        return false;
      } finally {
        setIsSavingNote(false);
      }
    },
    [activeLessonId, isAuthenticated, refreshNotes]
  );

  const deleteNote = useCallback(
    async (noteId) => {
      if (!activeLessonId) return false;
      try {
        setNoteError(null);
        if (isAuthenticated) {
          await learningApi.deleteNote(noteId);
          await refreshNotes(activeLessonId);
        } else {
          const all = readGuestStorage(GUEST_NOTES_STORAGE_KEY, []);
          const updated = all.filter((n) => n.id !== noteId);
          writeGuestStorage(GUEST_NOTES_STORAGE_KEY, updated);
          setNotesState(updated.filter((n) => n.lessonId === activeLessonId));
        }
        return true;
      } catch (err) {
        setNoteError(err.message || "Gagal menghapus catatan.");
        return false;
      }
    },
    [activeLessonId, isAuthenticated, refreshNotes]
  );

  return {
    courses,
    isLoadingCatalog,
    catalogError,
    reloadCatalog,
    lessonDetail,
    isLoadingLesson,
    lessonError,
    reloadLesson,
    lessonContext,
    stats,
    recommendedLesson,
    guestProgressMap,
    isUpdatingProgress,
    progressFeedback,
    toggleLessonCompleted,
    toggleModuleCompleted,
    notes,
    isSavingNote,
    noteError,
    createNote,
    updateNote,
    deleteNote,
  };
}
