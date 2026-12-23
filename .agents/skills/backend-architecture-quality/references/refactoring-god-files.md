# Refactoring Backend God Files (Strangler Fig Blueprint)

Do NOT rewrite large backend files in a single pass. Whenever a task touches a feature inside one of the oversized files below, extract ONLY that cohesive domain slice using the Strangler Fig pattern while preserving existing route URLs and JSON response envelopes.

## 1. Decomposition Map for `backend/src/controllers/stockController.js` (1,290 lines)

Current state: Mixes HTTP parsing, 25 direct `prisma.*` calls, Python `execFile`, Yahoo Finance `fetch()`, screener query building, and multi-stock comparison math.

| Target Module (`backend/src/`) | Functions to Extract | Responsibility |
| :--- | :--- | :--- |
| `validators/stockValidators.js` | New Zod schemas (`tickerParamSchema`, `stockListQuerySchema`, `screenerQuerySchema`, `compareQuerySchema`) | Strict parameter and range validation before service entry. |
| `services/stockCatalogService.js` | `searchStocks`, `getAllStocks`, `sanitizeFundamental` | IDX80 catalog queries and Decimal-to-Number DTO serialization. |
| `services/stockScreenerService.js` | `screenStocks`, `SCREENER_RANGE_FIELDS`, `parseScreenerNumber`, `getSortableStockMetric` | 4-pillar fundamental filtering, null-safe sorting, sector counts. |
| `services/financialHistoryService.js` | `fetchFinancialDataFromSource`, `buildRealFundamentalObject`, `getStockFinancialHistory`, `getStockProfile` | Validated Python `execFile` wrapper, `api_cache` 24h TTL, `stock_fundamentals` sync. |
| `services/stockComparisonService.js` | `compareStocks`, `fetchComparisonChart`, `COMPARE_RANGE_CONFIG`, volatility/drawdown/peer helpers | Side-by-side 2-4 stock performance alignment and peer lookup. |
| `controllers/stockController.js` | Thin HTTP handlers only (< 250 lines total) | Validate input -> call service -> `sendSuccess` / `next(err)`. |

## 2. Decomposition Map for `backend/src/services/cmsLearningService.js` (2,102 lines)

Current state: Combines CMS hierarchy CRUD, revision control, user catalog/progress/notes, quiz evaluation, and RAG/Gemini AI Tutor in one file.

| Target Module (`backend/src/services/`) | Functions to Extract | Responsibility |
| :--- | :--- | :--- |
| `cmsHierarchyService.js` | `ensureCmsHierarchyInitialized`, `getAdminCmsTree`, `createCourse`, `updateCourse`, `deleteCourse`, `reorderCmsItems` | Course/Module tree initialization, CRUD, and atomic ordering. |
| `cmsLessonService.js` | `getLessonDetailAdmin`, `createLesson`, `updateLesson`, `duplicateLesson`, `deleteLesson`, `restoreLessonRevision`, `syncModuleFromLessons` | Lesson authoring, block normalization, revision snapshots, module sync. |
| `userLearningService.js` | `getPublicLearningCatalog`, `getPublicLessonDetail`, `updateUserLessonProgress`, `getUserLearningNotes`, `createUserLearningNote`, `updateUserLearningNote`, `deleteUserLearningNote` | Investor-facing published catalog, progress tracking, and ownership-enforced study notes. |
| `quizEvaluationService.js` | `getModuleQuizForUser`, `submitModuleQuizForUser` | Key-stripped quiz delivery, deterministic grading (0-100%), optional LLM diagnostic feedback with fallback. |
| `aiTutorService.js` | `getLlmLessonKnowledge`, `searchLlmKnowledgeChunks`, `askAiInvestmentTutor` | Grounded RAG chunk retrieval, Gemini API `systemInstruction` call, deterministic fallback synthesis, `ai_analysis_logs`. |

## 3. Safe Extraction Steps (Zero Regression)

1. Create the new service module (e.g., `services/aiTutorService.js`) and move the target functions + private helpers into it.
2. Re-export the extracted functions from the original file temporarily (`export { askAiInvestmentTutor } from "./aiTutorService.js";`) if multiple callers still import from the monolith.
3. Update the controller/route imports to point to the new service and add Zod validation at the controller boundary.
4. Run `node -c` on every modified file and verify affected endpoints return identical `success`, `data`, `meta`, and HTTP status codes.
5. Delete temporary re-exports once all callers have migrated.
