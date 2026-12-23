# Dokumentasi Uji Coba API Menggunakan Postman

Panduan ringkas ini menjelaskan cara menjalankan pengujian seluruh REST API backend **InvestPedia (Analisis-Saham)** menggunakan koleksi Postman [`InvestPedia_API_Complete.postman_collection.json`](./InvestPedia_API_Complete.postman_collection.json) (**13 folder**, **88 request**, mencakup **81/81** endpoint unik backend).

---

## 1. Prasyarat

1. Pastikan layanan **PostgreSQL** aktif dan migrasi Prisma sudah diterapkan.
2. Pastikan akun uji coba dan data awal lokal sudah di-seed (lihat [`DOKUMENTASI_AKUN_UJI_COBA.md`](./DOKUMENTASI_AKUN_UJI_COBA.md)):
   ```powershell
   npm run prisma:seed --prefix backend
   ```
3. Jalankan server backend pada port `5000`:
   ```powershell
   npm run dev --prefix backend
   ```

---

## 2. Import Koleksi & Konfigurasi Variabel

1. Buka aplikasi **Postman**.
2. Pilih **File -> Import**, lalu unggah file [`InvestPedia_API_Complete.postman_collection.json`](./InvestPedia_API_Complete.postman_collection.json).
3. Buka koleksi **InvestPedia API — Complete Test Suite** -> tab **Variables** untuk memeriksa nilai default:
   - `baseUrl`: `http://localhost:5000`
   - Kredensial uji lokal (seed): `investorEmail` (`fayiz.pemula@example.com`), `adminEmail` (`admin@email.com`), beserta password seed masing-masing.
   - Emiten uji: `stockSymbol` (`BBCA`), `watchlistSymbol` (`TLKM`), `compareSymbols` (`BBCA,BBRI,BMRI`).
   - **Variabel otomatis (tidak perlu diisi manual):** `investorToken`, `adminToken`, `registeredToken`, `courseId`, `moduleId`, `lessonId`, `quizAnswersJson`, `noteId`, `createdModuleId`, `createdQuizId`, `createdCmsCourseId`, `createdCmsModuleId`, `createdCmsLessonId`, `duplicatedCmsLessonId`, dan `createdCmsRevisionId` akan terisi otomatis melalui skrip tab **Tests**.

> **Catatan Keamanan:** Kredensial default hanya berasal dari data seed pengembangan lokal ([`backend/prisma/seed.js`](./backend/prisma/seed.js)). Selalu ganti `baseUrl` dan kredensial sebelum menjalankan pengujian pada lingkungan staging atau produksi.

---

## 3. Cara Menjalankan Pengujian

### A. Pengujian Menyeluruh Otomatis (Collection Runner)
1. Klik kanan koleksi **InvestPedia API — Complete Test Suite** -> pilih **Run collection**.
2. Pertahankan urutan default folder `01` hingga `13` agar proses *chaining* token JWT, pembaruan harga cache saham, penyimpanan ID dinamis, dan *cleanup* berjalan berurutan.
3. Klik **Run InvestPedia API — Complete Test Suite** dan pastikan seluruh assertion pada tab **Test Results** berstatus **PASS**.

### B. Pengujian Manual per Folder
Jika ingin menguji folder tertentu secara terpisah, jalankan request prasyarat berikut terlebih dahulu:

| Kebutuhan Pengujian | Request Prasyarat yang Wajib Dijalankan Lebih Dulu |
| :--- | :--- |
| Endpoint Investor (`05`, `06`, `07`, `09`) | `02. Auth & Profile -> Login Investor` |
| Endpoint Admin (`03 sync-idx80`, `11`, `12`) | `02. Auth & Profile -> Login Administrator` |
| Detail Materi, Kuis, Catatan & AI RAG (`09`, `10`) | `09. User Learning -> Get Learning Catalog Root` |
| Pengiriman Jawaban Kuis (`09 -> Submit Module Quiz`) | `09. User Learning -> Get Module Quiz Questions` |
| Eksekusi Virtual Trade (`06 -> Execute BUY/SELL`) | `03. Stocks & Market Data -> Get Stock Quote` |

---

## 4. Ringkasan Cakupan 13 Folder

| No | Folder | Autentikasi | Request | Ringkasan Pengujian & Cleanup |
| :-: | :--- | :--- | :-: | :--- |
| 01 | **System & API Docs** | Public | 4 | Status root JSON, `/api/health`, `/api/openapi.json`, dan Swagger UI `/api/docs` (`200`). |
| 02 | **Auth & Profile** | Public / Investor | 5 | Registrasi email unik (`{{$timestamp}}`, `201`), login Investor & Admin (simpan JWT), serta `GET/PATCH /me`. |
| 03 | **Stocks & Market Data (IDX80)** | Public / Admin | 16 | Market overview, market sentiment, ticker tape, search, screener, compare, katalog IDX80, quote, candlestick history, fundamentals, financial history, profile, news emiten, detail saham, dan `GET/POST sync-idx80` (Admin). |
| 04 | **Financial News** | Public | 2 | Arus berita finansial terbaru (`/api/news/latest`) dan filter berdasarkan simbol/sentimen (`/api/news`). |
| 05 | **Watchlist** | Investor | 3 | Daftar watchlist, tambah `TLKM` (`201`/`409`), lalu hapus kembali (`200`). |
| 06 | **Virtual Trading** | Investor | 5 | Cek saldo, harga acuan server, `BUY` 1 lot (`201`), daftar transaksi, lalu `SELL` 1 lot (`201`) agar posisi kembali seimbang. |
| 07 | **Portfolio & Health Score** | Investor | 5 | Summary, holdings, history terfilter, evaluasi PHS (`200`), dan perekaman snapshot harian (`201`). |
| 08 | **Investment Simulation** | Optional | 2 | Simulasi Lump Sum historis dan DCA Realistic Lot Mode (`200`, terisolasi dari saldo virtual). |
| 09 | **User Learning, Quizzes & Notes** | Optional / Investor | 16 | Katalog 3 level, courses/lessons, detail modul & materi, progres belajar, kuis + submit deterministik + attempts, serta CRUD catatan belajar dengan cleanup. |
| 10 | **AI Knowledge, Tutor & Market Analysis** | Optional | 5 | RAG structured lesson knowledge, pencarian chunk pengetahuan, AI Investment Tutor, AI Financial Assistant, dan sintesis sentimen makro (`200`). |
| 11 | **Admin: Modules & Quizzes CRUD** | Admin | 8 | Buat modul uji (DRAFT), ubah modul, buat/list/ubah/hapus soal kuis, lalu hapus modul uji. |
| 12 | **Admin: CMS Learning Content Studio** | Admin | 13 | Pohon hierarki CMS, CRUD course & lesson, revisi v2 -> restore v1, duplikasi lesson, reorder, serta cleanup 4 tahap (tanpa *orphan module*). |
| 13 | **Security & Negative Tests** | Campuran | 4 | Verifikasi `401` tanpa token, `403` RBAC investor ke rute admin, `400` validasi Zod (lot `0`), dan `404` envelope JSON. |

> **Catatan Alias Versi:** Endpoint pada domain `/learning`, `/ai`, `/virtual-trade`, `/portfolio`, `/watchlist`, dan `/simulation` juga tersedia di prefix `/api/v1/*` dengan kontrak identik.

---

## 5. Troubleshooting Singkat

- **`401 Unauthorized`**: Jalankan ulang `02 -> Login Investor` atau `02 -> Login Administrator` karena token belum terisi atau sudah kedaluwarsa.
- **`400` pada `Virtual Trading -> Execute`**: Jalankan `03 -> Get Stock Quote` terlebih dahulu agar harga acuan `stock_daily_prices` untuk `BBCA` terisi.
- **`429 Too Many Requests`**: Rate limiter aktif pada `/api/ai/market-analysis` (maks. 15 permintaan / 5 menit), `/api/ai/tutor`, `/api/ai/assistant`, dan `/api/stocks/market-sentiment`. Tunggu beberapa menit sebelum mengulang.
- **Respon lambat pada `financial-history` / `profile`**: Pemanggilan pertama mengeksekusi skrip Python `yfinance` (hingga ±30 detik); permintaan berikutnya langsung dilayani dari cache PostgreSQL `api_cache` (TTL 24 jam).
