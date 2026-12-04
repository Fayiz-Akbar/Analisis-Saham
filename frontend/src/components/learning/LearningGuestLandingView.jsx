import React, { useCallback, useMemo, useState } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import {
  buildLevelVolumes,
  computeCatalogTotals,
  extractCatalogConcepts,
  moduleMatchesConcept,
  normalizeCatalogModules,
} from "../../utils/catalogHelpers";
import CatalogFilterToolbar from "./CatalogFilterToolbar";
import CatalogLearningMechanismBand from "./CatalogLearningMechanismBand";
import CatalogMastheadHero from "./CatalogMastheadHero";
import CatalogVolumeList from "./CatalogVolumeList";
import ModuleDetailModal from "./ModuleDetailModal";

export default function LearningGuestLandingView({
  courses,
  stats,
  isLoading,
  error,
  onRetry,
  onOpenLesson,
  onOpenAuthModal,
  isAuthenticated = false,
  recommendedLesson = null,
  onOpenWorkspace = null,
}) {
  const [selectedPlacementLevel, setSelectedPlacementLevel] = useState("BEGINNER");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [moduleFilterLevel, setModuleFilterLevel] = useState("ALL");
  const [selectedConceptId, setSelectedConceptId] = useState(null);
  const [viewMode, setViewMode] = useState("volumes");
  const [expandedModuleIds, setExpandedModuleIds] = useState({});
  const [detailModalModule, setDetailModalModule] = useState(null);

  const allModules = useMemo(
    () => normalizeCatalogModules(courses, isAuthenticated),
    [courses, isAuthenticated]
  );

  const concepts = useMemo(
    () => extractCatalogConcepts(allModules),
    [allModules]
  );

  const volumes = useMemo(
    () => buildLevelVolumes(courses, allModules, stats),
    [courses, allModules, stats]
  );

  const totals = useMemo(
    () => computeCatalogTotals(allModules, stats),
    [allModules, stats]
  );

  const levelCounts = useMemo(() => {
    const counts = { BEGINNER: 0, INTERMEDIATE: 0, ADVANCED: 0 };
    for (const mod of allModules) {
      if (counts[mod.level] !== undefined) counts[mod.level] += 1;
    }
    return counts;
  }, [allModules]);

  const activeConcept = useMemo(
    () => concepts.find((c) => c.id === selectedConceptId) || null,
    [concepts, selectedConceptId]
  );

  const filteredModules = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return allModules.filter((mod) => {
      if (moduleFilterLevel !== "ALL" && mod.level !== moduleFilterLevel) {
        return false;
      }
      if (activeConcept && !moduleMatchesConcept(mod, activeConcept)) {
        return false;
      }
      if (q && !mod.searchableText.includes(q)) {
        return false;
      }
      return true;
    });
  }, [allModules, moduleFilterLevel, activeConcept, catalogSearch]);

  const visibleVolumes = useMemo(() => {
    const visibleIds = new Set(filteredModules.map((m) => m.id));
    return volumes
      .map((vol) => ({
        ...vol,
        modules: vol.modules.filter((m) => visibleIds.has(m.id)),
      }))
      .filter((vol) => vol.modules.length > 0);
  }, [volumes, filteredModules]);

  const handleToggleSyllabus = useCallback((moduleId) => {
    setExpandedModuleIds((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setCatalogSearch("");
    setModuleFilterLevel("ALL");
    setSelectedConceptId(null);
  }, []);

  const handleJumpToLevel = useCallback((lvl) => {
    setModuleFilterLevel(lvl || "ALL");
    setSelectedConceptId(null);
    setViewMode("volumes");
    if (typeof document !== "undefined") {
      const el = document.getElementById("indeks-silabus");
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 pb-20 space-y-12 sm:space-y-16">
      <CatalogMastheadHero
        volumes={volumes}
        totals={totals}
        selectedLevel={selectedPlacementLevel}
        onSelectLevel={setSelectedPlacementLevel}
        onOpenLesson={onOpenLesson}
        onJumpToLevel={handleJumpToLevel}
        onOpenAuthModal={onOpenAuthModal}
        onOpenWorkspace={onOpenWorkspace}
        recommendedLesson={recommendedLesson}
        isAuthenticated={isAuthenticated}
        isLoading={isLoading}
      />

      {!isLoading && error && (
        <div
          role="alert"
          className="rounded-xl bg-rose-50 dark:bg-[#2a0e12]/50 border border-rose-200 dark:border-[#4c151c] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle
              className="w-5 h-5 text-rose-600 dark:text-[#f87171] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p className="text-xs sm:text-sm text-rose-800 dark:text-rose-200">
              {error}
            </p>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="min-h-[40px] px-4 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Muat Ulang</span>
          </button>
        </div>
      )}

      <div className="space-y-8">
        <CatalogFilterToolbar
          searchQuery={catalogSearch}
          onSearchChange={setCatalogSearch}
          levelFilter={moduleFilterLevel}
          onLevelFilterChange={setModuleFilterLevel}
          levelCounts={levelCounts}
          concepts={concepts}
          selectedConceptId={selectedConceptId}
          onSelectConcept={setSelectedConceptId}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          filteredCount={filteredModules.length}
          totalCount={allModules.length}
          onResetFilters={handleResetFilters}
        />

        <CatalogVolumeList
          visibleVolumes={visibleVolumes}
          filteredModules={filteredModules}
          totalModulesCount={allModules.length}
          viewMode={viewMode}
          expandedModuleIds={expandedModuleIds}
          onToggleSyllabus={handleToggleSyllabus}
          onOpenLesson={onOpenLesson}
          onOpenDetailModal={setDetailModalModule}
          onResetFilters={handleResetFilters}
          isAuthenticated={isAuthenticated}
          isLoading={isLoading}
        />
      </div>

      <CatalogLearningMechanismBand
        isAuthenticated={isAuthenticated}
        totals={totals}
        recommendedLesson={recommendedLesson}
        onOpenLesson={onOpenLesson}
        onOpenAuthModal={onOpenAuthModal}
        onOpenWorkspace={onOpenWorkspace}
      />

      <ModuleDetailModal
        moduleItem={detailModalModule}
        open={Boolean(detailModalModule)}
        onClose={() => setDetailModalModule(null)}
        onStartLesson={onOpenLesson}
        isAuthenticated={isAuthenticated}
      />
    </div>
  );
}
