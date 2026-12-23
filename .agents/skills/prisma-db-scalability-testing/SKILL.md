---
name: prisma-db-scalability-testing
description: >-
  Enforces Prisma PostgreSQL schema safety, additive migrations, composite indexing for stock and
  user queries, N+1 prevention, mandatory pagination, transactional integrity for financial and CMS
  writes, production-safe idempotent seeding, and domain test contracts in backend/prisma/ and test
  suites. Use when modifying schema.prisma, creating migrations or seed scripts, optimizing Prisma
  queries, implementing DCA/portfolio/quiz persistence, or introducing automated test harnesses.
---

# Prisma Database Scalability & Domain Testing Standards (Investpedia)

## 1. Schema Design & Zero-Downtime Migration Safety (`backend/prisma/schema.prisma`)

- **Immutable Migration History**: Never edit already-applied SQL files under `backend/prisma/migrations/`. Always create additive, forward-only migrations via `npm run prisma:migrate --prefix backend` and validate with `npx --prefix backend prisma validate`.
- **Expand-Contract for Breaking Changes**: When renaming/dropping columns or changing types, ship an additive column first, backfill data, switch application reads/writes, and only remove the old column in a later migration.
- **Financial Column Precision**: Always store monetary values, ratios, and percentages using `@db.Decimal(...)` (never `Float`) and share volumes using `BigInt` (`StockDailyPrice.volume`). Always serialize `BigInt` explicitly (`toString()` or safe integer conversion) before JSON responses.
- **Relational Integrity & Cascading**:
  - User-owned ephemeral records (`Watchlist`, `LearningProgress`, `LearningLessonProgress`, `LearningNote`, `QuizAttempt`) use `onDelete: Cascade`.
  - Financial audit references (`PortfolioTransaction.stock`) preserve `onDelete: Restrict` so delisted stocks never silently destroy user transaction history.
  - Keep `LearningModule` and `LearningLesson` synchronized inside `prisma.$transaction` whenever mirrored fields (`contentBody`, `contentBlocks`, `contentChunks`, `status`) change.

## 2. Indexing, N+1 Prevention & Mandatory Pagination

- **Composite Indexes Matching Real Access Patterns** (add in next schema migration when touching these models):
  - `PortfolioTransaction`: add `@@index([userId, transactionDate])` and `@@index([userId, symbol])` for chronological history & weighted-average cost queries.
  - `NewsSentiment`: add `@@index([symbol, publishedAt])` for per-ticker latest news (`WHERE symbol = ? ORDER BY published_at DESC`).
  - `AiAnalysisLog`: add `@@index([userId, createdAt])` for per-user audit history and quota checks.
- **Explicit Field Projection (`select` / narrow `include`)**: Never fetch large JSONB (`contentBlocks`, `contentChunks`, `groundedContext`, `responseData`) or `passwordHash` in list endpoints. Use `select` to return only fields needed by the view.
- **No Unbounded List Queries**: Every list endpoint (`getAllStocks`, `listModules`, `getAdminCmsTree`, `searchLlmKnowledgeChunks`, `portfolio/history`, `quizAttempts`) MUST enforce bounded `take` (e.g., `min: 1, max: 100` or `200` for IDX80 catalog) and return pagination metadata (`page`, `limit`, `total`, `totalPages`) via `sendSuccess(..., { pagination })`.
  - Known scalability bottleneck to address when modifying RAG search: `searchLlmKnowledgeChunks` (`cmsLearningService.js:1865`) loads all published lessons + `contentChunks` JSONB into Node memory on every query; filter by `plainTextContent` (`contains`, `mode: "insensitive"`) or PostgreSQL full-text search before ranking chunks.

## 3. Transactional Integrity & Production-Safe Seeding

- **Atomic Multi-Step Writes**: Wrap all virtual buy/sell trades (balance deduction + holding update + `PortfolioTransaction` insert), CMS lesson saves + revision snapshots + module sync, and batch reorders (`reorderCmsItems`) inside `prisma.$transaction(async (tx) => { ... })`.
- **Production Seed Guard**: `backend/prisma/seed.js` MUST remain 100% idempotent (`upsert`) and MUST abort if `process.env.NODE_ENV === "production"` so dev demo passwords (`admin@email.com` / `password`) can never overwrite production admin accounts.
- **Query Logging Discipline**: Keep `backend/src/lib/prisma.js` query logging disabled in production (`["error"]` only) to prevent PII/token leakage and I/O overhead.

## 4. Scalable Domain Testing & Deterministic Quality Gates

Because this repository currently has **0 automated test files**, introduce tests incrementally using Node's built-in test runner (`node --test`) for backend and Vitest for frontend whenever implementing or modifying critical logic:
- **Mandatory Unit Test Targets**:
  1. **DCA Realistic Lot Engine**: low-budget rollover across multiple months, non-trading-day next-bar resolution, zero mutation of virtual cash balance.
  2. **Portfolio Health Score (PHS)**: ROI formula, sample volatility `s`, strict `n < 2` insufficient-data guard (`phsScore === null`).
  3. **Quiz Determinism & LLM Fallback**: score matches `correctKey` 100% identically whether Gemini succeeds, times out, or throws.
  4. **Sanitizers & URL Guards**: XSS payloads and `javascript:` URIs stripped in `textSanitizer.js` and `structuredContentEngine.js`.
- **Mandatory Integration Test Targets**: RBAC matrix (`401` unauthenticated, `403` `INVESTOR` on `/api/admin/*`, `200` `ADMIN`), IDOR cross-user isolation on notes/portfolio/watchlist, and `POST /api/auth/register` ignoring client `role: "ADMIN"`.
- **Deterministic Gates**: Prefer automated checks (`npx --prefix backend prisma validate`, `npm run lint --prefix frontend`, `npm run build --prefix frontend`, `node --test`, plus CI `gitleaks` & `semgrep`) over manual inspection.

## 5. Reference Guides

- Prisma indexing, pagination, N+1 prevention, transactions, and prod-safe seeding examples: [prisma-query-migration-patterns.md](./references/prisma-query-migration-patterns.md)
- Domain test contracts and deterministic verification roadmap: [testing-verification-strategy.md](./references/testing-verification-strategy.md)
