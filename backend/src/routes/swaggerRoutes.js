import { Router } from "express";
import { resolveApiOrigin } from "../config/securityConfig.js";
import { authenticateToken, verifyAdmin } from "../middleware/authMiddleware.js";

const router = Router();

const guardSwaggerInProduction = (req, res, next) => {
  if (
    process.env.NODE_ENV !== "production" ||
    process.env.PUBLIC_SWAGGER_DOCS === "true"
  ) {
    return next();
  }
  return authenticateToken(req, res, () => verifyAdmin(req, res, next));
};

export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "InvestPedia Learning CMS, User Learning & AI Knowledge API",
    version: "2.0.0",
    description:
      "RESTful API terintegrasi untuk Learning Content Studio (Admin CMS), Pengalaman Pembelajaran Pengguna (Courses, Modules, Lessons, Progress, Notes, Quizzes), dan Layanan Knowledge Retrieval untuk AI Investment Tutor.",
  },
  servers: [
    {
      url: "/",
      description: "Active API Server",
    },
  ],
  tags: [
    { name: "Auth", description: "Autentikasi Pengguna & Gerbang RBAC Administrator" },
    { name: "Admin CMS Studio", description: "Pengelolaan Hirarki Course, Module, Lesson, Block Editor & Versioning" },
    { name: "Admin Modules & Quizzes", description: "Manajemen Modul Kurikulum & Bank Soal Kuis Evaluasi" },
    { name: "User Learning", description: "Katalog Pembelajaran Publik, Detail Materi, Progres & Catatan Belajar" },
    { name: "AI Knowledge & Tutor", description: "Structured Content Retrieval, Chunking, AI Investment Tutor & Macro Synthesis" },
    { name: "Market & Sentiment", description: "Ringkasan Makroekonomi IHSG/IDX80, Bursa Global, Komoditas Strategis & Rotasi Sektor" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
    },
    schemas: {
      ContentBlock: {
        type: "object",
        required: ["id", "type"],
        properties: {
          id: { type: "string", example: "block-001" },
          type: {
            type: "string",
            enum: [
              "heading",
              "paragraph",
              "list",
              "callout",
              "image",
              "video",
              "attachment",
              "table",
              "code",
              "formula",
              "quote",
              "interactive_quiz",
              "accordion",
              "steps",
              "divider",
              "related",
            ],
          },
          content: { type: "string" },
        },
      },
    },
  },
  paths: {
    "/api/auth/admin/login": {
      post: {
        tags: ["Auth"],
        summary: "Login khusus Administrator (RBAC)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", example: "admin@email.com" },
                  password: { type: "string", example: "********" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Login berhasil dan menerbitkan JWT" },
          401: { description: "Kredensial tidak valid" },
          403: { description: "Bukan akun ber-role ADMIN" },
        },
      },
    },
    "/api/admin/cms/tree": {
      get: {
        tags: ["Admin CMS Studio"],
        summary: "Ambil struktur hierarki lengkap Course -> Module -> Lesson",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Berhasil memuat pohon hierarki konten CMS" },
          401: { description: "Unauthorized" },
          403: { description: "Forbidden (Bukan Admin)" },
        },
      },
    },
    "/api/admin/cms/courses": {
      post: {
        tags: ["Admin CMS Studio"],
        summary: "Buat Course / Kelas pembelajaran baru",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["title"],
                properties: {
                  title: { type: "string", example: "Investasi Saham Pemula" },
                  learningLevel: { type: "string", enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"] },
                  description: { type: "string" },
                  status: { type: "string", enum: ["DRAFT", "PUBLISHED", "ARCHIVED"] },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Course berhasil dibuat" },
        },
      },
    },
    "/api/admin/cms/lessons/{id}": {
      get: {
        tags: ["Admin CMS Studio"],
        summary: "Ambil detail materi beserta contentBlocks, riwayat versi, dan kuis modul",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Detail materi berhasil dimuat" } },
      },
      put: {
        tags: ["Admin CMS Studio"],
        summary: "Simpan / publikasikan materi pembelajaran dari Visual Block Editor",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  title: { type: "string" },
                  summary: { type: "string" },
                  estimatedDuration: { type: "integer" },
                  learningObjectives: { type: "array", items: { type: "string" } },
                  keywords: { type: "array", items: { type: "string" } },
                  references: { type: "array", items: { type: "object" } },
                  status: { type: "string", enum: ["DRAFT", "PUBLISHED", "ARCHIVED"] },
                  isAutosave: { type: "boolean" },
                  contentBlocks: {
                    type: "object",
                    properties: {
                      schemaVersion: { type: "integer", example: 1 },
                      blocks: {
                        type: "array",
                        items: { $ref: "#/components/schemas/ContentBlock" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Materi berhasil diperbarui dan disinkronkan ke LLM chunks" },
        },
      },
      delete: {
        tags: ["Admin CMS Studio"],
        summary: "Hapus materi pembelajaran",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Materi berhasil dihapus" } },
      },
    },
    "/api/learning/courses": {
      get: {
        tags: ["User Learning"],
        summary: "Ambil katalog Course, Module, dan Lesson yang berstatus PUBLISHED beserta progres belajar",
        parameters: [
          {
            name: "level",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"] },
          },
          { name: "search", in: "query", required: false, schema: { type: "string" } },
        ],
        responses: { 200: { description: "Katalog pembelajaran publik" } },
      },
    },
    "/api/learning/modules": {
      get: {
        tags: ["User Learning"],
        summary: "Ambil katalog modul 3 tingkat pembelajaran beserta ringkasan progres dan paginasi",
        parameters: [
          {
            name: "level",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["BEGINNER", "INTERMEDIATE", "ADVANCED"] },
          },
          { name: "search", in: "query", required: false, schema: { type: "string" } },
          { name: "page", in: "query", required: false, schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", required: false, schema: { type: "integer", default: 50 } },
        ],
        responses: { 200: { description: "Daftar modul terbit dengan metadata progres 3 tingkat" } },
      },
    },
    "/api/learning/modules/{idOrSlug}": {
      get: {
        tags: ["User Learning"],
        summary: "Ambil detail modul pembelajaran beserta seluruh materi terbitnya (khusus user login)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "idOrSlug", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Detail modul pembelajaran" },
          401: { description: "Akses ditolak karena pengguna belum login" },
          403: { description: "Modul terkunci (MODULE_LOCKED) karena materi atau nilai minimum kuis (75%) modul sebelumnya belum terpenuhi" },
          404: { description: "Modul tidak ditemukan atau belum dipublikasikan" },
        },
      },
    },
    "/api/learning/modules/{id}/progress": {
      post: {
        tags: ["User Learning"],
        summary: "Perbarui status selesai baca seluruh modul secara atomik (independen dari nilai kuis)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  completed: { type: "boolean", example: true },
                  status: { type: "string", enum: ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"] },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Progres modul tersimpan di database" },
          403: { description: "Modul terkunci (MODULE_LOCKED) karena materi atau nilai minimum kuis (75%) modul sebelumnya belum terpenuhi" },
        },
      },
    },
    "/api/learning/modules/{id}/quiz": {
      get: {
        tags: ["User Learning"],
        summary: "Ambil butir soal kuis evaluasi modul tanpa membocorkan kunci jawaban",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
          { name: "shuffle", in: "query", required: false, schema: { type: "boolean", default: true } },
        ],
        responses: {
          200: { description: "Instrumen soal kuis dan ringkasan statistik pengguna" },
          401: { description: "Akses ditolak karena pengguna belum login" },
          403: { description: "Modul terkunci (MODULE_LOCKED) karena materi atau nilai minimum kuis (75%) modul sebelumnya belum terpenuhi" },
          404: { description: "Modul tidak ditemukan atau belum dipublikasikan" },
        },
      },
    },
    "/api/learning/modules/{id}/quiz/submit": {
      post: {
        tags: ["User Learning"],
        summary: "Kirim jawaban kuis (penilaian deterministik 0-100%, pembahasan resmi, & umpan balik pemahaman LLM)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["answers"],
                properties: {
                  answers: {
                    type: "array",
                    items: {
                      type: "object",
                      required: ["questionId", "selectedKey"],
                      properties: {
                        questionId: { type: "string", format: "uuid" },
                        selectedKey: { type: "string", enum: ["A", "B", "C", "D"] },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Hasil skor deterministik, pembahasan resmi, dan umpan balik LLM atau fallback" },
          400: { description: "Validasi payload jawaban kuis gagal" },
          403: { description: "Modul terkunci (MODULE_LOCKED) karena materi atau nilai minimum kuis (75%) modul sebelumnya belum terpenuhi" },
        },
      },
    },
    "/api/learning/modules/{id}/quiz/attempts": {
      get: {
        tags: ["User Learning"],
        summary: "Ambil riwayat percobaan kuis pengguna pada modul terkait",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } },
          { name: "limit", in: "query", required: false, schema: { type: "integer", default: 10, maximum: 20 } },
        ],
        responses: { 200: { description: "Daftar riwayat percobaan kuis pengguna" } },
      },
    },
    "/api/learning/lessons/{idOrSlug}": {
      get: {
        tags: ["User Learning"],
        summary: "Ambil detail materi terstruktur untuk dirender pada halaman belajar pengguna (khusus user login)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "idOrSlug", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Detail materi pembelajaran dan sesi belajar" },
          401: { description: "Akses ditolak karena pengguna belum login" },
          403: { description: "Modul terkunci (MODULE_LOCKED) karena materi atau nilai minimum kuis (75%) modul sebelumnya belum terpenuhi" },
          404: { description: "Materi tidak ditemukan atau berstatus Draft" },
        },
      },
    },
    "/api/learning/lessons/{id}/progress": {
      post: {
        tags: ["User Learning"],
        summary: "Perbarui status progres belajar materi (NOT_STARTED / IN_PROGRESS / COMPLETED)",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  status: { type: "string", enum: ["NOT_STARTED", "IN_PROGRESS", "COMPLETED"] },
                  completed: { type: "boolean" },
                  progressPercent: { type: "integer", example: 100 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Progres tersimpan di database" },
          403: { description: "Modul terkunci (MODULE_LOCKED) karena materi atau nilai minimum kuis (75%) modul sebelumnya belum terpenuhi" },
        },
      },
    },
    "/api/learning/notes": {
      get: {
        tags: ["User Learning"],
        summary: "Ambil daftar catatan belajar pengguna",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "lessonId", in: "query", required: false, schema: { type: "string", format: "uuid" } },
          { name: "limit", in: "query", required: false, schema: { type: "integer", default: 50 } },
        ],
        responses: { 200: { description: "Daftar catatan belajar" } },
      },
      post: {
        tags: ["User Learning"],
        summary: "Simpan catatan belajar baru untuk materi tertentu",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["lessonId", "content"],
                properties: {
                  lessonId: { type: "string", format: "uuid" },
                  title: { type: "string" },
                  content: { type: "string" },
                },
              },
            },
          },
        },
        responses: { 201: { description: "Catatan berhasil dibuat" } },
      },
    },
    "/api/learning/notes/{id}": {
      put: {
        tags: ["User Learning"],
        summary: "Perbarui catatan belajar milik pengguna",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { 200: { description: "Catatan berhasil diperbarui" } },
      },
      delete: {
        tags: ["User Learning"],
        summary: "Hapus catatan belajar milik pengguna",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string", format: "uuid" } }],
        responses: { 200: { description: "Catatan berhasil dihapus" } },
      },
    },
    "/api/ai/knowledge/lessons/{lessonId}": {
      get: {
        tags: ["AI Knowledge & Tutor"],
        summary: "Ambil structured plain text dan semantic chunks materi untuk konteks LLM",
        parameters: [{ name: "lessonId", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "Data pengetahuan terstruktur siap konsumsi LLM" },
          404: { description: "Materi tidak ditemukan atau belum dipublikasikan" },
        },
      },
    },
    "/api/ai/knowledge/search": {
      get: {
        tags: ["AI Knowledge & Tutor"],
        summary: "Cari potongan konteks (RAG chunks) dari seluruh materi yang dipublikasikan",
        parameters: [{ name: "q", in: "query", required: false, schema: { type: "string" } }],
        responses: { 200: { description: "Daftar chunk relevan beserta metadata sumber" } },
      },
    },
    "/api/ai/tutor": {
      post: {
        tags: ["AI Knowledge & Tutor"],
        summary: "Tanya-jawab edukasi bersama AI Investment Tutor berbasis konteks materi aktif",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["question"],
                properties: {
                  question: {
                    type: "string",
                    minLength: 3,
                    maxLength: 1000,
                    example: "Apa maksud dari rasio DER 1.5x pada emiten manufaktur?",
                  },
                  current_module_slug: {
                    type: "string",
                    example: "valuasi-per-pbv-dan-solvabilitas-der",
                  },
                  context_text: {
                    type: "string",
                    maxLength: 2000,
                    example: "Ringkasan materi atau kutipan rasio yang sedang dibaca pengguna.",
                  },
                  lessonId: { type: "string" },
                  lessonSlug: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description:
              "Penjelasan edukatif terstruktur 5 tahap (Definisi, Konsep & Rumus, Contoh Kasus Nyata, Cara Membaca, Catatan Risiko) beserta sumber materi dan disclaimer non-finansial.",
          },
          400: { description: "Payload pertanyaan tidak valid (kurang dari 3 karakter atau melebihi batas)." },
          429: { description: "Melebihi batas rate limit permintaan AI Investment Tutor." },
        },
      },
    },
    "/api/ai/assistant": {
      post: {
        tags: ["AI Knowledge & Tutor"],
        summary: "AI Financial Assistant berbasis 4 Pilar Context Data Bucket (Berita, Fundamental, Dinamika Harga/Teknikal, Pasar Makro)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["question"],
                properties: {
                  question: {
                    type: "string",
                    minLength: 3,
                    maxLength: 1000,
                    example: "Analisis fundamental dan indikator teknikal BMRI terbaru",
                  },
                  symbols: {
                    type: "array",
                    maxItems: 4,
                    items: { type: "string" },
                    example: ["BMRI"],
                  },
                  focusMode: {
                    type: "string",
                    enum: ["Analisis Lengkap", "Fundamental", "Dinamika Harga", "Sentimen & Pasar"],
                    example: "Analisis Lengkap",
                  },
                  responseStyle: {
                    type: "string",
                    enum: ["Ringkas", "Mendalam"],
                    example: "Ringkas",
                  },
                  investorProfile: {
                    type: "string",
                    enum: ["BEGINNER", "EXPERIENCED"],
                    description: "Opsional. Otomatis memakai profil akun pengguna yang login jika tidak diisi.",
                    example: "BEGINNER",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description:
              "Respons analisis Context-Grounded LLM beserta timing (contextBuilderMs, llmLatencySec, totalSec), validasi KF-15, dan metadata 4 pilar Context Data Bucket.",
          },
          400: { description: "Payload pertanyaan atau parameter tidak valid." },
          429: { description: "Melebihi batas rate limit permintaan AI Financial Assistant." },
        },
      },
    },
    "/api/stocks/market-sentiment": {
      get: {
        tags: ["Market & Sentiment"],
        summary: "Ambil data dasbor Market & Sentiment (IHSG/IDX80, Bursa Global, Komoditas, Rotasi Sektor, Top Movers & Berita Makro)",
        parameters: [
          {
            name: "period",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["1d", "1w", "1m", "3m", "6m", "1y"], default: "1m" },
          },
          {
            name: "index",
            in: "query",
            required: false,
            schema: { type: "string", enum: ["IHSG", "IDX80"], default: "IHSG" },
          },
        ],
        responses: {
          200: { description: "Snapshot lengkap pasar domestik, global, komoditas, dan sentimen berita kredibel" },
          400: { description: "Parameter kueri tidak valid" },
        },
      },
    },
    "/api/ai/market-analysis": {
      post: {
        tags: ["AI Knowledge & Tutor"],
        summary: "Sintesis sentimen makroekonomi pasar harian berbasis data aktual (non-rekomendasi beli/jual)",
        requestBody: {
          required: false,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  focus: {
                    type: "string",
                    maxLength: 300,
                    example: "Dampak harga komoditas energi dan kurs USD/IDR terhadap sektor IDX80",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Sintesis sentimen terstruktur (Positif/Netral/Negatif, ringkasan, dan faktor utama)" },
          400: { description: "Input fokus melebihi batas atau tidak valid" },
          429: { description: "Melebihi batas permintaan (rate limit)" },
        },
      },
    },
    "/api/portfolio/summary": {
      get: {
        tags: ["Virtual Portfolio"],
        summary: "Ringkasan nilai portofolio virtual (Kas, Nilai Saham, Total Vt, Realized & Unrealized P/L, Alokasi Sektor & Aset)",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Ringkasan portofolio virtual lengkap berhasil dimuat" },
          401: { description: "Token JWT diperlukan" },
        },
      },
    },
    "/api/portfolio/holdings": {
      get: {
        tags: ["Virtual Portfolio"],
        summary: "Daftar kepemilikan saham virtual aktif lengkap dengan weighted average price, floating P/L, dan bobot aset",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Daftar kepemilikan aktif berhasil dimuat" },
        },
      },
    },
    "/api/portfolio/history": {
      get: {
        tags: ["Virtual Portfolio"],
        summary: "Riwayat transaksi virtual kronologis dengan filter tipe (ALL/BUY/SELL), ticker, dan paginasi",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "type", in: "query", required: false, schema: { type: "string", enum: ["ALL", "BUY", "SELL"], default: "ALL" } },
          { name: "symbol", in: "query", required: false, schema: { type: "string" } },
          { name: "page", in: "query", required: false, schema: { type: "integer", default: 1 } },
          { name: "limit", in: "query", required: false, schema: { type: "integer", default: 15 } },
        ],
        responses: {
          200: { description: "Riwayat transaksi kronologis berhasil dimuat" },
        },
      },
    },
    "/api/portfolio/health-score": {
      get: {
        tags: ["Virtual Portfolio"],
        summary: "Evaluasi Portfolio Health Score (PHS) berbasis ROI (Rumus 2.1) dan Volatilitas Imbal Hasil s (Rumus 2.2 & 2.3) dengan syarat n >= 2",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Skor PHS atau status DATA_INSUFFICIENT beserta metrik mentah" },
          401: { description: "Token JWT diperlukan" },
        },
      },
    },
    "/api/portfolio/snapshots/record": {
      post: {
        tags: ["Virtual Portfolio"],
        summary: "Rekam snapshot harian nilai total portofolio virtual untuk kalkulasi volatilitas periodik",
        security: [{ bearerAuth: [] }],
        responses: {
          201: { description: "Snapshot harian portofolio berhasil direkam" },
          401: { description: "Token JWT diperlukan" },
        },
      },
    },
    "/api/watchlist": {
      get: {
        tags: ["Watchlist"],
        summary: "Ambil daftar saham pantauan personal milik pengguna terautentikasi beserta harga, perubahan harian, PE, dan PBV",
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: "Daftar watchlist personal berhasil dimuat" },
          401: { description: "Token JWT diperlukan" },
        },
      },
      post: {
        tags: ["Watchlist"],
        summary: "Tambahkan emiten saham IDX ke daftar watchlist personal pengguna",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["symbol"],
                properties: {
                  symbol: { type: "string", example: "BBCA" },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Emiten berhasil ditambahkan ke watchlist" },
          400: { description: "Format simbol saham tidak valid" },
          401: { description: "Token JWT diperlukan" },
          404: { description: "Emiten tidak terdaftar di master saham" },
          409: { description: "Emiten sudah ada di watchlist pengguna" },
        },
      },
    },
    "/api/watchlist/{symbol}": {
      delete: {
        tags: ["Watchlist"],
        summary: "Hapus emiten saham dari daftar watchlist personal pengguna",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "symbol", in: "path", required: true, schema: { type: "string", example: "BBCA" } },
        ],
        responses: {
          200: { description: "Emiten berhasil dihapus dari watchlist" },
          401: { description: "Token JWT diperlukan" },
          404: { description: "Emiten tidak ditemukan pada watchlist pengguna" },
        },
      },
    },
    "/api/simulation/dca": {
      post: {
        tags: ["Simulation"],
        summary: "Simulasi Dollar Cost Averaging (DCA) historis berbasis aturan lot penuh BEI (terisolasi dari saldo virtual)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["symbol", "monthlyAmount", "periodMonths"],
                properties: {
                  symbol: { type: "string", example: "BBCA" },
                  monthlyAmount: { type: "number", example: 1000000 },
                  periodMonths: { type: "integer", example: 12 },
                  executionDay: { type: "integer", example: 1 },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Hasil kalkulasi DCA, rollover kas, dan perbandingan Lump Sum" },
          400: { description: "Parameter simulasi tidak valid" },
          404: { description: "Data historis emiten tidak ditemukan" },
        },
      },
    },
    "/api/simulation/historical": {
      post: {
        tags: ["Simulation"],
        summary: "Simulasi Backtesting Lump Sum historis berbasis aturan lot penuh BEI (terisolasi dari saldo virtual)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["symbol", "initialCapital", "startDate", "endDate"],
                properties: {
                  symbol: { type: "string", example: "BBCA" },
                  initialCapital: { type: "number", example: 10000000 },
                  startDate: { type: "string", format: "date", example: "2024-01-02" },
                  endDate: { type: "string", format: "date", example: "2025-01-02" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Hasil backtesting Lump Sum historis beserta timeline nilai portofolio" },
          400: { description: "Parameter tanggal atau modal tidak valid" },
          404: { description: "Data historis emiten tidak ditemukan" },
        },
      },
    },
  },
};

router.get("/openapi.json", guardSwaggerInProduction, (req, res) => {
  const serverUrl = resolveApiOrigin(req) || "/";
  res.status(200).json({
    ...openApiSpec,
    servers: [
      {
        url: serverUrl,
        description:
          process.env.NODE_ENV === "production"
            ? "Production API Server"
            : "Development API Server",
      },
    ],
  });
});

router.get("/docs", guardSwaggerInProduction, (_req, res) => {
  res.status(200).send(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>InvestPedia API Documentation — Swagger UI</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5.18.2/swagger-ui.css" />
  <style>
    body { margin: 0; background: #fafafa; }
  </style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5.18.2/swagger-ui-bundle.js"></script>
  <script>
    window.onload = function() {
      window.ui = SwaggerUIBundle({
        url: "/api/openapi.json",
        dom_id: "#swagger-ui",
        deepLinking: true,
        persistAuthorization: true
      });
    };
  </script>
</body>
</html>`);
});

export default router;

