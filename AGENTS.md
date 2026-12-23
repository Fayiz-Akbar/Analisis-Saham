# AGENTS.md — Investpedia (`Analisis-Saham`) Workspace Governance

This repository implements **Investpedia**, a web-based Indonesian stock market (IDX / IDX80) fundamental analysis, investment learning CMS, AI tutor, and simulation platform.

## 1. Repository Architecture Map

| Directory | Stack & Runtime | Primary Responsibility |
| :--- | :--- | :--- |
| `backend/` | Node.js ESM (`"type": "module"`), Express 4, Prisma 5, PostgreSQL 17, Zod 3, Python (`yfinance`) | REST API (`/api/auth`, `/api/admin`, `/api/learning`, `/api/ai`, `/api/stocks`, `/api/news`, `/api/docs`), JWT/RBAC, market-data caching (`api_cache`), and structured CMS/RAG engine. |
| `frontend/` | React 19, Vite 8, Tailwind CSS 4, `lightweight-charts`, `recharts`, Radix UI, `@tanstack/react-table`, `oxlint` | SPA for Landing, IDX80 Dashboard, Stock Detail, Screener, Multi-Stock Comparison, Watchlist, Learning Center, and Admin CMS Portal. |
| `context/` | Markdown specs & ADRs | Architecture docs (`01-project/`), conventions (`02-development/`), management logs (`03-management/`), setup (`04-setup/`), and module specs (`05-modules/`). |
| `.agents/skills/` | Antigravity project-local skills | Modular domain standards loaded on demand alongside active global skills. |

## 2. Source-of-Truth Hierarchy

Resolve conflicting information in this strict order:
1. **Actual Source Code & Schema** (`backend/src/`, `backend/prisma/schema.prisma`, `frontend/src/`). Note: `context/PROJECT_STATE.md` lags behind implemented features (Screener, Comparison, Landing, Admin CMS Studio already exist in code); always verify against code.
2. **Structured Project Context** (`context/01-project/architecture.md`, `context/02-development/conventions.md`, `context/05-modules/*.md`, and `design.md`).
3. **Legacy Root Documents** (`prd-investment-analyzer-v1.1.md`, `Project-Knowledge Base with AI Context.md`, `design-id-tradingview-com.md`, `STITCH_PROTOTYPE_EDUKASI_SIMULASI.md`) — historical design context only; never assume documented features exist without checking code.

## 3. Verified Workspace Commands

Run from repository root (`c:\laragon\www\Analisis-Saham`). On Windows PowerShell 5.1, chain commands with `;` rather than `&&`.

| Purpose | Command |
| :--- | :--- |
| Backend dev server (port 5000) | `npm run dev --prefix backend` |
| Frontend dev server (port 5173) | `npm run dev --prefix frontend` |
| Frontend production build | `npm run build --prefix frontend` |
| Frontend lint (`oxlint`) | `npm run lint --prefix frontend` |
| Backend syntax check | `node -c backend/src/app.js` (or modified backend `.js` files) |
| Prisma schema validation | `npx --prefix backend prisma validate` |
| Prisma client regeneration | `npm run prisma:generate --prefix backend` |
| Prisma dev migration | `npm run prisma:migrate --prefix backend` |
| Local dev database seed | `npm run prisma:seed --prefix backend` |

**Deterministic Tooling Status**: Automated test runners, backend linting, TypeScript type-checking (`tsconfig.json`), `gitleaks`, and `semgrep` are not yet configured in CI. Delegate syntax/style checks to deterministic tools rather than prose instructions, and introduce automated gates incrementally via the testing skill.

## 4. Non-Negotiable Workspace Guardrails

- **No Secret Leakage**: Never commit `.env` files, API keys, or production credentials. Never log `Authorization` headers, JWTs, or password hashes. Production must enforce a non-default `JWT_SECRET`.
- **No Destructive Database Actions**: Never run `prisma migrate reset`, `prisma db push --force-reset`, or `seed.js` against staging/production databases. Never edit already-applied SQL files in `backend/prisma/migrations/`.
- **No Dead-File Edits**: Do not modify deprecated duplicate frontend files (`components/AppHeader.jsx`, `components/TradingViewChart.jsx`, `components/views/DashboardView.jsx`, `components/StockDetailCard.jsx`, `components/admin/AdminModuleManagement.jsx`, `components/ui/crypto-dashboard.tsx`, `pages/Admin*.jsx`). Check active imports in `frontend/src/App.jsx` first.
- **Centralized Frontend API Client**: Never add hardcoded `http://localhost:5000` `fetch()` calls in frontend code. Use `frontend/src/services/apiClient.js` (`VITE_API_BASE_URL`).
- **Financial & Educational Integrity**: Server-side calculations are authoritative for virtual trading, portfolio P/L, DCA, and quiz scoring. AI Tutor and quiz feedback must never act as buy/sell financial advice or alter deterministic quiz scores.
- **Verification Discipline**: Run relevant build, lint, syntax, and schema validation commands after edits and report exact command results.

## 5. Project-Local Skills Routing

Activate the matching skill under `.agents/skills/` whenever a task enters its domain:

| Skill | Trigger Domain |
| :--- | :--- |
| `backend-architecture-quality` | Express ESM routes, Zod validators, thin controllers, domain services, OpenAPI sync (`swaggerRoutes.js`), market-data resilience, financial calculations, and splitting backend God files. |
| `frontend-react-architecture` | React/Vite component decomposition, custom data hooks via `apiClient.js`, dead-component cleanup, `.jsx`/`.tsx` policy, chart/table render performance, and Investpedia palette tokens. |
| `app-security-rbac-ai` | JWT/RBAC (`authMiddleware.js`, `adminRoutes.js`), IDOR ownership checks, CMS XSS and URL sanitization, Gemini prompt-injection/scope guardrails, rate limiting, SSRF, safe Python `execFile`, and secret hygiene. |
| `prisma-db-scalability-testing` | `schema.prisma` design, additive migrations, composite indexes, N+1/pagination discipline, `$transaction` integrity, `Decimal` precision, prod-safe `seed.js`, and domain unit/integration tests. |
