import React, { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useLearningCurriculum } from "../../hooks/useLearningCurriculum";
import { learningApi } from "../../services/apiClient";
import { getEffectiveLessonStatus } from "../../utils/learningHelpers";
import AiTutorDrawer from "./AiTutorDrawer";
import LearningGuestLandingView from "./LearningGuestLandingView";
import LearningLessonReader from "./LearningLessonReader";
import LearningSidebar from "./LearningSidebar";
import LearningWorkspaceView from "./LearningWorkspaceView";
import ModuleQuizModal from "./ModuleQuizModal";

export default function UserLearningPage({
  defaultOpenAi = false,
  learningView = "auto",
  initialLessonSlug = null,
  onLearningRouteChange = null,
  onLessonSlugChange = null,
  onOpenFullAiChat = null,
}) {
  const { user, isAuthenticated, isLoading: isAuthLoading, openAuthModal } =
    useAuth();

  const [internalState, setInternalState] = useState({
    view: initialLessonSlug ? "lesson" : learningView || "auto",
    lessonSlug: initialLessonSlug || null,
  });

  const activeLessonSlug =
    onLearningRouteChange || onLessonSlugChange
      ? initialLessonSlug || null
      : internalState.lessonSlug;
  const requestedView = onLearningRouteChange ? learningView : internalState.view;

  let activeView = "catalog";
  if (activeLessonSlug) {
    activeView = "lesson";
  } else if (requestedView === "catalog") {
    activeView = "catalog";
  } else if (requestedView === "dashboard") {
    activeView = "dashboard";
  } else if (isAuthLoading) {
    activeView = "checking";
  } else {
    activeView = isAuthenticated ? "dashboard" : "catalog";
  }

  const pendingTargetRef = useRef(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(Boolean(defaultOpenAi));

  // State modal kuis evaluasi modul
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [quizModuleId, setQuizModuleId] = useState(null);
  const [quizData, setQuizData] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [quizSessionSeq, setQuizSessionSeq] = useState(0);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);
  const [quizError, setQuizError] = useState(null);
  const [quizValidationError, setQuizValidationError] = useState(null);

  const navigateLearning = useCallback(
    ({ view = "landing", lessonSlug = null }) => {
      const nextSlug = lessonSlug || null;
      const nextView = nextSlug ? "lesson" : view;

      if (onLearningRouteChange) {
        onLearningRouteChange({ view: nextView, lessonSlug: nextSlug });
      } else if (onLessonSlugChange) {
        onLessonSlugChange(nextSlug);
      } else {
        setInternalState({ view: nextView, lessonSlug: nextSlug });
      }

      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [onLearningRouteChange, onLessonSlugChange]
  );

  // Arahkan otomatis ke materi atau dashboard yang tadi diklik setelah user berhasil login
  useEffect(() => {
    if (isAuthenticated && pendingTargetRef.current) {
      const target = pendingTargetRef.current;
      pendingTargetRef.current = null;
      navigateLearning(target);
    }
  }, [isAuthenticated, navigateLearning]);

  const handleOpenLesson = useCallback(
    (slug) => {
      if (!slug) {
        navigateLearning({
          view: isAuthenticated ? "dashboard" : "landing",
          lessonSlug: null,
        });
        return;
      }
      if (!isAuthenticated) {
        pendingTargetRef.current = { view: "lesson", lessonSlug: slug };
        openAuthModal("login", {
          returnRoute: {
            tab: "learning",
            learningView: "lesson",
            lessonSlug: slug,
          },
        });
        return;
      }
      navigateLearning({ view: "lesson", lessonSlug: slug });
    },
    [isAuthenticated, navigateLearning, openAuthModal]
  );

  const handleOpenWorkspace = useCallback(() => {
    if (!isAuthenticated) {
      pendingTargetRef.current = { view: "auto", lessonSlug: null };
      openAuthModal("login", {
        returnRoute: {
          tab: "learning",
          learningView: "dashboard",
          lessonSlug: null,
        },
      });
      return;
    }
    navigateLearning({ view: "auto", lessonSlug: null });
  }, [isAuthenticated, navigateLearning, openAuthModal]);

  const {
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
    guestProgressMap,
    isUpdatingProgress,
    progressFeedback,
    toggleLessonCompleted,
    toggleModuleCompleted,
    notes,
    allNotes,
    isLoadingAllNotes,
    isSavingNote,
    noteError,
    createNote,
    updateNote,
    deleteNote,
    deleteNoteById,
  } = useLearningCurriculum({ activeLessonSlug, isAuthenticated });

  const activeCourse = lessonContext?.course || courses[0] || null;
  const activeLessonStatus = getEffectiveLessonStatus(
    lessonDetail,
    isAuthenticated,
    guestProgressMap
  );

  const handleSelectCourse = useCallback(
    (course) => {
      const unlockedMod = (course?.modules || []).find(
        (m) => !isAuthenticated || m.isUnlocked !== false
      );
      const firstLesson = unlockedMod?.lessons?.[0];
      if (firstLesson?.slug) {
        handleOpenLesson(firstLesson.slug);
      }
    },
    [handleOpenLesson, isAuthenticated]
  );

  const handleOpenQuiz = useCallback(
    async (moduleId) => {
      if (!moduleId) return;
      if (!isAuthenticated) {
        openAuthModal("login");
        return;
      }
      setQuizModuleId(moduleId);
      setQuizModalOpen(true);
      setIsLoadingQuiz(true);
      setQuizError(null);
      setQuizValidationError(null);
      setQuizResult(null);
      setQuizAnswers({});
      setQuizSessionSeq((prev) => prev + 1);

      try {
        const [quizRes, attemptsRes] = await Promise.allSettled([
          learningApi.getModuleQuiz(moduleId, { shuffle: true }),
          learningApi.getModuleQuizAttempts(moduleId, 10),
        ]);

        if (quizRes.status === "fulfilled") {
          setQuizData(quizRes.value?.data || null);
        } else {
          throw quizRes.reason;
        }

        if (attemptsRes.status === "fulfilled") {
          setQuizAttempts(attemptsRes.value?.data?.attempts || []);
        } else {
          setQuizAttempts([]);
        }
      } catch (err) {
        setQuizError(err.message || "Gagal memuat instrumen kuis modul.");
      } finally {
        setIsLoadingQuiz(false);
      }
    },
    [isAuthenticated, openAuthModal]
  );

  const handleSubmitQuiz = useCallback(async () => {
    if (!quizData?.module?.id || !isAuthenticated) return;
    const questions = quizData.questions || [];
    const unanswered = questions.filter((q) => !quizAnswers[q.id]);
    if (unanswered.length > 0) {
      setQuizValidationError(
        `Masih ada ${unanswered.length} soal yang belum dijawab. Lengkapi seluruh pilihan A sampai D sebelum mengirim.`
      );
      return;
    }

    const formattedAnswers = questions.map((q) => ({
      questionId: q.id,
      selectedKey: quizAnswers[q.id],
    }));

    try {
      setIsSubmittingQuiz(true);
      setQuizError(null);
      setQuizValidationError(null);
      const res = await learningApi.submitModuleQuiz(
        quizData.module.id,
        formattedAnswers
      );
      setQuizResult(res?.data || null);
      try {
        const attRes = await learningApi.getModuleQuizAttempts(quizData.module.id, 10);
        setQuizAttempts(attRes?.data?.attempts || []);
      } catch {
        // Non-blocking history refresh
      }
      reloadCatalog();
    } catch (err) {
      setQuizError(err.message || "Gagal mengirimkan jawaban kuis evaluasi.");
    } finally {
      setIsSubmittingQuiz(false);
    }
  }, [isAuthenticated, quizAnswers, quizData, reloadCatalog]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-[#080808] text-slate-900 dark:text-slate-100">
      {activeView === "checking" ? (
        <div
          className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-6 animate-pulse"
          aria-busy="true"
          aria-label="Memuat ruang belajar"
        >
          <div className="h-10 w-72 rounded-xl bg-slate-200 dark:bg-[#1e222e] mx-auto" />
          <div className="h-64 rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736]" />
        </div>
      ) : activeView === "catalog" ? (
        <LearningGuestLandingView
          courses={courses}
          stats={stats}
          isLoading={isLoadingCatalog}
          error={catalogError}
          onRetry={reloadCatalog}
          onOpenLesson={handleOpenLesson}
          onOpenAuthModal={openAuthModal}
          isAuthenticated={isAuthenticated}
          recommendedLesson={recommendedLesson}
          onOpenWorkspace={handleOpenWorkspace}
        />
      ) : activeView === "dashboard" ? (
        isAuthLoading ? (
          <div
            className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-5 animate-pulse"
            aria-busy="true"
            aria-label="Memeriksa sesi login"
          >
            <div className="h-8 w-56 rounded bg-slate-200 dark:bg-[#222222]" />
            <div className="h-64 rounded-2xl bg-white dark:bg-[#101218] border border-slate-200 dark:border-[#222736]" />
          </div>
        ) : !isAuthenticated ? (
          <div className="max-w-md mx-auto px-4 py-16">
            <div className="rounded-xl bg-white dark:bg-[#0e0e0e] border border-slate-200 dark:border-[#222222] p-6 sm:p-8 space-y-5 text-center">
              <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-[#181818] border border-slate-200 dark:border-[#272727] flex items-center justify-center mx-auto">
                <Lock
                  className="w-5 h-5 text-slate-700 dark:text-slate-300"
                  aria-hidden="true"
                />
              </div>

              <div className="space-y-2">
                <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                  Masuk ke Dashboard Belajar
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Dashboard progres belajar, catatan pribadi, dan rekomendasi modul hanya tersedia untuk akun terdaftar.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => openAuthModal("login")}
                  className="min-h-[44px] px-5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold cursor-pointer"
                >
                  Masuk Akun
                </button>
                <button
                  type="button"
                  onClick={() => openAuthModal("register")}
                  className="min-h-[44px] px-5 rounded-lg border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#141414] hover:bg-slate-50 dark:hover:bg-[#1a1a1a] text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  Daftar Akun
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-[#1c1c1c]">
                <a
                  href="/learn/catalog"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateLearning({ view: "catalog", lessonSlug: null });
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Kembali ke Katalog Edukasi</span>
                </a>
              </div>
            </div>
          </div>
        ) : (
          <LearningWorkspaceView
            user={user}
            courses={courses}
            stats={stats}
            isLoading={isLoadingCatalog}
            error={catalogError}
            onRetry={reloadCatalog}
            onOpenLesson={handleOpenLesson}
            onToggleModuleCompleted={toggleModuleCompleted}
            isUpdatingProgress={isUpdatingProgress}
            recommendedLesson={recommendedLesson}
            allNotes={allNotes}
            isLoadingAllNotes={isLoadingAllNotes}
            onDeleteNoteGlobal={deleteNoteById}
            onOpenTutor={() => setTutorOpen(true)}
            onOpenQuiz={handleOpenQuiz}
            onBackToLanding={() =>
              navigateLearning({ view: "catalog", lessonSlug: null })
            }
          />
        )
      ) : isAuthLoading ? (
        <div
          className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-4 animate-pulse"
          aria-busy="true"
          aria-label="Memeriksa sesi login"
        >
          <div className="h-6 w-48 rounded bg-slate-200 dark:bg-[#222222]" />
          <div className="h-44 rounded-xl bg-white dark:bg-[#0e0e0e] border border-slate-200 dark:border-[#222222]" />
        </div>
      ) : !isAuthenticated ? (
        <div className="max-w-md mx-auto px-4 py-16">
          <div className="rounded-xl bg-white dark:bg-[#0e0e0e] border border-slate-200 dark:border-[#222222] p-6 sm:p-8 space-y-5 text-center">
            <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-[#181818] border border-slate-200 dark:border-[#272727] flex items-center justify-center mx-auto">
              <Lock
                className="w-5 h-5 text-slate-700 dark:text-slate-300"
                aria-hidden="true"
              />
            </div>

            <div className="space-y-2">
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                Masuk untuk Membaca Materi
              </h1>
              {lessonContext?.module?.title && (
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lessonContext.module.title}
                </p>
              )}
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Akses isi artikel, catatan belajar, dan kuis tersedia setelah Anda masuk akun agar seluruh sesi belajar tersimpan otomatis.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => openAuthModal("login")}
                className="min-h-[44px] px-5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold cursor-pointer"
              >
                Masuk Akun
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("register")}
                className="min-h-[44px] px-5 rounded-lg border border-slate-200 dark:border-[#272727] bg-white dark:bg-[#141414] hover:bg-slate-50 dark:hover:bg-[#1a1a1a] text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                Daftar Akun
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-[#1c1c1c]">
              <a
                href="/learn"
                onClick={(e) => {
                  e.preventDefault();
                  navigateLearning({ view: "auto", lessonSlug: null });
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kembali ke Halaman Edukasi</span>
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 flex flex-col lg:flex-row items-start gap-6">
          <LearningSidebar
            activeCourse={activeCourse}
            courses={courses}
            activeLessonSlug={lessonDetail?.slug || activeLessonSlug}
            stats={stats}
            isAuthenticated={isAuthenticated}
            guestProgressMap={guestProgressMap}
            onSelectLesson={handleOpenLesson}
            onSelectCourse={handleSelectCourse}
            onBackToRoadmap={() =>
              navigateLearning({ view: "auto", lessonSlug: null })
            }
            notes={notes}
            isSavingNote={isSavingNote}
            noteError={noteError}
            onCreateNote={createNote}
            onUpdateNote={updateNote}
            onDeleteNote={deleteNote}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />

          <LearningLessonReader
            lessonDetail={lessonDetail}
            lessonContext={lessonContext}
            effectiveStatus={activeLessonStatus}
            isLoading={isLoadingLesson}
            error={lessonError}
            errorCode={lessonErrorCode}
            lockDetails={lessonLockDetails}
            onRetry={reloadLesson}
            onBackToRoadmap={() =>
              navigateLearning({ view: "auto", lessonSlug: null })
            }
            onSelectLesson={handleOpenLesson}
            onToggleCompleted={toggleLessonCompleted}
            isUpdatingProgress={isUpdatingProgress}
            progressFeedback={progressFeedback}
            onOpenQuiz={handleOpenQuiz}
            onOpenTutor={() => setTutorOpen(true)}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        </div>
      )}

      {isAuthenticated && (
        <>
          <AiTutorDrawer
            expanded={tutorOpen}
            onExpandedChange={setTutorOpen}
            onOpenFullAiChat={onOpenFullAiChat}
            activeCourse={activeCourse}
            lessonDetail={lessonDetail}
          />

          <ModuleQuizModal
            open={quizModalOpen}
            onClose={() => setQuizModalOpen(false)}
            quizData={quizData}
            quizAnswers={quizAnswers}
            onSelectAnswer={(qId, letter) => {
              setQuizValidationError(null);
              setQuizAnswers((prev) => ({ ...prev, [qId]: letter }));
            }}
            quizResult={quizResult}
            quizAttempts={quizAttempts}
            quizSessionSeq={quizSessionSeq}
            isLoadingQuiz={isLoadingQuiz}
            isSubmittingQuiz={isSubmittingQuiz}
            quizError={quizError}
            quizValidationError={quizValidationError}
            onRetryLoadQuiz={() => handleOpenQuiz(quizModuleId)}
            onSubmitQuiz={handleSubmitQuiz}
            onResetQuiz={() => handleOpenQuiz(quizModuleId)}
            onSelectRecommendedModule={(slug) => {
              if (!slug) {
                setQuizModalOpen(false);
                return;
              }
              const targetMod = courses
                .flatMap((c) => c.modules || [])
                .find(
                  (m) =>
                    m.slug === slug || (m.lessons || []).some((l) => l.slug === slug)
                );
              if (targetMod && isAuthenticated && targetMod.isUnlocked === false) {
                return;
              }
              setQuizModalOpen(false);
              handleOpenLesson(slug);
            }}
            onContinueNextModule={(nextMod) => {
              const targetSlug = nextMod?.firstLessonSlug || nextMod?.slug;
              if (!targetSlug) return;
              setQuizModalOpen(false);
              handleOpenLesson(targetSlug);
            }}
          />
        </>
      )}
    </div>
  );
}
