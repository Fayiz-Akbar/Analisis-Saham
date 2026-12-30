import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { learningApi } from "../services/apiClient";
import {
  computeCurriculumStats,
  findLessonContextBySlug,
  getEffectiveLessonStatus,
  getRecommendedNextLesson,
} from "../utils/learningHelpers";

const EMPTY_PROGRESS_MAP = {};

export function useLearningCurriculum({ activeLessonSlug, isAuthenticated }) {
  const [courses, setCourses] = useState([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [catalogNonce, setCatalogNonce] = useState(0);

  const [lessonDetailState, setLessonDetailState] = useState(null);
  const [isLoadingLessonState, setIsLoadingLessonState] = useState(false);
  const [lessonErrorState, setLessonErrorState] = useState(null);
  const [lessonErrorMeta, setLessonErrorMeta] = useState({ code: null, details: null });
  const [lessonNonce, setLessonNonce] = useState(0);

  const [isUpdatingProgress, setIsUpdatingProgress] = useState(false);
  const [progressFeedback, setProgressFeedback] = useState(null);
  const completingLessonIdsRef = useRef(new Set());

  const [notesState, setNotesState] = useState([]);
  const [allNotesState, setAllNotesState] = useState([]);
  const [isLoadingAllNotesState, setIsLoadingAllNotesState] = useState(false);
  const [allNotesNonce, setAllNotesNonce] = useState(0);
  const [isSavingNote, setIsSavingNote] = useState(false);
  const [noteError, setNoteError] = useState(null);

  const reloadCatalog = useCallback(() => {
    setCatalogNonce((prev) => prev + 1);
  }, []);

  const reloadLesson = useCallback(() => {
    setLessonNonce((prev) => prev + 1);
  }, []);

  const reloadAllNotes = useCallback(() => {
    setAllNotesNonce((prev) => prev + 1);
  }, []);

  // 1. Muat katalog kurikulum 3 tingkat (publik untuk metadata, dengan progres bila login)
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
        setCatalogError(
          err.message || "Gagal memuat katalog kurikulum pembelajaran."
        );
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

  // 2. Muat isi materi lengkap (untuk user login maupun Pratinjau Gratis lesson pertama tiap level)
  useEffect(() => {
    if (!activeLessonSlug) return undefined;

    const controller = new AbortController();
    let cancelled = false;

    const fetchLesson = async () => {
      try {
        setIsLoadingLessonState(true);
        setLessonErrorState(null);
        setLessonErrorMeta({ code: null, details: null });
        setProgressFeedback(null);
        const res = await learningApi.getLessonDetail(activeLessonSlug, {
          signal: controller.signal,
        });
        if (!cancelled) {
          const loaded = res?.data?.lesson || null;
          setLessonDetailState(loaded);

          // Sinkronkan status sesi belajar (IN_PROGRESS / COMPLETED) ke state katalog (khusus user login)
          if (isAuthenticated && loaded?.id && loaded?.progressStatus) {
            setCourses((prev) =>
              prev.map((course) => ({
                ...course,
                modules: (course.modules || []).map((mod) => ({
                  ...mod,
                  lessons: (mod.lessons || []).map((les) =>
                    les.id === loaded.id
                      ? { ...les, progressStatus: loaded.progressStatus }
                      : les
                  ),
                })),
              }))
            );
          }
        }
      } catch (err) {
        if (err.name === "AbortError" || cancelled) return;
        setLessonDetailState(null);
        setLessonErrorState(
          err.message || "Materi pembelajaran tidak ditemukan atau gagal dimuat."
        );
        const resolvedCode =
          err.code ||
          (err.status === 401 ? "AUTH_REQUIRED_LESSON" : null);
        setLessonErrorMeta({
          code: resolvedCode,
          details: err.payload?.error?.details || null,
        });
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

  const canReadLesson = Boolean(activeLessonSlug);
  const lessonDetail = canReadLesson ? lessonDetailState : null;
  const isLoadingLesson = canReadLesson ? isLoadingLessonState : false;
  const lessonError = canReadLesson ? lessonErrorState : null;
  const lessonErrorCode = canReadLesson ? lessonErrorMeta.code : null;
  const lessonLockDetails = canReadLesson ? lessonErrorMeta.details : null;
  const activeLessonId = lessonDetail?.id || null;

  // 3. Muat seluruh catatan belajar user untuk tampilan workspace (saat login)
  useEffect(() => {
    if (!isAuthenticated) return undefined;

    const controller = new AbortController();
    let cancelled = false;

    const fetchAllUserNotes = async () => {
      try {
        setIsLoadingAllNotesState(true);
        const res = await learningApi.getNotes(null, { signal: controller.signal });
        if (!cancelled) {
          setAllNotesState(res?.data?.notes || []);
        }
      } catch (err) {
        if (err.name === "AbortError" || cancelled) return;
        setAllNotesState([]);
      } finally {
        if (!cancelled) {
          setIsLoadingAllNotesState(false);
        }
      }
    };

    fetchAllUserNotes();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isAuthenticated, allNotesNonce]);

  const allNotes = isAuthenticated ? allNotesState : [];
  const isLoadingAllNotes = isAuthenticated ? isLoadingAllNotesState : false;

  // 4. Muat catatan belajar untuk materi aktif
  const refreshNotes = useCallback(
    async (lessonId) => {
      if (!lessonId || !isAuthenticated) {
        setNotesState([]);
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
    if (!activeLessonId || !isAuthenticated) return undefined;

    const controller = new AbortController();
    let cancelled = false;

    const fetchNotesForLesson = async () => {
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

  const notes = canReadLesson && activeLessonId ? notesState : [];

  // 5. Statistik progres 3 tingkat + konteks materi aktif
  const stats = useMemo(
    () => computeCurriculumStats(courses, isAuthenticated, EMPTY_PROGRESS_MAP),
    [courses, isAuthenticated]
  );

  const recommendedLesson = useMemo(
    () =>
      isAuthenticated
        ? getRecommendedNextLesson(courses, true, EMPTY_PROGRESS_MAP)
        : null,
    [courses, isAuthenticated]
  );

  const lessonContext = useMemo(
    () =>
      findLessonContextBySlug(
        courses,
        activeLessonSlug,
        isAuthenticated,
        EMPTY_PROGRESS_MAP
      ),
    [courses, activeLessonSlug, isAuthenticated]
  );

  // 6. Catat penyelesaian materi secara otomatis setelah user menggulir sampai bawah & mengisi uji pemahaman singkat
  const completeLessonAutomatically = useCallback(
    async (targetLesson = lessonDetail) => {
      const targetId = targetLesson?.id;
      if (!isAuthenticated || !targetId) return false;

      const currentStatus = getEffectiveLessonStatus(
        targetLesson,
        true,
        EMPTY_PROGRESS_MAP
      );
      if (currentStatus === "COMPLETED" || completingLessonIdsRef.current.has(targetId)) {
        return false;
      }

      completingLessonIdsRef.current.add(targetId);

      try {
        setIsUpdatingProgress(true);
        setProgressFeedback(null);

        await learningApi.updateLessonProgress(
          targetId,
          {
            status: "COMPLETED",
            progressPercent: 100,
          },
          { loading: false }
        );

        setCourses((prev) =>
          prev.map((course) => ({
            ...course,
            modules: (course.modules || []).map((mod) => {
              const updatedLessons = (mod.lessons || []).map((les) =>
                les.id === targetId
                  ? { ...les, progressStatus: "COMPLETED" }
                  : les
              );
              const allDone =
                updatedLessons.length > 0 &&
                updatedLessons.every((l) => l.progressStatus === "COMPLETED");
              return {
                ...mod,
                lessons: updatedLessons,
                ...(mod.id === targetLesson.moduleId && allDone
                  ? {
                      lessonsCompleted: true,
                      isQuizUnlocked: Number(mod.quizCount || 0) > 0,
                    }
                  : {}),
              };
            }),
          }))
        );

        if (activeLessonId === targetId) {
          setLessonDetailState((prev) =>
            prev ? { ...prev, progressStatus: "COMPLETED" } : prev
          );
        }

        setProgressFeedback({
          type: "success",
          message: "Materi selesai dipelajari secara otomatis. Progres belajar Anda telah tersimpan.",
        });
        reloadCatalog();
        return true;
      } catch (err) {
        setProgressFeedback({
          type: "error",
          message: err.message || "Gagal menyimpan progres penyelesaian materi.",
        });
        return false;
      } finally {
        completingLessonIdsRef.current.delete(targetId);
        setIsUpdatingProgress(false);
      }
    },
    [lessonDetail, activeLessonId, isAuthenticated, reloadCatalog]
  );

  // 8. CRUD Catatan Belajar ke database (khusus user login)
  const createNote = useCallback(
    async (content) => {
      const trimmed = String(content || "").trim();
      if (!isAuthenticated || !trimmed || !activeLessonId) return false;

      try {
        setIsSavingNote(true);
        setNoteError(null);
        await learningApi.createNote({
          lessonId: activeLessonId,
          content: trimmed,
        });
        await refreshNotes(activeLessonId);
        setAllNotesNonce((prev) => prev + 1);
        return true;
      } catch (err) {
        setNoteError(err.message || "Gagal menyimpan catatan.");
        return false;
      } finally {
        setIsSavingNote(false);
      }
    },
    [isAuthenticated, activeLessonId, refreshNotes]
  );

  const updateNote = useCallback(
    async (noteId, content) => {
      const trimmed = String(content || "").trim();
      if (!isAuthenticated || !trimmed || !activeLessonId) return false;

      try {
        setIsSavingNote(true);
        setNoteError(null);
        await learningApi.updateNote(noteId, { content: trimmed });
        await refreshNotes(activeLessonId);
        setAllNotesNonce((prev) => prev + 1);
        return true;
      } catch (err) {
        setNoteError(err.message || "Gagal memperbarui catatan.");
        return false;
      } finally {
        setIsSavingNote(false);
      }
    },
    [isAuthenticated, activeLessonId, refreshNotes]
  );

  const deleteNote = useCallback(
    async (noteId) => {
      if (!isAuthenticated || !activeLessonId) return false;
      try {
        setNoteError(null);
        await learningApi.deleteNote(noteId);
        await refreshNotes(activeLessonId);
        setAllNotesNonce((prev) => prev + 1);
        return true;
      } catch (err) {
        setNoteError(err.message || "Gagal menghapus catatan.");
        return false;
      }
    },
    [isAuthenticated, activeLessonId, refreshNotes]
  );

  const deleteNoteById = useCallback(
    async (noteId) => {
      if (!isAuthenticated || !noteId) return false;
      try {
        await learningApi.deleteNote(noteId);
        setAllNotesState((prev) => prev.filter((n) => n.id !== noteId));
        if (activeLessonId) {
          await refreshNotes(activeLessonId);
        }
        return true;
      } catch {
        return false;
      }
    },
    [isAuthenticated, activeLessonId, refreshNotes]
  );

  return {
    courses,
    isLoadingCatalog,
    catalogError,
    reloadCatalog,
    lessonDetail,
    isLoadingLesson,
    lessonError,
    lessonErrorCode,
    lessonLockDetails,
    reloadLesson,
    lessonContext,
    stats,
    recommendedLesson,
    guestProgressMap: EMPTY_PROGRESS_MAP,
    isUpdatingProgress,
    progressFeedback,
    completeLessonAutomatically,
    notes,
    allNotes,
    isLoadingAllNotes,
    reloadAllNotes,
    isSavingNote,
    noteError,
    createNote,
    updateNote,
    deleteNote,
    deleteNoteById,
  };
}
