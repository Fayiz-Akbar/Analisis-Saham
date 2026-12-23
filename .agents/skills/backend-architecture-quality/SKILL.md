---
name: backend-architecture-quality
description: >-
  Enforces Express ESM layering (Route -> Zod Validator -> Thin Controller -> Domain Service -> Prisma),
  centralized error envelopes, OpenAPI synchronization, external market-data resilience, financial math
  precision, and incremental Strangler Fig refactoring of oversized backend files in backend/src/.
  Use when creating, modifying, or refactoring Express routes, controllers, services, validators,
  OpenAPI specs, or market/financial calculation logic in this repository.
---

# Backend Architecture & Quality Standards (Investpedia)

## 1. Mandatory Request Pipeline Contract

All backend HTTP endpoints in `backend/src/` (Node.js ESM, `"type": "module"`) MUST follow this strict separation of concerns:

```text
Route (routes/*Routes.js)
  -> Middleware (authenticateToken / verifyAdmin / rate limiter)
  -> Schema Validation (validators/*Validators.js via Zod)
  -> Thin Controller (controllers/*Controller.js — HTTP parsing & response envelope only)
  -> Domain Service (services/*Service.js — business rules, orchestration, transactions)
  -> Data Access / External Clients (lib/prisma.js, Yahoo Finance, RSS, Python script, Gemini)
```

- **Routes** declare paths, attach auth/RBAC/rate-limit middleware, and bind controller handlers. Avoid inline business logic or Prisma calls in route files (`learningRoutes.js` and `aiRoutes.js` currently bypass controllers; extract dedicated controllers when adding or editing routes there).
- **Validators** (`backend/src/validators/`) use `zod` for `req.params`, `req.query`, and `req.body`. Mirror `adminContentValidators.js` and apply Zod to all CMS routes in `adminController.js` (currently missing on `createCmsCourse`, `updateCmsCourse`, `createCmsLesson`, `updateCmsLesson`, `reorderCms`, `restoreCmsLessonRevision`) and all stock query/symbol parameters in `stockController.js`.
- **Controllers** parse validated inputs, invoke one service function, and respond exclusively through `sendSuccess` / `sendError` from `backend/src/utils/response.js`. Never import `prisma`, execute `child_process.execFile`, or call external `fetch()` directly in a controller.
- **Services** throw typed errors from `backend/src/utils/appError.js` (`ValidationError`, `NotFoundError`, `ConflictError`, `AppError`). Never accept Express `req`/`res` objects in services.

## 2. Centralized Error Handling & Environment Consistency

1. **Global Express Error Middleware**: Register a terminal 404 handler and `(err, req, res, next)` error middleware at the bottom of `backend/src/app.js` so unhandled errors and CORS rejections (`app.js:40`) return the standard JSON envelope (`{ success: false, message, error, meta }`) instead of HTML stack traces.
2. **No Internal Error Leakage**: Never interpolate raw `error.message` into HTTP 500 responses (known violations: `stockController.js:789, 824, 1287`). Log full diagnostics server-side; return safe client messages for 5xx errors and typed `AppError` messages for 4xx errors.
3. **Environment Parity**: Keep `backend/.env.example` strictly aligned with keys read in code (`app.js` currently reads `FRONTEND_URL` and `CORS_ORIGINS`, while `.env.example` declares `CORS_ORIGIN`).

## 3. Incremental Refactoring Protocol for Backend God Files

Three core files currently exceed safe cohesion limits and MUST NOT grow further:
- `backend/src/services/cmsLearningService.js` (~2,102 lines — mixes 5 domains).
- `backend/src/controllers/stockController.js` (~1,290 lines — 25 direct `prisma.*` calls, Python subprocess, Yahoo `fetch()`, and comparison math).
- `backend/src/services/marketDataService.js` (~1,165 lines) & `backend/src/utils/structuredContentEngine.js` (~1,027 lines).

**Strangler Fig Extraction Rule**: When modifying any function inside these files, extract the touched vertical slice into a cohesive domain module (e.g., `stockScreenerService.js`, `stockComparisonService.js`, `financialHistoryService.js`, `cmsCourseService.js`, `quizEvaluationService.js`, `aiTutorService.js`) while re-exporting or delegating from the original entry point to preserve 100% API compatibility. Never perform a big-bang rewrite.

## 4. Market Data Resilience & Financial Math Discipline

- **Mandatory Timeouts on External Calls**: Every `fetch()` to Yahoo Finance (`marketDataService.js`, `stockController.js:904`, `updateDailyPrices.js`), TradingView (`idx80SyncService.js:146`), RSS feeds (`newsService.js:225`), and Gemini (`newsService.js:93`) MUST set `signal: AbortSignal.timeout(ms)` (e.g., 5s-10s) and degrade gracefully to PostgreSQL `api_cache` when upstream fails.
- **Authoritative Server-Side Financial Math**: All lot calculations (`LOT_SIZE = 100`), virtual trading balances, weighted average buy price, realized/unrealized P/L, Portfolio Health Score (ROI, volatility with `n >= 2` guard), and DCA Realistic Lot rollover MUST run server-side with explicit rounding rules and zero implicit floating-point drift on monetary totals (store/compute IDR cash in integer Rupiah or fixed decimal scale).
- **Simulation Isolation**: DCA and historical backtesting services MUST remain pure analytical computations that never mutate virtual balances, holdings, or `PortfolioTransaction` records.

## 5. OpenAPI / Swagger Synchronization

- Whenever adding, changing, or deprecating an API route, request body, query parameter, or response shape, update `openApiSpec` in `backend/src/routes/swaggerRoutes.js` in the same change set so `/api/openapi.json` and `/api/docs` reflect implemented reality.
- Ensure `/api/stocks/*` and `/api/news/*` routes added or refactored are also accurately documented under matching tags.

## 6. Reference Guides

Read the relevant reference file before implementing or refactoring:
- Express layering, error middleware, and market-data resilience patterns: [express-layering-patterns.md](./references/express-layering-patterns.md)
- Target decomposition map and safe Strangler Fig extraction steps for God files: [refactoring-god-files.md](./references/refactoring-god-files.md)
