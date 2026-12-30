# Arsitektur & Analisis Integrasi AI LLM: AI Financial Assistant vs Investpedia Tutor

> **Status Dokumen**: Audit Arsitektur *As-Is* & Rekomendasi Cetak Biru *To-Be* (ADR Reference)  
> **Lingkup**: Sub-Sistem 1 (`AI Financial Assistant`, `Macro AI`, `News Sentiment`) & Sub-Sistem 2 (`Investpedia Tutor`, `Quiz LLM Evaluator`)  
> **Sumber Kebenaran**: Diverifikasi langsung terhadap kode sumber aktual (`backend/src/`, `frontend/src/`, `backend/prisma/schema.prisma`) dan seluruh dokumentasi di `context/` serta root repositori.

---

## 1. Ringkasan Eksekutif

### Apakah AI Financial Assistant dan Investpedia Tutor Terhubung Saat Ini?

**Jawaban singkat: Terhubung secara PARSIAL pada lapisan infrastruktur dasar dan sebagian kecil utilitas backend, tetapi TERPISAH pada lapisan pipeline AI, konteks pengetahuan, *system prompt*, validasi anti-halusinasi, dan pengalaman pengguna (UX).**

1. **Yang Sudah Terhubung (*Shared*)**:
   - Menggunakan kredensial `GEMINI_API_KEY` dan variabel `GEMINI_MODEL` yang sama di `backend/.env`.
   - Berada pada satu router Express (`backend/src/routes/aiRoutes.js`), satu controller (`backend/src/controllers/aiController.js`), satu skema validasi Zod (`askTutorBodySchema` di `backend/src/validators/aiValidators.js`), dan berbagi satu *rate limiter* (`aiTutorRateLimiter`: 20 permintaan/60 detik).
   - `aiFinancialAssistantService.js` meng-import beberapa konstanta dan fungsi resolusi emiten (`DEFAULT_GEMINI_MODEL`, `FALLBACK_GEMINI_MODEL`, `DEFAULT_GEMINI_TIMEOUT_MS`, dan `resolveAndFetchStockContexts`) langsung dari `aiTutorService.js`.
   - Keduanya menulis log ke tabel database PostgreSQL yang sama (`ai_analysis_logs`).
   - Di frontend, tombol **"Layar Penuh"** pada `AiTutorDrawer.jsx` mengarahkan pengguna ke rute `/ai` (`AiFinancialAssistantPage.jsx`).

2. **Yang Terpisah / Terputus (*Disconnected*)**:
   - **Endpoint & Orkestrator Berbeda**: `/ai` memanggil `POST /api/ai/assistant` (`aiFinancialAssistantService.js`), sedangkan panel tutor di halaman edukasi `/learn/:slug` memanggil `POST /api/ai/tutor` (`aiTutorService.js`).
   - **Konteks Pengetahuan Asimetris**: AI Financial Assistant memakai **4 Pilar Context Data Bucket** (berita RSS *live*, laporan keuangan 4 kuartal/TTM/tahunan, indikator teknikal MA20/MA50/MA200/RSI-14/volume, dan sentimen makro IDX80), tetapi **sama sekali tidak membaca materi kurikulum CMS/RAG**. Sebaliknya, Investpedia Tutor membaca **RAG Kurikulum CMS (`PUBLISHED` only)** dan data saham dasar dari DB, tetapi tidak mengakses indikator teknikal, riwayat laporan keuangan kuartalan, ataupun *live RSS enrichment*.
   - **Validasi & Guardrail Tidak Seragam**: AI Financial Assistant memiliki validator konsistensi faktual numerik KF-15 (`validateAssistantResponse`), deteksi pertanyaan di luar domain (`isOutOfDomainQuery`), *reasoning trace*, dan widget visual interaktif. Investpedia Tutor belum memiliki validator numerik KF-15 (skor konsistensi di-hardcode `96.0` / `98.5`), tidak memiliki filter *out-of-domain* ketat, dan hanya mengeluarkan markdown 5 tahap.
   - **Handoff UX Terputus**: Klik tombol **"Layar Penuh"** pada `AiTutorDrawer.jsx` membuka halaman `/ai` dalam keadaan **kosong tanpa membawa riwayat percakapan ataupun konteks materi pelajaran yang sedang dibaca**.
   - **Fragmentasi Klien Gemini & Drift Konfigurasi**: Terdapat **5 layanan backend terpisah** yang masing-masing memanggil `fetch("https://generativelanguage.googleapis.com/...")` secara mandiri dengan nilai fallback `DEFAULT_GEMINI_MODEL` yang berbeda-beda (`gemini-3.5-flash-lite`, `gemini-2.0-flash`, `gemini-1.5-flash`, sementara `.env.example` menulis `gemini-2.5-flash`).

### Rekomendasi Praktik Terbaik

**Jangan lakukan *Full Merge* (satu prompt raksasa monolitik) dan jangan pula biarkan *Full Separation* (terfragmentasi seperti sekarang).**  
Praktik terbaik industri dan akademik untuk kasus Investpedia adalah **Arsitektur Hibrida "Unified AI Core + Specialized Domain Modes" (*Hub-and-Spoke*)**:

> **Prinsip Utama**: *Satukan infrastruktur inti LLM, guardrail keamanan, logging, dan penyedia konteks modular di satu fondasi bersama; tetapi tetap pisahkan persona prompt, kontrak output, aturan evaluasi, dan permukaan UI sesuai peran tugasnya.*

---

## 2. Audit Kondisi Saat Ini (*As-Is Architecture*)

### 2.1 Peta Seluruh Integrasi Gemini LLM di Repositori

Hasil penelusuran seluruh kode backend menunjukkan bahwa platform Investpedia saat ini memiliki **5 titik integrasi aktif** ke Google Gemini API (ditambah 1 implementasi *legacy* yang masih tertinggal):

| No | Fitur / Peran AI | File Service Backend | Endpoint / Pemicu | Default Model di Kode (jika `GEMINI_MODEL` kosong) | Timeout | Logging DB |
|---|---|---|---|---|---|---|
| 1 | **AI Financial Assistant** | `backend/src/services/aiFinancialAssistantService.js` | `POST /api/ai/assistant` | `gemini-3.5-flash-lite` (fallback `gemini-3.1-flash-lite`, di-import dari `aiTutorService.js`) | `10.000 ms` | `ai_analysis_logs` |
| 2 | **Investpedia Tutor (AI Investment Tutor)** | `backend/src/services/aiTutorService.js` | `POST /api/ai/tutor` | `gemini-3.5-flash-lite` (fallback `gemini-3.1-flash-lite`) | `10.000 ms` | `ai_analysis_logs` |
| 3 | **Quiz LLM Evaluator** | `backend/src/services/quizEvaluationService.js` | `POST /api/learning/modules/:id/quiz/submit` | `gemini-2.0-flash` | `5.000 ms` | `quiz_attempts.ai_feedback_payload` |
| 4 | **Macro Market Sentiment AI** | `backend/src/services/marketSentimentService.js` | `POST /api/ai/market-analysis` | `gemini-1.5-flash` | `9.000 ms` | `api_cache` (`context_bucket_market_economic_summary`) |
| 5 | **Batch News Sentiment Classifier** | `backend/src/services/newsService.js` | Internal saat sinkronisasi berita RSS | `gemini-1.5-flash` | Default / internal | `news_sentiment` |
| 6 | *(Legacy / Tidak Terpakai)* | `backend/src/services/cmsLearningService.js` (baris ~1501) | Salinan fungsi tutor lama sebelum ekstraksi ke `aiTutorService.js` | `gemini-1.5-flash` | `8.000 ms` | `ai_analysis_logs` |

Sementara itu, `backend/.env.example` dan `context/04-setup/ai-investment-tutor-setup.md` menetapkan `GEMINI_MODEL="gemini-2.5-flash"`. Selama variabel lingkungan `GEMINI_MODEL` diisi di server, seluruh layanan akan mengikuti nilai `.env`. Namun apabila `GEMINI_MODEL` tidak diatur, lima layanan tersebut akan memanggil tiga generasi model yang berbeda-beda.

---

### 2.2 Diagram Alur Arsitektur Saat Ini (*As-Is*)

```mermaid
flowchart TD
    subgraph FE["Frontend (React SPA - App.jsx)"]
        UI_AI["/ai -> AiFinancialAssistantPage.jsx\n(localStorage: investpedia_ai_financial_assistant_threads_v1)"]
        UI_TUTOR["/learn/:slug -> AiTutorDrawer.jsx\n(useState lokal, hilang saat refresh)"]
        UI_LEGACY1["[ORPHANED] AiAssistantChatPage.jsx"]
        UI_LEGACY2["[ORPHANED] AiAssistantView.jsx (Mockup setTimeout)"]
    end

    UI_TUTOR -. "Tombol 'Layar Penuh'\n(TANPA bawa histori & materi aktif)" .-> UI_AI

    subgraph API["apiClient.js + Express aiRoutes.js + aiController.js"]
        VAL["Shared: optionalAuthenticateToken\n+ aiTutorRateLimiter (20/60s)\n+ askTutorBodySchema (Zod)"]
        EP_A["POST /api/ai/assistant"]
        EP_T["POST /api/ai/tutor"]
    end

    UI_AI -->|"aiTutorApi.askAssistant()"| EP_A
    UI_TUTOR -->|"fetchFormattedTutorReply()\n-> aiTutorApi.askTutor()"| EP_T

    EP_A --> VAL
    EP_T --> VAL

    subgraph SVC_A["aiFinancialAssistantService.js"]
        CTX_A["4 Pilar Context Data Bucket:\n1. Live RSS + News Sentiment\n2. Fundamentals + 4Q/TTM/Annual\n3. OHLCV 1Y + MA20/50/200 + RSI-14 + Vol\n4. IDX80 Fear & Greed + Sektor"]
        PROM_A["ASSISTANT_SYSTEM_INSTRUCTION\n+ Out-of-Domain Filter\n+ KF-15 Numeric Validator\n+ Trace & Visual Widgets"]
        FETCH_A["Direct fetch() ke Gemini API"]
    end

    subgraph SVC_T["aiTutorService.js"]
        CTX_T["RAG Kurikulum + Konteks Ringan:\n1. Active Lesson (PUBLISHED)\n2. Top-3 RAG Chunks (Keyword)\n3. Stock DB Dasar (resolveAndFetchStockContexts)\n4. Market Context Bucket Ringan"]
        PROM_T["TUTOR_SYSTEM_INSTRUCTION\n(Format Baku 5 Tahap)\n+ Speculative Regex Guard\n(Skor KF-15 Hardcoded 96.0/98.5)"]
        FETCH_T["Direct fetch() ke Gemini API"]
    end

    VAL --> CTX_A --> PROM_A --> FETCH_A
    VAL --> CTX_T --> PROM_T --> FETCH_T

    CTX_A -. "Import helper:\nresolveAndFetchStockContexts\n& konstanta model" .-> SVC_T

    GEMINI["Google Gemini API\n(Shared GEMINI_API_KEY & GEMINI_MODEL)"]
    DB_LOG[("PostgreSQL: ai_analysis_logs\n(Tercampur tanpa kolom ai_mode)")]

    FETCH_A --> GEMINI
    FETCH_T --> GEMINI
    SVC_A --> DB_LOG
    SVC_T --> DB_LOG
```

---

### 2.3 Matriks Perbandingan Detail: AI Financial Assistant vs Investpedia Tutor

| Dimensi | AI Financial Assistant | Investpedia Tutor (Modul Edukasi) | Status Keterhubungan |
|---|---|---|---|
| **Rute & Komponen UI Aktif** | `/ai` → `frontend/src/components/ai-assistant/AiFinancialAssistantPage.jsx` | Drawer kanan di `/learn/:slug` → `frontend/src/components/learning/AiTutorDrawer.jsx` | Terpisah; tombol *Layar Penuh* hanya ganti tab ke `/ai` tanpa transfer konteks |
| **Client Helper Frontend** | Langsung memanggil `aiTutorApi.askAssistant()` di `AiFinancialAssistantPage.jsx` | Memanggil `fetchFormattedTutorReply()` di `utils/aiChatHelpers.js` → `aiTutorApi.askTutor()` | Berbagi objek `aiTutorApi` di `apiClient.js`, tetapi method dan payload berbeda |
| **Endpoint Backend** | `POST /api/ai/assistant` | `POST /api/ai/tutor` (didukung `GET /api/ai/knowledge/*`) | Terpisah dalam satu router `aiRoutes.js` |
| **Validator & Rate Limiter** | `askTutorBodySchema` + `aiTutorRateLimiter` (20 req / 60 dtk) | `askTutorBodySchema` + `aiTutorRateLimiter` (20 req / 60 dtk) | **Terhubung** (berbagi kuota bucket yang sama per user/IP) |
| **Service Backend** | `aiFinancialAssistantService.js` (~2.228 baris) | `aiTutorService.js` (~986 baris) | Terhubung parsial via import `resolveAndFetchStockContexts` & konstanta model |
| **Konfigurasi LLM** | `GEMINI_API_KEY`, `GEMINI_MODEL`, default `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` | `GEMINI_API_KEY`, `GEMINI_MODEL`, default `gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` | **Terhubung** (konstanta sama, namun pemanggilan HTTP `fetch` diduplikasi) |
| **Akses Kurikulum CMS (RAG)** | **Tidak ada** (tidak memanggil `getLlmLessonKnowledge` atau `searchLlmKnowledgeChunks`) | **Ada** (memuat materi `PUBLISHED` aktif + top-3 chunk pencarian keyword) | **Terpisah total** |
| **Akses Data Saham & Pasar** | **Sangat dalam (4 Pilar)**: Live RSS, fundamental + 4 kuartal/TTM/tahunan, Yahoo OHLCV 1Y + MA20/50/200 + RSI-14 + volume 20H, Fear & Greed IDX80, direktori sektor | **Ringan**: Harga & rasio DB dasar + berita 30 hari dari DB (`resolveAndFetchStockContexts`) + ringkasan market cache | Asimetris (Assistant jauh lebih kaya data pasar) |
| **System Instruction & Persona** | Analis pasar modal IDX adaptif (`BEGINNER` vs `EXPERIENCED`, gaya `Ringkas`/`Mendalam`, fokus 4 pilar, anti data-dumping) | Tutor edukasi formal dengan format baku 5 bagian (`1. Ringkasan & Definisi` s.d. `5. Catatan Risiko`) | **Terpisah** |
| **Filter Out-of-Domain** | Ya (`isOutOfDomainQuery` menolak topik non-pasar modal seperti masakan/coding/game) | Tidak ada filter *out-of-domain* terprogram (hanya mengandalkan prompt & regex spekulatif) | Tidak seragam |
| **Validasi Anti-Halusinasi (KF-15)** | Ketat: `validateAssistantResponse()` memeriksa kecocokan angka rasio, harga, laporan keuangan, & sitasi berita; memblokir halusinasi rasio (`UNSUPPORTED_RESPONSE_BLOCKED`) | Belum ada validasi angka pasca-generasi; hanya cek regex `UNSAFE_ADVICE_OUTPUT_PATTERN` dan hardcode skor `96.0` / `98.5` | Tidak seragam |
| **Keluaran Tambahan UI** | `trace` (ThinkingState per pilar), `widgets` (grafik harga, kartu metrik, berita), `timing`, `validation` | Hanya teks Markdown `answer`, `context.chunksUsed`, `stocksAnalyzed`, `disclaimer` | Berbeda kontrak respons |
| **Persistensi Riwayat Chat** | Multi-thread persisten di `localStorage` (`investpedia_ai_financial_assistant_threads_v1`, maks 30 thread) | Ephemeral React `useState([])` — hilang ketika drawer unmount / refresh halaman | **Terpisah total** |
| **Multi-Turn Memory ke Gemini** | Stateless (hanya mengirim 1 pertanyaan terbaru, tanpa array riwayat chat sebelumnya) | Stateless (hanya mengirim 1 pertanyaan terbaru, tanpa array riwayat chat sebelumnya) | Sama-sama *single-turn* |
| **Audit Log Database** | Menulis ke `ai_analysis_logs` | Menulis ke `ai_analysis_logs` | Tercampur di 1 tabel tanpa kolom pembeda `ai_mode` |

---

### 2.4 Temuan Penting & Celah Teknis dari Audit Kode

1. **Handoff "Layar Penuh" yang Putus Konteks (`AiTutorDrawer.jsx:114-121` & `App.jsx:922`)**:
   Saat pengguna belajar di `/learn/:slug`, membuka `AiTutorDrawer`, lalu menekan tombol **Layar Penuh**, `App.jsx` hanya menjalankan `setActiveTab("ai")`. Pengguna berpindah ke `AiFinancialAssistantPage` tanpa membawa histori pertanyaan sebelumnya, tanpa membawa `lessonId`/`lessonSlug`, dan beralih dari endpoint `/api/ai/tutor` ke `/api/ai/assistant` yang tidak mengenal konten kurikulum.
2. **Komponen Frontend & Kode Backend *Orphaned* (Legacy)**:
   - `frontend/src/components/learning/AiAssistantChatPage.jsx`: Halaman chat penuh lama yang dulu memanggil `/api/ai/tutor` (memakai `investpedia_ai_chat_threads_v2`), kini tidak di-import di `App.jsx`.
   - `frontend/src/components/views/AiAssistantView.jsx`: Prototipe statis awal (`setTimeout` 700ms dengan *role switcher* `FINANCIAL_ASSISTANT` vs `INVESTMENT_TUTOR`), tidak pernah dihubungkan ke backend dan tidak di-import di `App.jsx`.
   - `backend/src/services/cmsLearningService.js` (baris ~1501): Masih menyimpan implementasi panggilan Gemini tutor versi lama (`gemini-1.5-flash`) yang sudah digantikan oleh `aiTutorService.js`.
3. **Tabel `ai_analysis_logs` Tidak Membedakan Sumber Layanan**:
   Model `AiAnalysisLog` di `backend/prisma/schema.prisma` hanya menyimpan `userId`, `symbol`, `investorProfile`, `userQuestion`, `groundedContext`, `aiResponse`, `factualConsistencyScore`, `hallucinationFlag`, `latencyMs`, `createdAt`. Tidak ada kolom `aiMode`, `responseSource`, atau `modelUsed`, sehingga analisis evaluasi skripsi harus membedah isi JSON `groundedContext` secara manual untuk memisahkan log Assistant vs Tutor.
4. **Duplikasi Logika Keamanan & Klien HTTP Gemini**:
   Regex `SPECULATIVE_REQUEST_PATTERN`, `UNSAFE_ADVICE_OUTPUT_PATTERN`, dan blok `fetch(.../models/...:generateContent)` ditulis ulang di beberapa file. Jika kebijakan keamanan atau nama model Gemini berubah, pembaruan rawan tertinggal di salah satu file.

---

## 3. Audit File Dokumentasi Terkait (*Documentation Gap Analysis*)

Pemeriksaan terhadap seluruh berkas dokumentasi di repositori menunjukkan adanya **akar sejarah pemisahan tim** dan beberapa **ketidaksinkronan antara dokumen perencanaan dengan implementasi aktual**:

| File Dokumentasi | Apa yang Dibahas Terkait AI Assistant & Tutor | Kesesuaian / Gap terhadap Kode Aktual |
|---|---|---|
| [`context/05-modules/ai-assistant.md`](./ai-assistant.md) | Merancang **satu modul AI terpusat** (`AIService.js` + `ContextBuilder.js`) yang melayani dua peran persona: *AI Financial Assistant* dan *AI Investment Tutor*, dengan 6 endpoint (`/stock-analysis`, `/stock-comparison`, `/market-analysis`, `/portfolio-analysis`, `/dca-analysis`, `/tutor`). | **Belum sinkron**: Implementasi aktual mengonsolidasikan 5 endpoint riset menjadi `POST /api/ai/assistant` + `POST /api/ai/market-analysis`, sedangkan `/api/ai/tutor` berdiri di service terpisah (`aiTutorService.js`) tanpa shared `AIService`/`GeminiClient`. |
| [`context/05-modules/investment-learning.md`](./investment-learning.md) | Menjelaskan secara jelas batas antara **Evaluasi Pemahaman Kuis LLM (`KF-17`)** dan **AI Investment Tutor (`KF-07`, `POST /api/ai/tutor`)**. | Akurat untuk lingkup edukasi, tetapi **belum membahas** relasi, integrasi, atau handoff antara AI Investment Tutor dan AI Financial Assistant. |
| [`context/04-setup/ai-investment-tutor-setup.md`](../04-setup/ai-investment-tutor-setup.md) | Panduan setup `GEMINI_API_KEY`, `GEMINI_MODEL=gemini-2.5-flash`, rate limit, RAG kurikulum, dan verifikasi. Menyebut halaman `/ai` sebagai antarmuka AI Investment Tutor. | **Perlu pembaruan**: Saat ini rute `/ai` di `App.jsx` telah dipakai oleh `AiFinancialAssistantPage` (`/api/ai/assistant`), bukan AI Investment Tutor (`/api/ai/tutor`). |
| [`AGENT_PROJECT_MEMORY.md`](../../AGENT_PROJECT_MEMORY.md) (Bagian 8.1) | Mendokumentasikan pemisahan tegas **Sub-Sistem 1 (Fayiz: Stock Analysis & AI Financial Assistant)** vs **Sub-Sistem 2 (Firman: Portofolio, Edukasi, Kuis LLM & AI Investment Tutor)**, serta pemisahan `FT-LLM-01` (Quiz Evaluator) vs `FT-TUTR-01` (AI Tutor). | Menjelaskan **alasan historis** mengapa dua service AI terpisah terbentuk, tetapi belum mendokumentasikan arsitektur integrasi pasca-merge kedua sub-sistem. |
| [`context/03-management/decisions.md`](../03-management/decisions.md) | Memuat ADR D001 (*Context-Grounded Architecture*) dan D002 (*Dual-Audience: Pemula vs Berpengalaman*). | Belum ada ADR khusus yang menetapkan strategi integrasi antar-layanan LLM pasca-penggabungan Sub-Sistem 1 dan Sub-Sistem 2. |
| [`context/01-project/architecture.md`](../01-project/architecture.md) & [`context/02-development/api.md`](../02-development/api.md) | Menggambarkan `AIService` & `ContextBuilder` tunggal serta daftar 6 endpoint AI lama (`/stock-analysis`, `/dca-analysis`, dll.). | Daftar endpoint tertinggal dibanding kode aktual (`aiRoutes.js` & `swaggerRoutes.js`). |
| [`LAPORAN_PROGRES_PROYEK.md`](../../LAPORAN_PROGRES_PROYEK.md) | Mencatat bahwa kedua sub-sistem sudah selesai dan digabung ke `main`, dengan `aiFinancialAssistantService.js` dan `aiTutorService.js` sebagai dua modul terpisah. | Mencerminkan kondisi kode aktual secara akurat, namun belum membahas konsolidasi arsitektur AI. |
| [`backend/src/routes/swaggerRoutes.js`](../../backend/src/routes/swaggerRoutes.js) | Mendokumentasikan 5 endpoint AI aktual: `/api/ai/knowledge/lessons/{lessonId}`, `/api/ai/knowledge/search`, `/api/ai/tutor`, `/api/ai/assistant`, `/api/ai/market-analysis`. | Paling selaras dengan kode backend saat ini. |

---

## 4. Analisis Praktik Terbaik: Digabung vs Dipisah?

Untuk menentukan arsitektur terbaik, berikut evaluasi objektif terhadap tiga pendekatan utama dengan mempertimbangkan kebutuhan produk, keandalan LLM, biaya token, keamanan, dan kebutuhan evaluasi skripsi.

### 4.1 Perbandingan 3 Opsi Arsitektur

#### Opsi A: *Full Merge* (1 Endpoint, 1 System Prompt, 1 Pipeline Monolitik)
Seluruh percakapan (analisis fundamental, teknikal, berita, makro, hingga tanya materi edukasi) dilewatkan ke satu prompt dan satu alur *context builder* yang sama.

- **Kelebihan**: Hanya ada satu endpoint dan satu ruang chat.
- **Kelemahan & Risiko Kritis**:
  1. ***Prompt Dilution* & Konflik Persona**: Instruksi analis ringkas untuk investor berpengalaman (*"langsung ke rasio kuantitatif tanpa definisi dasar"*) bertabrakan langsung dengan instruksi pedagogis tutor (*"jelaskan bertahap 5 bagian: Definisi → Rumus → Contoh → Cara Membaca → Risiko"*). LLM cenderung menghasilkan respons yang tanggung (terlalu panjang untuk analis, atau terlalu teknis untuk pelajar).
  2. ***Context Bloat*, Latensi Tinggi & Pemborosan Token**: Jika pengguna di modul edukasi hanya bertanya *"Apa perbedaan capital gain dan dividen?"*, menjalankan seluruh 4 Pilar Context Builder (live Yahoo Finance, Python financial history, live RSS scraping) akan menambah latensi 1–3 detik dan ribuan token tidak relevan.
  3. **Pencemaran Metrik Evaluasi Skripsi**: Evaluasi *Factual Consistency* dan *Hallucination Rate* data pasar riil (KF-15) tercampur dengan evaluasi kualitas penjelasan kurikulum konseptual.

#### Opsi B: *Full Separation* (Terpisah Total — Status Quo)
Mempertahankan `aiFinancialAssistantService.js`, `aiTutorService.js`, `quizEvaluationService.js`, `marketSentimentService.js`, dan `newsService.js` masing-masing mengelola klien Gemini, model, guardrail, dan konteks secara terpisah.

- **Kelebihan**: Isolasi domain penuh; tidak perlu refaktor jangka pendek.
- **Kelemahan & Risiko Kritis**:
  1. ***Configuration & Security Drift***: Sudah terbukti terjadi saat ini (3 default model berbeda di 5 file, regex guardrail diduplikasi di banyak lokasi).
  2. ***Broken UX Handoff***: Pengguna yang belajar di `/learn/:slug` lalu klik *Layar Penuh* kehilangan konteks materi dan histori diskusi.
  3. **Kurikulum Terisolasi (*Knowledge Silo*)**: Ketika pengguna pemula di `/ai` menanyakan definisi rasio atau konsep pasar modal, AI Financial Assistant tidak merujuk materi resmi yang sudah dikurasi admin di CMS Investpedia.
  4. **Biaya Pemeliharaan Tinggi**: Setiap perbaikan *prompt-injection defense*, migrasi versi model Gemini, atau penambahan *multi-turn memory* harus dilakukan berulang kali di berbagai file.

#### Opsi C (REKOMENDASI): Arsitektur Hibrida *"Unified AI Core + Specialized Domain Modes"* (*Hub-and-Spoke*)
Menyatukan lapisan fondasi bersama (*LLM Gateway, Guardrails, Audit Logger, Modular Context Providers*) dan memisahkan lapisan domain (*Orchestrator, System Prompt, Output Schema, dan Evaluasi*).

- **Kelebihan**:
  1. **Single Source of Truth untuk Model & Keamanan**: Ganti model Gemini, ubah timeout, atau perketat aturan anti-prompt-injection cukup di **satu tempat** dan otomatis berlaku ke seluruh fitur AI.
  2. **Persona Tajam & Bebas Konflik**: AI Financial Assistant tetap menjadi analis data pasar 4 pilar yang presisi; Investpedia Tutor tetap menjadi pembimbing pedagogis berbasis kurikulum CMS; Quiz Evaluator tetap menjadi evaluator formatif JSON yang tidak menyentuh skor deterministik.
  3. **Cross-Context Intelligence Secara Selektif (Hemat Latensi & Token)**: AI Assistant bisa menarik definisi resmi dari kurikulum CMS *hanya ketika* pertanyaan mengandung intensi konseptual/pemula, dan AI Tutor bisa menarik snapshot emiten riil *hanya ketika* pengguna menyebut ticker/nama perusahaan.
  4. **UX Mulus (*Seamless Handoff*)**: Transisi dari `AiTutorDrawer` ke layar penuh `/ai` membawa penuh konteks materi & riwayat percakapan.
  5. **Observabilitas & Evaluasi Ilmiah Bersih**: Satu tabel `ai_analysis_logs` dengan kolom `ai_mode` memudahkan pelaporan metrik per sub-sistem untuk skripsi maupun monitoring produksi.

---

### 4.2 Matriks Keputusan Arsitektur

| Kriteria Evaluasi | Opsi A: Full Merge | Opsi B: Full Separation | Opsi C: Hybrid Hub-and-Spoke *(Rekomendasi)* |
|---|---|---|---|
| **Ketepatan Persona & Kualitas Jawaban** | Rendah (konflik instruksi) | Tinggi | **Sangat Tinggi** |
| **Akurasi Anti-Halusinasi (KF-15)** | Sedang (konteks terlalu bising) | Tidak merata (Tutor belum tervalidasi) | **Sangat Tinggi & Merata** |
| **Latensi & Efisiensi Token API** | Buruk (*over-fetching* konteks) | Baik | **Optimal (*selective routing*)** |
| **Konsistensi Keamanan & Guardrail** | Baik | Buruk (duplikasi & drift) | **Sangat Baik (terpusat)** |
| **Pengalaman Pengguna (UX Continuity)** | Baik | Buruk (handoff putus) | **Sangat Baik (handoff mulus)** |
| **Kemudahan Maintenance Jangka Panjang** | Sedang (file God-object) | Buruk (perubahan di 5+ file) | **Sangat Baik (modular)** |
| **Kejelasan Evaluasi Skripsi (Sub-Sistem 1 vs 2)** | Buruk (metrik tercampur) | Sedang (log DB tercampur) | **Sangat Baik (terpisah rapi via `ai_mode`)** |
| **Risiko Refaktor (*Blast Radius*)** | Tinggi (*breaking changes*) | Nol | **Rendah (Strangler Fig bertahap)** |

---

## 5. Cetak Biru Arsitektur Target (*To-Be Architecture Blueprint*)

### 5.1 Diagram Arsitektur 4 Lapisan (*Unified Core + Specialized Modes*)

```mermaid
flowchart TB
    subgraph L1["Layer 1: Presentation & Seamless UX Handoff (Frontend)"]
        F_ASSIST["/ai -> AiFinancialAssistantPage\nMode Switcher: [Analisis Pasar | Tutor Kurikulum]\n(Mendukung handoff ?mode=tutor&lesson=slug)"]
        F_DRAWER["/learn/:slug -> AiTutorDrawer\n(Persistensi per lessonSlug + tombol Layar Penuh\nmembawa histori & konteks materi aktif)"]
        F_QUIZ["/learn/quiz/:id -> ModuleQuizPage\n(Evaluasi Formatif Pasca-Submit)"]
        F_MKT["/market -> MarketSentimentPage\n(Sintesis Makro Harian)"]
    end

    F_DRAWER -- "Handoff Context\n(mode=tutor, lessonSlug, messages)" --> F_ASSIST

    subgraph L2["Layer 2: Specialized Domain Orchestrators (Tetap Terpisah Secara Logis)"]
        O_ASSIST["POST /api/ai/assistant\naiFinancialAssistantService.js\n• Persona: Analis Pasar IDX\n• Output: Markdown + Trace + Widgets\n• Validator: KF-15 Numeric & News Check"]
        O_TUTOR["POST /api/ai/tutor\naiTutorService.js\n• Persona: Pembimbing Pedagogis 5 Tahap\n• Output: Structured Learning Markdown + Citations\n• Rule: Anti-spoiler kuis & terikat materi CMS"]
        O_QUIZ["POST /api/learning/modules/:id/quiz/submit\nquizEvaluationService.js\n• Persona: Evaluator Formatif JSON\n• Rule: Dilarang ubah skor deterministik"]
        O_MACRO["POST /api/ai/market-analysis\nmarketSentimentService.js\n• Persona: Analis Makroekonomi JSON"]
    end

    F_ASSIST -->|"mode=assistant"| O_ASSIST
    F_ASSIST -->|"mode=tutor"| O_TUTOR
    F_DRAWER --> O_TUTOR
    F_QUIZ --> O_QUIZ
    F_MKT --> O_MACRO

    subgraph L3["Layer 3: Modular Context Providers (Selective Context Routing)"]
        P_STOCK["stockContextProvider.js\n• Mode 'light': DB price + rasio + berita DB\n• Mode 'deep': 4 Pilar (Live RSS, 4Q/TTM, OHLCV+MA/RSI)"]
        P_CURR["curriculumContextProvider.js\n• Active Lesson (PUBLISHED only)\n• Keyword/Heading RAG Chunks"]
        P_MKT["marketContextProvider.js\n• IDX80/IHSG, Fear & Greed, Global, Sektor"]
    end

    O_ASSIST --> P_STOCK
    O_ASSIST --> P_MKT
    O_ASSIST -. "Opsional (bila pertanyaan konsep / profil BEGINNER)" .-> P_CURR
    O_TUTOR --> P_CURR
    O_TUTOR -. "Opsional (mode 'light' bila menyebut emiten)" .-> P_STOCK
    O_TUTOR -. "Opsional (bila menanyakan IHSG/pasar)" .-> P_MKT
    O_MACRO --> P_MKT

    subgraph L4["Layer 4: Unified AI Core Infrastructure (Single Source of Truth)"]
        CORE_CLIENT["backend/src/services/ai/geminiClient.js\n• Central GEMINI_API_KEY & Model Fallback Chain\n• AbortSignal.timeout & Retry Terkendali\n• Token & Latency Telemetry"]
        CORE_GUARD["backend/src/services/ai/aiGuardrails.js\n• Input Sanitizer & Length Cap\n• Speculative Advice Blocker (Pre & Post)\n• Prompt-Injection XML Delimiters\n• Domain Policy & Disclaimer Standard"]
        CORE_LOG["backend/src/services/ai/aiAuditLogger.js\n• Pencatatan Terpadu ke ai_analysis_logs\n• Diskriminator: ai_mode, model_used, response_source"]
    end

    O_ASSIST & O_TUTOR & O_QUIZ & O_MACRO --> CORE_GUARD
    O_ASSIST & O_TUTOR & O_QUIZ & O_MACRO --> CORE_CLIENT
    O_ASSIST & O_TUTOR & O_MACRO --> CORE_LOG

    CORE_CLIENT --> GEMINI_API["Google Gemini API"]
    CORE_LOG --> PG[("PostgreSQL: ai_analysis_logs")]
```

---

### 5.2 Rancangan Detail Komponen Backend (*Shared Core*)

Struktur direktori yang direkomendasikan di `backend/src/services/ai/` (diterapkan bertahap dengan pola *Strangler Fig* sesuai standar `backend-architecture-quality` tanpa merusak kontrak API yang ada):

```text
backend/src/services/ai/
├── geminiClient.js               # Gateway tunggal pemanggilan Google Gemini API
├── aiGuardrails.js               # Kebijakan keamanan, anti-injection, anti-advice, & validator dasar
├── aiAuditLogger.js              # Pencatatan terstruktur non-blocking ke ai_analysis_logs
└── contextProviders/
    ├── stockContextProvider.js   # Resolusi ticker/alias + mode 'light' & 'deep' (4 Pilar)
    ├── curriculumContextProvider.js # Pengambilan lesson PUBLISHED + RAG chunks
    └── marketContextProvider.js  # Wrapper Context Data Bucket pasar & makro
```

#### 1. `geminiClient.js` — Single LLM Gateway
- **Satu Sumber Kebenaran Model**: Membaca `process.env.GEMINI_MODEL` dengan default tunggal yang konsisten (misalnya `gemini-2.5-flash`, fallback `gemini-2.0-flash`) di seluruh 5 layanan AI, menggantikan 5 panggilan `fetch(...)` terpisah.
- **Konfigurasi Eksplisit per Pemanggil**: Menerima `{ systemInstruction, contents, temperature, maxOutputTokens, responseMimeType, timeoutMs, modelOverride }`.
- **Keamanan & Ketahanan**:
  - Kunci API selalu dikirim lewat header `x-goog-api-key` (tidak pernah lewat query string URL).
  - Wajib menyertakan `AbortSignal.timeout(timeoutMs)` (default 10 detik untuk chat, 5 detik untuk quiz evaluator).
  - Mengembalikan metadata terstruktur: `{ text, modelUsed, latencyMs, usageMetadata, errorCode }`.
  - Tidak pernah melempar raw API key atau error internal ke client; membiarkan orkestrator menjalankan *graceful deterministic fallback*.

#### 2. `aiGuardrails.js` — Centralized Compliance & Anti-Injection
- Menyatukan konstanta `SPECULATIVE_REQUEST_PATTERN`, `UNSAFE_ADVICE_OUTPUT_PATTERN`, dan fungsi sanitasi input (`max 1.000 karakter`, strip control characters).
- Menyediakan helper pembungkus XML terstandar (`wrapUntrustedInput("user_query", text)`) agar teks pengguna, berita RSS, dan konten eksternal selalu terpisah tegas dari `systemInstruction` (kepatuhan OWASP LLM01 / `app-security-rbac-ai`).
- Menyediakan fungsi `verifyComplianceOutput(text)` agar baik **AI Financial Assistant**, **Investpedia Tutor**, **Quiz Evaluator**, maupun **Macro AI** menerapkan standar penolakan sinyal beli/jual yang identik.
- Menjadikan validator faktual numerik KF-15 (`validateFactualGrounding`) dapat dipakai ulang oleh `aiTutorService.js` setiap kali Tutor membahas angka saham riil dari `stockContextProvider`, sehingga skor `factualConsistencyScore` pada Tutor tidak lagi di-hardcode `96.0`.

#### 3. *Selective Context Routing* (Aturan Kolaborasi Konteks)
Agar kedua fitur saling melengkapi tanpa membuat latensi membengkak:

| Layanan | Sumber Konteks Utama (Wajib) | Sumber Konteks Silang (Kondisional / On-Demand) |
|---|---|---|
| **AI Financial Assistant** (`/api/ai/assistant`) | `stockContextProvider(mode: "deep")` (4 Pilar) + `marketContextProvider` | Memanggil `curriculumContextProvider` (top-2 chunk) **hanya jika**: `investorProfile === "BEGINNER"` **atau** pertanyaan memuat pola definisi konsep (*"apa itu"*, *"jelaskan arti"*, *"bagaimana cara menghitung"*, *"rumus"*). Hasilnya: definisi rasio di `/ai` selalu 100% konsisten dengan materi kurikulum resmi Investpedia. |
| **Investpedia Tutor** (`/api/ai/tutor`) | `curriculumContextProvider` (Active Lesson + Top-3 RAG Chunks) | Memanggil `stockContextProvider(mode: "light")` **hanya jika** pengguna memilih/menyebut kode atau nama emiten IDX; memanggil `marketContextProvider` **hanya jika** pertanyaan menyinggung IHSG/IDX80/makro. |
| **Quiz LLM Evaluator** | Soal, jawaban user, kunci resmi, pembahasan resmi, katalog modul `PUBLISHED` | **Terisolasi penuh** (tidak boleh mengakses data pasar *live* agar evaluasi murni berdasarkan indikator kurikulum dan tidak memperlambat submit kuis). |
| **Macro Market AI** | `marketContextProvider` (IHSG/IDX80, global, komoditas, sentimen berita 7H) | Tidak membutuhkan kurikulum atau detail laporan keuangan individual. |

#### 4. Perluasan Skema Database Aditif (`ai_analysis_logs`)
Tambahkan kolom opsional secara **aditif** (tanpa merusak data lama) pada model `AiAnalysisLog` di `backend/prisma/schema.prisma`:

```prisma
enum AiServiceMode {
  FINANCIAL_ASSISTANT
  INVESTMENT_TUTOR
  MACRO_SYNTHESIS
}

model AiAnalysisLog {
  id                      String          @id @default(uuid()) @db.Uuid
  userId                  String?         @map("user_id") @db.Uuid
  aiMode                  AiServiceMode   @default(FINANCIAL_ASSISTANT) @map("ai_mode")
  symbol                  String?         @db.VarChar(10)
  lessonId                String?         @map("lesson_id") @db.Uuid
  investorProfile         InvestorProfile @map("investor_profile")
  userQuestion            String          @map("user_question") @db.Text
  groundedContext         Json            @map("grounded_context")
  aiResponse              String          @map("ai_response") @db.Text
  responseSource          String?         @map("response_source") @db.VarChar(40)
  modelUsed               String?         @map("model_used") @db.VarChar(60)
  factualConsistencyScore Decimal?        @map("factual_consistency_score") @db.Decimal(5, 2)
  hallucinationFlag       Boolean         @default(false) @map("hallucination_flag")
  latencyMs               Int             @map("latency_ms")
  createdAt               DateTime        @default(now()) @map("created_at") @db.Timestamptz(6)

  @@index([aiMode, createdAt])
  @@index([symbol])
  @@index([createdAt])
  @@map("ai_analysis_logs")
}
```

Manfaat langsung: tim peneliti/pengembang dapat langsung menjalankan agregasi SQL/Prisma untuk membandingkan `AVG(factual_consistency_score)`, `AVG(latency_ms)`, dan persentase `hallucination_flag` secara terpisah untuk `FINANCIAL_ASSISTANT` vs `INVESTMENT_TUTOR`.

---

### 5.3 Rancangan Kontinuitas UX & Frontend (*Seamless Handoff*)

#### 1. Pertahankan Dua Titik Masuk UI, Sambungkan Jembatan Konteksnya
- **Di Halaman Materi (`/learn/:slug`)**: Tetap gunakan `AiTutorDrawer.jsx`. Siswa membutuhkan diskusi tepat di samping materi yang sedang dibaca tanpa berpindah halaman.
- **Perbaiki Persistensi `AiTutorDrawer.jsx`**: Simpan percakapan drawer ke `sessionStorage` / `localStorage` per `lessonSlug` (maks. 20 pesan terakhir per materi) agar tidak hilang saat refresh.
- **Perbaiki Handoff Tombol "Layar Penuh"**:
  - Ketika pengguna mengklik **Layar Penuh** di `AiTutorDrawer.jsx`, kirim *handoff payload* (misal melalui `sessionStorage` key singkat `investpedia_ai_handoff_v1` + navigasi ke `/ai?mode=tutor&lesson=<lessonSlug>`).
  - Halaman `/ai` (`AiFinancialAssistantPage.jsx`) membaca *handoff payload*, secara otomatis membuat/membuka thread dalam **Mode Tutor Kurikulum** lengkap dengan:
    1. Seluruh pesan yang sudah sempat dibahas di drawer,
    2. Badge konteks materi aktif (dengan tautan kembali ke `/learn/<lessonSlug>`),
    3. Routing panggilan API ke `POST /api/ai/tutor` selama mode `Tutor Kurikulum` aktif, dan ke `POST /api/ai/assistant` ketika pengguna mengganti toggle ke mode `Analisis Pasar`.

#### 2. *Mode Switcher* Eksplisit di `/ai`
Di halaman `/ai`, sediakan pemilih mode yang ringkas pada header atau composer:
- **Analisis Pasar** *(Default)* → memanggil `POST /api/ai/assistant` (4 pilar data pasar, grafik, widget, trace).
- **Tutor Kurikulum** → memanggil `POST /api/ai/tutor` (materi CMS terverifikasi, panduan belajar 5 tahap, konteks pelajaran opsional).

Dengan cara ini, pengguna merasakan **satu ekosistem AI Investpedia yang terpadu**, sementara di belakang layar setiap mode berjalan pada *prompt*, *context budget*, dan *validator* yang optimal.

#### 3. Dukungan *Multi-Turn Conversation History* (Opsional Fase 3)
Saat ini baik `/api/ai/assistant` maupun `/api/ai/tutor` bersifat *single-turn* (pertanyaan lanjutan seperti *"Lalu bagaimana dengan DER-nya?"* tidak melihat jawaban sebelumnya). Praktik terbaik yang aman:
- Terima parameter opsional `history` di `askTutorBodySchema`: array maksimal **6 pesan terakhir** (3 pasang user-assistant), masing-masing dibatasi maksimal `600` karakter dan disanitasi.
- Petakan ke format `contents: [{ role: "user" | "model", parts: [...] }]` di `geminiClient.js` sebelum giliran `user` terbaru yang memuat `<context_data_bucket>` / `<curriculum_context>`.
- Selalu perlakukan teks `history` sebagai input tidak tepercaya (tetap tunduk pada `systemInstruction` yang terisolasi).

#### 4. Pembersihan *Dead Code* Frontend & Backend
- Hapus atau arsipkan komponen frontend yang sudah tidak terpakai di `App.jsx`:
  - `frontend/src/components/views/AiAssistantView.jsx` (mockup statis)
  - `frontend/src/components/learning/AiAssistantChatPage.jsx` (digantikan oleh `/ai` dengan *Mode Switcher*)
- Hapus salinan fungsi tutor *legacy* di `backend/src/services/cmsLearningService.js` (delegasikan sepenuhnya ke `aiTutorService.js`).

---

## 6. Keamanan, Kepatuhan & Tata Kelola Evaluasi Ilmiah

Mengacu pada standar `app-security-rbac-ai` dan OWASP Top 10 for LLM Applications (2025):

1. **Isolasi *System Instruction* (`LLM01` — Prompt Injection)**:
   Seluruh panggilan melalui `geminiClient.js` wajib memisahkan instruksi kebijakan di field `systemInstruction` dan membungkus seluruh teks pengguna, berita RSS, dan potongan materi dengan tag XML eksplisit (`<user_query>`, `<context_data_bucket>`, `<curriculum_context>`).
2. **Validasi Output & Non-Financial Advice (`LLM05` / `LLM09`)**:
   - Semua respons dari Assistant, Tutor, dan Macro AI wajib melewati `verifyComplianceOutput()` sebelum dikirim ke frontend dan selalu menyertakan disclaimer edukatif non-finansial.
   - **Quiz Evaluator (`quizEvaluationService.js`)** dilarang keras digabungkan ke jalur chat bebas dan secara arsitektural tidak memiliki akses untuk memodifikasi `scorePercentage` maupun `passed`.
3. **Rate Limiting Terpisah per Kategori Biaya (`LLM10` — Unbounded Consumption)**:
   Saat ini `POST /api/ai/assistant` dan `POST /api/ai/tutor` memakai bucket `aiTutorRateLimiter` yang sama (20 req/60 dtk). Sebaiknya pisahkan atau terapkan bobot kuota karena `/api/ai/assistant` memicu panggilan eksternal yang lebih berat (Yahoo OHLCV + RSS + Python financial history) dibandingkan `/api/ai/tutor`. Selain itu, pertimbangkan mewajibkan autentikasi JWT (atau kuota IP ketat bagi tamu) pada lingkungan produksi agar kuota `GEMINI_API_KEY` tidak mudah dikuras publik.
4. **Privasi Data (UU PDP No. 27/2022)**:
   Jangan pernah menyisipkan data PII sensitif (email, nama lengkap, password hash, token JWT, atau detail akun) ke dalam payload yang dikirim ke Google Gemini API. Cukup kirimkan `investorProfile` (`BEGINNER` / `EXPERIENCED`), simbol saham, dan konteks publik/kurikulum.

---

## 7. Peta Jalan Implementasi Bertahap (*Strangler Fig Rollout*)

Agar transisi berlangsung aman tanpa memutus fitur yang sudah berjalan dan lolos pengujian:

### Fase 1: Konsolidasi Fondasi Backend (*Zero Breaking Changes*)
- [ ] Buat `backend/src/services/ai/geminiClient.js` dengan satu sumber kebenaran `GEMINI_MODEL` & fallback chain.
- [ ] Buat `backend/src/services/ai/aiGuardrails.js` untuk menyatukan sanitasi input, regex anti-spekulatif, dan validasi output kepatuhan.
- [ ] Arahkan `aiFinancialAssistantService.js`, `aiTutorService.js`, `quizEvaluationService.js`, `marketSentimentService.js`, dan `newsService.js` agar memanggil `geminiClient.js` dan `aiGuardrails.js`.
- [ ] Hapus duplikasi kode tutor *legacy* di `cmsLearningService.js`.
- [ ] **Verifikasi**: Jalankan seluruh test suite backend (`npm test --prefix backend`) serta pastikan `aiTutorService.test.js` dan `quizEvaluationService.test.js` tetap 100% lulus.

### Fase 2: *Cross-Context Enrichment* & Observabilitas Database
- [ ] Buat migrasi Prisma aditif untuk menambahkan `aiMode`, `lessonId`, `responseSource`, dan `modelUsed` pada tabel `ai_analysis_logs`.
- [ ] Ekstrak `stockContextProvider.js`, `curriculumContextProvider.js`, dan `marketContextProvider.js`.
- [ ] Aktifkan *selective curriculum enrichment* di `aiFinancialAssistantService.js` untuk pertanyaan konseptual/pemula.
- [ ] Terapkan validator faktual numerik KF-15 pada `aiTutorService.js` setiap kali `resolvedStocks.length > 0` (mengganti skor *hardcoded* `96.0`).
- [ ] **Verifikasi**: `npx --prefix backend prisma validate`, migrasi lokal, dan unit test baru untuk validasi silang konteks.

### Fase 3: *Seamless UX Handoff* & Multi-Turn Memory (Frontend + Backend)
- [ ] Tambahkan persistensi thread per `lessonSlug` di `AiTutorDrawer.jsx`.
- [ ] Implementasikan *handoff context* dari tombol **Layar Penuh** (`AiTutorDrawer.jsx`) → `/ai?mode=tutor&lesson=<slug>` (`AiFinancialAssistantPage.jsx`).
- [ ] Tambahkan *Mode Switcher* (`Analisis Pasar` vs `Tutor Kurikulum`) di `AiFinancialAssistantPage.jsx`.
- [ ] Tambahkan dukungan `history` (maks. 6 giliran terakhir tervalidasi Zod) pada `POST /api/ai/assistant` dan `POST /api/ai/tutor`.
- [ ] Bersihkan komponen frontend *orphaned* (`AiAssistantView.jsx`, `AiAssistantChatPage.jsx`).
- [ ] **Verifikasi**: `npm run lint --prefix frontend`, `npm run build --prefix frontend`, dan uji manual alur belajar `/learn/:slug` → `AiTutorDrawer` → **Layar Penuh** → `/ai`.

### Fase 4: Sinkronisasi Dokumentasi & OpenAPI
- [ ] Perbarui `backend/src/routes/swaggerRoutes.js` jika ada field baru (`history`, `mode`).
- [ ] Perbarui `context/05-modules/ai-assistant.md`, `context/04-setup/ai-investment-tutor-setup.md`, dan `context/02-development/api.md` agar 100% sinkron dengan implementasi aktual.
- [ ] Catat keputusan arsitektur *Unified AI Core + Specialized Domain Modes* sebagai **ADR D010** pada `context/03-management/decisions.md`.

---

## 8. Strategi Isolasi Kuota & Multi-Key per Sub-Sistem (*Bulkhead Pattern*: Sub-Sistem 1 Fayiz vs Sub-Sistem 2 Firman)

Dalam konteks pengembangan kolaboratif dua sub-sistem (terutama jika menggunakan **Google AI Studio Free Tier** dengan batas kuota RPM/RPD ketat per proyek/API key), memisahkan kredensial dan kuota token Gemini antara **Sub-Sistem 1 (Fayiz)** dan **Sub-Sistem 2 (Firman)** adalah **praktik rekayasa yang sangat tepat (*Bulkhead Isolation Pattern*)**.

### 8.1 Klarifikasi Penting: API Key vs Base URL Gemini vs Backend Server

Sebelum mengimplementasikan pemisahan, pisahkan secara tegas tiga lapisan berikut agar tidak terjadi *over-engineering*:

| Lapisan | Apakah Harus Dipisah? | Penjelasan Praktik Terbaik |
|---|---|---|
| **1. API Key & Kuota Token (`GEMINI_API_KEY_*`)** | **YA — Sangat Direkomendasikan** | Pisahkan akun/proyek Google AI Studio agar beban tinggi di Sub-Sistem 1 (misal *batch* klasifikasi 70 berita RSS + uji 50 pertanyaan AI Assistant) tidak memicu `HTTP 429` yang mematikan Investpedia Tutor dan Quiz Evaluator di Sub-Sistem 2. |
| **2. Model LLM & Rate Limiter per Sub-Sistem** | **YA — Direkomendasikan** | Sub-Sistem 1 dan 2 dapat memilih model dan batas *rate limit* independen (misal `gemini-2.5-flash` untuk analisis 4 pilar vs `gemini-2.5-flash-lite` untuk latensi cepat kuis 5 detik) serta bucket rate limiter terpisah. |
| **3. Base URL Google Gemini API** | **TIDAK WAJIB (Sama secara default)** | URL resmi Google Generative Language API **sama** untuk semua API key: `https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`. Anda **hanya** perlu variabel `GEMINI_API_BASE_URL_*` yang berbeda jika salah satu sub-sistem menggunakan *custom proxy*, AI Gateway (misal Cloudflare AI Gateway), Vertex AI, atau provider kompatibel lain. |
| **4. Kode Client HTTP & Guardrail (`geminiClient.js`)** | **JANGAN DIPISAH (Tetap 1 Modul Parameterized)** | Jangan menduplikasi blok `fetch()` dan guardrail di banyak file. Gunakan **1 `geminiClient.js`** yang memilih kredensial berdasarkan `subsystemProfile` (`"SUBSYSTEM_1_MARKET"` vs `"SUBSYSTEM_2_LEARNING"`). |
| **5. Server Backend Express** | **JANGAN DIPISAH (Tetap 1 Backend)** | Tidak perlu membuat server backend kedua hanya untuk memisahkan API key Gemini. Memisahkan server akan menggandakan biaya hosting, konfigurasi CORS, autentikasi JWT, dan koneksi PostgreSQL tanpa manfaat teknis. |

---

### 8.2 Desain Konfigurasi Environment Multi-Key (Backward-Compatible)

Tambahkan variabel spesifik per sub-sistem pada `backend/.env` dan `backend/.env.example` dengan mekanisme **fallback otomatis** ke variabel global `GEMINI_API_KEY` dan `GEMINI_MODEL` (sehingga lingkungan lokal/CI yang hanya punya 1 kunci tetap berjalan tanpa error):

```env
# Fallback Global (opsional jika hanya memakai 1 API key di lokal)
GEMINI_API_KEY=""
GEMINI_MODEL="gemini-2.5-flash"
GEMINI_API_BASE_URL="https://generativelanguage.googleapis.com/v1beta"

# ==========================================================
# SUB-SISTEM 1 (FAYIZ): AI Financial Assistant, Macro AI, News Sentiment
# ==========================================================
GEMINI_API_KEY_ASSISTANT=""
GEMINI_MODEL_ASSISTANT="gemini-2.5-flash"
GEMINI_MODEL_ASSISTANT_FALLBACK="gemini-2.0-flash"
GEMINI_API_BASE_URL_ASSISTANT=""

# ==========================================================
# SUB-SISTEM 2 (FIRMAN): Investpedia Tutor & Quiz LLM Evaluator
# ==========================================================
GEMINI_API_KEY_LEARNING=""
GEMINI_MODEL_LEARNING="gemini-2.5-flash"
GEMINI_MODEL_LEARNING_FALLBACK="gemini-2.0-flash"
GEMINI_API_BASE_URL_LEARNING=""
```

#### Pemetaan Profil di `backend/src/services/ai/geminiClient.js`

| Profil (`profile`) | Layanan Pengguna | Urutan Resolusi API Key | Urutan Resolusi Model | Urutan Resolusi Base URL |
|---|---|---|---|---|
| `ASSISTANT` *(Sub-Sistem 1)* | `aiFinancialAssistantService.js`, `marketSentimentService.js`, `newsService.js` | `GEMINI_API_KEY_ASSISTANT` → `GEMINI_API_KEY` | `GEMINI_MODEL_ASSISTANT` → `GEMINI_MODEL` → `"gemini-2.5-flash"` | `GEMINI_API_BASE_URL_ASSISTANT` → `GEMINI_API_BASE_URL` → `"https://generativelanguage.googleapis.com/v1beta"` |
| `LEARNING` *(Sub-Sistem 2)* | `aiTutorService.js`, `quizEvaluationService.js` | `GEMINI_API_KEY_LEARNING` → `GEMINI_API_KEY` | `GEMINI_MODEL_LEARNING` → `GEMINI_MODEL` → `"gemini-2.5-flash"` | `GEMINI_API_BASE_URL_LEARNING` → `GEMINI_API_BASE_URL` → `"https://generativelanguage.googleapis.com/v1beta"` |

> **Catatan Keamanan (SSRF & Secret Hygiene)**: Jika `GEMINI_API_BASE_URL_*` diaktifkan, validasi saat startup bahwa URL wajib menggunakan protokol `https:` dan berasal dari host yang tepercaya (misal `generativelanguage.googleapis.com` atau host AI Gateway resmi tim), serta kirim API key hanya melalui header `x-goog-api-key`.

---

### 8.3 Pemisahan Rate Limiter & Batas UX Antara Sub-Sistem 1 dan 2

1. **Pisahkan Bucket Rate Limiter di `backend/src/middleware/rateLimitMiddleware.js`**:
   - Saat ini `POST /api/ai/assistant` dan `POST /api/ai/tutor` masih berbagi satu bucket `aiTutorRateLimiter`.
   - Dengan pemisahan kuota Gemini per sub-sistem, buat dua middleware independen:
     - `aiAssistantRateLimiter` untuk `POST /api/ai/assistant` (misal 15 req / 60 dtk).
     - `aiTutorRateLimiter` untuk `POST /api/ai/tutor` (misal 20 req / 60 dtk).
   - Dampaknya: pengujian intensif di Sub-Sistem 1 tidak akan memicu `HTTP 429` pada pengguna yang sedang belajar di Sub-Sistem 2.

2. **Pilihan Batas UX Frontend (Untuk Tombol "Layar Penuh" di `AiTutorDrawer.jsx`)**:
   Karena Sub-Sistem 1 dan Sub-Sistem 2 memiliki batas tanggung jawab yang jelas (dan kuota API key masing-masing), terdapat dua pilihan UX yang sama-sama bersih:
   - **Opsi UX-1 — Ruang Layar Penuh Terpisah per Sub-Sistem *(Direkomendasikan jika batas kepemilikan skripsi ingin 100% tegas)***:
     - `/ai` tetap murni milik **AI Financial Assistant** (Sub-Sistem 1 → `POST /api/ai/assistant` → API Key Fayiz).
     - Tombol **"Layar Penuh"** di `AiTutorDrawer.jsx` membuka rute khusus edukasi, misalnya `/learn/tutor` (Sub-Sistem 2 → `POST /api/ai/tutor` → API Key Firman) dengan membawa penuh riwayat percakapan dan `lessonSlug` materi aktif.
   - **Opsi UX-2 — Satu Halaman `/ai` dengan *Mode Switcher***:
     - `/ai` menyediakan tab **Analisis Pasar** (memanggil `POST /api/ai/assistant` → API Key Fayiz) dan tab **Tutor Kurikulum** (memanggil `POST /api/ai/tutor` → API Key Firman).
     - Kuota token di backend tetap 100% terpisah, sementara pengguna hanya perlu mengingat satu halaman chat layar penuh.

### 8.4 Ringkasan Keuntungan *Bulkhead Multi-Key* + *Shared Core*

1. **Zero Kuota Tabrakan (*Fault Isolation*)**: Kuota habis atau error `429` di Sub-Sistem Fayiz tidak pernah menjatuhkan fitur AI di Sub-Sistem Firman (dan sebaliknya).
2. **Audit Biaya & Evaluasi Skripsi Independen**: Masing-masing anggota tim dapat memantau grafik *Request per Minute / Token Usage* langsung di dashboard Google AI Studio miliknya sendiri.
3. **Kode Tetap Bersih & Mudah Dirawat**: Tidak ada duplikasi kode *HTTP client* atau *security guardrails*; cukup 1 `geminiClient.js` yang menerima `{ profile: "ASSISTANT" | "LEARNING" }`.
4. **Siap Produksi & Fleksibel**: Jika suatu saat platform naik ke produksi dengan 1 akun billing GCP perusahaan, cukup isi satu `GEMINI_API_KEY` global tanpa mengubah satu baris kode pun.

