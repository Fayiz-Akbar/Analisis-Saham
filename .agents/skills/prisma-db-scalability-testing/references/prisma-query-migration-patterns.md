# Prisma Query, Indexing, Transaction & Seeding Patterns

Concrete examples tailored to `backend/prisma/schema.prisma`, `backend/prisma/seed.js`, and `backend/src/services/`.

## 1. Selective Projection & Bounded Queries (Preventing Memory Bloat / N+1)

### Forbidden Anti-Pattern (Observed in `cmsLearningService.js:1865` & `stockController.js:73`)

```js
// ANTI-PATTERN: Loads every published lesson including huge contentBlocks & contentChunks JSONB
// into Node.js memory without DB-side pre-filtering or row caps.
const publishedLessons = await prisma.learningLesson.findMany({
  where: { status: "PUBLISHED", module: { isPublished: true } },
  include: { module: { include: { course: true } } },
});
```

### Canonical Good Pattern

```js
// GOOD: Pre-filter in PostgreSQL, project only needed columns, and cap rows
export async function searchPublishedLessonChunks(query, rawLimit = 5) {
  const limit = Math.min(20, Math.max(1, Number(rawLimit) || 5));
  const cleanQuery = String(query || "").trim();

  const where = {
    status: "PUBLISHED",
    module: { isPublished: true },
    ...(cleanQuery
      ? {
          OR: [
            { title: { contains: cleanQuery, mode: "insensitive" } },
            { plainTextContent: { contains: cleanQuery, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  return prisma.learningLesson.findMany({
    where,
    take: 25, // Cap candidate lessons before in-memory chunk ranking
    orderBy: { orderIndex: "asc" },
    select: {
      id: true,
      title: true,
      contentChunks: true,
      module: { select: { id: true, title: true } },
    },
  });
}
```

**Why**: Avoids fetching megabytes of unused `contentBlocks` and unbounded lesson rows on every AI Tutor or search request.

## 2. Atomic Multi-Step Writes with `prisma.$transaction`

### Forbidden Anti-Pattern

```js
// ANTI-PATTERN: Separate queries without transaction allow partial state on failure
// (e.g., virtual balance deducted without recording PortfolioTransaction, or lesson updated without revision).
await prisma.learningLesson.update({ where: { id }, data: nextLessonData });
await prisma.learningLessonRevision.create({ data: revisionData });
await syncModuleFromLessons(moduleId);
```

### Canonical Good Pattern

```js
// GOOD: Wrap coupled writes in an interactive Prisma transaction
export async function saveLessonWithRevision(lessonId, nextLessonData, revisionData) {
  return prisma.$transaction(async (tx) => {
    const updatedLesson = await tx.learningLesson.update({
      where: { id: lessonId },
      data: nextLessonData,
    });

    await tx.learningLessonRevision.create({
      data: {
        ...revisionData,
        lessonId: updatedLesson.id,
        version: updatedLesson.version,
      },
    });

    return updatedLesson;
  });
}
```

**Why**: Guarantees all-or-nothing persistence for CMS revisions, batch reorders, and upcoming virtual trading orders (`BUY`/`SELL` balance + holding + transaction log).

## 3. Recommended Composite Indexes (Additive Migration)

```prisma
// Add to backend/prisma/schema.prisma via a forward-only additive migration:
model PortfolioTransaction {
  // ...existing columns...
  @@index([userId, transactionDate])
  @@index([userId, symbol])
  @@map("portfolio_transactions")
}

model NewsSentiment {
  // ...existing columns...
  @@index([symbol, publishedAt])
  @@map("news_sentiment")
}

model AiAnalysisLog {
  // ...existing columns...
  @@index([userId, createdAt])
  @@map("ai_analysis_logs")
}
```

## 4. Production-Safe Idempotent Seeding (`backend/prisma/seed.js`)

### Forbidden Anti-Pattern (Current `backend/prisma/seed.js:402`)

```js
// ANTI-PATTERN: Runs unconditionally in any environment and overwrites admin@email.com password
const adminPasswordHash = await bcrypt.hash("password", 10);
```

### Canonical Good Pattern

```js
// GOOD: Fail fast in production before seeding dev demo credentials
if (process.env.NODE_ENV === "production") {
  console.error("Refusing to run development seed script in production environment.");
  process.exit(1);
}
```

**Why**: Prevents accidental reset of production administrator credentials to known development passwords.
