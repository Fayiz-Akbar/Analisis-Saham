# Express Layering, Error Handling & Market-Data Resilience Patterns

Reference examples tailored to `backend/src/` (Node.js ESM, Express 4, Zod 3, Prisma 5).

## 1. Thin Controller + Zod Validator + Domain Service

### Forbidden Anti-Pattern (Observed in `backend/src/controllers/stockController.js`)

```js
// ANTI-PATTERN: Controller performs direct Prisma queries, unvalidated query coercion,
// external fetch without timeout, and leaks raw error.message in HTTP 500.
export const getAllStocks = async (req, res) => {
  try {
    const { limit = 80 } = req.query;
    // Unbounded limit: ?limit=999999 or ?limit=abc causes DoS or Prisma runtime error
    const stocks = await prisma.stock.findMany({
      take: Number(limit),
      include: { dailyPrice: true, fundamentals: true },
    });
    return sendSuccess(res, 200, "OK", stocks);
  } catch (error) {
    // Leaks internal database/runtime error details to clients
    return sendError(res, 500, `Failed: ${error.message}`);
  }
};
```

### Canonical Good Pattern

```js
// backend/src/validators/stockValidators.js
import { z } from "zod";

export const tickerParamSchema = z.object({
  symbol: z
    .string()
    .trim()
    .toUpperCase()
    .transform((s) => s.replace(/\.JK$/i, ""))
    .refine((s) => /^[A-Z0-9-]{2,10}$/.test(s), "Invalid IDX ticker format"),
});

export const stockListQuerySchema = z.object({
  sector: z.string().trim().max(100).optional(),
  limit: z.coerce.number().int().min(1).max(200).default(80),
  isIdx80: z.enum(["true", "false"]).optional(),
  includeAll: z.enum(["true", "false"]).optional(),
});

// backend/src/controllers/stockController.js
import { ValidationError, formatZodIssues } from "../utils/appError.js";
import { stockListQuerySchema } from "../validators/stockValidators.js";
import * as stockCatalogService from "../services/stockCatalogService.js";
import { sendSuccess } from "../utils/response.js";

export const getAllStocks = async (req, res, next) => {
  try {
    const parsed = stockListQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      throw new ValidationError("Invalid stock query parameters.", formatZodIssues(parsed.error));
    }

    const stocks = await stockCatalogService.listStocks(parsed.data);
    return sendSuccess(res, 200, "Stock catalog loaded.", stocks);
  } catch (error) {
    return next(error); // Handled centrally by Express error middleware
  }
};
```

**Why**: Separates HTTP boundary validation from Prisma query composition, enforces strict `limit` bounds, keeps services unit-testable without Express mocks, and routes all failures through one error middleware.

## 2. Centralized Express Error & 404 Middleware (`backend/src/app.js`)

### Forbidden Anti-Pattern (Current `backend/src/app.js`)

```js
// ANTI-PATTERN: No 404 JSON fallback and no terminal (err, req, res, next) handler.
// CORS errors (callback(new Error(...))) and uncaught errors return Express default HTML.
app.use("/api/news", newsRoutes);
export default app;
```

### Canonical Good Pattern

```js
// backend/src/middleware/errorHandler.js
import { AppError } from "../utils/appError.js";
import { sendError } from "../utils/response.js";

export const notFoundHandler = (req, res) => {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`, {
    code: "NOT_FOUND",
  });
};

export const globalErrorHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, {
      code: err.code,
      ...(err.details ? { details: err.details } : {}),
    });
  }

  if (err?.message?.includes("CORS")) {
    return sendError(res, 403, "Origin not permitted by CORS policy.", {
      code: "CORS_FORBIDDEN",
    });
  }

  console.error("[Unhandled API Error]:", err);
  return sendError(res, 500, "Internal server error.", {
    code: "INTERNAL_SERVER_ERROR",
  });
};
```

**Why**: Guarantees every response across `/api/*` matches the `response.js` JSON contract and prevents stack trace or internal DB error disclosure.

## 3. Resilient External Fetch with Timeout & Cache Fallback

### Forbidden Anti-Pattern (Observed in `marketDataService.js:171`, `idx80SyncService.js:146`, `stockController.js:904`)

```js
// ANTI-PATTERN: No timeout (hangs Express worker indefinitely if upstream stalls)
// and no fallback to stale api_cache row when Yahoo Finance returns 429/503.
const resp = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
if (!resp.ok) throw new Error(`Upstream HTTP ${resp.status}`);
```

### Canonical Good Pattern

```js
// backend/src/utils/httpFetch.js
export async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 8000) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    const err = new Error(`Upstream HTTP ${response.status}`);
    err.status = response.status;
    throw err;
  }
  return response.json();
}

// Service cache-aside pattern with stale-on-error fallback:
// 1. Read api_cache row by endpointKey.
// 2. If row exists and expiresAt > now -> return cached payload.
// 3. Otherwise call fetchJsonWithTimeout(..., 8000).
// 4. On network/timeout error -> if stale row exists, return { ...stale, staleFallback: true };
//    otherwise throw typed AppError(502, "Market data provider unavailable", "UPSTREAM_UNAVAILABLE").
```

**Why**: Protects Node.js event loop and request latency against hanging upstream providers while preserving availability via PostgreSQL `api_cache`.

## 4. Authoritative Financial Precision (IDR Lot Math)

### Forbidden Anti-Pattern

```js
// ANTI-PATTERN: Unrounded IEEE-754 floats accumulate cent drift across 24-36 DCA months
let remainingCash = monthlyBudget + prevCash;
const lots = Math.floor(remainingCash / (price * 100));
const cost = lots * price * 100;
remainingCash = remainingCash - cost; // Drift if price or budget has decimals
```

### Canonical Good Pattern

```js
// Compute IDX Rupiah totals in integer IDR (1 lot = 100 shares, IDX prices are whole IDR ticks)
export const IDX_LOT_SIZE = 100;

export function calculateLotOrder(availableCashIdr, pricePerShareIdr) {
  const cash = Math.trunc(Number(availableCashIdr));
  const price = Math.round(Number(pricePerShareIdr));
  if (!Number.isSafeInteger(cash) || cash < 0 || !Number.isSafeInteger(price) || price <= 0) {
    throw new ValidationError("Invalid cash or share price for lot calculation.");
  }

  const lotCost = price * IDX_LOT_SIZE;
  const lotsPurchased = Math.floor(cash / lotCost);
  const totalCost = lotsPurchased * lotCost;
  const remainingCash = cash - totalCost;

  return {
    lotsPurchased,
    sharesPurchased: lotsPurchased * IDX_LOT_SIZE,
    lotCost,
    totalCost,
    remainingCash,
  };
}
```

**Why**: Eliminates floating-point accumulation errors in Realistic Lot DCA rollovers and virtual cash balance deductions.
