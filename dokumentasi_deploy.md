# Panduan Lengkap Setup & Deployment Production — InvestPedia (`Analisis-Saham`)

Dokumen ini merupakan panduan operasional *end-to-end* untuk menyiapkan seluruh platform, mengonfigurasi variabel lingkungan (*environment variables*), men-deploy aplikasi **InvestPedia (`Analisis-Saham`)** ke produksi dengan biaya **Rp0 / USD 0 per bulan (paket gratis berkelanjutan, tanpa kartu kredit)**, menghubungkan *custom domain*, hingga memverifikasi seluruh fitur berjalan normal tanpa error.

---

## Daftar Isi

1. [Ringkasan Arsitektur & Daftar Platform + Link Resmi](#1-ringkasan-arsitektur--daftar-platform--link-resmi)
2. [File Konfigurasi Deploy di Repository](#2-file-konfigurasi-deploy-di-repository)
3. [Tahap 0 — Persiapan Lokal, Keamanan Rahasia & Push ke GitHub](#3-tahap-0--persiapan-lokal-keamanan-rahasia--push-ke-github)
4. [Tahap 1 — Setup Google AI Studio (Gemini API Key)](#4-tahap-1--setup-google-ai-studio-gemini-api-key)
5. [Tahap 2 — Setup Database PostgreSQL 17 di Neon (Rekomendasi Utama)](#5-tahap-2--setup-database-postgresql-17-di-neon-rekomendasi-utama)
   - [Alternatif Database: Supabase Free](#alternatif-database-supabase-free)
6. [Tahap 3 — Setup & Deploy Backend API di Render (Docker Node 20 + Python 3)](#6-tahap-3--setup--deploy-backend-api-di-render-docker-node-20--python-3)
   - [Referensi Lengkap Seluruh Environment Variables Backend](#referensi-lengkap-seluruh-environment-variables-backend)
   - [Alternatif Backend: Railway](#alternatif-backend-railway)
7. [Tahap 4 — Setup & Deploy Frontend SPA di Vercel (React 19 + Vite 8)](#7-tahap-4--setup--deploy-frontend-spa-di-vercel-react-19--vite-8)
8. [Tahap 5 — Sinkronisasi Wajib CORS & URL di Render](#8-tahap-5--sinkronisasi-wajib-cors--url-di-render)
9. [Tahap 6 — Setup Keep-Alive / Monitoring Gratis (Opsional untuk Demo & Sidang)](#9-tahap-6--setup-keep-alive--monitoring-gratis-opsional-untuk-demo--sidang)
10. [Tahap 7 — Panduan Lengkap Penggantian & Custom Domain (Vercel, Render, Cloudflare)](#10-tahap-7--panduan-lengkap-penggantian--custom-domain-vercel-render-cloudflare)
11. [Alur Update & Redeploy Harian (CI/CD Otomatis)](#11-alur-update--redeploy-harian-cicd-otomatis)
12. [Checklist Verifikasi End-to-End Pasca-Deploy](#12-checklist-verifikasi-end-to-end-pasca-deploy)
13. [Troubleshooting Lengkap & Solusi Pasti](#13-troubleshooting-lengkap--solusi-pasti)

---

## 1. Ringkasan Arsitektur & Daftar Platform + Link Resmi

Backend InvestPedia menjalankan **Node.js 20 ESM + Express 4 + Prisma 5 + PostgreSQL 17 + Python 3 (`yfinance` & `pandas`)** untuk menarik laporan keuangan historis emiten BEI (`backend/src/scripts/fetchFinancialHistory.py`). Karena Vercel Serverless Functions tidak menyediakan runtime gabungan Node.js + Python `pandas`, arsitektur gratis paling stabil dan berkelanjutan adalah **Hybrid Free Stack**:

```mermaid
flowchart LR
  User["Browser Pengguna"] -->|"HTTPS + Global Edge CDN"| Vercel["Frontend: Vercel Hobby\n(React 19 + Vite 8 SPA)"]
  Vercel -->|"REST API JSON\n(VITE_API_BASE_URL)"| Render["Backend: Render Free Docker\n(Express 4 + Node 20 + Python 3)"]
  Render -->|"Prisma 5 SSL\n(DATABASE_URL)"| Neon["Database: Neon Free\n(PostgreSQL 17 Serverless)"]
  Render -->|"HTTPS API"| Gemini["Google AI Studio\n(Gemini 2.5 Flash)"]
  Render -->|"HTTPS Market & RSS"| External["Yahoo Finance / TradingView / RSS"]
  Monitor["UptimeRobot / cron-job.org\n(Opsional)"] -.->|"Ping GET /api/health"| Render
```

### Daftar Lengkap Platform yang Digunakan & Tautan Resmi

| Peran | Platform | Wajib? | Tautan Dashboard / Daftar | Tautan Dokumentasi / Status | Kuota Gratis & Catatan |
| :--- | :--- | :-: | :--- | :--- | :--- |
| **Source Code & Trigger CI/CD** | **GitHub** | Ya | [github.com](https://github.com) • [Repo Proyek](https://github.com/Fayiz-Akbar/Analisis-Saham) | [docs.github.com](https://docs.github.com) | Gratis untuk repo publik maupun privat. Menjadi pemicu auto-deploy ke Render dan Vercel. |
| **AI LLM (Tutor, Assistant, Kuis, Makro)** | **Google AI Studio (Gemini API)** | Opsional *(Disarankan)* | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) | [ai.google.dev/gemini-api/docs](https://ai.google.dev/gemini-api/docs) • [Pricing & Free Tier](https://ai.google.dev/gemini-api/docs/pricing) | Gratis (Free Tier) untuk model `gemini-2.5-flash`. Jika dikosongkan, fitur AI otomatis turun ke mode fallback deterministik tanpa crash. |
| **Database PostgreSQL 17** | **Neon** *(Rekomendasi Utama)* | Ya | [console.neon.tech](https://console.neon.tech) • [neon.tech](https://neon.tech) | [Neon + Prisma Guide](https://neon.tech/docs/guides/prisma) | Gratis permanen, tanpa kartu kredit, *scale-to-zero* dan bangun otomatis ~500 ms saat ada query (tidak pernah pause mati). |
| **Alternatif Database** | **Supabase** *(Opsional)* | Alternatif | [supabase.com/dashboard](https://supabase.com/dashboard) • [supabase.com](https://supabase.com) | [Supabase + Prisma Guide](https://supabase.com/docs/guides/database/prisma) | Gratis 500 MB, tetapi **pause otomatis setelah 7 hari idle** (wajib klik *Restore* manual). **Hindari Render Free Postgres** karena dihapus permanen setelah 30 hari. |
| **Backend API Hosting (Docker)** | **Render** *(Rekomendasi Utama)* | Ya | [dashboard.render.com](https://dashboard.render.com) • [New Blueprint](https://dashboard.render.com/blueprints) | [Render Docker Docs](https://docs.render.com/docker) • [Blueprint Spec](https://docs.render.com/blueprint-spec) • [Status](https://status.render.com) | Gratis permanen 750 jam/bulan, 512 MB RAM, mendukung Dockerfile Node 20 + Python 3. Tidur setelah 15 menit idle (*cold start* ~30–60 detik). |
| **Alternatif Backend** | **Railway** *(Opsional)* | Alternatif | [railway.com/dashboard](https://railway.com/dashboard) | [docs.railway.com](https://docs.railway.com) | Mendukung Dockerfile, CPU lebih cepat, tetapi kredit gratis terbatas (*trial/free tier*). |
| **Frontend SPA Hosting** | **Vercel** | Ya | [vercel.com/dashboard](https://vercel.com/dashboard) • [Import Project](https://vercel.com/new) | [Vercel Vite Docs](https://vercel.com/docs/frameworks/vite) • [Custom Domains](https://vercel.com/docs/domains) | Paket **Hobby** gratis permanen, 100 GB bandwidth/bulan, always-on (tidak pernah tidur), HTTPS & custom domain gratis. |
| **Keep-Alive / Health Monitor** | **UptimeRobot** atau **cron-job.org** | Opsional | [dashboard.uptimerobot.com](https://dashboard.uptimerobot.com) • [console.cron-job.org](https://console.cron-job.org) | [uptimerobot.com](https://uptimerobot.com) • [cron-job.org](https://cron-job.org) | Gratis untuk ping `GET /api/health` tiap 10–14 menit agar backend Render tetap hangat selama jam demo/sidang. |
| **DNS & Custom Domain** | **Cloudflare DNS** / Registrar Domain | Opsional | [dash.cloudflare.com](https://dash.cloudflare.com) • [Niagahoster](https://www.niagahoster.co.id) • [DomaiNesia](https://www.domainesia.com) • [Namecheap](https://www.namecheap.com) | [Cloudflare DNS Docs](https://developers.cloudflare.com/dns/) • [DNS Checker](https://dnschecker.org) • [SSL Labs](https://www.ssllabs.com/ssltest/) | Hanya dibutuhkan jika ingin mengganti `.vercel.app` / `.onrender.com` ke domain sendiri (`.id`, `.com`, `.my.id`, dll.). |

### Layanan Data Eksternal (Otomatis — Tanpa Setup Akun)
Backend InvestPedia juga menghubungi layanan publik berikut secara otomatis dari server Render (tidak memerlukan API key maupun registrasi akun):
- **Yahoo Finance** ([finance.yahoo.com](https://finance.yahoo.com)) melalui pustaka `yahoo-finance2` (Node.js) dan `yfinance` (Python) untuk harga historis, rasio fundamental, dan laporan keuangan.
- **TradingView Indonesia Scanner** ([tradingview.com](https://www.tradingview.com)) melalui `backend/src/services/idx80SyncService.js` untuk sinkronisasi otomatis konstituen IDX80 setiap 24 jam saat server menyala.
- **Stockbit Logo CDN** (`https://assets.stockbit.com`) untuk logo emiten BEI (sudah diizinkan dalam kebijakan CSP `imgSrc` di `backend/src/app.js`).
- **Feed RSS Berita Finansial Publik** melalui `backend/src/services/newsService.js` untuk agregasi berita pasar modal Indonesia.

---

## 2. File Konfigurasi Deploy di Repository

Seluruh konfigurasi infrastruktur sudah disiapkan di dalam repository sehingga proses deploy berjalan konsisten dan aman:

| File di Repository | Fungsi Utama |
| :--- | :--- |
| [`render.yaml`](./render.yaml) | Render Blueprint 1-klik untuk men-deploy service `investpedia-api` di region `singapore` menggunakan Docker. |
| [`backend/Dockerfile`](./backend/Dockerfile) | Image production `node:20-slim` + Python 3 virtualenv (`/opt/venv`, `PYTHON_BIN=/opt/venv/bin/python`) + OpenSSL (Prisma) + non-root user `node` + eksekusi otomatis `prisma migrate deploy` sebelum `node src/server.js`. |
| [`backend/.dockerignore`](./backend/.dockerignore) | Mencegah `.env`, `node_modules`, log, dan file test ikut terkemas ke dalam image Docker. |
| [`backend/requirements.txt`](./backend/requirements.txt) | Dependensi Python (`yfinance>=0.2.50,<1.0` dan `pandas>=2.2.0,<3.0`) untuk skrip `fetchFinancialHistory.py`. |
| [`backend/.env.example`](./backend/.env.example) | Referensi variabel lingkungan backend untuk lokal dan production. |
| [`backend/prisma/seedProduction.js`](./backend/prisma/seedProduction.js) | Bootstrap data master production yang aman dan idempotent: 80 emiten IDX80, 5 modul kurikulum (20 soal kuis), serta pembuatan akun ADMIN awal opsional via env var tanpa password hardcoded. |
| [`backend/src/config/securityConfig.js`](./backend/src/config/securityConfig.js) | Guard *fail-closed* yang menolak server menyala di `NODE_ENV=production` apabila `JWT_SECRET` kosong, kurang dari 32 karakter, atau masih memakai secret default development. |
| [`frontend/vercel.json`](./frontend/vercel.json) | SPA rewrite (`/(.*) -> /index.html`), HTTP security headers (`nosniff`, `DENY`, `Referrer-Policy`, `Permissions-Policy`), dan cache immutable 1 tahun untuk `/assets/*`. |
| [`frontend/.env.example`](./frontend/.env.example) | Template variabel `VITE_API_BASE_URL` yang dibaca oleh `frontend/src/services/apiClient.js`. |

---

## 3. Tahap 0 — Persiapan Lokal, Keamanan Rahasia & Push ke GitHub

Lakukan langkah ini dari root folder proyek (`c:\laragon\www\Analisis-Saham`) menggunakan **Windows PowerShell** sebelum membuka platform cloud mana pun.

### 3.1 Generate `JWT_SECRET` Production yang Kuat
Pada `NODE_ENV=production`, `backend/src/config/securityConfig.js` akan **menghentikan startup server secara paksa (fail-closed)** jika `JWT_SECRET` kosong, menggunakan nilai dev, memakai kata lemah (`secret`, `changeme`, dll.), atau panjangnya kurang dari **32 karakter**.

Buat secret acak 64 karakter hex:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Salin output yang muncul ke Password Manager atau catatan lokal yang aman. **Jangan pernah menuliskan atau men-commit nilai ini ke dalam file Git.** *(Catatan: jika Anda deploy Render via Blueprint `render.yaml`, Render juga dapat membuatkan `JWT_SECRET` acak otomatis lewat `generateValue: true`.)*

### 3.2 Jalankan Verifikasi Build, Lint, Skema Prisma & Unit Test Lokal
Pastikan seluruh kode lulus pemeriksaan sebelum didorong ke produksi:

```powershell
npm test --prefix backend
Push-Location backend; npx prisma validate; Pop-Location
npm run lint --prefix frontend
npm run build --prefix frontend
```

Pastikan semua perintah di atas selesai tanpa error (`0 fail` pada test backend, skema Prisma valid, lint frontend bersih, dan folder `frontend/dist` terbentuk).

### 3.3 Pastikan File Rahasia Tidak Masuk Git & Push ke GitHub
1. Buka repository GitHub Anda: [https://github.com/Fayiz-Akbar/Analisis-Saham](https://github.com/Fayiz-Akbar/Analisis-Saham) (atau buat repo baru di [https://github.com/new](https://github.com/new) jika memakai akun GitHub sendiri).
2. Periksa `git status` dan pastikan file `backend/.env` maupun `frontend/.env` **tidak muncul** di daftar perubahan (sudah terlindungi oleh `.gitignore`).
3. Commit dan push perubahan ke branch deploy **`production`**:

```powershell
git status
git add .
git commit -m "chore(deploy): perbarui konfigurasi dan dokumentasi deployment production"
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
6. Model yang direkomendasikan dan diset di `render.yaml` adalah `gemini-2.5-flash` (didukung pada paket Free Tier Google AI Studio; cek batas permintaan terbaru di [https://ai.google.dev/gemini-api/docs/pricing](https://ai.google.dev/gemini-api/docs/pricing)).

> **Peringatan Keamanan:** Jangan pernah menempelkan `GEMINI_API_KEY` di sisi frontend (`frontend/` atau variabel `VITE_*`). Kunci ini **hanya boleh** dipasang di Environment Variables backend Render.

---

## 5. Tahap 2 — Setup Database PostgreSQL 17 di Neon (Rekomendasi Utama)

### 5.1 Membuat Project Database di Neon
1. Buka **[https://neon.tech](https://neon.tech)** (atau langsung ke **[https://console.neon.tech](https://console.neon.tech)**).
2. Klik **Sign Up / Log In** -> pilih **Continue with GitHub** agar praktis.
3. Di dashboard Console Neon, klik **Create a project** (atau **New Project**):
   - **Project name**: `investpedia-prod`
   - **Postgres version**: pilih **`17`** (sesuai target `backend/prisma/schema.prisma`)
   - **Cloud service provider**: `AWS`
   - **Region**: pilih **`Asia Pacific (Singapore) — aws-ap-southeast-1`** *(wajib pilih Singapore agar latensi dekat dengan Render Singapore dan pengguna Indonesia)*.
4. Klik **Create project** dan tunggu beberapa detik hingga database aktif.

### 5.2 Mengambil `DATABASE_URL`
1. Setelah masuk ke Dashboard project `investpedia-prod`, klik tombol **Connect** di bagian atas (atau buka menu **Connection Details**).
2. Pada dialog **Connect to your database**:
   - **Branch**: `main`
   - **Database**: `neondb`
   - **Role**: `neondb_owner`
   - **Connection pooling**: aktifkan (**Pooled connection** — host biasanya mengandung `-pooler` seperti `ep-xxxx-pooler.ap-southeast-1.aws.neon.tech`) untuk runtime aplikasi, atau nonaktifkan (**Direct connection**) saat menjalankan migrasi manual.
   - **Format**: pilih **Connection string**.
3. Salin string koneksi lengkapnya. Format standarnya:
   ```text
   postgresql://neondb_owner:PASSWORD_ANDA@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
   ```
   *(Jika Neon menambahkan `&channel_binding=require` di akhir dan Prisma 5 lokal mengalami kendala koneksi, cukup pertahankan hingga `?sslmode=require`.)*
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
   - Untuk variabel `DATABASE_URL` pada runtime Render jika memakai **Transaction Pooler** (port `6543`): tambahkan parameter `?pgbouncer=true&connection_limit=1&sslmode=require` di akhir URL.
4. **Catatan Batasan Free Tier Supabase:** Project gratis Supabase akan **otomatis pause setelah 7 hari tanpa aktivitas database**. Jika aplikasi tidak dipakai lebih dari 7 hari, Anda harus membuka dashboard Supabase dan menekan **Restore project** secara manual.

---

## 6. Tahap 3 — Setup & Deploy Backend API di Render (Docker Node 20 + Python 3)

Render akan membangun image Docker dari `backend/Dockerfile` yang sudah mencakup **Node.js 20**, **Python 3 + `yfinance` + `pandas`**, **Prisma Client**, serta auto-migrasi setiap kali container menyala.

### Opsi 3A — Deploy 1-Klik via Blueprint (`render.yaml`) *(Direkomendasikan)*
1. Buka **[https://dashboard.render.com](https://dashboard.render.com)** dan login menggunakan akun **GitHub**.
2. Klik tombol **New +** di pojok kanan atas -> pilih **Blueprint** (atau langsung buka **[https://dashboard.render.com/blueprints](https://dashboard.render.com/blueprints)** -> **New Blueprint Instance**).
3. Hubungkan akun GitHub Anda jika diminta, lalu pilih repository **`Analisis-Saham`** -> klik **Connect**.
4. Render otomatis mendeteksi file [`render.yaml`](./render.yaml) di root repository dengan konfigurasi service `investpedia-api` (Runtime: `docker`, Plan: `free`, Region: `singapore`, RootDir: `backend`, Health Check: `/api/health`).
5. Berikan nama Blueprint (misal `investpedia-prod`), lalu isi seluruh variabel bertanda `sync: false` pada form yang muncul:
   - **`DATABASE_URL`**: Tempel Connection String Neon dari Tahap 2.
   - **`GEMINI_API_KEY`**: Tempel API Key dari Tahap 1 (atau kosongkan dulu jika belum membuat).
   - **`FRONTEND_URL`**: Untuk sementara isi `https://investpedia.vercel.app` *(wajib diperbarui pada Tahap 5 setelah URL Vercel asli terbentuk)*.
   - **`CORS_ORIGINS`**: Untuk sementara isi `https://investpedia.vercel.app` *(wajib diperbarui pada Tahap 5)*.
   - **`PUBLIC_API_URL`**: Untuk sementara isi `https://investpedia-api.onrender.com` *(perbarui pada Tahap 5 jika Render memberi akhiran acak seperti `investpedia-api-xxxx.onrender.com`)*.
   - *(Variabel `JWT_SECRET` tidak perlu diketik pada Blueprint karena `render.yaml` sudah memakai `generateValue: true` yang menghasilkan string acak kuat secara otomatis.)*
6. Klik **Deploy Blueprint** (atau **Apply**).
7. Tunggu proses build Docker selesai (**build pertama membutuhkan ±4–7 menit** karena instalasi `python3`, `pandas`, dan `yfinance`).
8. Setelah status berubah menjadi **Live** (hijau), catat URL publik backend Anda di bagian atas dashboard Render, misalnya:
   ```text
   https://investpedia-api.onrender.com
   ```

### Opsi 3B — Deploy Manual di Render (Tanpa Blueprint)
Jika Anda ingin mengatur Web Service secara manual:
1. Buka **[https://dashboard.render.com](https://dashboard.render.com)** -> klik **New +** -> pilih **Web Service**.
2. Pilih repository GitHub **`Analisis-Saham`** -> klik **Connect**.
3. Isi konfigurasi build dengan tepat:
   - **Name**: `investpedia-api`
   - **Language / Runtime**: **`Docker`**
   - **Branch**: **`production`**
   - **Region**: **`Singapore (Southeast Asia)`**
   - **Root Directory**: **`backend`** *(wajib diisi!)*
   - **Dockerfile Path**: `./Dockerfile`
   - **Instance Type**: **`Free`**
4. Klik **Advanced** dan isi **Health Check Path**: **`/api/health`**.
5. Pada bagian **Environment Variables**, masukkan seluruh variabel dari tabel di bawah ini, lalu klik **Deploy Web Service**.

---

### Referensi Lengkap Seluruh Environment Variables Backend

Tabel berikut mencocokkan 100% seluruh `process.env` yang dibaca di `backend/src/`:

| Key | Contoh Nilai Production | Wajib | Keterangan Teknis |
| :--- | :--- | :-: | :--- |
| `NODE_ENV` | `production` | **Ya** | Mengaktifkan guard *fail-closed* `JWT_SECRET`, CSP Helmet, log `combined`, serta proteksi Swagger & `seed.js`. |
| `PORT` | `5000` | **Ya** | Port internal container Express (sesuai `EXPOSE 5000` di `backend/Dockerfile`). |
| `DATABASE_URL` | `postgresql://...@ep-xxx.aws.neon.tech/neondb?sslmode=require` | **Ya** | Connection string PostgreSQL 17 dari Neon (atau Supabase). |
| `JWT_SECRET` | `<64-char hex dari Tahap 0.1>` | **Ya** | Wajib ≥ 32 karakter acak dan bukan secret default dev. Otomatis dibuat jika pakai `render.yaml`. |
| `FRONTEND_URL` | `https://proyek-anda.vercel.app` | **Ya** | Origin utama frontend untuk link tombol status & whitelist CORS. **WAJIB tanpa garis miring (`/`) di akhir!** |
| `CORS_ORIGINS` | `https://proyek-anda.vercel.app` | **Ya** | Daftar origin yang diizinkan CORS, dipisah koma tanpa spasi tambahan (contoh: `https://a.com,https://www.a.com`). **WAJIB tanpa `/` di akhir!** |
| `PUBLIC_API_URL` | `https://investpedia-api.onrender.com` | Disarankan | URL publik backend (tanpa `/` di akhir) untuk halaman root status & metadata OpenAPI. |
| `GEMINI_API_KEY` | `AIzaSy...` | Opsional | API Key dari Google AI Studio. Jika kosong, AI Tutor/Assistant memakai fallback deterministik. |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Opsional | Model Gemini utama untuk AI Tutor, Assistant, Sentimen Makro, dan Evaluasi Kuis. |
| `JWT_EXPIRES_IN` | `7d` | Opsional | Masa berlaku token JWT akun Investor (default: `7d`). |
| `JWT_ADMIN_EXPIRES_IN` | `8h` | Opsional | Masa berlaku token JWT akun Administrator — lebih singkat demi keamanan (default: `8h`). |
| `PUBLIC_SWAGGER_DOCS` | `false` | Opsional | Pada `production`, jika `false` maka `/api/docs` & `/api/openapi.json` hanya bisa diakses akun `ADMIN` terautentikasi. |
| `AI_TUTOR_RATE_LIMIT_WINDOW_MS` | `60000` | Opsional | Jendela waktu rate limit AI Tutor dalam milidetik (default: `60000` = 1 menit). |
| `AI_TUTOR_RATE_LIMIT_MAX` | `20` | Opsional | Maksimal permintaan AI Tutor per jendela waktu per pengguna/IP (default: `20`). |

> **Catatan Variabel Otomatis & Opsional Lainnya:**
> - **`PYTHON_BIN`**: Sudah ditetapkan otomatis di `backend/Dockerfile` menjadi `/opt/venv/bin/python`. **Jangan menimpa** variabel ini di dashboard Render.
> - **`NEWS_API_KEY`**: Terdaftar sebagai placeholder di `.env.example`, namun saat ini berita diambil langsung dari RSS publik (`newsService.js`) sehingga **tidak perlu** mendaftar NewsAPI.

### Verifikasi Backend Live (Wajib Sebelum Lanjut ke Tahap 4)
Setelah status Render menjadi **Live**, buka URL berikut di browser (ganti `<service-anda>` dengan subdomain Render Anda):

1. **Health Check**:
   `https://<service-anda>.onrender.com/api/health`
   -> Harus merespons HTTP `200 OK` dengan JSON `{ "status": "ok", ... }`.
2. **Database & Katalog Belajar**:
   `https://<service-anda>.onrender.com/api/learning/courses`
   -> Harus merespons HTTP `200 OK` dan menampilkan 5 modul hasil seeding Neon.
3. **Market Data Yahoo Finance**:
   `https://<service-anda>.onrender.com/api/stocks/BBCA/quote`
   -> Harus merespons HTTP `200 OK` berisi harga & rasio fundamental BBCA.
4. **Python `yfinance` di Dalam Docker**:
   `https://<service-anda>.onrender.com/api/stocks/BBCA/financial-history`
   -> Request pertama memakan waktu ±10–25 detik untuk menjalankan `fetchFinancialHistory.py` lalu disimpan ke tabel `api_cache` (request berikutnya < 200 ms).

---

### Alternatif Backend: Railway
Jika sewaktu-waktu ingin memindahkan backend ke **Railway** ([https://railway.com](https://railway.com)):
1. Login di **[https://railway.com/dashboard](https://railway.com/dashboard)** -> **New Project** -> **Deploy from GitHub Repo** -> pilih `Analisis-Saham`.
2. Masuk ke **Settings -> Source -> Root Directory**, isi **`backend`** (Railway akan otomatis mendeteksi `backend/Dockerfile`).
3. Masuk ke **Variables**, tambahkan seluruh Environment Variables dari tabel di atas (pada Railway, pastikan `PORT` diset `5000` atau gunakan port yang ditetapkan Railway di menu **Networking -> Generate Domain**).
4. Set **Healthcheck Path** ke `/api/health` di menu **Settings -> Deploy**.

---

## 7. Tahap 4 — Setup & Deploy Frontend SPA di Vercel (React 19 + Vite 8)

### 7.1 Deploy via Dashboard Web Vercel *(Direkomendasikan)*
1. Buka **[https://vercel.com](https://vercel.com)** -> klik **Sign Up / Log In** -> pilih **Continue with GitHub** (paket **Hobby / Free**).
2. Di dashboard **[https://vercel.com/dashboard](https://vercel.com/dashboard)**, klik **Add New...** -> **Project** (atau buka langsung **[https://vercel.com/new](https://vercel.com/new)**).
3. Cari repository **`Analisis-Saham`** -> klik **Import**.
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
   - **Value**: `https://<service-anda>.onrender.com/api`
     *(WAJIB diakhiri `/api`, dan JANGAN ada garis miring `/` di paling belakang! Contoh benar: `https://investpedia-api.onrender.com/api`.)*
   - **Environments**: centang ketiganya (**Production**, **Preview**, dan **Development**).
6. Klik tombol **Deploy** dan tunggu ±1–2 menit hingga selesai.
7. Setelah deploy pertama selesai, pastikan **Production Branch** Vercel diarahkan ke **`production`**:
   - Masuk ke **Project Settings -> Environments / Git -> Production Branch**, ubah dari `main` menjadi **`production`**, lalu simpan.
   - *(Dengan begitu, hanya push ke branch `production` yang memicu deploy production di Vercel, sedangkan branch `main` aman untuk development.)*
8. Salin URL produksi Vercel Anda (contoh: `https://investpedia.vercel.app`).

### 7.2 Alternatif Deploy via Vercel CLI (Opsional)
Jika lebih nyaman menggunakan terminal Windows PowerShell:

```powershell
npm install -g vercel
vercel login
Push-Location frontend
vercel env add VITE_API_BASE_URL production
# Masukkan nilai: https://<service-anda>.onrender.com/api
vercel --prod
Pop-Location
```

---

## 8. Tahap 5 — Sinkronisasi Wajib CORS & URL di Render

> **JANGAN LEWATI TAHAP INI!** Tanpa menyinkronkan origin Vercel yang asli ke backend Render, seluruh permintaan API dari browser akan ditolak dengan error **`403 CORS_FORBIDDEN`**.

1. Buka **[https://dashboard.render.com](https://dashboard.render.com)** -> pilih service **`investpedia-api`**.
2. Di sidebar kiri, klik menu **Environment**.
3. Perbarui 3 variabel berikut sesuai URL produksi aktual Anda (**WAJIB TANPA tanda `/` di akhir URL**):
   - **`FRONTEND_URL`**: `https://investpedia.vercel.app` *(ganti dengan URL Vercel Anda)*
   - **`CORS_ORIGINS`**: `https://investpedia.vercel.app` *(jika punya lebih dari satu domain, pisahkan dengan koma tanpa spasi, misal `https://investpedia.id,https://www.investpedia.id,https://investpedia.vercel.app`)*
   - **`PUBLIC_API_URL`**: `https://<service-anda>.onrender.com` *(ganti dengan URL Render asli Anda)*
4. Klik **Save, rebuild, and deploy** (atau **Save Changes**).
5. Tunggu Render selesai melakukan restart (±1 menit) hingga status kembali **Live**.

---

## 9. Tahap 6 — Setup Keep-Alive / Monitoring Gratis (Opsional untuk Demo & Sidang)

Paket **Render Free** menidurkan container setelah 15 menit tanpa trafik (*cold start* request pertama ±30–60 detik), tetapi memberikan kuota **750 jam aktif per bulan** (1 bulan maksimal 31 hari × 24 jam = 744 jam, sehingga 1 service tetap masuk kuota gratis).

Agar aplikasi selalu instan saat presentasi, demo, atau sidang:

### Opsi A — Menggunakan UptimeRobot
1. Daftar gratis di **[https://uptimerobot.com](https://uptimerobot.com)** lalu masuk ke **[https://dashboard.uptimerobot.com](https://dashboard.uptimerobot.com)**.
2. Klik **+ New Monitor** -> pilih tipe **HTTP / Website Monitoring**.
3. Isi konfigurasi:
   - **URL to monitor**: `https://<service-anda>.onrender.com/api/health`
   - **Friendly Name**: `InvestPedia Backend Health`
   - **Monitoring Interval**: **`5 minutes`** atau **`10 minutes`** *(harus di bawah 15 menit)*.
4. Klik **Create Monitor**.

### Opsi B — Menggunakan cron-job.org
1. Daftar gratis di **[https://cron-job.org](https://cron-job.org)** lalu masuk ke **[https://console.cron-job.org](https://console.cron-job.org)**.
2. Klik **CREATE CRONJOB**:
   - **Title**: `InvestPedia Keep-Alive`
   - **URL**: `https://<service-anda>.onrender.com/api/health`
   - **Execution schedule**: **Every 10 minutes** (atau setiap 14 menit).
3. Klik **CREATE**.

> **Catatan Kuota:** Jika Anda menjalankan lebih dari 1 Web Service gratis di akun Render yang sama, matikan monitor keep-alive di luar jadwal demo agar total pemakaian jam seluruh service tidak melebihi 750 jam/bulan.

---

## 10. Tahap 7 — Panduan Lengkap Penggantian & Custom Domain (Vercel, Render, Cloudflare)

Bagian ini menjelaskan seluruh skenario penggantian domain di masa mendatang tanpa memutus akses pengguna.

### 10.1 Skenario A — Mengganti Subdomain Gratis `.vercel.app`
1. Buka **[https://vercel.com/dashboard](https://vercel.com/dashboard)** -> pilih project frontend -> **Settings** -> **Domains**.
2. Pada domain `.vercel.app` saat ini, klik **Edit** (atau klik **Add** untuk menambah subdomain `.vercel.app` baru).
3. Masukkan nama baru yang tersedia (misal `investpedia-id.vercel.app`) -> klik **Save**.
4. Jalankan **Checklist Zero-Downtime** pada Sub-bab 10.4 agar `CORS_ORIGINS` di Render ikut diperbarui.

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

### 10.3 Skenario C — Memasang Custom Domain Backend API di Render (Opsional)
Agar alamat API menjadi profesional (misalnya `https://api.investpedia.id`):

1. Buka **[https://dashboard.render.com](https://dashboard.render.com)** -> service `investpedia-api` -> **Settings** -> **Custom Domains** -> klik **Add Custom Domain**.
2. Masukkan `api.investpedia.id` -> klik **Save**.
3. Di panel DNS domain Anda, tambahkan record:
   - **Type**: `CNAME`
   - **Name / Host**: `api`
   - **Value / Target**: `<service-anda>.onrender.com`
   - *(Jika pakai Cloudflare: wajib **DNS only / awan abu-abu** saat verifikasi SSL).*
4. Kembali ke Render -> klik **Verify** hingga status domain terverifikasi dan sertifikat TLS aktif.
5. Di **Render -> Environment**, ubah `PUBLIC_API_URL` = `https://api.investpedia.id` -> **Save Changes**.
6. Di **Vercel -> Settings -> Environment Variables**, ubah:
   - `VITE_API_BASE_URL` = `https://api.investpedia.id/api`
7. **WAJIB Redeploy Frontend di Vercel!** Buka tab **Deployments** -> klik menu titik tiga (`...`) pada deployment produksi terakhir -> pilih **Redeploy** *(kosongkan centang "Use existing Build Cache")*.
   - *Alasan:* Vite menanamkan `import.meta.env.VITE_API_BASE_URL` secara statis ke dalam bundel JS **pada saat build**, bukan saat halaman dibuka.

### 10.4 Checklist Zero-Downtime Setiap Kali Ganti Domain
Agar tidak ada pengguna yang terkena blokir CORS selama propagasi DNS:
1. **Tahap Transisi (Render -> Environment)**: daftarkan domain baru **bersama** domain lama terlebih dahulu:
   - `FRONTEND_URL` = `https://investpedia.id`
   - `CORS_ORIGINS` = `https://investpedia.id,https://www.investpedia.id,https://investpedia.vercel.app`
   - Klik **Save Changes**.
2. **Aktifkan domain baru di Vercel** hingga status **Valid Configuration** dan HTTPS aktif.
3. **Jika domain backend ikut diubah**: update `VITE_API_BASE_URL` di Vercel lalu **Redeploy** tanpa cache.
4. **Uji menyeluruh pada domain baru** (login, dashboard, detail saham, AI tutor, simulasi).
5. **Cleanup (Opsional)**: hapus domain `.vercel.app` lama dari `CORS_ORIGINS` di Render jika sudah tidak digunakan, dan perbarui variabel `baseUrl` pada koleksi Postman ([`InvestPedia_API_Complete.postman_collection.json`](./InvestPedia_API_Complete.postman_collection.json)).

---

## 11. Alur Update & Redeploy Harian (CI/CD Otomatis)

Setelah seluruh platform terhubung, pembaruan kode ke produksi berlangsung otomatis setiap kali Anda menjalankan `git push origin production`:

| Jenis Perubahan | Apa yang Terjadi Otomatis | Aksi Manual yang Diperlukan |
| :--- | :--- | :--- |
| **Perubahan kode Frontend (`frontend/`)** | Vercel otomatis build & deploy versi baru (~1–2 menit). | Tidak ada. |
| **Perubahan kode Backend (`backend/src/`)** | Render otomatis build ulang Docker image & restart zero-downtime (~2–4 menit). | Tidak ada. |
| **Migrasi Database baru (`backend/prisma/migrations/`)** | `backend/Dockerfile` otomatis menjalankan `prisma migrate deploy` saat container Render menyala. | Tidak ada (pastikan migrasi bersifat *additive* & aman). |
| **Perubahan `VITE_API_BASE_URL` di Vercel** | Tidak langsung berlaku ke bundel lama. | **Wajib klik Redeploy (tanpa build cache)** di Vercel. |
| **Perubahan Env Var di Render (`CORS_ORIGINS`, `GEMINI_API_KEY`, dll.)** | Render otomatis restart service setelah klik *Save Changes*. | Tunggu status kembali **Live**. |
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
| **Browser Console: `CORS policy` / HTTP `403 CORS_FORBIDDEN`** | Origin Vercel belum masuk di `CORS_ORIGINS` / `FRONTEND_URL` Render, berbeda versi `www` vs non-`www`, atau ada tanda `/` di akhir URL. | Di **Render -> Environment**, pastikan `FRONTEND_URL` dan `CORS_ORIGINS` persis sama dengan origin di address bar browser **tanpa `/` di akhir** (contoh: `https://investpedia.vercel.app`), lalu simpan dan tunggu Render restart. |
| **HTTP `404 NOT_FOUND` dari Vercel saat refresh `/dashboard` atau `/saham/BBCA`** | **Root Directory** di Vercel belum diset ke `frontend`, sehingga `frontend/vercel.json` (aturan SPA rewrite) tidak aktif. | Buka **Vercel -> Settings -> General -> Root Directory**, ubah ke **`frontend`**, simpan, lalu **Redeploy**. |
| **Frontend masih menembak `http://localhost:5000/api`** | Variabel `VITE_API_BASE_URL` belum dibuat di Vercel, salah ketik nama key, belum dicentang untuk **Production**, atau ditambahkan setelah build tanpa redeploy. | Periksa **Vercel -> Settings -> Environment Variables** (`VITE_API_BASE_URL=https://<service>.onrender.com/api`), centang **Production**, lalu klik **Deployments -> Redeploy (tanpa build cache)**. |
| **Backend Render gagal menyala: `FATAL: JWT_SECRET ...`** | Guard *fail-closed* di `securityConfig.js` menolak `JWT_SECRET` kosong, kurang dari 32 karakter, atau masih memakai string dev/placeholder di `NODE_ENV=production`. | Generate kunci 64 karakter hex dengan `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` dan masukkan ke env `JWT_SECRET` di Render. |
| **Error saat seeding: `DILARANG menjalankan seed.js pada environment production`** | Anda menjalankan `npm run prisma:seed` (khusus lokal) pada environment production. | Gunakan perintah khusus production: **`npm run prisma:seed:prod`** (`backend/prisma/seedProduction.js`). |
| **Error `seedProduction.js`: `ADMIN_INIT_PASSWORD wajib minimal 12 karakter...`** | Password akun admin awal terlalu pendek, tidak mengandung kombinasi huruf + angka, atau termasuk password umum. | Set `ADMIN_INIT_PASSWORD` minimal 12 karakter dengan gabungan huruf besar/kecil, angka, dan simbol, lalu jalankan ulang `npm run prisma:seed:prod`. |
| **Error lokal: `Could not find Prisma Schema` saat menjalankan `npx prisma validate` / `migrate`** | Perintah `npx prisma ...` dijalankan dari root folder repo, bukan dari dalam folder `backend/`. | Masuk ke folder backend terlebih dahulu (`Push-Location backend`), jalankan perintah Prisma, lalu `Pop-Location`. |
| **Prisma Error `P1001` (Can't reach database server)** | `DATABASE_URL` tidak menyertakan `?sslmode=require`, salah password/host, atau project Supabase Free sedang *paused*. | Salin ulang Connection String terbaru dari Neon/Supabase lengkap dengan `?sslmode=require`. Jika memakai Supabase Free, buka dashboard dan klik **Restore project**. |
| **Tab Laporan Keuangan gagal / timeout (`Gagal mengeksekusi python fetchFinancialHistory`)** | Backend dijalankan bukan via Docker (Python/`yfinance` tidak terpasang), atau env `PYTHON_BIN` tertimpa manual, atau Yahoo Finance sedang lambat > 30 detik. | Pastikan Render menggunakan runtime **Docker** (`backend/Dockerfile`), hapus override manual `PYTHON_BIN` jika ada, lalu coba ulang request (hasil sukses otomatis di-cache 24 jam di `api_cache`). |
| **SSL Pending atau `ERR_TOO_MANY_REDIRECTS` saat memakai Cloudflare** | Proxy Cloudflare aktif (awan oranye) sebelum sertifikat Vercel terbit, atau mode SSL Cloudflare masih `Flexible`. | Ubah record DNS di Cloudflare ke **DNS only (awan abu-abu)** sampai status Vercel **Valid Configuration**. Jika menyalakan proxy lagi, wajib ubah **SSL/TLS Cloudflare** ke **`Full (strict)`**. |
| **Request pertama ke API lambat ±30–60 detik** | Perilaku normal *spin-down* Render Free setelah 15 menit tanpa trafik. | Tunggu request pertama selesai (request berikutnya cepat normal), atau aktifkan ping `/api/health` via UptimeRobot / cron-job.org (Tahap 6). |
| **HTTP `429 Too Many Requests` pada AI Tutor / Sentiment** | Rate limiter melindungi kuota Gemini API dan Yahoo Finance (`20 req/menit` default untuk AI Tutor). | Tunggu 1 menit atau naikkan `AI_TUTOR_RATE_LIMIT_MAX` di Render Environment jika diperlukan. |
| **HTTP `401` saat membuka `/api/docs` di production** | Perilaku keamanan default (`PUBLIC_SWAGGER_DOCS=false`) membatasi dokumen Swagger hanya untuk Admin. | Kirim header `Authorization: Bearer <JWT_ADMIN>` di Postman, atau ubah sementara `PUBLIC_SWAGGER_DOCS=true` di Render hanya saat diperlukan. |
