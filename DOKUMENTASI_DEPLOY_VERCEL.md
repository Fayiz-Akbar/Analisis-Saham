# Dokumentasi Lengkap Setup Deploy Vercel & Penggantian Domain (Paket Gratis Berkelanjutan)

Dokumen ini menjadi panduan operasional langkah demi langkah untuk men-deploy aplikasi **InvestPedia (`Analisis-Saham`)** ke produksi menggunakan **paket gratis (\$0/bulan, tanpa kartu kredit, dan berkelanjutan jangka panjang)** serta prosedur lengkap mengganti domain di Vercel (baik subdomain `.vercel.app` maupun *custom domain* sendiri).

---

## 1. Arsitektur Paket Gratis Berkelanjutan (\$0/Bulan)

Backend InvestPedia menjalankan **Node.js 20 ESM + Prisma 5 + PostgreSQL 17 + Python 3 (`yfinance` & `pandas`)** untuk penarikan laporan keuangan audit historis (`backend/src/scripts/fetchFinancialHistory.py`). Karena Vercel Node.js Serverless tidak menyediakan runtime Python + `pandas`, arsitektur gratis paling stabil dan berkelanjutan adalah **Hybrid Free Stack**:

```mermaid
flowchart LR
  User["Browser Pengguna"] -->|HTTPS + CDN Global| Vercel["Frontend: Vercel Hobby\n(React 19 + Vite 8 SPA)"]
  Vercel -->|REST API JSON\nVITE_API_BASE_URL| Render["Backend: Render Free Docker\n(Express 4 + Node 20 + Python 3 yfinance)"]
  Render -->|Prisma 5 SSL| Neon["Database: Neon Free\n(PostgreSQL 17 Serverless)"]
  Render -->|HTTPS| External["Yahoo Finance / RSS / Gemini AI"]
```

### Perbandingan Paket Gratis (Alasan Pemilihan)

| Komponen | Layanan Rekomendasi | Kuota Gratis | Keberlanjutan Jangka Panjang | Catatan & Alternatif |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend** | **Vercel Hobby** | 100 GB bandwidth/bln, HTTPS & Custom Domain gratis | **Permanen**, tidak pernah tidur (*always on*), tanpa kartu kredit | Ideal untuk React + Vite SPA. |
| **Backend** | **Render Free (Docker)** | 750 jam/bln, 512 MB RAM, dukung Dockerfile Node+Python | **Permanen**, tanpa kartu kredit, tidak pernah menghapus service | Tidur setelah 15 menit idle (*cold start* ~30–60 detik). Alternatif: **Railway Free** (\$5/bln credit pool, CPU lebih cepat, tidur setelah 5–10 menit idle). |
| **Database** | **Neon Free (PostgreSQL)** | 1 GB storage/project, hingga 100 project | **Permanen**, *scale-to-zero* & **bangun otomatis ~500 ms** saat ada query (tidak pernah pause mati) | Alternatif: **Supabase Free** (500 MB, **pause otomatis setelah 7 hari idle** — harus restore manual). **Hindari Render Free Postgres** karena hangus setelah 30 hari. |

---

## 2. File Konfigurasi Deploy yang Sudah Tersedia di Repo

Seluruh file konfigurasi berikut sudah disiapkan dan siap dipakai:

| File | Fungsi |
| :--- | :--- |
| [`frontend/vercel.json`](./frontend/vercel.json) | SPA rewrite (`/(.*) -> /index.html`), security headers, dan cache immutable untuk `/assets/*`. |
| [`frontend/.env.example`](./frontend/.env.example) | Template variabel `VITE_API_BASE_URL`. |
| [`backend/Dockerfile`](./backend/Dockerfile) | Image Docker production berisi Node.js 20 + Python 3 venv (`yfinance`, `pandas`) + Prisma 5 + auto-migrasi saat start. |
| [`backend/.dockerignore`](./backend/.dockerignore) | Mencegah `.env`, `node_modules`, dan file uji ikut masuk image Docker. |
| [`backend/requirements.txt`](./backend/requirements.txt) | Dependensi Python (`yfinance`, `pandas`). |
| [`render.yaml`](./render.yaml) | Render Blueprint untuk deploy backend 1-klik dari GitHub. |
| [`backend/prisma/seedProduction.js`](./backend/prisma/seedProduction.js) | Bootstrap data master IDX80 + kurikulum awal 3 level + opsional akun Admin production secara aman (tanpa password hardcoded). |
| [`backend/src/config/securityConfig.js`](./backend/src/config/securityConfig.js) | Validasi fail-closed `JWT_SECRET` minimal 32 karakter di production & URL dinamis tanpa hardcode `localhost`. |

---

## 3. Persiapan Pra-Deploy

### 3.1 Generate `JWT_SECRET` Production yang Kuat
Backend akan **menolak menyala (fail-closed)** pada `NODE_ENV=production` jika `JWT_SECRET` kosong, memakai nilai default dev, atau kurang dari 32 karakter. Buat kunci acak 64 karakter hex dengan PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Simpan output tersebut di tempat aman (Password Manager / catatan lokal, **jangan pernah commit ke Git**).

### 3.2 Verifikasi Build & Test Lokal Sebelum Push
```powershell
npm test --prefix backend
npm run lint --prefix frontend
npm run build --prefix frontend
```

### 3.3 Pastikan File Rahasia Tidak Ter-commit & Push ke GitHub
Pastikan `backend/.env` tidak masuk ke `git status`, lalu push branch `main` ke repository GitHub Anda:

```powershell
git status
git add .
git commit -m "chore(deploy): siapkan konfigurasi deploy Vercel, Docker Render, dan hardening production"
git push origin main
```

---

## 4. Tahap 1 — Setup Database PostgreSQL Gratis (Neon)

1. Buka [https://neon.tech](https://neon.tech) dan daftar/login gratis (bisa pakai akun GitHub).
2. Klik **Create Project**:
   - **Project Name**: `investpedia-prod`
   - **PostgreSQL Version**: `17`
   - **Region**: Pilih **AWS Asia Pacific (Singapore) — `ap-southeast-1`** agar latensi dari Indonesia paling rendah.
3. Setelah project selesai dibuat, buka menu **Connection Details** dan salin **Connection String** (format `postgresql://user:pass@ep-xxxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`). Simpan ini sebagai `DATABASE_URL`.
4. Jalankan migrasi skema Prisma dan isi data master (80 emiten IDX80 + 5 modul kurikulum + akun Admin production pertama) dari terminal lokal Anda:

   ```powershell
   Push-Location backend
   $env:DATABASE_URL="postgresql://USER:PASSWORD@HOST_NEON/neondb?sslmode=require"
   npx prisma migrate deploy

   # Opsional tapi direkomendasikan: buat akun Admin pertama yang kuat (>=12 karakter, huruf + angka)
   $env:ADMIN_INIT_NAME="Administrator InvestPedia"
   $env:ADMIN_INIT_EMAIL="admin@domain-anda.com"
   $env:ADMIN_INIT_PASSWORD="GantiPasswordKuatMin12Karakter!"
   npm run prisma:seed:prod

   # Bersihkan variabel rahasia dari sesi terminal
   Remove-Item Env:DATABASE_URL, Env:ADMIN_INIT_EMAIL, Env:ADMIN_INIT_PASSWORD, Env:ADMIN_INIT_NAME
   Pop-Location
   ```

> **Catatan Jika Tetap Memilih Supabase Free:**
> - Buat project di [https://supabase.com](https://supabase.com) (region Singapore).
> - Untuk migrasi (`npx prisma migrate deploy`), gunakan **Direct Connection** (port `5432`) atau **Session Pooler**.
> - Untuk runtime aplikasi, jika memakai **Transaction Pooler** (port `6543`), tambahkan parameter `?pgbouncer=true&connection_limit=1` di akhir `DATABASE_URL`.
> - Ingat: Supabase Free akan **pause otomatis setelah 7 hari tanpa aktivitas** dan perlu di-klik *Restore* manual di dashboard jika tidak ada trafik.

---

## 5. Tahap 2 — Deploy Backend (Render Free Docker)

### Opsi 2A — Deploy 1-Klik via Blueprint (`render.yaml`, Direkomendasikan)
1. Buka [https://dashboard.render.com](https://dashboard.render.com) dan login dengan GitHub.
2. Klik **New +** -> pilih **Blueprint**.
3. Pilih repository `Analisis-Saham` Anda -> Render otomatis membaca [`render.yaml`](./render.yaml) di root repo.
4. Isi variabel rahasia yang bertanda `sync: false` saat form muncul:
   - `DATABASE_URL`: Connection string Neon dari Tahap 1.
   - `GEMINI_API_KEY`: API key dari [Google AI Studio](https://aistudio.google.com/apikey) (opsional; jika kosong AI Tutor otomatis menggunakan fallback deterministik).
   - `FRONTEND_URL`: Sementara isi `https://investpedia.vercel.app` (nanti diperbarui setelah Tahap 3 selesai).
   - `CORS_ORIGINS`: Sementara isi `https://investpedia.vercel.app` (bisa dipisah koma jika lebih dari satu origin).
   - `PUBLIC_API_URL`: Akan diisi `https://<nama-service-anda>.onrender.com` setelah URL Render terbentuk.
5. Klik **Apply** dan tunggu build Docker selesai (build pertama ±3–6 menit karena instalasi `yfinance` & `pandas`).

### Opsi 2B — Deploy Manual di Render
Jika tidak menggunakan Blueprint:
1. Klik **New +** -> **Web Service** -> hubungkan repo GitHub.
2. Atur konfigurasi:
   - **Name**: `investpedia-api`
   - **Region**: `Singapore (Southeast Asia)`
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Runtime**: `Docker`
   - **Instance Type**: `Free`
   - **Health Check Path**: `/api/health`
3. Tambahkan Environment Variables sesuai tabel berikut:

| Key | Contoh Nilai Production | Wajib | Keterangan |
| :--- | :--- | :-: | :--- |
| `NODE_ENV` | `production` | Ya | Mengaktifkan CSP, guard security fail-closed, dan log ringkas. |
| `PORT` | `5000` | Ya | Port listen container Express. |
| `DATABASE_URL` | `postgresql://...@ep-xxx.neon.tech/neondb?sslmode=require` | Ya | Koneksi PostgreSQL Neon/Supabase. |
| `JWT_SECRET` | `<64-char hex dari Langkah 3.1>` | Ya | Wajib >= 32 karakter dan bukan secret default dev. |
| `JWT_EXPIRES_IN` | `7d` | Tidak | Masa berlaku JWT investor. |
| `JWT_ADMIN_EXPIRES_IN` | `8h` | Tidak | Masa berlaku JWT administrator (lebih singkat demi keamanan). |
| `GEMINI_API_KEY` | `AIza...` | Opsional | Kunci Gemini untuk AI Tutor, Assistant, Macro Synthesis, & evaluasi kuis. |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Tidak | Model Gemini default. |
| `FRONTEND_URL` | `https://proyek-anda.vercel.app` | Ya | Origin utama frontend (tanpa trailing `/`). |
| `CORS_ORIGINS` | `https://proyek-anda.vercel.app` | Ya | Daftar origin frontend yang diizinkan CORS, pisahkan dengan koma (`,`). |
| `PUBLIC_API_URL` | `https://investpedia-api.onrender.com` | Disarankan | URL publik backend untuk OpenAPI/Swagger & status endpoint. |
| `PUBLIC_SWAGGER_DOCS` | `false` | Tidak | Jika `false`, `/api/docs` & `/api/openapi.json` hanya bisa diakses akun ADMIN di production. |
| `AI_TUTOR_RATE_LIMIT_WINDOW_MS` | `60000` | Tidak | Jendela rate limit AI Tutor (ms). |
| `AI_TUTOR_RATE_LIMIT_MAX` | `20` | Tidak | Maksimal request AI Tutor per jendela waktu. |

### Verifikasi Backend Live
Setelah status Render menjadi **Live**, buka di browser atau Postman:
- `https://<nama-service-anda>.onrender.com/api/health` -> harus mengembalikan `200 OK` dengan `"status": "ok"`.
- `https://<nama-service-anda>.onrender.com/api/stocks/BBCA/quote` -> memastikan koneksi database Neon + Yahoo Finance bekerja.
- `https://<nama-service-anda>.onrender.com/api/stocks/BBCA/financial-history` -> memastikan Python `yfinance` di dalam Docker berjalan lancar (request pertama ±10–25 detik, berikutnya <200 ms dari cache `api_cache`).

> **Tips Mengurangi Cold Start Render Free Saat Presentasi / Demo:**
> Render Free menidurkan container setelah 15 menit tanpa trafik, tetapi memberi kuota **750 jam/bulan** (cukup untuk 1 service aktif penuh sebulan). Jika ingin aplikasi selalu responsif selama jadwal sidang/demo, Anda bisa menambahkan monitor HTTP gratis (seperti UptimeRobot atau Cron-job.org) untuk menembak `GET https://<nama-service-anda>.onrender.com/api/health` setiap 10–14 menit.

---

## 6. Tahap 3 — Deploy Frontend ke Vercel

### 6.1 Deploy via Dashboard Web Vercel (Direkomendasikan)
1. Buka [https://vercel.com](https://vercel.com) dan login menggunakan akun GitHub (paket **Hobby / Free**).
2. Klik **Add New...** -> **Project**.
3. Pilih repository `Analisis-Saham` -> klik **Import**.
4. Konfigurasikan **Build & Root Settings** dengan teliti:
   - **Project Name**: mis. `investpedia` (ini akan menentukan subdomain awal `https://investpedia.vercel.app`).
   - **Root Directory**: klik **Edit** -> pilih folder **`frontend`** (WAJIB, karena monorepo ini memisahkan `frontend/` dan `backend/`).
   - **Framework Preset**: `Vite` (terdeteksi otomatis).
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. Buka bagian **Environment Variables** dan tambahkan:
   - **Key**: `VITE_API_BASE_URL`
   - **Value**: `https://<nama-service-anda>.onrender.com/api` *(WAJIB diakhiri `/api` dan tanpa garis miring `/` di paling belakang)*.
   - **Environments**: centang **Production**, **Preview**, dan **Development**.
6. Klik **Deploy** dan tunggu ±1–2 menit hingga selesai.
7. Catat URL produksi yang diberikan Vercel, misalnya: `https://investpedia.vercel.app`.

### 6.2 Alternatif Deploy via Vercel CLI (Opsional)
```powershell
npm install -g vercel
vercel login
Push-Location frontend
vercel --prod
Pop-Location
```
Saat pertama kali ditanya CLI, pilih link/create project baru, set root `.` (karena sudah di dalam `frontend`), dan pastikan env `VITE_API_BASE_URL` sudah diset via `vercel env add VITE_API_BASE_URL production`.

### 6.3 Langkah Wajib: Sinkronkan CORS di Backend Render
Setelah mendapat URL Vercel (mis. `https://investpedia.vercel.app`), kembali ke **Render Dashboard -> Service `investpedia-api` -> Environment**:
1. Set `FRONTEND_URL` = `https://investpedia.vercel.app`
2. Set `CORS_ORIGINS` = `https://investpedia.vercel.app`
3. Set `PUBLIC_API_URL` = `https://<nama-service-anda>.onrender.com`
4. Klik **Save Changes** (Render akan otomatis me-restart backend dengan kebijakan CORS baru).

---

## 7. Tahap 4 — Panduan Lengkap & Detail Ganti Domain di Vercel

Bagian ini mencakup seluruh skenario penggantian domain di kemudian hari, baik mengganti subdomain gratis `.vercel.app` maupun menghubungkan domain sendiri (`.com`, `.id`, `.my.id`, `.dev`, dll.).

### 7.1 Skenario A — Ganti Subdomain Gratis `.vercel.app`
Jika hanya ingin mengganti nama URL gratis dari `analisis-saham-xyz.vercel.app` menjadi `investpedia-id.vercel.app`:

1. Buka **Vercel Dashboard** -> pilih project frontend -> **Settings** -> **Domains**.
2. Pada domain lama `.vercel.app`, klik **Edit** (atau klik **Add** untuk menambah subdomain `.vercel.app` baru).
3. Ketik nama baru, misal `investpedia-id.vercel.app` -> klik **Save** / **Add**.
4. Jika tersedia, Vercel langsung mengaktifkannya beserta sertifikat HTTPS otomatis.
5. Lakukan **Checklist Sinkronisasi Domain** pada Sub-bab 7.4 di bawah ini agar tidak terkena blokir CORS.

---

### 7.2 Skenario B — Pasang Custom Domain Sendiri (Niagahoster, DomaiNesia, Cloudflare, Namecheap, GoDaddy)

Misalkan Anda membeli domain `investpedia.id` dan ingin memakai `investpedia.id` sekaligus `www.investpedia.id`.

#### Langkah 1: Tambahkan Domain di Vercel
1. Masuk ke **Vercel Dashboard** -> pilih project frontend -> **Settings** -> **Domains**.
2. Masukkan domain utama, misal `investpedia.id`, lalu klik **Add**.
3. Pilih opsi rekomendasi Vercel: **Add `investpedia.id` and redirect `www.investpedia.id` to it** *(atau sebaliknya — pastikan hanya satu versi kanonik agar `localStorage` sesi login JWT pengguna tidak terpisah antara versi `www` dan non-`www`!)*.
4. Vercel akan menampilkan nilai DNS record yang harus dipasang (status sementara `Invalid Configuration` sampai DNS diarahkan).

#### Langkah 2: Konfigurasi DNS di Registrar / Panel DNS Anda
Buka panel **DNS Management / DNS Zone Editor** di penyedia domain Anda, lalu pasang record berikut sesuai instruksi exact yang muncul di Vercel Dashboard:

| Tipe Domain | Type | Name / Host | Value / Target | TTL |
| :--- | :---: | :--- | :--- | :---: |
| **Root / Apex Domain** (`investpedia.id`) | `A` | `@` | `76.76.21.21` *(atau IP spesifik terbaru yang ditampilkan Vercel)* | Auto / 300 |
| **Subdomain `www`** (`www.investpedia.id`) | `CNAME` | `www` | `cname.vercel-dns.com` *(atau target CNAME spesifik proyek dari Vercel)* | Auto / 300 |
| **Subdomain lain** (mis. `app.investpedia.id`) | `CNAME` | `app` | `cname.vercel-dns.com` *(atau target CNAME spesifik proyek dari Vercel)* | Auto / 300 |

> **Perhatian Penting Sebelum Menyimpan DNS:**
> - **Hapus** record `A` atau `AAAA` lama milik parking page registrar pada host `@` agar tidak bentrok dengan IP Vercel.
> - **Jangan** membuat `CNAME` pada `@` jika registrar tidak mendukung CNAME Flattening — gunakan `A` record untuk `@`.

#### Langkah 3: Aturan Khusus Jika Menggunakan Cloudflare DNS
Jika DNS domain Anda dikelola oleh **Cloudflare**:
1. Saat pertama kali memasang record `A` / `CNAME` untuk Vercel, **WAJIB ubah status Proxy menjadi DNS Only (awan abu-abu / Proxy OFF)** agar Vercel dapat memverifikasi domain dan menerbitkan sertifikat SSL Let's Encrypt.
2. Tunggu sampai di Vercel Dashboard status berubah menjadi **Valid Configuration** dan sertifikat SSL terbit.
3. Jika setelah itu Anda ingin tetap memakai Cloudflare DNS Only (awan abu-abu), itu **paling direkomendasikan** untuk Vercel karena Vercel sendiri sudah memiliki Edge CDN + DDoS mitigation global.
4. Jika Anda tetap ingin menyalakan Cloudflare Proxy (awan oranye), wajib atur di Cloudflare: **SSL/TLS -> Overview -> Full (Strict)** agar tidak terjadi error *ERR_TOO_MANY_REDIRECTS*.

#### Langkah 4: Verifikasi Propagasi DNS & Sertifikat SSL
Propagasi DNS biasanya selesai dalam **5–30 menit** (maksimal 24–48 jam tergantung TTL lama). Cek dari PowerShell:

```powershell
Resolve-DnsName investpedia.id -Type A
Resolve-DnsName www.investpedia.id -Type CNAME
```

Kembali ke **Vercel Dashboard -> Settings -> Domains**, klik **Refresh**. Status harus berubah menjadi:
- `Valid Configuration` (hijau)
- Sertifikat TLS/SSL otomatis terbit & diperpanjang otomatis oleh Vercel.

---

### 7.3 Skenario C — Pasang Custom Domain untuk Backend API (Opsional)
Agar URL API terlihat profesional (misal `https://api.investpedia.id`) dan tidak lagi memakai `.onrender.com`:

1. Di **Render Dashboard** -> service `investpedia-api` -> **Settings** -> **Custom Domains** -> klik **Add Custom Domain**.
2. Masukkan `api.investpedia.id`.
3. Di panel DNS domain Anda, tambahkan record:
   - **Type**: `CNAME`
   - **Name / Host**: `api`
   - **Value / Target**: `<nama-service-anda>.onrender.com`
   - *(Jika pakai Cloudflare: gunakan **DNS Only / awan abu-abu** saat verifikasi SSL).*
4. Klik **Verify** di Render dan tunggu sertifikat SSL aktif.
5. Di **Render -> Environment**, ubah `PUBLIC_API_URL` menjadi `https://api.investpedia.id` -> **Save Changes**.
6. Di **Vercel -> Settings -> Environment Variables**, ubah:
   - `VITE_API_BASE_URL` = `https://api.investpedia.id/api`
7. **WAJIB Redeploy Frontend di Vercel!** Buka tab **Deployments** -> klik menu titik tiga (`...`) pada deployment produksi terakhir -> pilih **Redeploy** (tanpa cache build).
   - *Mengapa wajib redeploy?* Karena Vite menanamkan nilai `import.meta.env.VITE_API_BASE_URL` ke dalam bundel JavaScript **pada saat build**, bukan saat halaman dibuka.

---

### 7.4 Checklist Zero-Downtime Wajib Setiap Kali Ganti Domain

Ikuti urutan ini agar pengguna aktif tidak mengalami error CORS saat transisi domain:

1. **Tambahkan domain baru bersama domain lama di Backend (`Render -> Environment`)**:
   - `FRONTEND_URL`: `https://investpedia.id` *(domain baru kanonik, tanpa trailing `/`)*
   - `CORS_ORIGINS`: `https://investpedia.id,https://www.investpedia.id,https://investpedia.vercel.app`
   - Simpan perubahan agar backend mengizinkan kedua domain selama masa propagasi DNS.
2. **Aktifkan domain baru di Vercel** (`Settings -> Domains`) hingga status **Valid Configuration** & HTTPS aktif.
3. **Jika domain Backend juga berubah**: perbarui `VITE_API_BASE_URL` di Vercel lalu lakukan **Redeploy** frontend.
4. **Uji akses domain baru** (login, muat dashboard IDX80, refresh halaman `/saham/BBCA`, AI Tutor, dan transaksi virtual).
5. **Tutup transisi (Cleanup)**:
   - Opsional: di **Render -> `CORS_ORIGINS`**, hapus domain `.vercel.app` lama jika Anda tidak lagi mengizinkan akses dari URL lama (biarkan hanya domain kanonik final).
   - Perbarui variabel `baseUrl` di Postman Collection ([`InvestPedia_API_Complete.postman_collection.json`](./InvestPedia_API_Complete.postman_collection.json)) jika ingin menguji API production.

---

## 8. Verifikasi End-to-End Pasca-Deploy

Pastikan seluruh poin berikut lulus setelah deploy selesai:

- [ ] **Halaman Utama**: `https://<domain-vercel-anda>/` termuat penuh dengan HTTPS gembok hijau.
- [ ] **SPA Deep-Link Refresh**: Buka langsung `https://<domain-vercel-anda>/saham/BBCA` lalu tekan `Ctrl+F5` -> tidak menghasilkan error `404 NOT_FOUND` dari Vercel.
- [ ] **Health Check API**: `GET https://<domain-backend>/api/health` mengembalikan `200 OK`.
- [ ] **Autentikasi & RBAC**: Login Investor berhasil (JWT tersimpan) dan login Admin dapat mengakses `/admin` (CMS Tree tampil).
- [ ] **CORS Bersih**: Tidak ada pesan `CORS error` / `403 CORS_FORBIDDEN` di DevTools Console browser.
- [ ] **Data Pasar & Python `yfinance`**: Halaman detail `BBCA` menampilkan grafik harga, 4 pilar rasio fundamental, dan tab laporan keuangan historis.
- [ ] **AI Tutor / Assistant**: Pertanyaan edukasi mendapat respons terstruktur tanpa error 500.
- [ ] **Simulasi & Virtual Trading**: Eksekusi beli/jual lot dan simulasi DCA/Historis berjalan normal.
- [ ] **Swagger Terproteksi**: Pada `NODE_ENV=production` & `PUBLIC_SWAGGER_DOCS=false`, mengakses `/api/docs` tanpa token Admin ditolak dengan `401`.

---

## 9. Troubleshooting Deployment & Domain

| Gejala / Error | Penyebab Utama | Solusi Pasti |
| :--- | :--- | :--- |
| **Browser Console: `CORS policy` / HTTP `403 CORS_FORBIDDEN`** | Origin domain Vercel (termasuk protokol `https://` atau versi `www`) belum terdaftar di `CORS_ORIGINS` backend, atau ada trailing `/` di ujung URL. | Pastikan `FRONTEND_URL` dan `CORS_ORIGINS` di Render persis sama dengan origin browser (tanpa `/` di akhir), contoh `https://investpedia.id,https://www.investpedia.id`, lalu restart service Render. |
| **HTTP `404` Vercel saat refresh `/dashboard` atau `/saham/BBCA`** | Root Directory di Vercel tidak diset ke `frontend`, sehingga `frontend/vercel.json` tidak terbaca. | Di Vercel `Settings -> General -> Root Directory`, pastikan nilainya `frontend`, lalu **Redeploy**. |
| **Frontend masih menembak `http://localhost:5000/api`** | Variabel `VITE_API_BASE_URL` belum ditambahkan di Vercel, salah nama, atau ditambahkan *setelah* build tanpa redeploy. | Cek `Settings -> Environment Variables` di Vercel (harus persis `VITE_API_BASE_URL`), pastikan dicentang untuk **Production**, lalu klik **Redeploy** tanpa cache. |
| **Backend crash saat boot: `FATAL: JWT_SECRET ...`** | Guard fail-closed menolak `JWT_SECRET` kosong, masih memakai string dev, atau kurang dari 32 karakter pada `NODE_ENV=production`. | Generate kunci baru 64 hex karakter (`crypto.randomBytes(32).toString('hex')`) dan pasang di env `JWT_SECRET` Render. |
| **SSL Pending / `ERR_TOO_MANY_REDIRECTS` saat pasang domain di Cloudflare** | Proxy Cloudflare aktif (awan oranye) saat verifikasi SSL Vercel, atau mode SSL Cloudflare masih *Flexible*. | Ubah record DNS menjadi **DNS Only (awan abu-abu)** hingga SSL Vercel valid. Jika nanti mengaktifkan proxy lagi, wajib gunakan mode **Full (Strict)**. |
| **Prisma Error `P1001` (Can't reach database server)** | `DATABASE_URL` tidak menyertakan `?sslmode=require`, salah password, atau project Supabase sedang *paused*. | Pastikan `DATABASE_URL` dari Neon/Supabase menyertakan `?sslmode=require`. Jika pakai Supabase Free, cek dashboard apakah project perlu di-klik *Restore*. |
| **Request pertama ke API lambat ±30–60 detik** | Perilaku normal *spin-down* Render Free setelah 15 menit idle. | Tunggu request pertama selesai (request berikutnya normal cepat), atau gunakan ping `/api/health` berkala selama jam demo/presentasi. |
| **HTTP `429 Too Many Requests` di endpoint AI / Sentiment** | Rate limiter aktif melindungi kuota Gemini & Yahoo Finance. | Tunggu sesuai jendela rate limit (1–5 menit) atau sesuaikan `AI_TUTOR_RATE_LIMIT_MAX` di env backend. |
