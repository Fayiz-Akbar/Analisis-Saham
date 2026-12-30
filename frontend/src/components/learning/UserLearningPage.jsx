import React, { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Lock } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useLearningCurriculum } from "../../hooks/useLearningCurriculum";
import { learningApi } from "../../services/apiClient";
import { PageLoader, SectionLoader } from "@/components/ui/InvestpediaLoader";
import { getEffectiveLessonStatus } from "../../utils/learningHelpers";
import AiTutorDrawer from "./AiTutorDrawer";
import LearningGuestLandingView from "./LearningGuestLandingView";
import LearningLessonReader from "./LearningLessonReader";
import LearningSidebar from "./LearningSidebar";
import LearningWorkspaceView from "./LearningWorkspaceView";
import ModuleQuizPage from "./quiz/ModuleQuizPage";

export default function UserLearningPage({
  defaultOpenAi = false,
  learningView = "auto",
  initialLessonSlug = null,
  initialQuizModuleId = null,
  returnLessonSlug = null,
  darkMode = true,
  onToggleDarkMode = null,
  onLearningRouteChange = null,
  onLessonSlugChange = null,
  onOpenFullAiChat = null,
  onNavigateAppTarget = null,
}) {
  const { user, isAuthenticated, isLoading: isAuthLoading, openAuthModal } =
    useAuth();

  const [internalState, setInternalState] = useState({
    view: initialQuizModuleId
      ? "quiz"
      : initialLessonSlug
        ? "lesson"
        : learningView || "auto",
    lessonSlug: initialLessonSlug || null,
    quizModuleId: initialQuizModuleId || null,
  });

  const activeLessonSlug =
    onLearningRouteChange || onLessonSlugChange
      ? initialLessonSlug || null
      : internalState.lessonSlug;
  const activeQuizModuleId = onLearningRouteChange
    ? initialQuizModuleId || null
    : internalState.quizModuleId;
  const requestedView = onLearningRouteChange ? learningView : internalState.view;

  let activeView = "catalog";
  if (requestedView === "quiz" && activeQuizModuleId) {
    activeView = "quiz";
  } else if (activeLessonSlug) {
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

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [tutorOpen, setTutorOpen] = useState(Boolean(defaultOpenAi));

  // State halaman kuis evaluasi modul penuh
  const [quizData, setQuizData] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [quizSessionSeq, setQuizSessionSeq] = useState(0);
  const [quizReloadSeq, setQuizReloadSeq] = useState(0);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);
  const [quizError, setQuizError] = useState(null);
  const [quizErrorCode, setQuizErrorCode] = useState(null);
  const [quizLockDetails, setQuizLockDetails] = useState(null);
  const [quizValidationError, setQuizValidationError] = useState(null);

  const navigateLearning = useCallback(
    ({ view = "landing", lessonSlug = null, quizModuleId = null }) => {
      const nextQuizId = quizModuleId || null;
      const nextSlug = nextQuizId ? null : lessonSlug || null;
      const nextView = nextQuizId ? "quiz" : nextSlug ? "lesson" : view;

      if (onLearningRouteChange) {
        onLearningRouteChange({
          view: nextView,
          lessonSlug: nextSlug,
          quizModuleId: nextQuizId,
        });
      } else if (onLessonSlugChange) {
        onLessonSlugChange(nextSlug);
      } else {
        setInternalState({
          view: nextView,
          lessonSlug: nextSlug,
          quizModuleId: nextQuizId,
        });
      }

      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [onLearningRouteChange, onLessonSlugChange]
  );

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
    completeLessonAutomatically,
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

  const isFreePreviewSlug = useCallback(
    (slug) => {
      if (!slug) return false;
      for (const course of courses || []) {
        for (const mod of course.modules || []) {
          for (const les of mod.lessons || []) {
            if (les.slug === slug) {
              return Boolean(les.isFreePreview);
            }
          }
          if (mod.slug === slug && mod.lessons?.[0]?.isFreePreview) {
            return true;
          }
        }
      }
      return false;
    },
    [courses]
  );

  const handleOpenLesson = useCallback(
    (slug) => {
      if (!slug) {
        navigateLearning({
          view: isAuthenticated ? "dashboard" : "catalog",
          lessonSlug: null,
          quizModuleId: null,
        });
        return;
      }
      if (!isAuthenticated && !isFreePreviewSlug(slug)) {
        openAuthModal("login", {
          returnRoute: {
            tab: "learning",
            learningView: "lesson",
            lessonSlug: slug,
            quizModuleId: null,
          },
        });
        return;
      }
      navigateLearning({ view: "lesson", lessonSlug: slug, quizModuleId: null });
    },
    [isAuthenticated, isFreePreviewSlug, navigateLearning, openAuthModal]
  );

  const handleOpenWorkspace = useCallback(() => {
    if (!isAuthenticated) {
      openAuthModal("login", {
        returnRoute: {
          tab: "learning",
          learningView: "dashboard",
          lessonSlug: null,
          quizModuleId: null,
        },
      });
      return;
    }
    navigateLearning({ view: "auto", lessonSlug: null, quizModuleId: null });
  }, [isAuthenticated, navigateLearning, openAuthModal]);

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
    (moduleId) => {
      if (!moduleId) return;
      if (!isAuthenticated) {
        openAuthModal("login", {
          returnRoute: {
            tab: "learning",
            learningView: "quiz",
            lessonSlug: null,
            quizModuleId: moduleId,
          },
        });
        return;
      }
      setTutorOpen(false);
      navigateLearning({ view: "quiz", lessonSlug: null, quizModuleId: moduleId });
    },
    [isAuthenticated, navigateLearning, openAuthModal]
  );

  // Muat instrumen kuis & riwayat percobaan saat berada di rute halaman kuis penuh
  useEffect(() => {
    if (activeView !== "quiz" || !activeQuizModuleId || !isAuthenticated) {
      return undefined;
    }

    let cancelled = false;

    async function fetchQuizSession() {
      setIsLoadingQuiz(true);
      setQuizError(null);
      setQuizErrorCode(null);
      setQuizLockDetails(null);
      setQuizValidationError(null);
      setQuizResult(null);
      setQuizAnswers({});
      setQuizSessionSeq((prev) => prev + 1);

      try {
        const [quizRes, attemptsRes] = await Promise.allSettled([
          learningApi.getModuleQuiz(activeQuizModuleId, { shuffle: true }),
          learningApi.getModuleQuizAttempts(activeQuizModuleId, 10),
        ]);

        if (cancelled) return;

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
        if (cancelled) return;
        setQuizData(null);
        setQuizError(err?.message || "Gagal memuat instrumen kuis modul.");
        setQuizErrorCode(err?.code || null);
        setQuizLockDetails(
          err?.payload?.error?.details ||
            (err?.details && !Array.isArray(err.details) ? err.details : null)
        );
      } finally {
        if (!cancelled) {
          setIsLoadingQuiz(false);
        }
      }
    }

    fetchQuizSession();

    return () => {
      cancelled = true;
    };
  }, [activeView, activeQuizModuleId, isAuthenticated, quizReloadSeq]);

  const handleReloadQuiz = useCallback(() => {
    setQuizReloadSeq((prev) => prev + 1);
  }, []);

  const quizReturnLessonSlug = (() => {
    if (!activeQuizModuleId) return null;
    const allModules = courses.flatMap((c) => c.modules || []);
    const matchedMod = allModules.find((m) => m.id === activeQuizModuleId);
    if (returnLessonSlug) {
      if (!matchedMod) return returnLessonSlug;
      const belongsToModule = (matchedMod.lessons || []).some(
        (l) => l.slug === returnLessonSlug
      );
      if (belongsToModule) return returnLessonSlug;
    }
    if (matchedMod && matchedMod.isUnlocked !== false) {
      return matchedMod.lessons?.[0]?.slug || null;
    }
    return null;
  })();

  const activeQuizCourseLevel = (() => {
    if (!activeQuizModuleId) return null;
    for (const course of courses) {
      const matched = (course.modules || []).find((m) => m.id === activeQuizModuleId);
      if (matched) {
        return matched.level || course.learningLevel || course.level || null;
      }
    }
    return null;
  })();

  const handleExitQuiz = useCallback(() => {
    if (quizReturnLessonSlug) {
      navigateLearning({
        view: "lesson",
        lessonSlug: quizReturnLessonSlug,
        quizModuleId: null,
      });
      return;
    }
    navigateLearning({ view: "auto", lessonSlug: null, quizModuleId: null });
  }, [navigateLearning, quizReturnLessonSlug]);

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
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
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

  if (activeView === "quiz") {
    if (isAuthLoading) {
      return (
        <PageLoader
          fullScreen
          title="Memeriksa sesi belajar"
          subtitle="Memverifikasi akses evaluasi kuis modul."
        />
      );
    }

    if (!isAuthenticated) {
      const quizReturnRoute = {
        tab: "learning",
        learningView: "quiz",
        lessonSlug: null,
        quizModuleId: activeQuizModuleId,
      };
      return (
        <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100 flex items-center justify-center px-4 py-12">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#0b111b] border border-slate-200 dark:border-[#243247] p-6 sm:p-8 space-y-5 text-center">
            <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-[#162033] border border-slate-200 dark:border-[#243247] flex items-center justify-center mx-auto">
              <Lock
                className="w-5 h-5 text-slate-700 dark:text-slate-300"
                aria-hidden="true"
              />
            </div>

            <div className="space-y-2">
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                Masuk untuk Mengerjakan Evaluasi
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Skor evaluasi, pembahasan resmi, dan pembukaan modul berikutnya tercatat langsung pada akun belajar Anda.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => openAuthModal("login", { returnRoute: quizReturnRoute })}
                className="min-h-[44px] px-5 rounded-xl bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold cursor-pointer"
              >
                Masuk Akun
              </button>
              <button
                type="button"
                onClick={() => openAuthModal("register", { returnRoute: quizReturnRoute })}
                className="min-h-[44px] px-5 rounded-xl border border-slate-200 dark:border-[#243247] bg-white dark:bg-[#0f172a] hover:bg-slate-50 dark:hover:bg-[#162033] text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                Daftar Akun
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-[#1e293b]">
              <a
                href="/learn/catalog"
                onClick={(e) => {
                  e.preventDefault();
                  navigateLearning({ view: "catalog", lessonSlug: null, quizModuleId: null });
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Kembali ke Katalog Edukasi</span>
              </a>
            </div>
          </div>
        </div>
      );
    }

    return (
      <ModuleQuizPage
        key={`${activeQuizModuleId}:${quizSessionSeq}`}
        quizData={quizData}
        quizAnswers={quizAnswers}
        onSelectAnswer={(qId, letter) => {
          setQuizValidationError(null);
          setQuizAnswers((prev) => ({ ...prev, [qId]: letter }));
        }}
        quizResult={quizResult}
        quizAttempts={quizAttempts}
        isLoadingQuiz={isLoadingQuiz}
        isSubmittingQuiz={isSubmittingQuiz}
        quizError={quizError}
        quizErrorCode={quizErrorCode}
        quizLockDetails={quizLockDetails}
        quizValidationError={quizValidationError}
        onRetryLoadQuiz={handleReloadQuiz}
        onSubmitQuiz={handleSubmitQuiz}
        onResetQuiz={handleReloadQuiz}
        onExitQuiz={handleExitQuiz}
        backLabel={quizReturnLessonSlug ? "Kembali ke Materi" : "Kembali ke Dashboard"}
        moduleLevel={activeQuizCourseLevel}
        darkMode={darkMode}
        onToggleDarkMode={onToggleDarkMode}
        onOpenPrerequisiteModule={(slug) => {
          if (slug) handleOpenLesson(slug);
        }}
        onSelectRecommendedModule={(slug) => {
          if (!slug) {
            handleExitQuiz();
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
          const targetSlug =
            targetMod?.slug === slug
              ? targetMod.lessons?.[0]?.slug || slug
              : slug;
          handleOpenLesson(targetSlug);
        }}
        onContinueNextModule={(nextMod) => {
          const targetSlug = nextMod?.firstLessonSlug || nextMod?.slug;
          if (!targetSlug) return;
          handleOpenLesson(targetSlug);
        }}
      />
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-transparent text-slate-900 dark:text-slate-100">
      {activeView === "checking" ? (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
          <SectionLoader
            variant="edusim"
            title="Memuat ruang belajar"
            subtitle="Menyiapkan kurikulum, modul, dan progres terkini Anda."
            minHeight="min-h-[280px]"
          />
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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
            <SectionLoader
              variant="edusim"
              title="Memeriksa sesi belajar"
              subtitle="Menyiapkan dashboard progres dan catatan pribadi."
              minHeight="min-h-[280px]"
            />
          </div>
        ) : !isAuthenticated ? (
          <div className="max-w-md mx-auto px-4 py-16">
            <div className="rounded-xl bg-white dark:bg-[#0b111b] border border-slate-200 dark:border-[#243247] p-6 sm:p-8 space-y-5 text-center">
              <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-[#162033] border border-slate-200 dark:border-[#243247] flex items-center justify-center mx-auto">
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
                  className="min-h-[44px] px-5 rounded-lg border border-slate-200 dark:border-[#243247] bg-white dark:bg-[#0f172a] hover:bg-slate-50 dark:hover:bg-[#162033] text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
                >
                  Daftar Akun
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-[#1e293b]">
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
            recommendedLesson={recommendedLesson}
            allNotes={allNotes}
            isLoadingAllNotes={isLoadingAllNotes}
            onDeleteNoteGlobal={deleteNoteById}
            onOpenTutor={() => setTutorOpen(true)}
            onBackToLanding={() =>
              navigateLearning({ view: "catalog", lessonSlug: null })
            }
          />
        )
      ) : isAuthLoading ? (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
          <SectionLoader
            variant="edusim"
            title="Memeriksa akses materi"
            subtitle="Menyiapkan pembaca modul pembelajaran."
            minHeight="min-h-[240px]"
          />
        </div>
      ) : !isAuthenticated &&
        (lessonErrorCode === "AUTH_REQUIRED_LESSON" ||
          lessonErrorCode === "UNAUTHORIZED") ? (
        <div className="max-w-md mx-auto px-4 py-16">
          <div className="rounded-xl bg-white dark:bg-[#0b111b] border border-slate-200 dark:border-[#243247] p-6 sm:p-8 space-y-5 text-center">
            <div className="w-11 h-11 rounded-lg bg-slate-100 dark:bg-[#162033] border border-slate-200 dark:border-[#243247] flex items-center justify-center mx-auto">
              <Lock
                className="w-5 h-5 text-slate-700 dark:text-slate-300"
                aria-hidden="true"
              />
            </div>

            <div className="space-y-2">
              <h1 className="text-lg font-bold text-slate-900 dark:text-white">
                Masuk untuk Membaca Materi Lengkap
              </h1>
              {lessonContext?.module?.title && (
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {lessonContext.module.title}
                </p>
              )}
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                Materi pratinjau gratis tersedia pada pelajaran pertama di tiap tingkat. Masuk akun gratis untuk membuka seluruh pelajaran, kuis evaluasi, catatan, dan AI Tutor.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  openAuthModal("login", {
                    returnRoute: {
                      tab: "learning",
                      learningView: "lesson",
                      lessonSlug: activeLessonSlug,
                      quizModuleId: null,
                    },
                  })
                }
                className="min-h-[44px] px-5 rounded-lg bg-[#e3252f] hover:bg-[#c91f28] text-white text-xs font-semibold cursor-pointer"
              >
                Masuk Akun
              </button>
              <button
                type="button"
                onClick={() =>
                  openAuthModal("register", {
                    returnRoute: {
                      tab: "learning",
                      learningView: "lesson",
                      lessonSlug: activeLessonSlug,
                      quizModuleId: null,
                    },
                  })
                }
                className="min-h-[44px] px-5 rounded-lg border border-slate-200 dark:border-[#243247] bg-white dark:bg-[#0f172a] hover:bg-slate-50 dark:hover:bg-[#162033] text-xs font-semibold text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                Daftar Akun
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-[#1e293b]">
              <a
                href="/learn"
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
              navigateLearning({
                view: isAuthenticated ? "auto" : "catalog",
                lessonSlug: null,
              })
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
            key={activeLessonSlug || lessonDetail?.id || "lesson-reader"}
            lessonDetail={lessonDetail}
            lessonContext={lessonContext}
            effectiveStatus={activeLessonStatus}
            isAuthenticated={isAuthenticated}
            isLoading={isLoadingLesson}
            error={lessonError}
            errorCode={lessonErrorCode}
            lockDetails={lessonLockDetails}
            onRetry={reloadLesson}
            onBackToRoadmap={() =>
              navigateLearning({
                view: isAuthenticated ? "auto" : "catalog",
                lessonSlug: null,
              })
            }
            onSelectLesson={handleOpenLesson}
            onAutoCompleteLesson={completeLessonAutomatically}
            isUpdatingProgress={isUpdatingProgress}
            progressFeedback={progressFeedback}
            onOpenQuiz={handleOpenQuiz}
            onOpenTutor={isAuthenticated ? () => setTutorOpen(true) : null}
            onRequestLogin={(mode = "login") =>
              openAuthModal(mode, {
                returnRoute: {
                  tab: "learning",
                  learningView: "lesson",
                  lessonSlug: lessonDetail?.slug || activeLessonSlug,
                  quizModuleId: null,
                },
              })
            }
            onNavigateAppTarget={onNavigateAppTarget}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        </div>
      )}

      {isAuthenticated && (
        <AiTutorDrawer
          expanded={tutorOpen}
          onExpandedChange={setTutorOpen}
          onOpenFullAiChat={onOpenFullAiChat}
          activeCourse={activeCourse}
          lessonDetail={lessonDetail}
        />
      )}
    </div>
  );
}
