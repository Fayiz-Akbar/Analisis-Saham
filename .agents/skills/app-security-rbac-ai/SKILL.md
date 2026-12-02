---
name: app-security-rbac-ai
description: >-
  Enforces Investpedia-specific application security across JWT/RBAC (authMiddleware, adminRoutes),
  resource ownership and IDOR checks, CMS Stored XSS and URL-scheme sanitization, Gemini AI prompt-
  injection and scope guardrails, rate limiting, SSRF-safe external news/RSS fetching, safe Python
  execFile execution, and secret hygiene. Use when implementing or reviewing authentication,
  authorization, CMS content saving/rendering, AI tutor endpoints, external HTTP/RSS scrapers,
  Python script invocations, or Swagger/environment security.
---

# Application Security, RBAC & AI Guardrails (Investpedia)

## 1. Authentication, RBAC & Ownership (IDOR) Enforcement

- **Admin Gate**: Every administrative or write-intensive operational endpoint MUST mount `authenticateToken, verifyAdmin` (`backend/src/middleware/authMiddleware.js`).
  - Verified gap to close: `GET/POST /api/stocks/sync-idx80` in `backend/src/routes/stockRoutes.js:22-23` is currently unauthenticated and triggers external scraping + DB writes. Protect mutation/sync routes with `authenticateToken, verifyAdmin`.
- **Public Registration Lock**: `POST /api/auth/register` (`authController.js:107`) MUST always force `role: "INVESTOR"` and strip client-supplied `role` via Zod.
- **Strict Ownership (Anti-IDOR)**: All user-scoped mutations and private reads (`Watchlist`, `PortfolioTransaction`, `LearningLessonProgress`, `LearningNote`, `QuizAttempt`) MUST scope Prisma queries by `userId: req.user.id` from the verified JWT — never trust a `userId` sent in `req.body` or `req.params`. Follow `updateUserLearningNote` / `deleteUserLearningNote` (`cmsLearningService.js:1620-1645`) as baseline.
- **No Token in URL Query Strings**: Remove/avoid accepting JWTs from `?token=` or `?admin_token=` (`frontend/src/context/AuthContext.jsx:25,47`), which leaks credentials into browser history, `Referer` headers, and reverse-proxy access logs.

## 2. Input Validation & CMS Stored XSS Defense

- **Zod at Every Entry Boundary**: Validate `req.params`, `req.query`, and `req.body` on ALL routes — especially CMS endpoints in `adminController.js:298-390` (currently unvalidated) and ticker/limit params in `stockController.js`.
- **Strict URL-Scheme Sanitization (Anti-XSS)**:
  - `backend/src/utils/structuredContentEngine.js:414,427,437` currently accepts raw `block.url` for `image`, `video`, and `attachment` blocks, and `StructuredLessonRenderer.jsx:774,813` renders `<a href={block.url}>` directly.
  - **Rule**: Validate every link/media URL with `new URL()` and allow ONLY `https:` / `http:` (plus validated `data:image/(png|jpeg|webp|gif);base64,` capped by size for inline images). Reject `javascript:`, `vbscript:`, and `data:text/html`.
  - **HTML Surface Hygiene**: Whenever `LearningContentStudio.jsx` hydrates `contentEditable` via `innerHTML`, sanitize through an explicit allowlist or DOMPurify — never rely solely on regex blocklists (`textSanitizer.js`). Never pass untrusted CMS strings to `dangerouslySetInnerHTML`.

## 3. AI Assistant & LLM Security (`aiRoutes.js`, `cmsLearningService.js`, `newsService.js`)

- **System-Prompt Isolation**: Never concatenate system instructions and untrusted user input (`cleanQuestion` or news `title`) into a single `contents` string (`cmsLearningService.js:1978`, `newsService.js:90`). Pass immutable policy rules via Gemini's dedicated `systemInstruction` field, isolate user text with explicit delimiters, and enforce strict max length (e.g., `<= 1,000` chars).
- **Non-Financial-Advice & Deterministic Quiz Guardrails**:
  - AI Tutor and quiz feedback MUST NEVER emit buy/sell signals, price targets, or alter deterministic quiz scores (`submitModuleQuizForUser`).
  - Do not rely solely on a small regex list (`speculativePattern` in `cmsLearningService.js:1934`) — enforce scope both in `systemInstruction` and in post-output verification/disclaimer attachment.
- **Cost & Abuse Caps**: Require rate limiting on `POST /api/ai/tutor` and cap `maxOutputTokens`, input size, and upstream timeout (`AbortSignal.timeout(8000)`). Prefer requiring authentication or tight IP quotas on LLM endpoints so public callers cannot exhaust `GEMINI_API_KEY`.

## 4. Rate Limiting, SSRF & Safe Python Subprocess Execution

- **Mandatory Rate Limiting**: Install and apply route-tiered rate limits (e.g., `express-rate-limit`): strict on `/api/auth/*` (login/register brute-force), tight on `/api/ai/tutor` and `/api/stocks/:symbol/financial-history` (expensive Gemini/Python work), and moderate on general `/api/*`.
- **SSRF Protection (`newsService.js`)**: `extractOgImage(url)` (`newsService.js:168`) fetches URLs parsed from external RSS XML. Enforce `https:` only, validate hostname against an explicit publisher allowlist (CNBC Indonesia, Detik, Kontan, Bisnis, etc.), reject private/loopback/link-local IP ranges (`127.0.0.0/8`, `10.0.0.0/8`, `169.254.169.254`, `::1`), and disable uncontrolled redirects.
- **Safe Python Invocation (`fetchFinancialHistory.py`)**: Keep `execFile` (NEVER `exec` / shell interpolation), strictly validate `sym` against `/^[A-Z0-9-]{2,10}$/` BEFORE spawning `python` (`stockController.js:567,591`), enforce `timeout` and `maxBuffer`, and avoid leaking raw stderr/error messages to clients.

## 5. Secret Hygiene & Production Endpoint Gating

- **Fail-Closed `JWT_SECRET`**: In production (`NODE_ENV === "production"`), refuse to start if `process.env.JWT_SECRET` is unset or matches the dev fallback string (`authController.js:7`, `authMiddleware.js:13`).
- **Seed & Demo Credential Safety**: `DOKUMENTASI_AKUN_UJI_COBA.md` and `backend/prisma/seed.js` contain dev-only credentials (`admin@email.com` / `password`). Guard `seed.js` to abort immediately when `NODE_ENV === "production"`.
- **Swagger UI Production Safety**: Gate `/api/docs` and `/api/openapi.json` (`swaggerRoutes.js:304-335`) behind `NODE_ENV !== "production"` or admin auth, and avoid unverified third-party CDN scripts (`unpkg.com` without SRI) that conflict with `helmet()` CSP.

## 6. Reference Guides

- RBAC, IDOR, CMS XSS/URL sanitization, and secret/Swagger patterns: [rbac-cms-security.md](./references/rbac-cms-security.md)
- Gemini `systemInstruction`, rate limiting, SSRF allowlist, and safe Python `execFile` patterns: [ai-and-external-fetch-security.md](./references/ai-and-external-fetch-security.md)
