# Panduan Lengkap Setup & Deployment Production — InvestPedia (`Analisis-Saham`)

Dokumen ini merupakan panduan operasional *end-to-end* untuk menyiapkan seluruh platform, mengonfigurasi variabel lingkungan (*environment variables*), men-deploy aplikasi **InvestPedia (`Analisis-Saham`)** ke produksi dengan biaya **Rp0 / USD 0 per bulan (paket gratis, tanpa kartu kredit)**, menghubungkan *custom domain*, hingga memverifikasi seluruh fitur berjalan normal tanpa error.

---

## Daftar Isi

1. [Ringkasan Arsitektur & Daftar Platform + Link Resmi](#1-ringkasan-arsitektur--daftar-platform--link-resmi)
2. [File Konfigurasi Deploy di Repository](#2-file-konfigurasi-deploy-di-repository)
3. [Tahap 0 — Persiapan Lokal, Keamanan Rahasia & Push ke GitHub (`production`)](#3-tahap-0--persiapan-lokal-keamanan-rahasia--push-ke-github-production)
4. [Tahap 1 — Setup Google AI Studio (Gemini API Key)](#4-tahap-1--setup-google-ai-studio-gemini-api-key)
5. [Tahap 2 — Setup Database PostgreSQL 17 di Neon (Rekomendasi Utama)](#5-tahap-2--setup-database-postgresql-17-di-neon-rekomendasi-utama)
   - [Alternatif Database: Supabase Free](#alternatif-database-supabase-free)
6. [Tahap 3 — Setup & Deploy Backend API di Railway (Docker Node 20 + Python 3)](#6-tahap-3--setup--deploy-backend-api-di-railway-docker-node-20--python-3)
   - [Referensi Lengkap Seluruh Environment Variables Backend](#referensi-lengkap-seluruh-environment-variables-backend)
7. [Tahap 4 — Setup & Deploy Frontend SPA di Vercel (React 19 + Vite 8)](#7-tahap-4--setup--deploy-frontend-spa-di-vercel-react-19--vite-8)
8. [Tahap 5 — Sinkronisasi Wajib CORS & URL di Railway](#8-tahap-5--sinkronisasi-wajib-cors--url-di-railway)
9. [Tahap 6 — Catatan Sleep Mode & Keep-Alive (Opsional Saat Demo / Sidang)](#9-tahap-6--catatan-sleep-mode--keep-alive-opsional-saat-demo--sidang)
10. [Tahap 7 — Panduan Lengkap Penggantian & Custom Domain (Vercel, Railway, Cloudflare)](#10-tahap-7--panduan-lengkap-penggantian--custom-domain-vercel-railway-cloudflare)
11. [Alur Update & Redeploy Harian (CI/CD Otomatis)](#11-alur-update--redeploy-harian-cicd-otomatis)
12. [Checklist Verifikasi End-to-End Pasca-Deploy](#12-checklist-verifikasi-end-to-end-pasca-deploy)
13. [Troubleshooting Lengkap & Solusi Pasti](#13-troubleshooting-lengkap--solusi-pasti)

---

## 1. Ringkasan Arsitektur & Daftar Platform + Link Resmi

Backend InvestPedia menjalankan **Node.js 20 ESM + Express 4 + Prisma 5 + PostgreSQL 17 + Python 3 (`yfinance` & `pandas`)** untuk menarik laporan keuangan historis emiten BEI (`backend/src/scripts/fetchFinancialHistory.py`). Karena Vercel Serverless Functions tidak menyediakan runtime gabungan Node.js + Python `pandas`, arsitektur gratis tanpa kartu kredit yang paling stabil adalah **Hybrid Free Stack**:

```mermaid
flowchart LR
  User["Browser Pengguna"] -->|"HTTPS + Global Edge CDN"| Vercel["Frontend: Vercel Hobby\n(React 19 + Vite 8 SPA)"]
  Vercel -->|"REST API JSON\n(VITE_API_BASE_URL)"| Railway["Backend: Railway Free Plan\n(Docker: Node 20 + Python 3)"]
  Railway -->|"Prisma 5 SSL\n(DATABASE_URL)"| Neon["Database: Neon Free\n(PostgreSQL 17 Serverless)"]
  Railway -->|"HTTPS API"| Gemini["Google AI Studio\n(Gemini 2.5 Flash)"]
  Railway -->|"HTTPS Market & RSS"| External["Yahoo Finance / TradingView / RSS"]
```

### Daftar Lengkap Platform yang Digunakan & Tautan Resmi

| Peran | Platform | Wajib? | Tautan Dashboard / Daftar | Tautan Dokumentasi / Status | Kuota Gratis & Catatan |
| :--- | :--- | :-: | :--- | :--- | :--- |
| **Source Code & Trigger CI/CD** | **GitHub** | Ya | [github.com](https://github.com) • [Repo Proyek](https://github.com/Fayiz-Akbar/Analisis-Saham) | [docs.github.com](https://docs.github.com) | Gratis untuk repo publik maupun privat. Branch **`production`** digunakan sebagai trigger auto-deploy ke Railway dan Vercel. |
| **AI LLM (Tutor, Assistant, Kuis, Makro)** | **Google AI Studio (Gemini API)** | Opsional *(Disarankan)* | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) | [ai.google.dev/gemini-api/docs](https://ai.google.dev/gemini-api/docs) • [Pricing & Free Tier](https://ai.google.dev/gemini-api/docs/pricing) | Gratis (Free Tier) untuk model `gemini-2.5-flash`. Jika dikosongkan, fitur AI otomatis turun ke mode fallback deterministik tanpa crash. |
| **Database PostgreSQL 17** | **Neon** *(Rekomendasi Utama)* | Ya | [console.neon.tech](https://console.neon.tech) • [neon.tech](https://neon.tech) | [Neon + Prisma Guide](https://neon.tech/docs/guides/prisma) | Gratis permanen, tanpa kartu kredit, *scale-to-zero* dan bangun otomatis ~500 ms saat ada query (tidak pernah pause mati). |
| **Alternatif Database** | **Supabase** *(Opsional)* | Alternatif | [supabase.com/dashboard](https://supabase.com/dashboard) • [supabase.com](https://supabase.com) | [Supabase + Prisma Guide](https://supabase.com/docs/guides/database/prisma) | Gratis 500 MB tanpa kartu kredit, tetapi **pause otomatis setelah 7 hari idle** (wajib klik *Restore* manual). |
| **Backend API Hosting (Docker)** | **Railway** *(Rekomendasi Utama)* | Ya | [railway.com/dashboard](https://railway.com/dashboard) • [Live API](https://investpedia-production.up.railway.app/) | [docs.railway.com](https://docs.railway.com) • [Railway Docker Guide](https://docs.railway.com/guides/dockerfiles) • [Status](https://status.railway.com) | **Free Plan \$0/bulan tanpa kartu kredit** (\$5 kredit penggunaan berulang per bulan, hingga 0.5 GB RAM / 1 vCPU). Mode serverless otomatis *sleep* setelah 5–10 menit idle dan bangun otomatis saat ada request. |
| **Alternatif Backend** | **Back4App Containers** *(Opsional)* | Alternatif | [back4app.com](https://www.back4app.com) | [Back4App Containers Docs](https://www.back4app.com/docs-containers/containers-overview) | Gratis tanpa kartu kredit (`*.b4a.run`), namun RAM dibatasi 256 MB (lebih sempit untuk `pandas`). *(Catatan: Render sering meminta verifikasi kartu \$1 pada akun baru.)* |
| **Frontend SPA Hosting** | **Vercel** | Ya | [vercel.com/dashboard](https://vercel.com/dashboard) • [Import Project](https://vercel.com/new) | [Vercel Vite Docs](https://vercel.com/docs/frameworks/vite) • [Custom Domains](https://vercel.com/docs/domains) | Paket **Hobby** gratis permanen tanpa kartu kredit, 100 GB bandwidth/bulan, *always-on*, HTTPS & custom domain gratis. |
| **Health Monitor (Saat Demo)** | **UptimeRobot** atau **cron-job.org** | Opsional | [dashboard.uptimerobot.com](https://dashboard.uptimerobot.com) • [console.cron-job.org](https://console.cron-job.org) | [uptimerobot.com](https://uptimerobot.com) • [cron-job.org](https://cron-job.org) | Gunakan hanya saat jadwal demo/sidang agar container tetap hangat tanpa menghabiskan kuota kredit bulanan Railway. |
| **DNS & Custom Domain** | **Cloudflare DNS** / Registrar Domain | Opsional | [dash.cloudflare.com](https://dash.cloudflare.com) • [Niagahoster](https://www.niagahoster.co.id) • [DomaiNesia](https://www.domainesia.com) • [Namecheap](https://www.namecheap.com) | [Cloudflare DNS Docs](https://developers.cloudflare.com/dns/) • [DNS Checker](https://dnschecker.org) • [SSL Labs](https://www.ssllabs.com/ssltest/) | Hanya dibutuhkan jika ingin mengganti `.vercel.app` / `.up.railway.app` ke domain sendiri (`.id`, `.com`, `.my.id`, dll.). |

### Layanan Data Eksternal (Otomatis — Tanpa Setup Akun)
Backend InvestPedia menghubungi layanan publik berikut secara otomatis dari server Railway (tidak memerlukan API key maupun registrasi akun):
- **Yahoo Finance** ([finance.yahoo.com](https://finance.yahoo.com)) melalui pustaka `yahoo-finance2` (Node.js) dan `yfinance` (Python) untuk harga historis, rasio fundamental, dan laporan keuangan.
- **TradingView Indonesia Scanner** ([tradingview.com](https://www.tradingview.com)) melalui `backend/src/services/idx80SyncService.js` untuk sinkronisasi otomatis konstituen IDX80 setiap 24 jam saat server menyala.
- **Stockbit Logo CDN** (`https://assets.stockbit.com`) untuk logo emiten BEI (sudah diizinkan dalam kebijakan CSP `imgSrc` di `backend/src/app.js`).
- **Feed RSS Berita Finansial Publik** melalui `backend/src/services/newsService.js` untuk agregasi berita pasar modal Indonesia.

---

## 2. File Konfigurasi Deploy di Repository

Seluruh konfigurasi infrastruktur sudah disiapkan di dalam repository sehingga proses deploy berjalan konsisten dan aman:

| File di Repository | Fungsi Utama |
| :--- | :--- |
| [`backend/Dockerfile`](./backend/Dockerfile) | Image production `node:20-slim` + Python 3 virtualenv (`/opt/venv`, `PYTHON_BIN=/opt/venv/bin/python`) + OpenSSL (Prisma) + non-root user `node` + eksekusi otomatis `prisma migrate deploy` sebelum `node src/server.js`. |
| [`backend/.dockerignore`](./backend/.dockerignore) | Mencegah `.env`, `node_modules`, log, dan file test ikut terkemas ke dalam image Docker. |
| [`backend/requirements.txt`](./backend/requirements.txt) | Dependensi Python (`yfinance>=0.2.50,<1.0` dan `pandas>=2.2.0,<3.0`) untuk skrip `fetchFinancialHistory.py`. |
| [`backend/.env.example`](./backend/.env.example) | Referensi variabel lingkungan backend untuk lokal dan production. |
| [`backend/prisma/seedProduction.js`](./backend/prisma/seedProduction.js) | Bootstrap data master production yang aman dan idempotent: 80 emiten IDX80, 5 modul kurikulum (20 soal kuis), serta pembuatan akun ADMIN awal opsional via env var tanpa password hardcoded. |
| [`backend/src/config/securityConfig.js`](./backend/src/config/securityConfig.js) | Guard *fail-closed* yang menolak server menyala di `NODE_ENV=production` apabila `JWT_SECRET` kosong, kurang dari 32 karakter, atau masih memakai secret default development. |
| [`frontend/vercel.json`](./frontend/vercel.json) | SPA rewrite (`/(.*) -> /index.html`), HTTP security headers (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`), dan cache immutable 1 tahun untuk `/assets/*`. |
| [`frontend/.env.example`](./frontend/.env.example) | Template variabel `VITE_API_BASE_URL` yang dibaca oleh `frontend/src/services/apiClient.js`. |

---

## 3. Tahap 0 — Persiapan Lokal, Keamanan Rahasia & Push ke GitHub (`production`)

Lakukan langkah ini dari root folder proyek (`c:\laragon\www\Analisis-Saham`) menggunakan **Windows PowerShell** sebelum membuka platform cloud mana pun.

### 3.1 Generate `JWT_SECRET` Production yang Kuat
Pada `NODE_ENV=production`, `backend/src/config/securityConfig.js` akan **menghentikan startup server secara paksa (fail-closed)** jika `JWT_SECRET` kosong, menggunakan nilai dev, memakai kata lemah (`secret`, `changeme`, dll.), atau panjangnya kurang dari **32 karakter**.

Buat secret acak 64 karakter hex:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Salin output yang muncul ke Password Manager atau catatan lokal yang aman. **Jangan pernah menuliskan atau men-commit nilai ini ke dalam file Git.**

### 3.2 Jalankan Verifikasi Build, Lint, Skema Prisma & Unit Test Lokal
Pastikan seluruh kode lulus pemeriksaan sebelum didorong ke produksi:

```powershell
npm test --prefix backend
Push-Location backend; npx prisma validate; Pop-Location
npm run lint --prefix frontend
npm run build --prefix frontend
```

Pastikan semua perintah di atas selesai tanpa error (`0 fail` pada test backend, skema Prisma valid, lint frontend bersih, dan folder `frontend/dist` terbentuk).

### 3.3 Pastikan File Rahasia Tidak Masuk Git & Push ke Branch `production`
1. Buka repository GitHub Anda: [https://github.com/Fayiz-Akbar/Analisis-Saham](https://github.com/Fayiz-Akbar/Analisis-Saham).
2. Periksa `git status` dan pastikan file `backend/.env` maupun `frontend/.env` **tidak muncul** di daftar perubahan (sudah terlindungi oleh `.gitignore`).
3. Pastikan Anda berada di branch **`production`** dan sudah mengirim commit terbaru ke GitHub:

```powershell
git checkout production
git status
git push origin production
```

---

## 4. Tahap 1 — Setup Google AI Studio (Gemini API Key)

Langkah ini mengaktifkan fitur **AI Investment Tutor**, **AI Financial Assistant**, **Analisis Sentimen Makro AI**, dan **Evaluasi Kuis Berbasis LLM**. *(Jika ingin dilewati sementara, backend tetap berjalan normal dengan fallback deterministik.)*

1. Buka halaman API Key Google AI Studio: **[https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)**.
2. Login menggunakan akun Google Anda, lalu setujui *Terms of Service* jika baru pertama kali masuk.
3. Klik tombol **Create API key**.
4. Pilih opsi **Create API key in new project** (atau pilih Google Cloud Project yang sudah ada).
5. Salin API Key yang muncul (diawali format `AIza...`) dan simpan sementara di catatan lokal aman Anda.
6. Model yang direkomendasikan adalah `gemini-2.5-flash` (didukung pada paket Free Tier Google AI Studio; cek batas permintaan terbaru di [https://ai.google.dev/gemini-api/docs/pricing](https://ai.google.dev/gemini-api/docs/pricing)).

> **Peringatan Keamanan:** Jangan pernah menempelkan `GEMINI_API_KEY` di sisi frontend (`frontend/` atau variabel `VITE_*`). Kunci ini **hanya boleh** dipasang di tab **Variables** backend Railway.

---

## 5. Tahap 2 — Setup Database PostgreSQL 17 di Neon (Rekomendasi Utama)

### 5.1 Membuat Project Database di Neon
1. Buka **[https://neon.tech](https://neon.tech)** (atau langsung ke **[https://console.neon.tech](https://console.neon.tech)**).
2. Klik **Sign Up / Log In** -> pilih **Continue with GitHub** agar praktis.
3. Di dashboard Console Neon, klik **Create a project** (atau **New Project**):
   - **Project name**: `investpedia-prod`
   - **Postgres version**: pilih **`17`** (sesuai target `backend/prisma/schema.prisma`)
   - **Cloud service provider**: `AWS`
   - **Region**: pilih **`Asia Pacific (Singapore) — aws-ap-southeast-1`** *(wajib pilih Singapore agar latensi dekat dengan pengguna Indonesia)*.
4. Klik **Create project** dan tunggu beberapa detik hingga database aktif.

### 5.2 Mengambil `DATABASE_URL`
1. Setelah masuk ke Dashboard project `investpedia-prod`, klik tombol **Connect** di bagian atas (atau buka menu **Connection Details**).
2. Pada dialog **Connect to your database**:
   - **Branch**: `main` *(ini adalah nama branch database bawaan Neon, bukan branch Git)*
   - **Database**: `neondb`
   - **Role**: `neondb_owner`
   - **Connection pooling**: aktifkan (**Pooled connection** — host mengandung `-pooler` seperti `ep-xxxx-pooler.ap-southeast-1.aws.neon.tech`) untuk runtime aplikasi, atau nonaktifkan (**Direct connection**) saat menjalankan migrasi manual.
   - **Format**: pilih **Connection string**.
3. Jika Neon menampilkan perintah `psql 'postgresql://...'`, **buang kata `psql` dan tanda kutip tunggalnya**, dan pertahankan hingga `?sslmode=require`:
   ```text
   postgresql://neondb_owner:PASSWORD_ANDA@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
   *(Bagian `&channel_binding=require` di ujung boleh dihapus agar Prisma 5 berjalan mulus tanpa kendala koneksi.)*
4. Simpan string ini sebagai `DATABASE_URL`.

### 5.3 Menjalankan Migrasi Prisma & Seeding Data Master Production
Jalankan perintah berikut dari terminal **Windows PowerShell** lokal untuk menerapkan seluruh 7 migrasi tabel (`backend/prisma/migrations/`) serta mengisi data awal production (**80 emiten IDX80**, **5 modul kurikulum dengan 20 soal kuis**, dan **akun ADMIN production pertama**):

```powershell
Push-Location backend

# 1. Tempel Connection String dari Neon (gunakan tanda kutip ganda)
$env:DATABASE_URL="postgresql://USER:PASSWORD@HOST_NEON/neondb?sslmode=require"

# 2. Terapkan seluruh migrasi skema ke database Neon (forward-only, aman untuk production)
npx prisma migrate deploy

# 3. Bootstrap data master IDX80 + kurikulum + akun ADMIN pertama
#    Syarat wajib ADMIN_INIT_PASSWORD di seedProduction.js:
#    - Minimal 12 karakter
#    - Wajib mengandung kombinasi huruf DAN angka
#    - Bukan password umum (seperti password123 / admin123 / qwerty123)
$env:ADMIN_INIT_NAME="Administrator InvestPedia"
$env:ADMIN_INIT_EMAIL="admin@domain-anda.com"
$env:ADMIN_INIT_PASSWORD="GantiPasswordKuatMin12Karakter!"
npm run prisma:seed:prod

# 4. WAJIB bersihkan variabel rahasia dari sesi terminal setelah selesai
Remove-Item Env:DATABASE_URL, Env:ADMIN_INIT_EMAIL, Env:ADMIN_INIT_PASSWORD, Env:ADMIN_INIT_NAME -ErrorAction SilentlyContinue
Pop-Location
```

**Output sukses yang diharapkan:**
- `All migrations have been successfully applied.`
- `Master IDX80 siap: 80 emiten.`
- `Kurikulum siap: 5 modul aktif (20 soal kuis baru ditambahkan).`
- `Akun ADMIN production awal berhasil dibuat: admin@domain-anda.com`

> **Larangan Penting:**
> - **JANGAN PERNAH** menjalankan `npm run prisma:seed` (`prisma/seed.js`) terhadap database production! Skrip tersebut hanya untuk lokal karena memuat akun demo berpassword lemah (`admin@email.com` / `password`) dan akan otomatis menolak berjalan saat `NODE_ENV=production`.
> - **JANGAN PERNAH** menjalankan `prisma migrate reset` atau `prisma db push --force-reset` pada database production.

---

### Alternatif Database: Supabase Free
Jika Anda memilih **Supabase** alih-alih Neon:
1. Buka **[https://supabase.com/dashboard](https://supabase.com/dashboard)** -> login dengan GitHub -> klik **New project**.
2. Pilih **Region**: **`Southeast Asia (Singapore)`**, buat Database Password yang kuat, lalu klik **Create new project**.
3. Klik tombol **Connect** di bagian atas dashboard project:
   - Untuk menjalankan **`npx prisma migrate deploy`** dari terminal lokal: gunakan **Session Pooler** (port `5432`) atau **Direct Connection** (port `5432`).
   - Untuk variabel `DATABASE_URL` pada runtime Railway jika memakai **Transaction Pooler** (port `6543`): tambahkan parameter `?pgbouncer=true&connection_limit=1&sslmode=require` di akhir URL.
4. **Catatan Batasan Free Tier Supabase:** Project gratis Supabase akan **otomatis pause setelah 7 hari tanpa aktivitas database**. Jika aplikasi tidak dipakai lebih dari 7 hari, Anda harus membuka dashboard Supabase dan menekan **Restore project** secara manual.

---

## 6. Tahap 3 — Setup & Deploy Backend API di Railway (Docker Node 20 + Python 3)

Railway akan membangun image Docker langsung dari `backend/Dockerfile` yang sudah mencakup **Node.js 20**, **Python 3 + `yfinance` + `pandas`**, **Prisma Client**, serta auto-migrasi setiap kali container menyala — **tanpa meminta kartu kredit**.

### 6.1 Membuat Project & Menghubungkan Repository GitHub
1. Buka **[https://railway.com](https://railway.com)** -> klik **Login** -> pilih **Login with GitHub**.
2. Di dashboard **[https://railway.com/dashboard](https://railway.com/dashboard)**, klik **`+ New Project`**.
3. Pilih **`Deploy from GitHub Repo`**.
4. Pilih repository **`Fayiz-Akbar/Analisis-Saham`** *(jika belum muncul, klik **Configure GitHub App** untuk memberi izin akses repo)*.
5. Setelah service muncul di canvas project Railway, klik kartu service tersebut untuk membuka panel konfigurasi.

### 6.2 Konfigurasi Build, Branch & Healthcheck (`Settings`)
Buka tab **`Settings`** pada service tersebut dan atur bagian berikut dengan teliti:
1. **Source**:
   - **Branch connected to service**: pilih **`production`** *(WAJIB!)*
   - **Root Directory**: isi **`backend`** *(WAJIB! Karena monorepo ini memisahkan `backend/` dan `frontend/`. Setelah diisi, Railway otomatis mendeteksi `backend/Dockerfile`.)*
2. **Deploy**:
   - **Healthcheck Path**: isi **`/api/health`**
   - **Sleep / Serverless** (jika tersedia di plan Free): biarkan aktif agar pemakaian kredit bulanan \$5 tetap hemat.

### 6.3 Memasukkan Environment Variables (`Variables`)
1. Buka tab **`Variables`** pada service Railway.
2. Klik tombol **`Raw Editor`** agar bisa menempel seluruh variabel sekaligus:

```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://neondb_owner:PASSWORD_ANDA@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
JWT_SECRET=<64-char-hex-dari-Tahap-3.1>
JWT_EXPIRES_IN=7d
JWT_ADMIN_EXPIRES_IN=8h
GEMINI_API_KEY=<API-KEY-AIza-dari-Tahap-4-atau-kosongkan>
GEMINI_MODEL=gemini-2.5-flash
FRONTEND_URL=https://investpedia.vercel.app
CORS_ORIGINS=https://investpedia.vercel.app
PUBLIC_SWAGGER_DOCS=false
AI_TUTOR_RATE_LIMIT_WINDOW_MS=60000
AI_TUTOR_RATE_LIMIT_MAX=20
```

*(Nilai `FRONTEND_URL` dan `CORS_ORIGINS` di atas bersifat sementara; wajib diperbarui pada Tahap 5 setelah URL Vercel asli Anda terbentuk.)*

3. Klik **`Update Variables`** (lalu klik **`Deploy`** jika diminta konfirmasi).

### 6.4 Generate Public Domain Railway (`Networking`)
1. Buka tab **`Settings`** -> gulir ke bagian **`Networking`** -> **`Public Networking`**.
2. Klik tombol **`Generate Domain`**.
3. Saat diminta Target Port, masukkan **`5000`** *(sesuai `PORT=5000` dan `EXPOSE 5000` di `backend/Dockerfile`)*.
4. Catat domain publik yang diberikan Railway, misalnya:
   ```text
   https://investpedia-production.up.railway.app
   ```
5. Kembali ke tab **`Variables`**, tambahkan 1 variabel lagi:
   - **`PUBLIC_API_URL`** = `https://investpedia-production.up.railway.app` *(tanpa `/` di akhir)*
6. Tunggu proses build Docker di tab **`Deployments`** selesai (**build pertama membutuhkan ±3–6 menit** karena instalasi `python3`, `pandas`, dan `yfinance`) hingga status berubah menjadi **Active / Online**.

---

### Referensi Lengkap Seluruh Environment Variables Backend

Tabel berikut mencocokkan 100% seluruh `process.env` yang dibaca di `backend/src/`:

| Key | Contoh Nilai Production | Wajib | Keterangan Teknis |
| :--- | :--- | :-: | :--- |
| `NODE_ENV` | `production` | **Ya** | Mengaktifkan guard *fail-closed* `JWT_SECRET`, CSP Helmet, log `combined`, serta proteksi Swagger & `seed.js`. |
| `PORT` | `5000` | **Ya** | Port internal container Express (sesuai `EXPOSE 5000` di `backend/Dockerfile` dan Target Port di Railway Public Networking). |
| `DATABASE_URL` | `postgresql://...@ep-xxx.aws.neon.tech/neondb?sslmode=require` | **Ya** | Connection string PostgreSQL 17 dari Neon (atau Supabase). |
| `JWT_SECRET` | `<64-char hex dari Tahap 3.1>` | **Ya** | Wajib ≥ 32 karakter acak dan bukan secret default dev. |
| `FRONTEND_URL` | `https://proyek-anda.vercel.app` | **Ya** | Origin utama frontend untuk link tombol status & whitelist CORS. **WAJIB tanpa garis miring (`/`) di akhir!** |
| `CORS_ORIGINS` | `https://proyek-anda.vercel.app` | **Ya** | Daftar origin yang diizinkan CORS, dipisah koma tanpa spasi tambahan (contoh: `https://a.com,https://www.a.com`). **WAJIB tanpa `/` di akhir!** |
| `PUBLIC_API_URL` | `https://investpedia-production.up.railway.app` | Disarankan | URL publik backend Railway (tanpa `/` di akhir) untuk halaman root status & metadata OpenAPI. |
| `GEMINI_API_KEY` | `AIzaSy...` | Opsional | API Key dari Google AI Studio. Jika kosong, AI Tutor/Assistant memakai fallback deterministik. |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Opsional | Model Gemini utama untuk AI Tutor, Assistant, Sentimen Makro, dan Evaluasi Kuis. |
| `JWT_EXPIRES_IN` | `7d` | Opsional | Masa berlaku token JWT akun Investor (default: `7d`). |
| `JWT_ADMIN_EXPIRES_IN` | `8h` | Opsional | Masa berlaku token JWT akun Administrator — lebih singkat demi keamanan (default: `8h`). |
| `PUBLIC_SWAGGER_DOCS` | `false` | Opsional | Pada `production`, jika `false` maka `/api/docs` & `/api/openapi.json` hanya bisa diakses akun `ADMIN` terautentikasi. |
| `AI_TUTOR_RATE_LIMIT_WINDOW_MS` | `60000` | Opsional | Jendela waktu rate limit AI Tutor dalam milidetik (default: `60000` = 1 menit). |
| `AI_TUTOR_RATE_LIMIT_MAX` | `20` | Opsional | Maksimal permintaan AI Tutor per jendela waktu per pengguna/IP (default: `20`). |

> **Catatan Variabel Otomatis & Opsional Lainnya:**
> - **`PYTHON_BIN`**: Sudah ditetapkan otomatis di `backend/Dockerfile` menjadi `/opt/venv/bin/python`. **Jangan menimpa** variabel ini di dashboard Railway.
> - **`NEWS_API_KEY`**: Terdaftar sebagai placeholder di `.env.example`, namun saat ini berita diambil langsung dari RSS publik (`newsService.js`) sehingga **tidak perlu** mendaftar NewsAPI.

### Verifikasi Backend Live (Wajib Sebelum Lanjut ke Tahap 4)
Setelah status deployment Railway menjadi **Active**, buka URL berikut di browser:

1. **Health Check**:
   `https://investpedia-production.up.railway.app/api/health`
   -> Harus merespons HTTP `200 OK` dengan JSON `{ "status": "ok", ... }`.
2. **Database & Katalog Belajar**:
   `https://investpedia-production.up.railway.app/api/learning/courses`
   -> Harus merespons HTTP `200 OK` dan menampilkan 5 modul hasil seeding Neon.
3. **Market Data Yahoo Finance**:
   `https://investpedia-production.up.railway.app/api/stocks/BBCA/quote`
   -> Harus merespons HTTP `200 OK` berisi harga & rasio fundamental BBCA.
4. **Python `yfinance` di Dalam Docker**:
   `https://investpedia-production.up.railway.app/api/stocks/BBCA/financial-history`
   -> Request pertama memakan waktu ±10–25 detik untuk menjalankan `fetchFinancialHistory.py` lalu disimpan ke tabel `api_cache` (request berikutnya < 200 ms).

---

## 7. Tahap 4 — Setup & Deploy Frontend SPA di Vercel (React 19 + Vite 8)

### 7.1 Persiapan Repository Sendiri untuk Vercel (Jika Repo Asli Milik Orang Lain)
Jika repository sumber (`Fayiz-Akbar/Analisis-Saham`) dimiliki oleh rekan Anda dan akun Vercel Anda tidak dapat meng-import langsung repo milik akun lain (atau ingin menampung deployment frontend di akun GitHub pribadi), salin (*clone/mirror*) repo tersebut ke repository GitHub Anda sendiri bernama **`investpedia`**:

1. Buat repository kosong baru di akun GitHub Anda: **[https://github.com/new](https://github.com/new)** dengan nama **`investpedia`** *(jangan centang README/.gitignore)*.
2. Dari terminal lokal di folder proyek, tambahkan remote baru mengarah ke repo Anda lalu push branch `production` dan `main`:

   ```powershell
   git remote add personal https://github.com/firmanfarelrichardo/investpedia.git
   git push personal production
   git push personal main
   ```

   *(Setiap ada pembaruan di kemudian hari, sinkronisasi ke repo `investpedia` dapat berjalan otomatis via GitHub Actions di bawah, atau manual dengan `git push personal production`.)*

#### Cara Sinkronisasi Otomatis (Real-Time via GitHub Actions)
Repository branch **`production`** sudah dilengkapi workflow `.github/workflows/sync-investpedia.yml` yang otomatis mem-push setiap commit baru di `Fayiz-Akbar/Analisis-Saham` (`production`) ke **`firmanfarelrichardo/investpedia`** (`production`) sehingga Vercel langsung melakukan rebuild & deploy:

1. Buat **Fine-grained Personal Access Token (PAT)** di [github.com/settings/personal-access-tokens/new](https://github.com/settings/personal-access-tokens/new):
   - **Repository access**: **Only select repositories** -> **`investpedia`**.
   - **Permissions -> Repository permissions**: **`Contents`** = **`Read and write`** *(opsional tambah **`Workflows`** = **`Read and write`**)*.
2. Di repo **`Fayiz-Akbar/Analisis-Saham`** -> **Settings -> Secrets and variables -> Actions -> New repository secret**:
   - **Name**: `INVESTPEDIA_SYNC_TOKEN`
   - **Secret**: tempel token PAT (`github_pat_...`).
3. Setelah secret tersimpan, setiap `git push origin production` akan otomatis memicu workflow **Sync Production to InvestPedia** (juga bisa dijalankan manual dari tab **Actions -> Run workflow**).

#### Cara Sinkronisasi Manual (Alternatif Tanpa GitHub Actions)
Jika suatu saat ingin sinkronisasi manual dari terminal lokal:

```powershell
# 1. Pastikan berada di branch production
git checkout production

# 2. Tarik perubahan terbaru dari repo Fayiz (origin)
git pull origin production

# 3. Kirim ke repo pribadi Anda (personal) agar Vercel otomatis rebuild & deploy
git push personal production
```

*(Opsional: jika Anda membuat repo `investpedia` dengan tombol **Fork** di GitHub bukan `git remote add`, Anda juga bisa langsung menekan tombol **Sync fork -> Update branch** di halaman GitHub `investpedia` Anda pada branch `production`, tanpa perlu terminal.)*

### 7.2 Deploy via Dashboard Web Vercel *(Direkomendasikan)*
1. Buka **[https://vercel.com](https://vercel.com)** -> klik **Sign Up / Log In** -> pilih **Continue with GitHub** (paket **Hobby / Free**).
2. Di dashboard **[https://vercel.com/dashboard](https://vercel.com/dashboard)**, klik **Add New...** -> **Project** (atau buka langsung **[https://vercel.com/new](https://vercel.com/new)**).
3. Cari repository **`investpedia`** (hasil clone dari `Analisis-Saham` milik Fayiz) -> klik **Import**.
4. Konfigurasikan **Project & Build Settings** dengan teliti:
   - **Project Name**: misal `investpedia` *(akan menghasilkan URL seperti `https://investpedia.vercel.app`)*.
   - **Root Directory**: klik tombol **Edit** -> pilih folder **`frontend`** -> klik **Continue**.
     *(WAJIB! Karena monorepo ini memisahkan `frontend/` dan `backend/`. Jika lupa diset ke `frontend`, build akan gagal atau `frontend/vercel.json` tidak terbaca sehingga refresh halaman menghasilkan `404`.)*
   - **Framework Preset**: pastikan terdeteksi **`Vite`**.
   - **Build and Output Settings** (biasanya otomatis terisi dari `frontend/vercel.json`):
     - Build Command: `npm run build`
     - Output Directory: `dist`
     - Install Command: `npm install`
5. Buka bagian **Environment Variables**, lalu tambahkan variabel berikut:
   - **Key**: `VITE_API_BASE_URL`
   - **Value**: `https://investpedia-production.up.railway.app/api`
     *(WAJIB diakhiri `/api`, dan JANGAN ada garis miring `/` di paling belakang!)*
   - **Environments**: centang ketiganya (**Production**, **Preview**, dan **Development**).
6. Klik tombol **Deploy** dan tunggu ±1–2 menit hingga selesai.
7. Setelah deploy pertama selesai, pastikan **Production Branch** Vercel diarahkan ke **`production`**:
   - Masuk ke **Project Settings -> Environments / Git -> Production Branch**, ubah dari `main` menjadi **`production`**, lalu simpan.
   - *(Dengan begitu, hanya push ke branch `production` yang memicu deploy production di Vercel, sedangkan branch `main` aman untuk development.)*
8. Salin URL produksi Vercel Anda (contoh: `https://investpedia.vercel.app`).

### 7.3 Alternatif Deploy via Vercel CLI (Opsional)
Jika lebih nyaman menggunakan terminal Windows PowerShell:

```powershell
npm install -g vercel
vercel login
Push-Location frontend
vercel env add VITE_API_BASE_URL production
# Masukkan nilai: https://investpedia-production.up.railway.app/api
vercel --prod
Pop-Location
```

---

## 8. Tahap 5 — Sinkronisasi Wajib CORS & URL di Railway

> **JANGAN LEWATI TAHAP INI!** Tanpa menyinkronkan origin Vercel yang asli ke backend Railway, seluruh permintaan API dari browser akan ditolak dengan error **`403 CORS_FORBIDDEN`**.

1. Buka **[https://railway.com/dashboard](https://railway.com/dashboard)** -> pilih project & service backend Anda.
2. Klik tab **`Variables`**.
3. Perbarui 3 variabel berikut sesuai URL produksi aktual Anda (**WAJIB TANPA tanda `/` di akhir URL**):
   - **`FRONTEND_URL`**: `https://investpedia.vercel.app` *(ganti dengan URL Vercel asli Anda)*
   - **`CORS_ORIGINS`**: `https://investpedia.vercel.app` *(jika punya lebih dari satu domain, pisahkan dengan koma tanpa spasi, misal `https://investpedia.id,https://www.investpedia.id,https://investpedia.vercel.app`)*
   - **`PUBLIC_API_URL`**: `https://investpedia-production.up.railway.app`
4. Klik **`Deploy`** / **`Apply Changes`** pada banner perubahan variabel di Railway.
5. Tunggu Railway selesai melakukan redeploy (±30–60 detik) hingga status kembali **Active**.

---

## 9. Tahap 6 — Catatan Sleep Mode & Keep-Alive (Opsional Saat Demo / Sidang)

Pada **Railway Free Plan**, service otomatis masuk mode **sleep setelah 5–10 menit tanpa aktivitas** dan bangun otomatis saat ada request baru (*cold start* hanya beberapa detik), sehingga kredit gratis **\$5/bulan** cukup untuk penggunaan normal jangka panjang.

- **Pemakaian harian biasa**: biarkan *sleep mode* aktif (tidak perlu keep-alive 24/7 agar kredit \$5/bulan tidak cepat habis).
- **Saat jadwal presentasi, demo, atau sidang**: Anda dapat menyalakan monitor HTTP gratis sementara untuk ping `GET https://investpedia-production.up.railway.app/api/health` setiap **5–8 menit**, lalu menonaktifkannya kembali setelah demo selesai:
  - **UptimeRobot**: [https://dashboard.uptimerobot.com](https://dashboard.uptimerobot.com) -> **+ New Monitor** -> HTTP -> Interval `5 minutes`.
  - **cron-job.org**: [https://console.cron-job.org](https://console.cron-job.org) -> **CREATE CRONJOB** -> Interval `Every 5 minutes`.

---

## 10. Tahap 7 — Panduan Lengkap Penggantian & Custom Domain (Vercel, Railway, Cloudflare)

Bagian ini menjelaskan seluruh skenario penggantian domain di masa mendatang tanpa memutus akses pengguna.

### 10.1 Skenario A — Mengganti Subdomain Gratis `.vercel.app`
1. Buka **[https://vercel.com/dashboard](https://vercel.com/dashboard)** -> pilih project frontend -> **Settings** -> **Domains**.
2. Pada domain `.vercel.app` saat ini, klik **Edit** (atau klik **Add** untuk menambah subdomain `.vercel.app` baru).
3. Masukkan nama baru yang tersedia (misal `investpedia-id.vercel.app`) -> klik **Save**.
4. Jalankan **Checklist Zero-Downtime** pada Sub-bab 10.4 agar `CORS_ORIGINS` di Railway ikut diperbarui.

### 10.2 Skenario B — Memasang Custom Domain Sendiri di Vercel (`.id`, `.com`, `.my.id`, dll.)
Misalkan Anda membeli domain `investpedia.id` di registrar seperti [Niagahoster](https://www.niagahoster.co.id), [DomaiNesia](https://www.domainesia.com), atau [Namecheap](https://www.namecheap.com).

#### Langkah 1: Daftarkan Domain di Vercel
1. Buka **Vercel Dashboard -> Project -> Settings -> Domains**.
2. Ketik `investpedia.id` -> klik **Add**.
3. Pilih opsi rekomendasi Vercel: **Add `investpedia.id` and redirect `www.investpedia.id` to it** *(atau sebaliknya)*.
   - **Mengapa redirect kanonik penting?** Karena token login JWT disimpan di `localStorage` (`investai_auth_token`) yang terikat pada origin exact. Jika versi `www` dan non-`www` tidak di-redirect ke satu domain utama, sesi login pengguna akan terpisah.
4. Catat DNS record persis yang ditampilkan di layar Vercel (status awal `Invalid Configuration` itu wajar sampai DNS dipasang).

#### Langkah 2: Pasang Record DNS di Registrar atau Panel DNS
Buka **DNS Management / DNS Zone Editor** di penyedia domain Anda, **hapus** record `A`/`AAAA` lama bawaan parking page pada host `@`, lalu pasang record sesuai tabel berikut *(selalu prioritaskan angka IP/target terbaru yang tampil di UI Vercel Anda)*:

| Tujuan Domain | Type | Name / Host | Value / Target | TTL |
| :--- | :---: | :--- | :--- | :---: |
| **Root / Apex Domain** (`investpedia.id`) | `A` | `@` | `76.76.21.21` *(atau IP spesifik yang ditampilkan Vercel)* | Auto / 300 |
| **Subdomain `www`** (`www.investpedia.id`) | `CNAME` | `www` | `cname.vercel-dns.com` *(atau target CNAME spesifik proyek di Vercel)* | Auto / 300 |
| **Subdomain lain** (mis. `app.investpedia.id`) | `CNAME` | `app` | `cname.vercel-dns.com` *(atau target CNAME spesifik proyek di Vercel)* | Auto / 300 |

#### Langkah 3: Aturan Khusus Jika Memakai Cloudflare DNS ([dash.cloudflare.com](https://dash.cloudflare.com))
1. Saat pertama kali memasukkan record `A` / `CNAME` untuk Vercel, **WAJIB atur Proxy Status ke `DNS only` (ikon awan abu-abu)** agar Vercel dapat memverifikasi kepemilikan domain dan menerbitkan sertifikat SSL Let's Encrypt.
2. Tunggu hingga di Vercel status berubah menjadi **Valid Configuration** (hijau).
3. Membiarkan status tetap **DNS only (awan abu-abu)** adalah konfigurasi paling direkomendasikan karena Vercel sudah memiliki Edge CDN + mitigasi DDoS global sendiri.
4. Jika Anda tetap ingin mengaktifkan **Proxied (awan oranye)** di Cloudflare, **WAJIB** buka menu **SSL/TLS -> Overview** di Cloudflare dan ubah mode enkripsi menjadi **`Full (strict)`** agar tidak terjadi error *`ERR_TOO_MANY_REDIRECTS`*.

#### Langkah 4: Cek Propagasi DNS & SSL
Propagasi DNS umumnya selesai dalam 5–30 menit (maksimal 24–48 jam). Cek melalui [https://dnschecker.org](https://dnschecker.org) atau PowerShell:

```powershell
Resolve-DnsName investpedia.id -Type A
Resolve-DnsName www.investpedia.id -Type CNAME
```

Setelah cocok, klik **Refresh** di **Vercel -> Settings -> Domains** hingga muncul badge **Valid Configuration** dan SSL aktif.

### 10.3 Skenario C — Memasang Custom Domain Backend API di Railway (Opsional)
Agar alamat API menjadi profesional (misalnya `https://api.investpedia.id`):

1. Buka **[https://railway.com/dashboard](https://railway.com/dashboard)** -> service backend -> **`Settings`** -> **`Networking`** -> **`Custom Domain`** -> klik **`+ Custom Domain`**.
2. Masukkan `api.investpedia.id` dan target port **`5000`**.
3. Di panel DNS domain Anda, tambahkan record `CNAME` sesuai nilai target yang ditampilkan Railway (misal `xxxx.up.railway.app`):
   - **Type**: `CNAME`
   - **Name / Host**: `api`
   - **Value / Target**: `<target-cname-dari-railway>`
   - *(Jika pakai Cloudflare: wajib **DNS only / awan abu-abu** saat verifikasi SSL).*
4. Tunggu status SSL di Railway menjadi aktif/terverifikasi.
5. Di **Railway -> `Variables`**, ubah `PUBLIC_API_URL` = `https://api.investpedia.id` -> **Deploy / Apply**.
6. Di **Vercel -> Settings -> Environment Variables**, ubah:
   - `VITE_API_BASE_URL` = `https://api.investpedia.id/api`
7. **WAJIB Redeploy Frontend di Vercel!** Buka tab **Deployments** -> klik menu titik tiga (`...`) pada deployment produksi terakhir -> pilih **Redeploy** *(kosongkan centang "Use existing Build Cache")*.
   - *Alasan:* Vite menanamkan `import.meta.env.VITE_API_BASE_URL` secara statis ke dalam bundel JS **pada saat build**, bukan saat halaman dibuka.

### 10.4 Checklist Zero-Downtime Setiap Kali Ganti Domain
Agar tidak ada pengguna yang terkena blokir CORS selama propagasi DNS:
1. **Tahap Transisi (Railway -> `Variables`)**: daftarkan domain baru **bersama** domain lama terlebih dahulu:
   - `FRONTEND_URL` = `https://investpedia.id`
   - `CORS_ORIGINS` = `https://investpedia.id,https://www.investpedia.id,https://investpedia.vercel.app`
   - Klik **Deploy / Apply Changes**.
2. **Aktifkan domain baru di Vercel** hingga status **Valid Configuration** dan HTTPS aktif.
3. **Jika domain backend ikut diubah**: update `VITE_API_BASE_URL` di Vercel lalu **Redeploy** tanpa cache.
4. **Uji menyeluruh pada domain baru** (login, dashboard, detail saham, AI tutor, simulasi).
5. **Cleanup (Opsional)**: hapus domain `.vercel.app` lama dari `CORS_ORIGINS` di Railway jika sudah tidak digunakan, dan perbarui variabel `baseUrl` pada koleksi Postman ([`InvestPedia_API_Complete.postman_collection.json`](./InvestPedia_API_Complete.postman_collection.json)).

---

## 11. Alur Update & Redeploy Harian (CI/CD Otomatis)

Setelah seluruh platform terhubung, pembaruan kode ke produksi berlangsung otomatis setiap kali Anda menjalankan `git push origin production`:

| Jenis Perubahan | Apa yang Terjadi Otomatis | Aksi Manual yang Diperlukan |
| :--- | :--- | :--- |
| **Perubahan kode Frontend (`frontend/`)** | Vercel otomatis build & deploy versi baru (~1–2 menit). | Tidak ada. |
| **Perubahan kode Backend (`backend/src/`)** | Railway otomatis build ulang Docker image & deploy (~2–4 menit). | Tidak ada. |
| **Migrasi Database baru (`backend/prisma/migrations/`)** | `backend/Dockerfile` otomatis menjalankan `prisma migrate deploy` saat container Railway menyala. | Tidak ada (pastikan migrasi bersifat *additive* & aman). |
| **Perubahan `VITE_API_BASE_URL` di Vercel** | Tidak langsung berlaku ke bundel lama. | **Wajib klik Redeploy (tanpa build cache)** di Vercel. |
| **Perubahan Env Var di Railway (`CORS_ORIGINS`, `GEMINI_API_KEY`, dll.)** | Railway otomatis redeploy setelah klik *Apply / Deploy*. | Tunggu status kembali **Active**. |
| **Penambahan data master IDX80 / modul kurikulum baru (`masterData.js`)** | Tidak dijalankan otomatis saat boot. | Jalankan ulang `npm run prisma:seed:prod` (idempotent, aman dijalankan berulang). |

---

## 12. Checklist Verifikasi End-to-End Pasca-Deploy

Centang seluruh item berikut setelah Tahap 5 (dan Tahap 7 jika memakai custom domain) selesai:

- [ ] **Landing Page & HTTPS**: `https://<domain-frontend>/` terbuka penuh tanpa error konsol dan memiliki sertifikat HTTPS valid.
- [ ] **SPA Deep-Link Refresh**: Buka langsung `https://<domain-frontend>/saham/BBCA`, `/dashboard`, `/screener`, `/learn`, dan `/simulasi/dca`, lalu tekan `Ctrl+F5` -> tidak menghasilkan error `404 NOT_FOUND` dari Vercel.
- [ ] **Health Check Backend**: `GET https://<domain-backend>/api/health` mengembalikan HTTP `200 OK` dengan `"status": "ok"`.
- [ ] **CORS Bersih**: Tidak ada pesan `CORS policy` atau HTTP `403 CORS_FORBIDDEN` di DevTools Console maupun tab Network browser.
- [ ] **Autentikasi Investor & Admin RBAC**:
  - Registrasi & Login Investor di `/login` berhasil menyimpan sesi dan menampilkan profil.
  - Login Admin menggunakan akun hasil `seedProduction.js` berhasil membuka `/admin` (CMS Tree & daftar modul tampil).
- [ ] **Data Pasar & Python `yfinance`**: Halaman `/saham/BBCA` menampilkan grafik harga, 4 pilar rasio fundamental, berita terkait, serta tab **Laporan Keuangan** (dari `fetchFinancialHistory.py`).
- [ ] **Market Sentiment & Komparasi**: Halaman `/market` dan `/komparasi` menampilkan data indeks IHSG/global dan perbandingan saham.
- [ ] **Learning Center & Kuis**: Halaman `/learn` menampilkan 5 modul kurikulum, materi dapat dibuka, progres tersimpan, dan pengerjaan kuis mengembalikan skor.
- [ ] **AI Tutor & Assistant**: Pertanyaan edukasi di `/ai` dan panel Tutor pada pelajaran mengembalikan jawaban terstruktur (via Gemini API atau fallback deterministik) tanpa error `500`.
- [ ] **Virtual Trading, Portofolio & Simulasi**: Eksekusi beli/jual lot di `/simulasi`, ringkasan di `/portofolio`, kesehatan portofolio di `/portfolio/health`, serta simulasi `/simulasi/dca` dan `/simulasi/historis` berjalan normal.
- [ ] **Proteksi Swagger Production**: Saat `NODE_ENV=production` dan `PUBLIC_SWAGGER_DOCS=false`, mengakses `https://<domain-backend>/api/docs` tanpa token Admin ditolak dengan HTTP `401`.

---

## 13. Troubleshooting Lengkap & Solusi Pasti

| Gejala / Pesan Error | Penyebab Utama | Solusi Pasti |
| :--- | :--- | :--- |
| **Browser Console: `CORS policy` / HTTP `403 CORS_FORBIDDEN`** | Origin Vercel belum masuk di `CORS_ORIGINS` / `FRONTEND_URL` Railway, berbeda versi `www` vs non-`www`, atau ada tanda `/` di akhir URL. | Di **Railway -> `Variables`**, pastikan `FRONTEND_URL` dan `CORS_ORIGINS` persis sama dengan origin di address bar browser **tanpa `/` di akhir** (contoh: `https://investpedia.vercel.app`), lalu apply/redeploy. |
| **HTTP `404 NOT_FOUND` dari Vercel saat refresh `/dashboard` atau `/saham/BBCA`** | **Root Directory** di Vercel belum diset ke `frontend`, sehingga `frontend/vercel.json` (aturan SPA rewrite) tidak aktif. | Buka **Vercel -> Settings -> General -> Root Directory**, ubah ke **`frontend`**, simpan, lalu **Redeploy**. |
| **Frontend masih menembak `http://localhost:5000/api`** | Variabel `VITE_API_BASE_URL` belum dibuat di Vercel, salah ketik nama key, belum dicentang untuk **Production**, atau ditambahkan setelah build tanpa redeploy. | Periksa **Vercel -> Settings -> Environment Variables** (`VITE_API_BASE_URL=https://investpedia-production.up.railway.app/api`), centang **Production**, lalu klik **Deployments -> Redeploy (tanpa build cache)**. |
| **502 Bad Gateway / Application failed to respond di Railway** | Target port di **Public Networking** Railway tidak cocok dengan `PORT=5000`, atau **Root Directory** belum diset ke `backend`. | Di **Railway -> `Settings`**, pastikan **Root Directory** = `backend`, **Branch** = `production`, dan Target Port pada Public Domain = **`5000`** (sama dengan `PORT=5000` di `Variables`). |
| **Backend Railway gagal menyala: `FATAL: JWT_SECRET ...`** | Guard *fail-closed* di `securityConfig.js` menolak `JWT_SECRET` kosong, kurang dari 32 karakter, atau masih memakai string dev/placeholder di `NODE_ENV=production`. | Generate kunci 64 karakter hex dengan `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` dan masukkan ke `JWT_SECRET` di tab **`Variables`** Railway. |
| **Error saat seeding: `DILARANG menjalankan seed.js pada environment production`** | Anda menjalankan `npm run prisma:seed` (khusus lokal) pada environment production. | Gunakan perintah khusus production: **`npm run prisma:seed:prod`** (`backend/prisma/seedProduction.js`). |
| **Error `seedProduction.js`: `ADMIN_INIT_PASSWORD wajib minimal 12 karakter...`** | Password akun admin awal terlalu pendek, tidak mengandung kombinasi huruf + angka, atau termasuk password umum. | Set `ADMIN_INIT_PASSWORD` minimal 12 karakter dengan gabungan huruf besar/kecil, angka, dan simbol, lalu jalankan ulang `npm run prisma:seed:prod`. |
| **Error lokal: `Could not find Prisma Schema` saat menjalankan `npx prisma validate` / `migrate`** | Perintah `npx prisma ...` dijalankan dari root folder repo, bukan dari dalam folder `backend/`. | Masuk ke folder backend terlebih dahulu (`Push-Location backend`), jalankan perintah Prisma, lalu `Pop-Location`. |
| **Prisma Error `P1001` (Can't reach database server)** | `DATABASE_URL` tidak menyertakan `?sslmode=require`, salah password/host, atau project Supabase Free sedang *paused*. | Salin ulang Connection String terbaru dari Neon/Supabase lengkap dengan `?sslmode=require` (tanpa kata `psql` dan tanpa tanda kutip). Jika memakai Supabase Free, klik **Restore project** di dashboard. |
| **Tab Laporan Keuangan gagal / timeout (`Gagal mengeksekusi python fetchFinancialHistory`)** | Backend dijalankan bukan via Docker (Python/`yfinance` tidak terpasang), atau env `PYTHON_BIN` tertimpa manual, atau Yahoo Finance sedang lambat > 30 detik. | Pastikan Railway membangun dari `backend/Dockerfile`, hapus override manual `PYTHON_BIN` jika ada, lalu coba ulang request (hasil sukses otomatis di-cache 24 jam di `api_cache`). |
| **SSL Pending atau `ERR_TOO_MANY_REDIRECTS` saat memakai Cloudflare** | Proxy Cloudflare aktif (awan oranye) sebelum sertifikat Vercel/Railway terbit, atau mode SSL Cloudflare masih `Flexible`. | Ubah record DNS di Cloudflare ke **DNS only (awan abu-abu)** sampai status SSL valid. Jika menyalakan proxy lagi, wajib ubah **SSL/TLS Cloudflare** ke **`Full (strict)`**. |
| **Request pertama ke API lambat beberapa detik** | Perilaku normal *serverless sleep* Railway Free setelah 5–10 menit tanpa trafik. | Tunggu beberapa detik hingga container bangun (request berikutnya cepat normal), atau nyalakan monitor `/api/health` sementara saat jam demo/sidang (Tahap 6). |
| **HTTP `429 Too Many Requests` pada AI Tutor / Sentiment** | Rate limiter melindungi kuota Gemini API dan Yahoo Finance (`20 req/menit` default untuk AI Tutor). | Tunggu 1 menit atau naikkan `AI_TUTOR_RATE_LIMIT_MAX` di **`Variables`** Railway jika diperlukan. |
| **HTTP `401` saat membuka `/api/docs` di production** | Perilaku keamanan default (`PUBLIC_SWAGGER_DOCS=false`) membatasi dokumen Swagger hanya untuk Admin. | Kirim header `Authorization: Bearer <JWT_ADMIN>` di Postman, atau ubah sementara `PUBLIC_SWAGGER_DOCS=true` di Railway hanya saat diperlukan. |
