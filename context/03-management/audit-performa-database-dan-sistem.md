# Audit Menyeluruh Performa Database, Query & Sistem Investpedia (`Analisis-Saham`)

> **Status Dokumen:** Audit Statis Pra-Eksekusi (Read-Only — Tanpa Perubahan & Tanpa Eksekusi Kode)  
> **Tanggal Audit:** 30 Desember 2026  
> **Cakupan:** Skema Prisma & 7 Migrasi SQL PostgreSQL 17, Seluruh Backend Express ESM (`routes`, `middleware`, `controllers`, `services`, `scripts/fetchFinancialHistory.py`), Konfigurasi Infrastruktur (`render.yaml`, `Dockerfile`, `.env.example`), serta Seluruh Frontend React/Vite Aktif (`App.jsx`, `context/`, `hooks/`, `components/`, `services/apiClient.js`, `lib/loadingBus.js`).

---

## 1. Ringkasan Eksekutif: Mengapa Sistem Terasa Sangat Lambat?

Berdasarkan pemeriksaan statis menyeluruh terhadap seluruh lapisan sistem, kelambatan Investpedia **bukan disebabkan oleh satu query lambat tunggal**, melainkan efek berlipat (*compounding latency*) dari **4 akar masalah sistemik**:

1. **Amplifikasi Request & Waterfall End-to-End (Frontend → Backend → External APIs):** Membuka satu halaman (misalnya Detail Saham `/saham/BBCA` atau Dashboard `/dashboard`) memicu rangkaian 6–10+ request berjenjang yang saling menunggu, duplikat, dan memanggil komponen *below-the-fold* (seperti Komparasi Peer & Berita) secara langsung saat halaman baru dibuka.
2. **Eksekusi Sinkron & Serial di Jalur HTTP Tanpa *Singleflight* (Thundering Herd):** Banyak operasi super berat berjalan **sinkron menunggu di dalam request HTTP user**, termasuk:
   - Klasifikasi sentimen berita ke Gemini AI **1 per 1 secara serial** tanpa cache (`useCache: false`, hingga 24–33 call berurutan dalam satu request).
   - Pemanggilan **80 HTTP request live ke Yahoo Finance** secara sinkron pada `getTickerTape()` dan `getIdx80SectorRotationByPeriod()`.
   - Spawning proses **Python + `pandas` + `yfinance` + Google Translate** di jalur request utama tanpa *in-flight deduplication* di `stockController.js`.
3. **Bloat & Inefisiensi Database PostgreSQL / Prisma:**
   - **Bug fatal di `MarketDataService.fetchYahooChart()`**: setiap panggilan dengan `interval="1d"` (termasuk `getStockQuote` yang hanya minta `"5d"`) menimpa `queryRange` menjadi `"max"`, sehingga mengunduh & menyimpan **20+ tahun candle harian (~5.000+ baris)** berulang kali sebagai 4 salinan JSONB multi-MB berbeda per emiten di tabel `api_cache` — dan **tidak pernah ada penghapusan cache kedaluwarsa**.
   - **Schema-vs-Migration Drift**: sejumlah indeks dan foreign key penting CMS (`learning_notes`, `learning_lesson_progress`, `learning_lesson_revisions`, `learning_modules.course_id`) ada di `schema.prisma`, tetapi **tidak ada di file SQL migrasi** (`20261103185000_cms_structured_learning_hierarchy/migration.sql`).
   - **Full Table Scan & N+1 Berulang**: pencarian berita emiten menjalankan 7–9 kondisi `ILIKE '%keyword%'` pada kolom `title` & `description` tanpa indeks trigram, diikuti loop N+1 `findFirst({ where: { title } })` pada kolom `title` yang tidak terindeks.
   - **Over-fetching JSONB raksasa** (`contentBlocks`, `contentChunks`, `plainTextContent`) di endpoint list/admin/RAG serta query logging sinkron Prisma di development (`log: ["query", ...]`).
4. **Keterbatasan Resource Produksi (`render.yaml` Free Tier):** Container Docker 512 MB RAM / 0.1 vCPU dengan *spin-down* 15 menit harus menjalankan cold-start migrasi, `syncIdx80Constituents()` (160 upsert serial), `ensureCmsHierarchyInitialized()` (~100–150+ query serial tanpa lock), dan beberapa proses Python `pandas` sekaligus (~80–150 MB RAM/proses).

### Peta Kesehatan Performa per Lapisan

| Lapisan Sistem | Status | Penilaian Singkat |
| :--- | :---: | :--- |
| **PostgreSQL Schema, Indexes & Migrations** | 🔴 Kritis | Ada *migration drift* (indeks CMS hilang di SQL), indeks `news_sentiment` kurang untuk `ILIKE`/`title`, `api_cache` bloat tanpa TTL cleanup, beberapa indeks redundan. |
| **Prisma Queries & Connection Pool** | 🔴 Kritis | N+1 di `newsService`, `idx80SyncService`, `curriculumSeedService`; burst 70 `upsert` paralel berisiko *pool exhaustion*; over-fetching JSONB berat; `user.findUnique` di setiap request auth. |
| **Caching & External Market/News APIs** | 🔴 Kritis | Bug `range="max"` pada `fetchYahooChart`; 24–33 call Gemini serial; 80 Yahoo fetch live sinkron tanpa singleflight; sebagian `fetch()` tanpa timeout. |
| **Python Subprocess & AI Pipeline** | 🔴 Kritis | Cold start Python+`pandas` di HTTP path; dead call `ticker.cashflow`; 3x `ticker.info`; Google Translate sinkron; `aiFinancialAssistantService` bisa memicu full market/news rebuild. |
| **Frontend Fetch & Render Patterns** | 🟠 Tinggi | Waterfall 3 tahap di Stock Detail; duplikat `getTickerTape` & bypass cache `fetchIdx80Catalog` di 6 halaman; fan-out N request di Admin Quiz & Watchlist; 80 kartu SVG filter blur. |
| **Deployment & Runtime (`Render` / Dev)** | 🟠 Tinggi | Prisma `log: ["query"]` sinkron di dev; cold-start storm + tekanan RAM Python di container 512 MB. |

### Ringkasan 10 Bottleneck Paling Berdampak (Diurutkan Berdasarkan Dampak ke User)

| Rank | Kode | Severity | Masalah Utama | Lokasi Bukti Kode | Estimasi Dampak Latensi |
| :---: | :---: | :---: | :--- | :--- | :--- |
| 1 | **BE-01** | P0 | Klasifikasi Gemini **1-per-1 serial (`useCache: false`)** + `extractOgImage` serial + N+1 unindexed `news_sentiment` scan | `backend/src/services/newsService.js:818-829, 1035-1155, 1520-1645` | **10 – 60+ detik** saat cache berita miss |
| 2 | **DB-03** | P0 | Bug `interval="1d"` memaksa `range="max"` → 4x duplikasi JSONB 20+ tahun candle per saham + `api_cache` tidak pernah di-purge | `backend/src/services/marketDataService.js:126-128, 314` | **+1 – 5 detik** network/parse + bloat DB terus tumbuh |
| 3 | **BE-02** | P0 | Subprocess Python (`yfinance`+`pandas`) + dead `ticker.cashflow` + Google Translate sinkron + **tanpa singleflight** di `stockController` | `backend/src/controllers/stockController.js:329-334, 570-687`; `backend/src/scripts/fetchFinancialHistory.py:67, 187, 206` | **4 – 25 detik** per emiten cold (berlipat jika parallel) |
| 4 | **BE-03** | P0 | `getMarketSentimentDashboard` menjalankan **80 Yahoo fetch** (`getIdx80SectorRotationByPeriod`) secara sinkron & **tidak meng-cache hasil parsial** | `backend/src/services/marketSentimentService.js:491-630, 1863-2025` | **15 – 45+ detik** setiap 30 menit (atau setiap request jika parsial) |
| 5 | **FE-01** | P0 | Halaman Detail Saham langsung memicu 3 tahap waterfall + langsung memuat Komparasi Peer (2 Python + 3x berita) & Berita Emiten *below-the-fold* | `frontend/src/App.jsx:608`; `frontend/src/components/stock-detail/StockDetailCard.jsx:125, 860-898`; `StockPeerComparisonSection.jsx:44-88` | **8 – 35 detik** sampai popup loading & semua seksi selesai |
| 6 | **BE-04** | P0 | `getTickerTape()` menembak **80 Yahoo HTTP paralel tanpa timeout, tanpa limit konkurensi, tanpa singleflight** + dipanggil 2x di Dashboard | `backend/src/services/marketDataService.js:380-485`; `frontend/src/components/dashboard/DashboardView.jsx:83`; `App.jsx:889` | **5 – 20 detik** (160 HTTP call jika 2 caller bersamaan) |
| 7 | **DB-01** | P0 | **Migration Drift**: indeks & FK CMS (`learning_notes`, `learning_lesson_progress`, `learning_lesson_revisions`, `learning_modules.course_id`) tidak ada di SQL migrasi | `backend/prisma/migrations/20261103185000_cms_structured_learning_hierarchy/migration.sql` vs `schema.prisma` | Full table scan progresif seiring pertumbuhan user/catatan |
| 8 | **DB-08** | P1 | Cold-start write storm: `ensureCmsHierarchyInitialized()` (~100–150+ query serial, **tanpa in-flight lock**) & `syncIdx80Constituents()` (160 upsert serial) | `backend/src/services/cmsLearningService.js:263-444`; `curriculumSeedService.js:84-400`; `idx80SyncService.js:204-253` | **3 – 15 detik** hang pada request pertama setelah restart/cold-start |
| 9 | **DB-05** | P1 | Prisma `log: ["query"]` sinkron di dev + burst 70 `apiCache.upsert` paralel tanpa batas pool + `DATABASE_URL` tanpa `connection_limit` | `backend/src/lib/prisma.js:8`; `newsService.js:777`; `backend/.env.example:5` | CPU/stdout bottleneck di dev & risiko `P2024` timeout di prod |
| 10 | **DB-06** | P1 | Over-fetching JSONB besar (`contentBlocks`, `contentChunks`, `plainTextContent`) di Admin CMS, RAG Search, Quiz Admin + fan-out 12+ request | `cmsLearningService.js:455, 1376`; `adminContentService.js:184, 628`; `aiTutorService.js:601`; `AdminQuizManagement.jsx:507` | Payload MB berulang & 36+ query DB saat buka Bank Soal |

---

### Visualisasi Alur Request Amplification Saat Ini (Halaman Detail Saham `/saham/BBCA`)

```mermaid
flowchart TD
    U["User Buka /saham/BBCA (subTab='all')"] --> A1["AuthContext: GET /api/auth/me (DB: user.findUnique)"]
    U --> A2["Idx80TickerTapeBar: GET /api/stocks/ticker-tape (80 Yahoo HTTP jika cold)"]
    U --> A3["App.jsx: Promise.all"]
    A1 --> W1["WatchlistContext: GET /api/watchlist (2 DB queries)"]

    A3 --> Q1["GET /api/stocks/BBCA/quote"]
    A3 --> H1["GET /api/stocks/BBCA/history?range=1y"]

    Q1 --> Q1a["Sequential 1: fetchYahooChart('5d','1d') -> BUG range='max' (20+ thn candle)"]
    Q1a --> Q1b["Sequential 2: Python yfinance + pandas + dead cashflow + Google Translate"]

    H1 --> H1a["fetchYahooChart('1y') -> range='max' + 3 DB queries"]

    Q1b --> SDC["StockDetailCard Mount (Stage 2 Waterfall)"]
    SDC --> FH["REDUNDAN: GET /api/stocks/BBCA/financial-history"]
    SDC --> CN["CompanyNewsSection: GET /api/stocks/BBCA/news"]
    SDC --> PC["StockPeerComparisonSection: fetchIdx80Catalog() -> GET /api/stocks?limit=80"]

    CN --> CN1["ILIKE 9 kondisi OR -> Bing RSS -> 24x Gemini SERIAL -> 24x N+1 unindexed DB scan"]
    PC --> CMP["Stage 3: GET /api/stocks/compare?symbols=BBCA,BBRI,BMRI"]
    CMP --> CMP1["3x Yahoo Chart + 2x Python Subprocess (BBRI, BMRI) + 3x CompanyNews (hingga 72x Gemini!)"]
```

---

## 2. Audit Mendalam Database PostgreSQL, Skema Prisma & Migrasi

### DB-01 [P0 — CRITICAL]: Schema-vs-Migration Drift pada Tabel CMS Pembelajaran
- **Bukti Kode:**
  - `backend/prisma/schema.prisma:348-503` mendeklarasikan indeks `@@index([courseId, orderIndex])`, `@@index([status])` pada `LearningModule`; `@@index([difficultyLevel])` pada `LearningLesson`; `@@index([lessonId, version])` pada `LearningLessonRevision`; `@@index([userId, moduleId])`, `@@index([userId, courseId])` pada `LearningLessonProgress`; `@@index([userId, lessonId])` pada `LearningNote`; serta relasi foreign key (`course_id`, `user_id`, `module_id`, `lesson_id`).
  - Namun file migrasi aktual [`20261103185000_cms_structured_learning_hierarchy/migration.sql`](file:///c:/laragon/www/Analisis-Saham/backend/prisma/migrations/20261103185000_cms_structured_learning_hierarchy/migration.sql#L1-L126) **tidak menciptakan satu pun indeks dan FK tersebut** (hanya membuat `learning_courses_slug_key`, `learning_courses_learning_level_order_index_idx`, `learning_courses_status_idx`, `learning_lessons_slug_key`, `learning_lessons_module_id_order_index_idx`, `learning_lessons_status_idx`, dan `uq_user_learning_lesson`).
- **Dampak Performa & Integritas:**
  - Karena `backend/Dockerfile:43` menjalankan `prisma migrate deploy`, environment produksi yang dibangun dari migrasi **tidak memiliki indeks-indeks tersebut**.
  - Query `learning_notes` (`WHERE user_id = ? AND lesson_id = ?` di `userLearningService.js:974`), `learning_lesson_revisions` (`WHERE lesson_id = ? ORDER BY version DESC` di `cmsLearningService.js:609`), `learning_modules` (`WHERE course_id = ? ORDER BY order_index`), dan `learning_lesson_progress` (`WHERE user_id = ? AND module_id = ?`) jatuh ke **Sequential Scan** dan tidak memiliki jaminan integritas referensial cascade di level DB.

### DB-02 [P0 — CRITICAL]: Pencarian `ILIKE '%...%'` Berlapis & N+1 Unindexed `title` Scan di `news_sentiment`
- **Bukti Kode:**
  - `backend/src/services/newsService.js:1180-1206` (`buildCompanyNewsWhere`): menghasilkan query `WHERE (symbol = 'BBCA' OR title ILIKE '%BBCA%' OR title ILIKE '%Bank Central Asia%' OR title ILIKE '%BCA%' OR description ILIKE '%BBCA%' OR description ILIKE '%Bank Central Asia%' OR description ILIKE '%BCA%') AND published_at >= ? ORDER BY published_at DESC`.
  - `backend/src/services/newsService.js:1358, 1520, 1601`: menjalankan `await prisma.newsSentiment.findFirst({ where: { title: item.title } })` di dalam loop `for` (hingga 24–84 kali per sinkronisasi), padahal **kolom `news_sentiment.title` tidak memiliki indeks sama sekali**.
  - `backend/src/services/newsService.js:1608`: menjalankan `await prisma.stock.findUnique({ where: { symbol: sym } })` secara N+1 di dalam loop artikel berita umum.
  - `backend/src/controllers/stockController.js:38-42, 204-207`: menggunakan `{ contains: query, mode: "insensitive" }` (`ILIKE '%q%'`) pada `stocks.symbol` dan `stocks.company_name` tanpa indeks trigram (`pg_trgm`).
- **Dampak Performa:**
  - PostgreSQL **tidak dapat memakai B-Tree index** untuk `ILIKE '%kata%'` (leading wildcard). Ditambah 7–9 cabang `OR` pada kolom `description` bertipe `TEXT`, PostgreSQL dipaksa melakukan **Full Sequential Scan** seluruh tabel `news_sentiment` setiap kali berita emiten dibuka atau dibandingkan.
  - Di dalam loop deduplikasi berita (`findFirst` by `title`), 1 kali sync menghasilkan puluhan Full Sequential Scan berurutan.

### DB-03 [P0 — CRITICAL]: Bug `range="max"` pada `fetchYahooChart()` & Bloat Permanen `api_cache` (TOAST + WAL Amplification)
- **Bukti Kode:**
  - [`backend/src/services/marketDataService.js:102-151`](file:///c:/laragon/www/Analisis-Saham/backend/src/services/marketDataService.js#L102-L151):
    ```js
    } else if (range === "1d" || interval === "1d") {
      queryInterval = "1d";
      queryRange = "max";
    }
    ```
  - Karena kondisi `|| interval === "1d"`, **semua caller yang mengirim `interval = "1d"` mengabaikan parameter `range` dan selalu menarik `range = "max"` (20+ tahun candle harian, ~5.000+ objek JSON)**:
    - `stockController.js:329` (`getStockQuote`): memanggil `fetchYahooChart(sym, "5d", "1d")` → menyimpan 20+ tahun candle ke key `chart_BBCA.JK_5d_1d` padahal hanya butuh 1 harga terakhir!
    - `stockController.js:481` (`getStockDetail`): memanggil `fetchYahooChart(sym, "1mo", "1d")` → duplikasi 20+ tahun candle ke key `chart_BBCA.JK_1mo_1d`.
    - `aiFinancialAssistantService.js:503`: memanggil `fetchYahooChart(sym, "1y", "1d")` → duplikasi 20+ tahun candle ke key `chart_BBCA.JK_1y_1d`.
    - `dcaService.js:54` & `historicalSimService.js:54`: memanggil `fetchYahooChart(sym, "5y", "1d")` → duplikasi 20+ tahun candle ke key `chart_BBCA.JK_5y_1d`.
  - **Tidak ada TTL Garbage Collection pada `api_cache`:** Meskipun `api_cache.expires_at` terindeks (`schema.prisma:243`), tidak ada satu pun baris kode/cron di seluruh repo yang menghapus baris kedaluwarsa. Sementara itu `newsService.js:777` menambah 1 baris baru per hash URL artikel (`news_sent_v2:<hash>`, TTL 30 hari).
- **Dampak Performa:**
  - Setiap 1 emiten bisa menyimpan **4 salinan multi-MB JSONB identik** di `api_cache` (masuk PostgreSQL TOAST storage). Setiap `upsert` pada baris JSONB besar menyebabkan **TOAST rewrite, WAL bloat, dan dead tuples** yang memperlambat VACUUM serta pembacaan cache berikutnya (dekompresi TOAST + `JSON.parse` di Prisma Query Engine + V8).

### DB-04 [P1 — HIGH]: Indeks Penting yang Hilang vs Indeks Redundan yang Memperlambat Write
- **Indeks yang HILANG (dibutuhkan query aktual):**
  1. `news_sentiment(symbol, published_at DESC)` — saat ini hanya ada 2 indeks terpisah (`symbol` dan `published_at`); query berita emiten (`WHERE symbol = ? AND published_at >= ? ORDER BY published_at DESC`) harus melakukan *bitmap heap scan* atau sort tambahan (`aiTutorService.js:279`, `newsService.js:1219`).
  2. `news_sentiment(url_hash)` (kolom unik baru) atau `news_sentiment(title)` — untuk menghilangkan full scan deduplikasi berita & memungkinkan `ON CONFLICT DO NOTHING`.
  3. `news_sentiment(published_at DESC)` dengan `cached_at` atau `sentiment` — untuk `getLatestFinancialNews` filter sentimen.
  4. `ai_analysis_logs(user_id, created_at DESC)` — saat ini tidak ada indeks pada `user_id` sama sekali (`schema.prisma:211-231`).
  5. `quiz_attempts(user_id, module_id, created_at DESC)` — digunakan oleh `getModuleQuizForUser` (`quizEvaluationService.js:513`) dan `getModuleQuizAttemptsForUser` (`quizEvaluationService.js:668`).
  6. `virtual_transactions(user_id, transaction_type, transaction_date DESC)` — digunakan oleh `portfolioService.js:134` (`aggregate` `SELL`) dan `portfolioService.js:232` (filter `type`).
  7. `stock_fundamentals(market_cap DESC)` — `screenStocks` (`stockController.js:196`) default sort berdasarkan `marketCap DESC`, tetapi indeks hanya dibuat pada `peRatio`, `pbvRatio`, `roe`, `der`.
  8. `pg_trgm` GIN index pada `news_sentiment(title)` dan `stocks(company_name)` jika pencarian `ILIKE '%...%'` dipertahankan.
- **Indeks REDUNDAN (menambah beban write/storage tanpa manfaat baca):**
  1. `api_cache`: `@@index([provider, endpointKey])` (`schema.prisma:242`) tidak pernah dipakai karena semua lookup memakai `UNIQUE(endpoint_key)` dan tidak ada query yang memfilter `provider`.
  2. `portfolio_daily_snapshots`: memiliki `@@unique([userId, snapshotDate])` **DAN** `@@index([userId, snapshotDate])` (`schema.prisma:330-331`) — dua B-Tree index 100% identik!
  3. `virtual_holdings`: memiliki `@@unique([userId, symbol])` **DAN** `@@index([userId])` (`schema.prisma:288-289`) — `user_id` sudah menjadi leftmost prefix pada unique index.
  4. `portfolio_transactions`: memiliki `@@index([userId])` **DAN** `@@index([userId, transactionDate])` **DAN** `@@index([userId, symbol])` (`schema.prisma:267-270`) — indeks tunggal `[userId]` mubazir.

### DB-05 [P1 — HIGH]: Konfigurasi Prisma Client, Query Logging & Risiko Connection Pool Exhaustion
- **Bukti Kode:**
  - [`backend/src/lib/prisma.js:8`](file:///c:/laragon/www/Analisis-Saham/backend/src/lib/prisma.js#L8): `log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"]`. Di mode development lokal (Laragon), setiap query SQL beserta parameter dicetak sinkron ke terminal — saat halaman memuat 20–100 query (termasuk payload JSONB besar), I/O stdout terminal Windows/PowerShell sendiri memperlambat response ratusan ms hingga detik.
  - [`backend/.env.example:5`](file:///c:/laragon/www/Analisis-Saham/backend/.env.example#L5): `DATABASE_URL` tidak menentukan `connection_limit`, `pool_timeout`, maupun `statement_timeout`. Default Prisma pool hanya `num_physical_cpus * 2 + 1` (di container Render Free 0.1–1 CPU sering hanya 3–5 koneksi!).
  - [`backend/src/services/newsService.js:775-805`](file:///c:/laragon/www/Analisis-Saham/backend/src/services/newsService.js#L775-L805): menjalankan `Promise.allSettled(newlyClassified.map(... => prisma.apiCache.upsert(...)))` — menembakkan hingga **70 `upsert` DB secara serentak** tanpa concurrency limit/batching!
  - `backend/src/controllers/stockController.js:75` + `marketSentimentService.js:1888` + `AdminQuizManagement.jsx:507`: memicu puluhan query paralel secara bersamaan saat user berpindah halaman.
- **Dampak Performa:**
  - Pada beban paralel (atau saat Render Free Tier memiliki pool kecil), antrean koneksi Prisma penuh → query menunggu dalam antrean pool atau gagal dengan `PrismaClientKnownRequestError (P2024: Timed out fetching a new connection from the connection pool)`.

### DB-06 [P1 — HIGH]: Over-Fetching Kolom JSONB/TEXT Raksasa & Unbounded List Queries
- **Bukti Kode:**
  1. `cmsLearningService.js:455-491` (`getAdminCmsTree`): `include: { modules: { include: { lessons: true } } }` — **tanpa `select`**, menarik seluruh `contentBody`, `contentBlocks`, `plainTextContent`, `contentChunks` milik SEMUA modul DAN SEMUA 48+ lesson sekaligus (padahal sidebar tree & library hanya butuh metadata ringkas!).
  2. `adminContentService.js:184-198` (`listModules`): `include: { lessons: { orderBy: ... } }` tanpa `select` — menarik seluruh konten raksasa 12 modul + 48 lesson di halaman ringkasan Admin!
  3. `adminContentService.js:628-643` (`listQuizzesByModule`): memuat satu record `learningModule` penuh (termasuk 4 kolom konten besar) setiap kali daftar soal 1 modul diminta — diperparah oleh `AdminQuizManagement.jsx:507` yang memanggilnya 12+ kali secara paralel!
  4. `cmsLearningService.js:1376-1388` & `aiTutorService.js:601-612` (`searchLlmKnowledgeChunks`): memuat hingga **100 lesson penuh** beserta seluruh `contentBlocks`, `contentBody`, `plainTextContent`, dan `contentChunks` JSONB ke memori Node.js pada **setiap pertanyaan AI Tutor atau pencarian RAG**, tanpa pre-filtering di PostgreSQL (`WHERE plain_text_content ...` atau Full-Text Search `tsvector`).
  5. `stockController.js:75-83` (`getAllStocks`): selalu `include: { dailyPrice: true, fundamentals: true }` (semua 18 kolom fundamental!) padahal Dashboard, Landing Page, Search Modal, DCA, Historical, dan Virtual Trading **tidak membutuhkan 18 kolom fundamental** di katalog list.
  6. `stockController.js:239-253` (`screenStocks`): tidak memiliki `take`/pagination DB, selalu menjalankan 3 query (`findMany`, `count`, `groupBy`) pada setiap perubahan filter, lalu melakukan sorting di memori JavaScript.
  7. `marketSentimentService.js:1888-1894`: `include: { dailyPrice: true, fundamentals: true }` menarik semua 18 kolom fundamental padahal `computeIdx80BreadthSectorsAndMovers` hanya memakai `marketCap` dan `peRatio`!
  8. `aiAuditLogger.js:57` & `aiFinancialAssistantService.js:1940`: menyimpan seluruh `contextDataBucket` (4 pilar penuh termasuk riwayat kuartalan & berita) ke kolom `ai_analysis_logs.grounded_context` JSONB di setiap pesan chat → tabel `ai_analysis_logs` cepat membengkak.

### DB-07 [P2 — MEDIUM]: Query Redundan & Non-Agregasi di Auth, Learning & Portfolio
- **Bukti Kode:**
  1. **DB Hit di Setiap Request Terautentikasi (`authMiddleware.js:18, 64`):** Baik `authenticateToken` maupun `optionalAuthenticateToken` selalu menjalankan `prisma.user.findUnique` ke PostgreSQL pada setiap request HTTP yang membawa header `Authorization: Bearer ...` (termasuk endpoint baca ringan seperti `/api/learning/*`, `/api/watchlist`, `/api/stocks/*`, `/api/portfolio/*`). Satu halaman yang memicu 5 API call = 5 query `SELECT ... FROM users` identik dalam <1 detik!
  2. **Buka 1 Materi (`getPublicLessonDetail`, `userLearningService.js:535-690`) Menjalankan 10+ Query DB:**
     - Query 1: `learningLesson.findFirst` + nested `module`, `course`, `lessons`.
     - Query 2 (`L607`): `isLessonEligibleForGuestPreview(db, lesson)` — **menjalankan `learningCourse.findMany` (seluruh 3 course + 12 modul + 48 lesson!) BAHKAN KETIKA USER SUDAH LOGIN (`userId !== null`)**, padahal hasil `isFreePreview` hanya diperlukan jika `!userId` atau untuk badge kecil!
     - Query 3–6 (`L619`): `assertModuleUnlockedForUser` → `loadCurriculumProgressionForUser` menjalankan 4 query paralel (`learningCourse.findMany` **LAGI** untuk 3 course + 12 modul + 48 lesson!, `learningLessonProgress.findMany`, `learningProgress.findMany`, `quizAttempt.findMany(take: 500)`).
     - Query 7–8 (`L627, L639/L662`): `learningLessonProgress.findUnique` lalu `learningLessonProgress.upsert` (2 round-trip padahal bisa 1 operasi kondisional/upsert).
  3. **Ambil 500 Baris `QuizAttempt` Hanya untuk Nilai Tertinggi (`userLearningService.js:185`, `moduleProgressionService.js:235`):** Mengambil hingga 500 record `quiz_attempts` dari DB lalu melakukan loop `Math.max` di JS, padahal PostgreSQL bisa menghitungnya dalam 1 agregasi `groupBy({ by: ['moduleId'], _max: { scorePercentage: true } })`.
  4. **`getCourseLessons` (`learningController.js:46`):** Memanggil `getPublicLearningCatalog()` (memuat seluruh 3 level + progres semua modul + 500 quiz attempts) hanya untuk mengambil `.find()` 1 course!
  5. **`recordPortfolioSnapshotForUser` (`healthScoreService.js:205, 248`):** Memanggil `getPortfolioSummaryForUser(userId)` (4 query DB), menyimpan snapshot, lalu memanggil `getPortfolioHealthScoreForUser(userId)` yang **memanggil `getPortfolioSummaryForUser(userId)` kedua kalinya** (4 query DB duplikat!).

### DB-08 [P1 — HIGH]: Cold-Start Write Storm (`ensureCmsHierarchyInitialized` & `syncIdx80Constituents`)
- **Bukti Kode:**
  - [`backend/src/services/cmsLearningService.js:263-444`](file:///c:/laragon/www/Analisis-Saham/backend/src/services/cmsLearningService.js#L263-L444) & [`curriculumSeedService.js:84-400`](file:///c:/laragon/www/Analisis-Saham/backend/src/services/curriculumSeedService.js#L84-L400):
    - Dipanggil pada **request user pertama** ke endpoint `/api/learning/*`, `/api/admin/modules`, `/api/admin/cms/*`, atau `/api/ai/knowledge/*`.
    - Menjalankan `syncAllCuratedCurricula()` secara sinkron: 3 course update + 12 `learningModule.upsert` + 48 `learningLesson.findUnique` + 48 `learningLesson.update`/`create` + 12 `learningLesson.findMany` + 12 `quizQuestion.findMany` + loop `allModules` → **~130–160+ query DB sekuensial** sebelum response HTTP pertama dikembalikan!
    - **Bug Konkurensi:** Hanya menggunakan `let isInitialized = false` **tanpa `let initPromise = null`**. Jika 2–3 request datang bersamaan saat cold-start (misalnya Landing Page memuat `/api/learning/courses` bersamaan dengan user membuka `/learn`), **semua request menjalankan 150 query seeding secara paralel** → lock contention & deadlocks/timeout!
  - [`backend/src/services/idx80SyncService.js:146-254`](file:///c:/laragon/www/Analisis-Saham/backend/src/services/idx80SyncService.js#L146-L254):
    - Dipanggil di background saat `server.js` start, tetapi juga di-`await` di `searchStocks`, `getAllStocks`, `screenStocks`, `getTickerTape`, `compareStocks`.
    - Saat cache 24 jam miss/expired, melakukan `fetch(TV_SCANNER_URL)` **tanpa timeout**, lalu **80 `stock.upsert` + 80 `stockDailyPrice.upsert` (160 query DB sekuensial dalam `for` loop)**. Selama proses ini berlangsung, seluruh request stok yang meng-`await syncIdx80Constituents()` akan ikut tertahan menunggu `activeSyncPromise`.

### DB-09 [P3 — LOW]: Tabel Tidak Terpakai & Multi-Write Tanpa Transaksi
- **Bukti Kode:**
  - Model `MacroMarket` (`macro_markets`) dan `PortfolioTransaction` (`portfolio_transactions`) di `schema.prisma` **tidak memiliki satu pun caller aktif** di `backend/src/` (digantikan `api_cache` dan `virtual_transactions`).
  - `adminContentService.js:288-390` (`createModule`), `cmsLearningService.js:846-905` (`createLesson`), dan `cmsLearningService.js:1052-1109` (`updateLesson`) melakukan beberapa `create`/`update` lintas tabel (`learningModule`, `learningLesson`, `learningLessonRevision`) **di luar `prisma.$transaction`** (berisiko partial write saat timeout/error).

---

## 3. Audit Backend Pipeline, Caching, Subprocess Python & Integrasi Eksternal

### BE-01 [P0 — CRITICAL]: Pipeline Berita (`newsService.js`) Serial & Boros API Eksternal
- **Bukti Kode:**
  - **Klasifikasi 1-per-1 Serial Tanpa Cache:** `classifySentiment()` (`newsService.js:818-829`) memanggil `classifySentimentBatch([1 item], { batchSize: 1, useCache: false })`. Fungsi ini dipanggil di dalam loop `while`/`for` di:
    - `fetchCompanyNewsWithPhotos()` (`newsService.js:1141`): hingga **24 panggilan Gemini API secara sekuensial** per emiten!
    - `getLatestFinancialNews()` kasus berita umum (`newsService.js:1614`): hingga **33 panggilan Gemini API secara sekuensial**!
  - **Scraping `og:image` Serial:** `fetchRawFinancialNews()` (`newsService.js:884-1015`) memanggil 3 RSS feed (CNBC, Detik, Kontan) **secara berurutan tanpa `AbortSignal.timeout`**, lalu memanggil `await extractOgImage(link)` (timeout 2.5 detik per artikel) **8 kali berurutan** untuk Kontan. Hal serupa terjadi di `fetchCompanyNewsWithPhotos()` (`newsService.js:1131`).
  - **Batch Gemini Serial & Double Call di `getMacroGeopoliticalNews()`:** `classifySentimentBatch()` (`newsService.js:703`) mengiterasi batch 10 berita **secara serial** (70 berita = 7 call Gemini berurutan × timeout 7.5 detik = hingga 52.5 detik). Selain itu, `getMacroGeopoliticalNews()` memanggil `classifySentimentBatch` saat ingest (`L1338`) **dan memanggilnya lagi** di `L1425`!
  - **Tidak Ada Singleflight Lock:** Jika 2 halaman (misalnya `CompanyNewsSection` dan `StockPeerComparisonSection`) meminta berita `BBCA` saat cache miss secara bersamaan, keduanya menjalankan scraping Bing RSS + 24 Gemini call secara paralel ganda!

### BE-02 [P0 — CRITICAL]: Subprocess Python `fetchFinancialHistory.py` & Tidak Ada Singleflight di `stockController.js`
- **Bukti Kode:**
  - [`backend/src/controllers/stockController.js:570-687`](file:///c:/laragon/www/Analisis-Saham/backend/src/controllers/stockController.js#L570-L687): `fetchFinancialDataFromSource(symbol)` memanggil `execFileAsync("python", ["fetchFinancialHistory.py", sym], { timeout: 30000 })` **tanpa in-flight singleflight Map** (hanya `comparisonService.js:21` yang punya `inFlightFinancialFetches` lokal, sedangkan `/quote`, `/fundamentals`, `/financial-history`, `/profile`, `/detail` tidak berbagi lock tersebut!).
  - [`backend/src/controllers/stockController.js:329-334`](file:///c:/laragon/www/Analisis-Saham/backend/src/controllers/stockController.js#L329-L334) (`getStockQuote`) & `L481-486` (`getStockDetail`): memanggil `fetchYahooChart()` lalu **menunggu selesai** baru memanggil `fetchFinancialDataFromSource()` (sekuensial, padahal keduanya independen dan bisa `Promise.all`!).
  - Di dalam [`backend/src/scripts/fetchFinancialHistory.py`](file:///c:/laragon/www/Analisis-Saham/backend/src/scripts/fetchFinancialHistory.py):
    1. Cold start interpreter Python + `import pandas as pd` + `import yfinance as yf` memakan **1.5–4 detik & 80–150 MB RAM** setiap kali dipanggil.
    2. **Dead API Call (`L206`):** `cf = ticker.cashflow` menarik data arus kas dari Yahoo Finance **tetapi variabel `cf` tidak pernah dipakai di mana pun di file tersebut**!
    3. **Akses `ticker.info` 3 kali** (`L187`, `L383`, `L464`) dan tambahan `ticker.calendar` (`L479`) serta `yf.Ticker("USDIDR=X")` (`L194`) secara serial.
    4. **Google Translate Sinkron (`L19-59, L67`):** `translate_to_indonesian()` memecah ringkasan profil menjadi beberapa chunk dan mengirim HTTP request **secara sekuensial** ke `translate.googleapis.com` (timeout 4 detik per chunk) di dalam request quote saham!
    5. **Redundant Sync di Jalur Request:** `stockController.js:655` melakukan `stockFundamental.upsert` secara sinkron di jalur HTTP setelah `apiCache.upsert`.

### BE-03 [P0 — CRITICAL]: Pipeline `Market & Sentiment` Terlalu Berat & Gagal Cache Saat Parsial
- **Bukti Kode:**
  - [`backend/src/services/marketSentimentService.js:1863-2025`](file:///c:/laragon/www/Analisis-Saham/backend/src/services/marketSentimentService.js#L1863-L2025):
    - Cache dasbor (`market_sentiment_dashboard_v7:*`) ber-TTL sangat singkat (**4 menit**, `GLOBAL_INDICES_TTL_MS`).
    - Pada saat cache miss, menjalankan `Promise.all` (MarketOverview + Historical 6mo + 6 Global Indices [hingga 12 Yahoo call] + 6 Commodities [hingga 12 Yahoo call] + `prisma.stock.findMany` + `getMacroGeopoliticalNews`), **LALU SEQUENTIALLY setelah itu** memanggil `await getIdx80SectorRotationByPeriod(idx80Rows)` (`L1905`)!
    - `getIdx80SectorRotationByPeriod()` (`L491-630`) memiliki TTL 30 menit; saat expired, menembak **80 HTTP request `1y/1d` ke Yahoo Finance** dalam 5 batch × 16 paralel (timeout 6.5 detik/batch → **hingga 32.5 detik blocking HTTP**!).
    - **Bug Cache Parsial (`L1868` & `L2015`):** Cache dasbor **hanya dibaca dan ditulis jika `dataCompleteness.isComplete === true`**. Jika satu saja dari 4 sumber (misal salah satu indeks global atau berita makro) sedang kosong/timeout, **cache tidak pernah ditulis** sehingga *setiap kunjungan user* ke `/market` mengulang seluruh 7 langkah mega-pipeline dari nol!
    - **Tidak ada singleflight lock** pada `getMarketSentimentDashboard`, `getIdx80SectorRotationByPeriod`, `getGlobalIndicesSnapshot`, maupun `getCommoditiesSnapshot`.

### BE-04 [P0 — CRITICAL]: `getTickerTape()` & `getMarketOverview()` Tanpa Batas Konkurensi / Timeout / Singleflight
- **Bukti Kode:**
  - `marketDataService.js:380-485` (`getTickerTape`):
    - Saat cache 2 jam miss, menembak **80 `fetch()` paralel ke Yahoo Finance sekaligus** (`Promise.all(symbols.map(...))`) **tanpa `AbortSignal.timeout`**, **tanpa batch/concurrency limit**, dan **tanpa singleflight lock**.
    - Menjalankan query `prisma.stock.findMany` **2 kali** (`L396` untuk ambil daftar simbol, lalu `L405` untuk ambil data emiten + `dailyPrice`).
    - Tidak memiliki L1 in-memory cache di Node.js → setiap load halaman membaca & mem-parse JSONB besar (80 saham × ~35 titik sparkline) dari PostgreSQL `api_cache`.
  - `marketDataService.js:510-1160` (`getMarketOverview`):
    - Cache TTL hanya **3 menit** (`L1149`), tidak ada `AbortSignal.timeout` pada `fetch(url)` (`L739`) maupun `fetch(IDX80 1h 1y)` (`L1042`).
    - Setiap kali cache miss untuk `IDX80`, menarik seluruh baris `stockDailyPrice` (`L671`) dan saat `idx80_52w_range` miss menarik 1 tahun data per jam (~1.700 bar) secara sinkron.

### BE-05 [P1 — HIGH]: Efek Domino pada `AI Financial Assistant` (`POST /api/ai/assistant`)
- **Bukti Kode:** [`backend/src/services/aiFinancialAssistantService.js:1679-1745`](file:///c:/laragon/www/Analisis-Saham/backend/src/services/aiFinancialAssistantService.js#L1679-L1745)
  - Dalam satu request chat user (misalnya user bertanya tentang `BBCA` dan `BMRI`), Context Builder mengeksekusi secara sinkron:
    1. `resolveAndFetchStockContexts()` (memuat hingga 250 katalog saham dari DB jika slot < 4, + `stock.findMany` + `newsSentiment.findMany`).
    2. Jika `context_bucket_market_economic_summary` (TTL 15 menit) expired → langsung memanggil **`getMarketSentimentDashboard()` penuh** (memicu 80 Yahoo + RSS + Gemini!).
    3. Memanggil `NewsService.getLatestFinancialNews(8, s.symbol)` per emiten (memicu hingga 24 Gemini serial per emiten jika cache 20 menit expired!).
    4. Memanggil `buildPriceDynamicsForStock` → `fetchYahooChart(sym, "1y", "1d")` (terkena bug `range="max"`!) + `getFinancialHistoryForSymbol` (Python subprocess jika cache miss!).
    5. Baru setelah semua itu selesai, mengirim prompt ke Gemini LLM (`timeoutMs = 10s`, plus fallback model kedua = hingga 20 detik), lalu `await logAiInteraction()` secara sinkron (menulis JSONB raksasa ke `ai_analysis_logs`) sebelum mengirim respons ke frontend!
  - Akibatnya, `contextBuilderMs` pada kasus cold dapat melampaui **15–45 detik** sebelum LLM bahkan mulai dipanggil.

### BE-06 [P1 — HIGH]: Ketidakcocokan Beban Runtime dengan Infrastruktur Produksi (`render.yaml`)
- **Bukti Kode:** [`render.yaml:1-42`](file:///c:/laragon/www/Analisis-Saham/render.yaml#L1-L42) & [`backend/Dockerfile:1-43`](file:///c:/laragon/www/Analisis-Saham/backend/Dockerfile#L1-L43)
  - Production di-deploy pada **Render Free Tier** (`plan: free` — 512 MB RAM, 0.1 vCPU shared, *spin-down* setelah 15 menit tidak aktif).
  - Saat container bangun dari *sleep*: (1) `prisma migrate deploy`, (2) `syncIdx80Constituents()`, (3) request pertama `/api/learning/*` memicu `ensureCmsHierarchyInitialized()`, (4) 2–3 subprocess Python `pandas` bersamaan langsung mendorong penggunaan RAM mendekati batas 512 MB → Linux kernel memory pressure / CPU throttling ekstrem atau container OOM restart (yang memicu cold-start berulang!).

---

## 4. Audit Frontend: Fetch Waterfalls, Duplikasi Request & Render Bottlenecks

### FE-01 [P0 — CRITICAL]: Stock Detail 3-Stage Waterfall & Eager Mounting Komponen Berat *Below-the-Fold*
- **Bukti Kode:**
  - `frontend/src/App.jsx:608-610`: `Promise.all([getQuote, getHistory])` — selesai dulu baru `StockDetailCard` bisa keluar dari `<PageLoader />`.
  - `frontend/src/components/stock-detail/StockDetailCard.jsx:115-130`: begitu `stockData` datang, memicu `getFinancialHistory(sym)` **lagi** (padahal `getQuote` di backend **sudah** memanggil `fetchFinancialDataFromSource(sym)`!).
  - `frontend/src/components/stock-detail/StockDetailCard.jsx:850-900`: karena `activeSubTab` default adalah `"all"`, **semua seksi langsung di-mount serentak** — termasuk `StockPeerComparisonSection` (di bawah fold!) dan `CompanyNewsSection`:
    - `StockPeerComparisonSection.jsx:44-88`: menjalankan waterfall tahap 2 (`fetchIdx80Catalog`) → tahap 3 (`stocksApi.compareStocks("BBCA,BBRI,BMRI", "1y")`) yang memicu Python + Yahoo + 3× company news di backend!
    - `CompanyNewsSection.jsx:27`: memanggil `/api/stocks/BBCA/news?limit=9` bersamaan dengan `compareStocks` (menimbulkan race condition scrape berita `BBCA` ganda di backend).

### FE-02 [P1 — HIGH]: Dashboard Waterfall & Duplikasi `/api/stocks/ticker-tape`
- **Bukti Kode:**
  - `frontend/src/App.jsx:889`: `<Idx80TickerTapeBar />` selalu terpasang di atas dan memanggil `stocksApi.getTickerTape()` saat mount.
  - `frontend/src/components/dashboard/DashboardView.jsx:83-92`: memanggil `await stocksApi.getTickerTape()` **untuk kedua kalinya** secara bersamaan (tidak di-share/cache di frontend!), **LALU baru memanggil `await stocksApi.listStocks({ limit: 80 })` secara SEKUENSIAL** setelah `getTickerTape()` selesai!
  - Akibatnya, saat `getTickerTape()` lambat (misal 8 detik karena cache miss), seluruh bagian Top Movers & Carousel Saham IDX80 tertahan ikut menunggu — dan 2 panggilan bersamaan menggandakan beban Yahoo Finance menjadi **160 HTTP request**.

### FE-03 [P1 — HIGH]: 6 Komponen Aktif Membypass Cache `fetchIdx80Catalog()`
- **Bukti Kode:**
  - `frontend/src/lib/api.js:18-44` sudah menyediakan `fetchIdx80Catalog()` dengan cache memori 5 menit + inflight dedup, tetapi hanya dipakai di `WatchlistView`, `ComparisonView`, `StockPeerComparisonSection`, dan `AiFinancialAssistantPage`.
  - **6 komponen aktif membypass cache ini** dan menembak `stocksApi.listStocks({ limit: 80 })` langsung ke backend + PostgreSQL (yang menarik join `dailyPrice` + 18 kolom `fundamentals`):
    1. `frontend/src/components/landing/LandingPage.jsx:286` (setiap buka `/`)
    2. `frontend/src/components/dashboard/DashboardView.jsx:92` (setiap buka `/dashboard`)
    3. `frontend/src/components/search/SearchModal.jsx:30, 77` (**setiap kali tekan Ctrl+K / buka modal search!**)
    4. `frontend/src/components/virtual-trading/VirtualTradingPage.jsx:48` (**ditembak ulang setiap kali eksekusi order BUY/SELL** karena bergantung pada `refreshSeq`!)
    5. `frontend/src/components/simulation/DcaSimulatorPage.jsx:34` (setiap buka `/simulasi/dca`)
    6. `frontend/src/components/simulation/HistoricalSimulatorPage.jsx:57` (setiap buka `/simulasi/historis`)

### FE-04 [P1 — HIGH]: Request Fan-Out Bursts & Fetch Berulang
- **Bukti Kode:**
  1. **Admin Quiz Fan-Out (`AdminQuizManagement.jsx:507-509`):** `Promise.all(targetModules.map((mod) => adminApi.getModuleQuizzes(mod.id)))` menembak **12+ HTTP request paralel** saat admin membuka tab Bank Soal (menghasilkan 36+ query DB & transfer JSONB besar berulang).
  2. **Watchlist Card Fan-Out (`WatchlistStockCard.jsx:309`):** Setiap kartu saham di Watchlist yang tidak memiliki sparkline intraday dari cache 15 menit langsung menembak `stocksApi.getHistory(stock.symbol, "intraday", { interval: "5m" })`. Jika ada 15 saham di watchlist → **15 HTTP request + 15 Yahoo Finance call + 45 DB query serentak**!
  3. **Learning Notes Redundan (`useLearningCurriculum.js:161, 213`):** Sudah memuat seluruh catatan user via `learningApi.getNotes(null)` di L161, namun setiap kali materi dibuka tetap menembak ulang `learningApi.getNotes(activeLessonId)` di L213 (dan me-reload ulang keduanya saat create/update/delete).
  4. **Top Movers Hover Fetch (`TopMoversSection.jsx:133`):** Mengarahkan kursor pada kartu Top Mover langsung memanggil `stocksApi.getHistory(sym, "1d", { interval: "5m" })` **tanpa `{ loading: false }`**, sehingga memicu popup loading global & memicu call Yahoo Finance setiap hover kartu baru.
  5. **Auth → Watchlist Waterfall (`WatchlistContext.jsx:53-62`):** Menunggu `authLoading` selesai (`GET /api/auth/me`) baru memulai `GET /api/watchlist`.

### FE-05 [P2 — MEDIUM]: Perceived Latency dari `loadingBus.js` & Beban Render DOM/SVG
- **Bukti Kode:**
  - `frontend/src/lib/loadingBus.js:10-13`: `PAGE_INITIAL_GRACE_MS = 420ms`, `PAGE_SETTLE_BUFFER_MS = 260ms`, `MIN_VISIBLE_MS = 380ms`. Karena `apiClient.js` melacak hampir semua request (termasuk komponen *below-the-fold* seperti `compareStocks` & `companyNews` di Stock Detail), `GlobalLoadingPopup` bertahan tampil hingga **seluruh request sekunder lambat selesai** sehingga pengguna merasa halaman masih *loading* meski data utama sudah tampil.
  - `frontend/src/components/dashboard/DashboardView.jsx:300-440`: merender **seluruh 80 kartu saham IDX80 sekaligus** di DOM carousel, masing-masing dengan `<svg>` berisi `<linearGradient>` dan `<filter><feGaussianBlur stdDeviation="2.2" /></filter>`. 80 SVG blur filter aktif bersamaan membebani compositor GPU & membuat scroll terasa berat/lag terutama di laptop/mobile.
  - `DcaSimulatorPage.jsx:59` & `HistoricalSimulatorPage.jsx:84`: otomatis mengeksekusi simulasi `POST /api/simulation/*` saat mount (memicu `fetchYahooChart("BBCA", "5y", "1d")` → bug `range="max"`), dengan `loadingBus` bertipe `blocking` (`loadingBus.js:465-478`) sehingga memblokir layar pada kunjungan awal halaman simulasi!

---

## 5. Variasi Solusi Berdasarkan Permasalahan

Untuk setiap kelompok masalah di bawah ini disajikan **3 variasi solusi** agar kita dapat meninjau dan memilih keseimbangan terbaik antara kecepatan implementasi, performa, dan kompleksitas infrastruktur sebelum mengeksekusi perubahan kode apa pun.

---

### Klaster A — Database Schema, Indeks, Migration Drift & Prisma Connection Pool (`DB-01`, `DB-02`, `DB-04`, `DB-05`, `DB-09`)

| Dimensi | Opsi A1: Quick Win (Minimal & Aman) | Opsi A2: Balanced Hardening *(Direkomendasikan)* | Opsi A3: High-Scale Postgres Architecture |
| :--- | :--- | :--- | :--- |
| **Langkah Utama** | 1. Buat **1 migrasi SQL aditif** untuk menutup *migration drift* CMS + tambah indeks komposit (`news_sentiment(symbol, published_at DESC)`, `news_sentiment(title)`, `ai_analysis_logs(user_id, created_at DESC)`, `quiz_attempts(user_id, module_id, created_at DESC)`, `virtual_transactions(user_id, transaction_type, transaction_date DESC)`, `stock_fundamentals(market_cap DESC)`).<br>2. Ubah `prisma.js`: matikan `"query"` log default di dev (aktifkan hanya via env `PRISMA_LOG_QUERIES=true`).<br>3. Hapus 4 indeks redundan. | Semua di **Opsi A1**, ditambah:<br>4. Aktifkan ekstensi **`pg_trgm`** + buat indeks **GIN (`gin_trgm_ops`)** pada `news_sentiment(title)` dan `stocks(company_name)` + tambah kolom `url_hash` (`UNIQUE`) pada `news_sentiment` agar deduplikasi memakai `createMany({ skipDuplicates: true })` (0 N+1 `findFirst`!).<br>5. Set `connection_limit` & `pool_timeout` eksplisit di `DATABASE_URL` + batasi konkurensi batch `apiCache.upsert` (chunk 5 atau 1 bulk SQL `INSERT ... ON CONFLICT DO UPDATE`).<br>6. Bungkus multi-write CMS dalam `prisma.$transaction`. | Semua di **Opsi A2**, ditambah:<br>7. Tambah **PgBouncer / Supabase Transaction Pooler** di depan PostgreSQL.<br>8. Terapkan **PostgreSQL Full-Text Search (`tsvector` + GIN)** dengan kamus Indonesia pada `learning_lessons.plain_text_content` dan `news_sentiment`.<br>9. Partisi tabel berbasis waktu (*monthly range partitioning*) untuk `ai_analysis_logs` dan `news_sentiment` saat data mencapai jutaan baris. |
| **Estimasi Dampak** | Query CMS/Quiz/News turun **5–30x**; stdout dev jauh lebih cepat; risiko pool berkurang. | Menghapus **100% N+1 scan `news_sentiment`**, pencarian `ILIKE` turun dari ratusan ms ke **<5 ms**, eliminasi risiko `P2024` di Render Free Tier. | Siap untuk ribuan pengguna aktif bersamaan & jutaan baris log/berita. |
| **Kompleksitas / Risiko** | Sangat Rendah / Migrasi 100% aditif (aman). | Rendah–Menengah / Memastikan ekstensi `pg_trgm` tersedia di Postgres target (standar di PostgreSQL 17, Neon, Supabase, Render PG). | Tinggi / Membutuhkan konfigurasi infra eksternal & pemeliharaan partisi. |

---

### Klaster B — Bug `fetchYahooChart("max")`, Bloat `api_cache` & Over-Fetching Query (`DB-03`, `DB-06`, `DB-07`)

| Dimensi | Opsi B1: Quick Win (Perbaikan Bug & Projection) | Opsi B2: Tiered L1+L2 Cache & Narrow Projection *(Direkomendasikan)* | Opsi B3: Normalized OHLCV Time-Series + Redis |
| :--- | :--- | :--- | :--- |
| **Langkah Utama** | 1. Perbaiki bug `marketDataService.js:126`: hormati parameter `range` (`5d` → `5d`, `1mo` → `1mo`, `1y` → `1y`, `5y` → `5y`; hanya `max` yang mengambil `max`), dan pakai 1 canonical cache key per `(ticker, interval, range)`.<br>2. Tambah `select` sempit pada `getAdminCmsTree`, `listModules`, `listQuizzesByModule`, `getAllStocks` (`?fields=basic` untuk non-screener), dan `marketSentimentService`.<br>3. Hapus panggilan ganda `isLessonEligibleForGuestPreview` saat `userId` sudah login & `getPortfolioSummaryForUser` ganda di `recordPortfolioSnapshotForUser`. | Semua di **Opsi B1**, ditambah:<br>4. Tambah **L1 In-Memory LRU/TTL Cache ringan** di Node.js (misal `Map` bounded max 200 entry, TTL 60–180 detik) untuk `api_cache` hot keys (`ticker-tape`, `market-overview`, `market-sentiment`, `idx80_catalog`, user JWT profile TTL 60 detik).<br>5. Tambah **TTL Sweeper periodik** (`DELETE FROM api_cache WHERE expires_at < NOW()`) setiap 1–6 jam agar TOAST bloat tidak menumpuk.<br>6. Ubah `quizAttempt.findMany(take: 500)` menjadi `prisma.quizAttempt.groupBy({ by: ['moduleId'], _max: { scorePercentage: true } })`, dan pre-filter `searchLlmKnowledgeChunks` di DB sebelum ranking di memori.<br>7. Tambah endpoint `GET /api/admin/quizzes` (1 query untuk semua modul, menghilangkan 12+ fan-out). | Semua di **Opsi B2**, ditambah:<br>8. Pindahkan `api_cache` & rate-limiter ke **Redis / Upstash / Valkey** agar lintas-instance & tanpa beban WAL/TOAST pada PostgreSQL.<br>9. Simpan OHLCV harian historis IDX80 ke tabel relasional terindeks `stock_ohlcv_bars(symbol, timeframe, bar_time)` (TimescaleDB / Postgres partitioned) sehingga DCA, Historical Backtest, Comparison, dan Technical Indicators query langsung ke DB lokal dalam <10 ms tanpa Yahoo! |
| **Estimasi Dampak** | Ukuran payload `api_cache` turun **70–90%**; payload CMS Admin & Katalog turun **80–95%**. | Latensi endpoint cache-hit turun dari **50–300 ms → <5–15 ms**; query per buka lesson turun dari **10+ → 3–4 query**; auth overhead turun **>90%**. | Latensi simulasi/chart/comparison konsisten **<20 ms** bahkan tanpa bergantung pada stabilitas Yahoo Finance. |
| **Kompleksitas / Risiko** | Rendah / Perlu hati-hati pada format response agar backward-compatible dengan frontend. | Menengah / Nol infrastruktur baru (tetap 1 Node + 1 Postgres); invalidasi cache L1 saat mutasi CMS/profile perlu rapi. | Tinggi / Menambah service Redis & sinkronisasi data OHLCV harian. |

---

### Klaster C — External APIs, News Sentiment, Market Sentiment & Cold-Start Storm (`BE-01`, `BE-03`, `BE-04`, `DB-08`)

| Dimensi | Opsi C1: Quick Win (Parallel + Batching + Singleflight) | Opsi C2: Stale-While-Revalidate + Background Refresh *(Direkomendasikan)* | Opsi C3: Dedicated Worker & Message Queue |
| :--- | :--- | :--- | :--- |
| **Langkah Utama** | 1. Ganti semua `classifySentiment()` 1-per-1 di `newsService.js` menjadi **`classifySentimentBatch(..., { batchSize: 10, useCache: true })`** (1–3 call paralel, bukan 24–33 serial!).<br>2. Paralelkan 3 RSS feed + `extractOgImage` (max concurrency 5) dengan `AbortSignal.timeout(3000–5000)`.<br>3. Tambah **Singleflight (`Map` in-flight promises)** di `getTickerTape`, `getMarketOverview`, `getMarketSentimentDashboard`, `getIdx80SectorRotationByPeriod`, `getLatestFinancialNews`, `ensureCmsHierarchyInitialized`.<br>4. Batasi konkurensi `getTickerTape` (batch 10–15 + timeout 5s) dan izinkan cache **partial** pada `marketSentimentService` (TTL lebih pendek, misal 2 menit, agar tidak re-fetch tiap request). | Semua di **Opsi C1**, ditambah:<br>5. Terapkan pola **Stale-While-Revalidate (SWR)** di backend untuk `ticker-tape`, `market-sentiment`, `sector-rotation`, dan `news`: **langsung kembalikan data cache terakhir (<20 ms)** ke user meskipun sudah expired, sambil memperbarui cache di background (*non-blocking*)!<br>6. **Pisahkan `getIdx80SectorRotationByPeriod` dari jalur blocking** `/market-sentiment` (gunakan data `stockDailyPrice` DB instan untuk `1d`, dan hitung multi-horizon `1w..1y` di background job / SWR).<br>7. **Pindahkan `syncAllCuratedCurricula` keluar dari jalur HTTP request** (hanya jalankan saat CLI seed / startup background sekali saja, atau cek versi 1 baris di `api_cache` sebelum sync) + ubah `idx80SyncService` dari 160 upsert serial menjadi batch transaction / diff-only upsert (hanya upsert saham yang berubah!). | Semua di **Opsi C2**, ditambah:<br>8. Pisahkan **Background Worker Service** (cron / BullMQ / GitHub Actions scheduled webhook setiap 5–30 menit saat jam bursa BEI 09:00–16:00 WIB) untuk mengisi `stock_daily_prices`, `news_sentiment`, `sector_rotation`, dan `market_context_bucket` secara terjadwal.<br>9. Endpoint HTTP user menjadi **100% Read-Only dari DB/Cache** (tidak pernah menunggu Yahoo/Bing/Gemini untuk data pasar). |
| **Estimasi Dampak** | Cold request News & Market Sentiment turun dari **30–60 detik → 3–8 detik**; menghilangkan *thundering herd*. | **99% request user merespons <50–200 ms** (tidak pernah menunggu 80 Yahoo fetch atau scraping RSS!); cold-start tidak lagi memblokir user pertama. | Latensi P99 stabil **<100 ms**, nol risiko timeout user akibat gangguan pihak ketiga. |
| **Kompleksitas / Risiko** | Rendah–Menengah / Perubahan terlokalisasi di service backend. | Menengah / Data bisa sedikit stale 1 request pertama saat refresh background berjalan (sangat wajar untuk data pasar delay 15 menit & berita). | Tinggi / Membutuhkan worker/scheduler terpisah (terutama di Render Free Tier yang *sleep* saat idle). |

---

### Klaster D — Subprocess Python `fetchFinancialHistory.py` & AI Financial Assistant (`BE-02`, `BE-05`, `BE-06`)

| Dimensi | Opsi D1: Quick Win (Optimasi Python + Singleflight) | Opsi D2: Migrasi ke Node.js (`yahoo-finance2`) / SWR + Optimasi AI *(Direkomendasikan)* | Opsi D3: Microservice Python Persistent (FastAPI) / Pre-Ingested Fundamentals |
| :--- | :--- | :--- | :--- |
| **Langkah Utama** | 1. Tambah **global singleflight Map** di `fetchFinancialDataFromSource()` (`stockController.js`) agar semua endpoint (`/quote`, `/fundamentals`, `/financial-history`, `/profile`, `/compare`) berbagi 1 proses per simbol.<br>2. Paralelkan `fetchYahooChart` & `fetchFinancialDataFromSource` di `getStockQuote` dan `getStockDetail` via `Promise.all`.<br>3. Di `fetchFinancialHistory.py`: **hapus `cf = ticker.cashflow` (dead call)**, simpan `ticker.info` dalam 1 variabel (jangan panggil 3x), dan jadikan Google Translate opsional/paralel dengan timeout ketat 2 detik (atau terjemahkan lazy saat tab profil dibuka).<br>4. Jangan `await logAiInteraction()` secara blocking di jalur respons (jadikan *fire-and-forget* dengan `.catch()`). | Semua perbaikan paralel & non-blocking di **Opsi D1**, ditambah:<br>5. **Hilangkan spawn Python dari jalur `/quote`!** Kembalikan data fundamental dari tabel PostgreSQL `stock_fundamentals` secara instan (<10 ms) pada `/quote`, dan jalankan pembaruan laporan keuangan lengkap secara **SWR background** atau **hanya di endpoint `/financial-history`**.<br>6. **Ganti `fetchFinancialHistory.py` ke Node.js murni** (package `yahoo-finance2` **sudah terinstall** di `backend/package.json:37`!) untuk `quoteSummary` / `fundamentalsTimeSeries`, sehingga **menghilangkan 100% overhead spawn Python + 150 MB RAM `pandas`** (sangat krusial untuk Render Free Tier 512 MB!).<br>7. Di `aiFinancialAssistantService`: baca `marketContextBucket` & `news_sentiment` lokal secara *cache-first* (fallback ke data DB/stale, jangan pernah memblokir chat AI demi full rebuild 80 Yahoo fetch!). | 8. Jalankan job terjadwal harian/mingguan untuk pre-populate seluruh 80 laporan keuangan & profil perusahaan IDX80 (termasuk terjemahan ID) ke tabel relasional `stock_financial_statements` + `stock_profiles`, sehingga 0 panggilan eksternal saat user membuka emiten IDX80 mana pun.<br>9. Atau jika tetap butuh Python untuk analitik lanjutan, jalankan sebagai persistent service (bukan `execFile` per request). |
| **Estimasi Dampak** | Menghemat **2–6 detik** per cold fetch & menghapus proses Python ganda untuk simbol yang sama. | `/quote` turun dari **4–15 detik → <150 ms**; hemat **~150–300 MB RAM** di Render Docker; latensi `contextBuilderMs` AI Assistant turun dari **15–45 dtk → <300 ms**. | Latensi seluruh fitur emiten IDX80 instan (**<50 ms**) dan 100% kebal dari rate-limit Yahoo saat jam sibuk. |
| **Kompleksitas / Risiko** | Sangat Rendah / Risiko regresi minimal. | Menengah / Perlu validasi pemetaan field `yahoo-finance2` vs output `yfinance` saat ini (khusus emiten USD seperti ITMG/ADRO/INCO/MEDC). | Menengah–Tinggi / Perlu tabel migrasi baru + jadwal sync berkala. |

---

### Klaster E — Frontend Waterfall, Cache Duplikasi & Perceived Performance (`FE-01` s.d. `FE-05`)

| Dimensi | Opsi E1: Quick Win (Hilangkan Duplikasi & Waterfall Nyata) | Opsi E2: Lazy Below-the-Fold + Shared Client Cache *(Direkomendasikan)* | Opsi E3: Full Server-State Management (TanStack Query) + BFF Endpoint |
| :--- | :--- | :--- | :--- |
| **Langkah Utama** | 1. **Dashboard:** Ubah `DashboardView.jsx:83-92` dari sekuensial menjadi `Promise.all` + gunakan shared in-memory cache untuk `getTickerTape()` & `fetchIdx80Catalog()` (menghapus duplikasi dengan `Idx80TickerTapeBar`).<br>2. **Arahkan 6 komponen** (`LandingPage`, `DashboardView`, `SearchModal`, `VirtualTradingPage`, `DcaSimulatorPage`, `HistoricalSimulatorPage`) untuk memakai `fetchIdx80Catalog()` (jangan panggil `listStocks` berulang; di `VirtualTradingPage` jangan re-fetch katalog 80 saham setiap order!).<br>3. **Stock Detail:** Hapus fetch ganda `getFinancialHistory` dengan menyertakan ringkasan atau memparalelkannya di `App.jsx` bersamaan dengan `getQuote` + `getHistory`.<br>4. **Learning:** Hapus `getNotes(activeLessonId)` redundan di `useLearningCurriculum.js:213` — filter saja dari `allNotes` yang sudah dimuat!<br>5. Tambah `{ loading: false }` pada `TopMoversSection` hover fetch dan request sekunder non-kritis. | Semua di **Opsi E1**, ditambah:<br>6. **Lazy-Load Below-the-Fold pada `StockDetailCard` (`subTab === "all"`):** Gunakan `IntersectionObserver` agar `StockPeerComparisonSection` (yang memicu `compareStocks`) dan `CompanyNewsSection` **baru melakukan fetch ketika user men-scroll mendekati seksi tersebut** (atau memilih tab-nya)!<br>7. **Hilangkan Fan-Out:**<br>   - `AdminQuizManagement`: konsumsi 1 endpoint bulk `GET /api/admin/quizzes` (1 request, bukan 12+).<br>   - `WatchlistStockCard`: kembalikan sparkline ringkas langsung dari backend `/api/watchlist` (atau ambil dari cache `ticker-tape` 5d yang sudah ada di memori frontend — **0 request per kartu**!).<br>8. **Optimasi Render & Loading UX:** Hapus SVG `<filter><feGaussianBlur>` pada 80 kartu di `DashboardView` (ganti CSS/stroke bersih) + render bertahap/windowing; kurangi `PAGE_INITIAL_GRACE_MS` & jangan tahan `GlobalLoadingPopup` untuk request sekunder; jangan jadikan auto-run simulasi DCA/Historical sebagai `blocking` saat mount. | Semua di **Opsi E2**, ditambah:<br>9. Adopsi **`@tanstack/react-query`** untuk deduplikasi request otomatis, stale-while-revalidate di browser, background refetch, dan cache sharing lintas seluruh tab/halaman.<br>10. Buat **1 Endpoint BFF Agregat** `GET /api/stocks/:symbol/overview` yang mengembalikan `{ stock, quote, candles, fundamentalsSummary }` dalam 1 HTTP round-trip.<br>11. Virtualisasi tabel/carousel menggunakan `@tanstack/react-virtual`. |
| **Estimasi Dampak** | Jumlah HTTP request per navigasi turun **40–60%**; Dashboard & Search Modal langsung terasa jauh lebih responsif. | Waktu tunggu halaman Detail Saham turun drastis (**>70% lebih cepat** secara nyata & terasa); Watchlist & Admin Quiz bebas *request storm*; scroll Dashboard mulus 60fps. | UX mendekati aplikasi finansial kelas produksi (*instant tab switching* dengan cache browser persisten). |
| **Kompleksitas / Risiko** | Sangat Rendah / Perubahan murni di frontend tanpa mengubah kontrak API. | Rendah–Menengah / Membutuhkan 1 endpoint bulk kecil untuk Admin Quiz & penyesuaian minor di `StockDetailCard` & `WatchlistStockCard`. | Menengah–Tinggi / Menambah dependensi baru & refactor bertahap di seluruh hook data frontend. |

---

## 6. Rekomendasi Kombinasi & Roadmap Bertahap

Jika target kita adalah **dampak kecepatan terbesar dengan risiko terendah dan tanpa menambah biaya infrastruktur baru** (tetap 1 Node.js + 1 PostgreSQL 17, cocok untuk Laragon lokal maupun Render Free Tier), kombinasi yang paling optimal adalah **Paket Opsi B (Balanced) yang dieksekusi dalam 3 Fase**:

### Fase 1 — High-Impact Quick Wins (Estimasi Penurunan Latensi 60–75%)
1. Perbaiki bug `interval === "1d"` → `range = "max"` di `marketDataService.js:126` & hapus `ticker.cashflow` dead call + 3x `ticker.info` di `fetchFinancialHistory.py`.
2. Ubah `classifySentiment()` 1-per-1 di `newsService.js` menjadi `classifySentimentBatch(..., { batchSize: 10, useCache: true })` + paralelkan 3 RSS feed dengan timeout.
3. Pasang **Singleflight Lock (`Map` in-flight)** di `stockController.js` (`fetchFinancialDataFromSource`), `marketDataService.js` (`getTickerTape`, `fetchYahooChart`), `marketSentimentService.js`, `newsService.js`, dan `cmsLearningService.js` (`ensureCmsHierarchyInitialized`).
4. Matikan `log: ["query"]` default di `backend/src/lib/prisma.js` (ubah jadi opt-in lewat env `PRISMA_LOG_QUERIES=true`).
5. Di frontend: perbaiki waterfall & duplikasi `DashboardView.jsx` (`Promise.all` + cache `getTickerTape`), alihkan 6 komponen ke `fetchIdx80Catalog()`, dan tunda fetch `StockPeerComparisonSection` + `CompanyNewsSection` hingga masuk viewport (`IntersectionObserver`) atau tab diklik.

### Fase 2 — Database & Query Hardening (Migrasi Aditif Aman)
1. Buat 1 migrasi Prisma aditif: tutup *migration drift* CMS + tambahkan indeks komposit (`news_sentiment`, `ai_analysis_logs`, `quiz_attempts`, `virtual_transactions`, `stock_fundamentals.market_cap`) + `pg_trgm` GIN + `news_sentiment.url_hash` unik + hapus 4 indeks redundan.
2. Terapkan narrow `select` pada `getAdminCmsTree`, `listModules`, `listQuizzesByModule`, `searchLlmKnowledgeChunks` (dengan DB pre-filter), `getAllStocks`, dan `marketSentimentService`.
3. Ganti `quizAttempt.findMany(take: 500)` → `groupBy`, hilangkan query redundan di `getPublicLessonDetail` & `recordPortfolioSnapshotForUser`, dan tambahkan endpoint bulk `GET /api/admin/quizzes`.
4. Tambahkan konfigurasi pool pada `DATABASE_URL` + batching `apiCache.upsert` + TTL cleanup periodik `api_cache`.

### Fase 3 — Arsitektur Resilien (SWR, Eliminasi Python di Hot Path & L1 Cache)
1. Implementasikan **L1 In-Memory Cache + Stale-While-Revalidate (SWR)** untuk `ticker-tape`, `market-overview`, `market-sentiment`, `sector-rotation`, dan `news` (serta izinkan cache partial jangka pendek).
2. Pisahkan `fetchFinancialDataFromSource` keluar dari `/quote` (gunakan `stock_fundamentals` DB instan + SWR) dan pertimbangkan migrasi `fetchFinancialHistory.py` ke `yahoo-finance2` di Node.js untuk menghemat RAM Render Free Tier.
3. Optimasi `WatchlistStockCard` (pakai sparkline dari cache `ticker-tape` tanpa fan-out), `loadingBus.js` (jangan blokir/tahan popup pada fetch sekunder), dan hilangkan 80 SVG `feGaussianBlur` filter di `DashboardView`.

---

## 7. Checklist Verifikasi Nanti (Setelah Pemilihan Solusi & Sebelum Claim Selesai)

Saat kita masuk ke tahap eksekusi nanti, efektivitas perbaikan akan diukur secara objektif dengan:
1. **PostgreSQL `EXPLAIN (ANALYZE, BUFFERS)`** pada 5 query terpanas (`news_sentiment` company search, `stock_screener`, `learning_notes`, `quiz_attempts` max score, `learning_lesson_progress`) — memverifikasi transisi dari `Seq Scan` → `Index Scan` / `Bitmap Index Scan`.
2. **Ukuran Tabel & Bloat Check** (`pg_total_relation_size('api_cache')`, jumlah baris expired di `api_cache`, dan total baris `news_sentiment`).
3. **Network Waterfall DevTools** pada 4 halaman utama (`/dashboard`, `/saham/BBCA`, `/market`, `/admin` → Bank Soal): membandingkan jumlah request HTTP, ukuran transfer payload (KB/MB), dan *Total Page Load Time* sebelum vs sesudah.
4. **Regresi & Validasi Otomatis:** `npx --prefix backend prisma validate`, `npm test --prefix backend`, `npm run lint --prefix frontend`, dan `npm run build --prefix frontend`.

---

## 8. Poin Diskusi Sebelum Eksekusi

Sebelum ada satu baris kode pun diubah, mari kita sepakati beberapa keputusan penting:
1. **Cakupan Fase Pertama:** Apakah Anda ingin memulai dari **Fase 1 (Quick Wins tanpa migrasi DB)** terlebih dahulu agar langsung terasa cepat, atau langsung menggabungkan **Fase 1 + Fase 2 (termasuk migrasi indeks PostgreSQL)**?
2. **Nasib `fetchFinancialHistory.py`:** Apakah Anda lebih nyaman **Opsi D1** (tetap pakai Python `yfinance` tapi dioptimasi + dikeluarkan dari `/quote` + singleflight) atau **Opsi D2** (migrasi ke Node.js `yahoo-finance2` agar lebih hemat RAM di Render Free Tier)?
3. **Strategi Cache & Kesegaran Data Pasar:** Apakah pola **Stale-While-Revalidate (Opsi C2)** dapat diterima — artinya jika cache 15–30 menit kedaluwarsa, user langsung menerima data terakhir dalam <50 ms sementara server memperbarui data dari Yahoo/RSS di belakang layar untuk request berikutnya?
4. **Ekstensi PostgreSQL (`pg_trgm`):** Database produksi Anda saat ini berjalan di mana (PostgreSQL lokal Laragon / Neon / Supabase / Render PostgreSQL)? Ini menentukan apakah kita langsung memasang `CREATE EXTENSION IF NOT EXISTS pg_trgm` dalam migrasi atau memakai indeks B-Tree + `tsvector` standar.

---

## 9. Analisis Komparatif Performa: Lokal vs Production (Masalah & Solusi)

Meskipun basis kodenya sama, gejala kelambatan di **Lokal** dan **Production** dipicu oleh hambatan (*bottleneck*) yang berbeda.

### A. Perbandingan Karakteristik Lingkungan

| Aspek | Lokal (`Laragon + Vite Dev + Postgres Lokal`) | Production (`Vercel + Railway/Render Docker + Neon Postgres`) |
| :--- | :--- | :--- |
| **Latensi DB per Query** | `< 1 ms` (`localhost`), tetapi **terhambat stdout logging sinkron** (`log: ["query"]`). | `20 – 60+ ms` per round-trip SSL (ditambah `~500 ms` *wake-up* Neon saat idle), membuat N+1 query terasa 20–50x lebih lambat. |
| **Koneksi & Pool DB** | CPU lokal besar (pool default lebih longgar). | Container kecil (0.1–1 vCPU) → pool default Prisma hanya ~3–5 koneksi; rentan error `P2024` saat burst query paralel. |
| **Subprocess Python (`pandas`/`yfinance`)** | Overhead spawn `python.exe` di Windows tinggi (`2–5 dtk`), namun RAM lokal besar (tidak mudah OOM). | Di container 512 MB (`render.yaml` / Railway Free), 2–3 proses Python bersamaan (~80–150 MB/proses) memicu CPU throttling atau **OOM crash/restart**. |
| **Cold-Start & Restart** | Terjadi tiap `nodemon` / server restart; `ensureCmsHierarchyInitialized()` & `syncIdx80Constituents()` ulang dari awal. | Terjadi tiap deploy atau container *spin-down* setelah idle; `Dockerfile` menjalankan `prisma migrate deploy` lalu langsung menerima traffic saat startup sync berjalan. |
| **Frontend Asset & Chunk** | Vite dev melayani modul ESM unbundled (banyak request modul saat cold load); sudah dibantu `optimizeDeps.include`. | Vercel Edge CDN melayani bundle ter-minify + `manualChunks` (`vendor-recharts`, `vendor-tv-charts`, `vendor-ui`) + `lazyWithRetry.js` (tahan error hash chunk saat redeploy). |

---

### B. Masalah Spesifik di Lokal & Solusinya

| Masalah di Lokal | Bukti di Kode | Solusi Praktis |
| :--- | :--- | :--- |
| **1. Terminal Banjir Log SQL Sinkron** | `backend/src/lib/prisma.js:8` mengaktifkan `log: ["query", "error", "warn"]` saat `NODE_ENV === "development"`. Setiap upsert `api_cache` JSONB multi-MB mencetak teks raksasa ke terminal PowerShell. | Matikan `"query"` dari default dev; aktifkan hanya saat debugging via env opt-in `PRISMA_LOG_QUERIES=true`. |
| **2. Spawn `python.exe` Windows Lambat Saat Buka Saham** | `stockController.js:570` memanggil `execFile("python", ["fetchFinancialHistory.py"])` tanpa *singleflight*, lengkap dengan dead call `ticker.cashflow` (`L206`) & Google Translate sinkron (`L67`). | Tambahkan *singleflight `Map`* di `stockController.js`, hapus `ticker.cashflow`, jadikan terjemahan opsional/timeout singkat, atau migrasikan ke `yahoo-finance2` (Node.js). |
| **3. Dev Restart Memicu Ulang Seeding Kurikulum (~130–160 Query)** | `cmsLearningService.js:263` memakai flag memori `let isInitialized = false` tanpa `initPromise` atau pengecekan versi di DB. | Simpan hash/versi kurikulum di `api_cache` (1 query cek ringan), dan gunakan `initPromise` agar request paralel tidak saling menumpuk. |
| **4. Waterfall + `GlobalLoadingPopup` Menahan Layar** | `loadingBus.js` (`PAGE_INITIAL_GRACE_MS = 420ms`) menunggu request *below-the-fold* (`StockPeerComparisonSection`, `CompanyNewsSection`) dan hover fetch `TopMoversSection`. | Tunda fetch *below-the-fold* dengan `IntersectionObserver`, beri `{ loading: false }` untuk fetch non-kritis, dan gunakan `fetchIdx80Catalog()` di 6 halaman yang masih memanggil `listStocks` langsung. |

---

### C. Masalah Spesifik di Production & Solusinya

| Masalah di Production | Bukti di Kode | Solusi Praktis |
| :--- | :--- | :--- |
| **1. Efek Lipat N+1 Query + Latensi Jaringan Neon/Postgres** | `newsService.js` (loop `findFirst` by `title` tanpa indeks), `getPublicLessonDetail` (10+ query), dan `AdminQuizManagement` (12+ request paralel). Di lokal <50 ms, di production menjadi **1–4 detik**. | Terapkan migrasi indeks komposit + `pg_trgm` + `url_hash` unik (`createMany({ skipDuplicates: true })`), perbaiki *migration drift* CMS, dan buat endpoint bulk `GET /api/admin/quizzes`. |
| **2. Pool Exhaustion (`P2024`) pada Container Kecil** | `DATABASE_URL` belum menyertakan `connection_limit` / `pool_timeout`; `newsService.js:775` menembakkan hingga 70 `apiCache.upsert` paralel sekaligus. | Set parameter pool eksplisit pada `DATABASE_URL` (mis. `?connection_limit=5&pool_timeout=20` sesuai kuota container) dan batasi konkurensi batch `apiCache.upsert` (chunk 5 atau bulk SQL `ON CONFLICT`). |
| **3. Risiko OOM & CPU Throttling Saat Cold-Start & Python Spike** | `Dockerfile` (`node` + `python3/pandas`), `server.js` menjalankan `syncIdx80Constituents()` (160 upsert serial), + 2–3 subprocess Python bersamaan saat beberapa user membuka saham berbeda. | Keluarkan Python dari hot-path `/quote` (baca `stock_fundamentals` DB instan <10 ms), gunakan `yahoo-finance2` di Node.js untuk menghemat ~150 MB RAM/proses, dan gunakan singleflight global. |
| **4. Kegagalan Cache Parsial & Serial Gemini Fallback** | `marketSentimentService.js:1868, 2015` menolak menyimpan cache jika `isComplete === false`; `newsService.js:818` memanggil Gemini 1-per-1 serial (`useCache: false`); `geminiClient.js` mencoba model fallback berantai saat timeout/rate-limit. | Izinkan cache *partial* ber-TTL pendek (2 menit) + pola **Stale-While-Revalidate (SWR)**; ubah seluruh pemanggilan berita menjadi `classifySentimentBatch(..., { batchSize: 10, useCache: true })`. |
| **5. Bloat Tabel `api_cache` & `ai_analysis_logs` di Storage Free Tier** | Bug `interval === "1d"` memaksa `range = "max"` (20+ tahun candle disimpan 4x per emiten), tidak ada TTL cleanup `api_cache`, dan `aiAuditLogger` menyimpan seluruh `contextDataBucket` JSONB per chat. | Perbaiki bug `range` di `marketDataService.js:126`, jalankan TTL sweeper berkala (`DELETE FROM api_cache WHERE expires_at < NOW()`), dan ringkas payload `grounded_context` di `aiAuditLogger`. |
