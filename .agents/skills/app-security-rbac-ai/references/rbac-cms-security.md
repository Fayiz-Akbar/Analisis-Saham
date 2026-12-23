# RBAC, Ownership (IDOR), CMS XSS & Secret Hygiene Patterns

Concrete examples grounded in `backend/src/` and `frontend/src/components/`.

## 1. Strict URL-Scheme Sanitization for CMS Blocks & Renderers

### Forbidden Anti-Pattern (Observed in `structuredContentEngine.js:414,427,437` & `StructuredLessonRenderer.jsx:774,813`)

```js
// ANTI-PATTERN: Raw URL stored and rendered directly into <a href={block.url}>
// An attacker or compromised paste can inject "javascript:alert(document.cookie)"
case "attachment":
  return { id, type: "attachment", url: String(block.url || "").trim() };
```

### Canonical Good Pattern

```js
// backend/src/utils/urlSanitizer.js (and mirror in frontend renderer)
const ALLOWED_HTTP_PROTOCOLS = new Set(["http:", "https:"]);
const SAFE_DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function sanitizeExternalUrl(rawUrl, { allowDataImage = false } = {}) {
  const trimmed = String(rawUrl || "").trim();
  if (!trimmed) return "";

  if (allowDataImage && SAFE_DATA_IMAGE_RE.test(trimmed)) {
    return trimmed.length <= 3_500_000 ? trimmed : "";
  }

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_HTTP_PROTOCOLS.has(parsed.protocol)) {
      return "";
    }
    return parsed.toString();
  } catch {
    return "";
  }
}

// In structuredContentEngine.js:
// image      -> sanitizeExternalUrl(block.url, { allowDataImage: true })
// video      -> sanitizeExternalUrl(block.url)
// attachment -> sanitizeExternalUrl(block.url)
```

**Why**: Eliminates Stored XSS via `javascript:`, `vbscript:`, or `data:text/html` URIs across both backend persistence and frontend `<a href>` / `<img src>` rendering.

## 2. Fail-Closed `JWT_SECRET` & Production-Safe Admin/Operational Routes

### Forbidden Anti-Pattern (Observed in `authController.js:7`, `authMiddleware.js:13`, `stockRoutes.js:22-23`)

```js
// ANTI-PATTERN 1: Silent fallback to known public dev secret in production
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_fayiz_investment_analyzer_2026_skripsi";

// ANTI-PATTERN 2: Operational DB-mutating sync endpoint exposed publicly
router.post("/sync-idx80", syncIdx80Endpoint);
```

### Canonical Good Pattern

```js
// backend/src/config/security.js
const DEV_FALLBACK_SECRET = "dev_secret_fayiz_investment_analyzer_2026_skripsi";

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === "production") {
    if (!secret || secret === DEV_FALLBACK_SECRET || secret.length < 32) {
      throw new Error("FATAL: Production requires a strong JWT_SECRET (>= 32 chars).");
    }
    return secret;
  }
  return secret || DEV_FALLBACK_SECRET;
}

// backend/src/routes/stockRoutes.js
import { authenticateToken, verifyAdmin } from "../middleware/authMiddleware.js";
router.post("/sync-idx80", authenticateToken, verifyAdmin, syncIdx80Endpoint);
```

**Why**: Prevents forged admin JWTs in production and stops unauthenticated clients from triggering bulk external scraping and database writes.

## 3. Ownership (Anti-IDOR) Pattern for User Resources

### Forbidden Anti-Pattern

```js
// ANTI-PATTERN: Trusts userId from req.body or updates record by id without checking owner
export const deletePortfolioTx = async (req, res) => {
  await prisma.portfolioTransaction.delete({ where: { id: req.params.id } });
  return sendSuccess(res, 200, "Deleted");
};
```

### Canonical Good Pattern

```js
// GOOD: Always bind ownership to verified req.user.id inside the query/service
export async function deleteUserTransaction(authenticatedUserId, transactionId) {
  const existing = await prisma.portfolioTransaction.findFirst({
    where: { id: transactionId, userId: authenticatedUserId },
    select: { id: true },
  });
  if (!existing) {
    throw new NotFoundError("Transaction not found.");
  }
  return prisma.portfolioTransaction.delete({ where: { id: existing.id } });
}
```

**Why**: Prevents cross-user data modification/enumeration (returns uniform `404` whether the record does not exist or belongs to another investor).
