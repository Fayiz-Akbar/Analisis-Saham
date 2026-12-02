import React, { useCallback, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useLearningCurriculum } from "../../hooks/useLearningCurriculum";
import { learningApi } from "../../services/apiClient";
import { getEffectiveLessonStatus } from "../../utils/learningHelpers";
import AiTutorDrawer from "./AiTutorDrawer";
import LearningLessonReader from "./LearningLessonReader";
import LearningRoadmapView from "./LearningRoadmapView";
import LearningSidebar from "./LearningSidebar";
import ModuleQuizModal from "./ModuleQuizModal";

export default function UserLearningPage({
  defaultOpenAi = false,
  initialLessonSlug = null,
  onLessonSlugChange = null,
}) {
  const { isAuthenticated } = useAuth();

  // Sinkronkan slug aktif dengan App.jsx bila tersedia, atau kelola internal jika standalone
  const [internalLessonSlug, setInternalLessonSlug] = useState(
    initialLessonSlug || null
  );
  const activeLessonSlug = onLessonSlugChange
    ? initialLessonSlug || null
    : internalLessonSlug;

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // State modal kuis evaluasi modul
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [quizModuleId, setQuizModuleId] = useState(null);
  const [quizData, setQuizData] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [isLoadingQuiz, setIsLoadingQuiz] = useState(false);
  const [isSubmittingQuiz, setIsSubmittingQuiz] = useState(false);
  const [quizError, setQuizError] = useState(null);

  const navigateToLesson = useCallback(
    (slug) => {
      const nextSlug = slug || null;
      if (onLessonSlugChange) {
        onLessonSlugChange(nextSlug);
      } else {
        setInternalLessonSlug(nextSlug);
      }
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [onLessonSlugChange]
  );

  const {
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
  } = useLearningCurriculum({ activeLessonSlug, isAuthenticated });

  const activeCourse = lessonContext?.course || courses[0] || null;
  const activeLessonStatus = getEffectiveLessonStatus(
    lessonDetail,
    isAuthenticated,
    guestProgressMap
  );

  const handleSelectCourse = useCallback(
    (course) => {
      const firstLesson = course?.modules?.[0]?.lessons?.[0];
      if (firstLesson?.slug) {
        navigateToLesson(firstLesson.slug);
      }
    },
    [navigateToLesson]
  );

  const handleOpenQuiz = useCallback(async (moduleId) => {
    if (!moduleId) return;
    setQuizModuleId(moduleId);
    setQuizModalOpen(true);
    setIsLoadingQuiz(true);
    setQuizError(null);
    setQuizResult(null);
    setQuizAnswers({});

    try {
      const res = await learningApi.getModuleQuiz(moduleId);
      setQuizData(res?.data || null);
    } catch (err) {
      setQuizError(err.message || "Gagal memuat instrumen kuis modul.");
    } finally {
      setIsLoadingQuiz(false);
    }
  }, []);

  const handleSubmitQuiz = useCallback(async () => {
    if (!quizData?.module?.id) return;
    const questions = quizData.questions || [];
    const formattedAnswers = questions.map((q) => ({
      questionId: q.id,
      selectedKey: quizAnswers[q.id] || "A",
      selectedOption: quizAnswers[q.id] || "A",
    }));

    try {
      setIsSubmittingQuiz(true);
      setQuizError(null);
      const res = await learningApi.submitModuleQuiz(
        quizData.module.id,
        formattedAnswers
      );
      setQuizResult(res?.data || null);
    } catch (err) {
      setQuizError(err.message || "Gagal mengirimkan jawaban kuis evaluasi.");
    } finally {
      setIsSubmittingQuiz(false);
    }
  }, [quizAnswers, quizData]);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50 dark:bg-[#080808] text-slate-900 dark:text-slate-100">
      {!activeLessonSlug ? (
        <LearningRoadmapView
          courses={courses}
          stats={stats}
          isAuthenticated={isAuthenticated}
          guestProgressMap={guestProgressMap}
          isLoading={isLoadingCatalog}
          error={catalogError}
          onRetry={reloadCatalog}
          onOpenLesson={navigateToLesson}
          onToggleModuleCompleted={toggleModuleCompleted}
          isUpdatingProgress={isUpdatingProgress}
          recommendedLesson={recommendedLesson}
        />
      ) : (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-28 flex flex-col lg:flex-row items-start gap-6">
          <LearningSidebar
            activeCourse={activeCourse}
            courses={courses}
            activeLessonSlug={lessonDetail?.slug || activeLessonSlug}
            stats={stats}
            isAuthenticated={isAuthenticated}
            guestProgressMap={guestProgressMap}
            onSelectLesson={navigateToLesson}
            onSelectCourse={handleSelectCourse}
            onBackToRoadmap={() => navigateToLesson(null)}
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
            onRetry={reloadLesson}
            onBackToRoadmap={() => navigateToLesson(null)}
            onSelectLesson={navigateToLesson}
            onToggleCompleted={toggleLessonCompleted}
            isUpdatingProgress={isUpdatingProgress}
            progressFeedback={progressFeedback}
            onOpenQuiz={handleOpenQuiz}
            onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          />
        </div>
      )}

      <AiTutorDrawer
        defaultOpen={defaultOpenAi}
        activeCourse={activeCourse}
        lessonDetail={lessonDetail}
      />

      <ModuleQuizModal
        open={quizModalOpen}
        onClose={() => setQuizModalOpen(false)}
        quizData={quizData}
        quizAnswers={quizAnswers}
        onSelectAnswer={(qId, letter) =>
          setQuizAnswers((prev) => ({ ...prev, [qId]: letter }))
        }
        quizResult={quizResult}
        isLoadingQuiz={isLoadingQuiz}
        isSubmittingQuiz={isSubmittingQuiz}
        quizError={quizError}
        onRetryLoadQuiz={() => handleOpenQuiz(quizModuleId)}
        onSubmitQuiz={handleSubmitQuiz}
        onResetQuiz={() => {
          setQuizResult(null);
          setQuizAnswers({});
        }}
      />
    </div>
  );
}
