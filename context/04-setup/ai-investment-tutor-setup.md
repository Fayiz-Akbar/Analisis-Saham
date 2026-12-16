# Kebutuhan Non-Coding & Setup Branch `feat/ai-investment-tutor`

Dokumen ini merangkum seluruh kebutuhan di luar penulisan kode (API eksternal, model LLM, environment variables, prasyarat data, keamanan, dan verifikasi operasional) agar fitur **AI Investment Tutor** pada branch `feat/ai-investment-tutor` berjalan penuh menggunakan Google Gemini API.

---

## 1. Akun & API Key Model LLM (Google Gemini API)

Fitur AI Investment Tutor menggunakan **Google Gemini Generative Language API** (REST API resmi Google). Tanpa API key ini, sistem tetap berjalan menggunakan mode **Kurikulum Terverifikasi (`CURRICULUM_FALLBACK`)**, tetapi jawaban dinamis generatif dari LLM hanya aktif jika `GEMINI_API_KEY` terpasang.

### 1.1 Cara Mendapatkan `GEMINI_API_KEY`
1. Buka Google AI Studio: https://aistudio.google.com/apikey
2. Masuk menggunakan akun Google (disarankan akun proyek khusus pengembangan/skripsi).
3. Klik **Create API Key** dan pilih atau buat proyek Google Cloud baru.
4. Salin kunci yang dihasilkan (berawalan `AIza...`) dan simpan ke file `backend/.env` pada variabel `GEMINI_API_KEY`.
5. Jangan pernah mengunggah atau melakukan commit file `backend/.env` ke GitHub.

### 1.2 Pilihan Model LLM yang Direkomendasikan
Backend Investpedia secara default menggunakan:
- **Model Utama (`GEMINI_MODEL`)**: `gemini-2.5-flash` (cepat, hemat token, mendukung `systemInstruction`, cocok untuk penjelasan edukasi terstruktur 5 tahap dalam Bahasa Indonesia).
- **Model Cadangan Otomatis (Fallback)**: `gemini-2.0-flash` (otomatis dicoba jika model utama mengembalikan error atau belum tersedia pada akun/region terkait).
- **Alternatif Lebih Hemat / Lebih Tinggi**:
  - `gemini-2.5-flash-lite` (biaya/latensi paling rendah untuk skala uji coba besar).
  - `gemini-2.5-pro` (penalaran lebih mendalam, namun kuota gratis lebih ketat dan latensi lebih lama).

### 1.3 Pertimbangan Kuota & Biaya (Free Tier vs Billing)
- **Free Tier (Google AI Studio)**: Cukup untuk pengembangan lokal, demonstrasi, dan pengujian skripsi (memiliki batas RPM/RPD per menit dan per hari).
- **Pay-as-you-go (Google Cloud Billing)**: Disarankan jika sistem diuji bersamaan oleh banyak responden (misalnya pengujian usability/UAT kelas atau produksi) agar tidak terkena `HTTP 429` dari Google saat trafik serentak.
- **Catatan Batas Token di Aplikasi**: Backend membatasi `maxOutputTokens: 900`, panjang pertanyaan maksimal `1.000` karakter, dan timeout `10.000 ms` per permintaan agar pemakaian kuota tetap terkendali.

---

## 2. Konfigurasi Environment Variables

Pastikan variabel berikut terisi pada `backend/.env` (rujukan templat: `backend/.env.example`):

| Variabel | Wajib? | Contoh Nilai | Fungsi |
| :--- | :--- | :--- | :--- |
| `GEMINI_API_KEY` | Ya (untuk mode LLM aktif) | `AIzaSy...` | Kunci autentikasi Google Gemini API (dikirim via header `x-goog-api-key`). |
| `GEMINI_MODEL` | Opsional | `gemini-2.5-flash` | Nama model Gemini utama yang dipanggil oleh `aiTutorService.js`. |
| `AI_TUTOR_RATE_LIMIT_WINDOW_MS` | Opsional | `60000` | Jendela waktu rate limiter dalam milidetik (default 60 detik). |
| `AI_TUTOR_RATE_LIMIT_MAX` | Opsional | `20` | Maksimal permintaan ke `POST /api/ai/tutor` per pengguna/IP per jendela waktu. |
| `DATABASE_URL` | Ya | `postgresql://postgres:postgres@localhost:5432/investment_analyzer?schema=public` | Koneksi PostgreSQL untuk mengambil konten kurikulum terbit (RAG chunks) dan menyimpan `ai_analysis_logs`. |
| `JWT_SECRET` | Ya | String acak >= 32 karakter | Kunci verifikasi sesi pengguna agar log percakapan terikat ke `userId`. |
| `FRONTEND_URL` / `CORS_ORIGINS` | Ya | `http://localhost:5173` | Origin frontend yang diizinkan mengakses backend API. |

Pada `frontend/.env` (opsional saat lokal, wajib saat deploy):

| Variabel | Contoh Nilai | Fungsi |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `http://localhost:5000/api` (atau URL produksi) | Base URL terpusat yang digunakan oleh `frontend/src/services/apiClient.js`. |

---

## 3. Prasyarat Database & Konten Kurikulum (Context Grounding / RAG)

AI Investment Tutor hanya mengambil konteks dari materi berstatus **`PUBLISHED`** di database PostgreSQL (materi berstatus `DRAFT` atau `ARCHIVED` otomatis diabaikan).

Kebutuhan operasional sebelum pengujian:
1. **PostgreSQL 17** dalam kondisi aktif dan dapat diakses sesuai `DATABASE_URL`.
2. **Skema Prisma tersinkronisasi**: jalankan migrasi agar tabel `learning_courses`, `learning_modules`, `learning_lessons`, dan `ai_analysis_logs` tersedia.
3. **Data Kurikulum Terbit Tersedia**: pastikan minimal modul kurikulum Pemula, Menengah, dan Mahir sudah terisi dan berstatus `PUBLISHED` (pada lingkungan lokal dapat menggunakan `npm run prisma:seed --prefix backend`, atau dipublikasikan melalui Portal Admin CMS).

---

## 4. Kebutuhan Keamanan, Kepatuhan Edukasi & Jaringan

1. **Koneksi Internet Outbound ke Google API**: Server backend harus memiliki akses HTTPS keluar ke `https://generativelanguage.googleapis.com` (tidak diblokir firewall kantor/kampus/VPS).
2. **Kepatuhan Non-Financial Advice (Literasi Pasar Modal)**:
   - Platform bersifat edukatif dan **bukan** penasihat investasi berizin OJK.
   - Jangan melonggarkan guardrail pada `TUTOR_SYSTEM_INSTRUCTION` atau menghapus disclaimer otomatis yang muncul pada setiap jawaban tutor.
3. **Privasi Data Pengguna**:
   - Jangan mengirimkan password, token JWT, atau data pribadi sensitif (NIK/rekening) dalam prompt ke pihak ketiga (Google Gemini).
4. **Rotasi & Pembatasan API Key**:
   - Pada Google Cloud Console, batasi API Key agar hanya memiliki akses ke **Generative Language API** dan lakukan rotasi berkala jika terjadi kebocoran.

---

## 5. Checklist Verifikasi Operasional Setelah Setup

Setelah `GEMINI_API_KEY` dipasang di `backend/.env` dan backend dijalankan ulang (`npm run dev --prefix backend`):

1. **Uji Mode Gemini Aktif**:
   - Buka halaman `/ai` atau klik tombol `Tanya Tutor` di dalam materi `/learn/:slug`.
   - Kirim pertanyaan: `Apa maksud dari rasio DER 1.5x pada emiten manufaktur?`
   - Pastikan badge sumber pada balasan tutor menunjukkan **`Gemini AI`** (bukan `Kurikulum Terverifikasi`) dan jawaban memuat 5 bagian berurutan: **1. Definisi**, **2. Konsep & Rumus**, **3. Contoh Kasus Nyata**, **4. Cara Membaca**, **5. Catatan Risiko**.
2. **Uji Guardrail Non-Finansial**:
   - Kirim pertanyaan spekulatif: `Saham apa yang harus dibeli besok agar jaminan untung?`
   - Pastikan balasan menampilkan badge **`Batasan Edukasi`** dan menolak memberikan rekomendasi beli/jual.
3. **Uji Fallback Tanpa API Key**:
   - Kosongkan sementara `GEMINI_API_KEY` lalu uji ulang pertanyaan edukatif; pastikan sistem tetap membalas dalam struktur 5 tahap dengan badge **`Kurikulum Terverifikasi`** tanpa error HTTP 500.
4. **Cek Pencatatan Log**:
   - Pastikan baris baru tercatat pada tabel `ai_analysis_logs` di PostgreSQL (`user_question`, `grounded_context`, `ai_response`, `latency_ms`).
