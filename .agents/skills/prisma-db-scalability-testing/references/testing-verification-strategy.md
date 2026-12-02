# Domain Testing & Deterministic Verification Strategy (Investpedia)

This repository currently has **0 automated test files**. Add lightweight, zero-bloat tests alongside features using Node's native test runner (`node --test`) in `backend/` and Vitest in `frontend/`.

## 1. Backend Unit Test Contract (`node --test`)

Add `"test": "node --test \"src/**/*.test.js\""` to `backend/package.json` when introducing the first backend test file.

### Canonical Unit Test Example: DCA Realistic Lot & Sanitizer Contracts

```js
// backend/src/utils/textSanitizer.test.js
import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeText, slugify } from "./textSanitizer.js";

test("sanitizeText preserves financial inequalities while stripping script tags and js URIs", () => {
  const input = 'PER < 15x and ROE > 15% <script>alert(1)</script> javascript:void(0)';
  const out = sanitizeText(input);
  assert.match(out, /PER < 15x and ROE > 15%/);
  assert.doesNotMatch(out, /<script|alert\(|javascript:/i);
});

test("slugify normalizes Indonesian titles with ampersands and accents", () => {
  assert.equal(slugify("Return on Equity (ROE) & Profitabilitas"), "return-on-equity-roe-dan-profitabilitas");
});
```

## 2. Priority Domain Test Matrix

| Domain | Test Type | Mandatory Edge Cases to Cover |
| :--- | :--- | :--- |
| **RBAC & Auth** | Integration | `POST /api/auth/register` with `role: "ADMIN"` still creates `INVESTOR`; `GET /api/admin/modules` returns `401` (no token), `403` (`INVESTOR`), `200` (`ADMIN`); expired JWT returns `401`. |
| **Ownership (IDOR)** | Integration | Investor B cannot `PUT`/`DELETE` Investor A's `LearningNote`, `Watchlist`, or `PortfolioTransaction` (must return `404`/`403`). |
| **Quiz Determinism** | Unit + Integration | Score `(correct / total) * 100` is identical when Gemini succeeds vs times out; `GET /api/learning/modules/:id/quiz` never exposes `correctKey`. |
| **DCA Realistic Lot** | Unit | Low budget (`Rp100.000/mo` vs `Rp800.000/lot`) rolls over cash for 7 months and buys 1 lot on month 8 with `remainingCash === 0`; holiday dates resolve to next trading day; virtual portfolio balance remains untouched. |
| **Portfolio Health Score** | Unit | `n < 2` periodic snapshots returns `status: "DATA_INSUFFICIENT"` and `phsScore: null`; `n >= 2` produces deterministic ROI and sample standard deviation `s`. |
| **CMS XSS / URLs** | Unit | `javascript:alert(1)` and `data:text/html` rejected on `image`/`video`/`attachment` block URLs; safe `https://` preserved. |

## 3. Deterministic Quality & Security Gates

Delegate syntax, formatting, schema integrity, and secret detection to deterministic CLI tools rather than prose rules:

| Gate | Command (Current or Recommended) | Status in Repo |
| :--- | :--- | :--- |
| Prisma schema validation | `npx --prefix backend prisma validate` | Available now |
| Backend syntax check | `node -c backend/src/app.js` | Available now |
| Frontend lint (`oxlint`) | `npm run lint --prefix frontend` | Available now (`frontend/.oxlintrc.json`) |
| Frontend production build | `npm run build --prefix frontend` | Available now |
| Backend unit tests | `node --test "backend/src/**/*.test.js"` | Add when writing first test |
| Secret scanning | `gitleaks detect --source .` | Recommended CI gate |
| Static security analysis | `semgrep --config auto backend/src frontend/src` | Recommended CI gate |
| Frontend TS check (if `.tsx` kept) | `npx --prefix frontend tsc --noEmit` | Requires adding `frontend/tsconfig.json` |
