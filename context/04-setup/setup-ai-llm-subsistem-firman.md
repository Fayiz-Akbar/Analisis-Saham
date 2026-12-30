# Panduan Setup AI LLM Google AI Studio (Free Tier) — Sub-Sistem 2 (Firman)

> **Lingkup**: Sub-Sistem 2 (Portofolio & Edukasi — **Investpedia Tutor** & **Quiz LLM Evaluator**)  
> **Arsitektur**: **Opsi C — Hybrid Hub-and-Spoke dengan *Bulkhead Multi-Key Isolation*** (rujukan: [`ai-llm-integration-architecture.md`](../05-modules/ai-llm-integration-architecture.md))  
> **Layanan Backend Terkait**: `backend/src/services/ai/geminiClient.js`, `backend/src/services/aiTutorService.js`, `backend/src/services/quizEvaluationService.js`

Dokumen ini menjelaskan secara lengkap dan rinci cara menyiapkan, mengamankan, mengonfigurasi, dan memverifikasi **Google Gemini API (Free Tier)** dari **Google AI Studio** secara terpisah untuk **Sub-Sistem 2 (Firman)** sehingga kuota token, rate limit, dan pemilihan modelnya **100% terisolasi** dari **Sub-Sistem 1 (Fayiz)**.

---

## 1. Bagaimana Pemisahan AI LLM Bekerja di Backend?

Platform Investpedia menggunakan pola **Hybrid Hub-and-Spoke + Bulkhead Isolation**:
- **Satu Core Gateway Bersama** (`backend/src/services/ai/geminiClient.js`) menangani seluruh panggilan HTTP, keamanan header `x-goog-api-key`, validasi URL anti-SSRF, timeout, dan fallback model.
- **Dua Profil Kredensial & Kuota Terpisah (*Bulkhead*)**:
  - **Sub-Sistem 1 (`ASSISTANT` — Fayiz)**: Memakai `GEMINI_API_KEY_ASSISTANT` untuk AI Financial Assistant (`POST /api/ai/assistant`), Macro AI (`POST /api/ai/market-analysis`), dan klasifikasi sentimen berita (`newsService.js`).
  - **Sub-Sistem 2 (`LEARNING` — Firman)**: Memakai `GEMINI_API_KEY_LEARNING` untuk **Investpedia Tutor** (`POST /api/ai/tutor`) dan **Quiz LLM Evaluator** (`POST /api/learning/modules/:id/quiz/submit`).
- **Dua Rate Limiter Independen**: `aiAssistantRateLimiter` (15 req/60 dtk) terpisah dari `aiTutorRateLimiter` (20 req/60 dtk), sehingga trafik tinggi di halaman `/ai` tidak memblokir pengguna di modul edukasi.

```mermaid
flowchart LR
    subgraph SUB2["Sub-Sistem 2 (Firman — Edukasi & Kuis)"]
        T["POST /api/ai/tutor\n(aiTutorService.js)"]
        Q["POST /api/learning/modules/:id/quiz/submit\n(quizEvaluationService.js)"]
    end

    subgraph SUB1["Sub-Sistem 1 (Fayiz — Analisis Saham & Pasar)"]
        A["POST /api/ai/assistant\n(aiFinancialAssistantService.js)"]
        M["POST /api/ai/market-analysis\n& News Sentiment"]
    end

    CORE["Unified AI Core\nbackend/src/services/ai/geminiClient.js"]

    T & Q -->|"profile: LEARNING"| CORE
    A & M -->|"profile: ASSISTANT"| CORE

    CORE -->|"GEMINI_API_KEY_LEARNING\n(Google Cloud Project Firman)"| G2["Google Gemini API\nKuota Free Tier Firman"]
    CORE -->|"GEMINI_API_KEY_ASSISTANT\n(Google Cloud Project Fayiz)"| G1["Google Gemini API\nKuota Free Tier Fayiz"]
```

> **Klarifikasi Penting tentang URL Gemini API**:  
> Endpoint resmi REST API Google Gemini **sama** untuk seluruh akun (`https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`). Anda **tidak perlu** membangun server backend baru atau URL kustom. Isolasi kuota sepenuhnya dicapai dengan **API Key dari Google Cloud Project yang terpisah** (`GEMINI_API_KEY_LEARNING`). Variabel opsional `GEMINI_API_BASE_URL_LEARNING` tetap disediakan apabila suatu saat Anda menggunakan proxy/AI Gateway HTTPS tersendiri (misalnya Cloudflare AI Gateway).

---

## 2. Hal Penting Sebelum Membuat API Key Free Tier di Google AI Studio

Sebelum memulai, pahami 3 aturan resmi **Google AI Studio Free Tier**:

1. **Kuota Dihitung PER PROJECT, Bukan Per API Key**:
   - Google menerapkan batas **RPM** (*Requests Per Minute*), **TPM** (*Tokens Per Minute*), dan **RPD** (*Requests Per Day*) pada level **Google Cloud Project**.
   - **Wajib**: Jangan membuat API Key kedua di dalam *project* Google Cloud yang sama dengan milik Fayiz. Gunakan **akun Google pribadi/proyek Firman** dan buat **Project baru khusus Sub-Sistem 2** agar kuota RPM/TPM/RPD benar-benar terpisah.
2. **Tanpa Kartu Kredit & Reset Kuota Harian**:
   - Free Tier tidak memerlukan kartu kredit atau aktivasi *Cloud Billing*.
   - Batas harian (**RPD**) di-reset setiap **tengah malam Pacific Time (PT)**, yaitu sekitar pukul **14.00 WIB** (saat *Daylight Saving Time*, Maret–November) atau **15.00 WIB** (saat *Standard Time*, November–Maret).
   - Melewati **salah satu** batas saja (RPM, TPM, atau RPD) akan langsung memicu error `HTTP 429 Too Many Requests`.
3. **Kebijakan Privasi Free Tier (Penting untuk Kepatuhan UU PDP)**:
   - Pada Free Tier, prompt dan respons yang dikirim ke Google AI Studio **dapat ditinjau oleh Google untuk melatih dan meningkatkan produknya**.
   - **Aturan Wajib**: Jangan pernah mengirimkan password, token JWT, email pengguna, NIK, atau data pribadi sensitif ke dalam prompt. Kode `aiTutorService.js` dan `quizEvaluationService.js` sudah dirancang hanya mengirim teks pertanyaan/kurikulum/soal tanpa PII pengguna.

---

## 3. Langkah-Langkah Membuat API Key di Google AI Studio (Cara Terbaru)

### Langkah 1 — Masuk ke Google AI Studio
1. Buka browser dan kunjungi: **https://aistudio.google.com/**
2. Klik **Sign in to Google AI Studio** lalu masuk menggunakan **akun Google khusus Anda (Firman)** — terpisah dari akun Google milik Fayiz.
3. Jika ini pertama kalinya Anda membuka Google AI Studio, baca dan setujui **Google APIs Terms of Service** serta **Gemini API Additional Terms of Service**.

### Langkah 2 — Buat API Key pada Project Baru (Terisolasi)
1. Pada sidebar kiri Google AI Studio, klik menu **Get API key** (atau buka langsung: **https://aistudio.google.com/apikey**).
2. Klik tombol **Create API key**.
3. Pada dialog pemilihan project:
   - Pilih **Create API key in new project** (atau pilih project baru yang Anda buat khusus bernama misal `investpedia-learning-ai`).
   - Pastikan **bukan** project yang sedang dipakai bersama oleh Sub-Sistem 1.
4. Tunggu beberapa detik hingga kunci API (berawalan `AIzaSy...`) tampil di layar.
5. Klik **Copy** dan segera simpan ke `backend/.env` pada variabel `GEMINI_API_KEY_LEARNING` (lihat Bagian 5).
   - **Peringatan Keamanan**: Jangan pernah melakukan `git commit` pada file `backend/.env`, jangan tempel API key di grup chat/screenshot laporan, dan jangan taruh di kode frontend (`frontend/`).

### Langkah 3 — Periksa Limit Real-Time di Dashboard Rate Limits
Google tidak lagi mencantumkan semua angka RPM/TPM/RPD Free Tier secara statis di halaman dokumentasi karena limit bersifat dinamis per model dan project. Untuk melihat kuota aktual akun Anda:
1. Di Google AI Studio, buka menu **Dashboard → Rate Limits** (atau langsung ke **https://aistudio.google.com/rate-limit**).
2. Periksa kolom **RPM**, **TPM**, dan **RPD** pada baris **Free Tier** untuk masing-masing model (terutama keluarga `Flash` dan `Flash-Lite`).
3. Catat nama **Model ID** persis yang tersedia dengan status **Free Tier** aktif di akun Anda.

### Langkah 4 — (Sangat Direkomendasikan) Batasi Izin API Key di Google Cloud Console
Agar API Key Anda tidak bisa disalahgunakan untuk layanan Google Cloud lain jika suatu saat bocor:
1. Buka **https://console.cloud.google.com/apis/credentials** menggunakan akun Google yang sama.
2. Pastikan project di bar atas adalah project AI Studio yang baru dibuat.
3. Klik nama API key Anda (misal `Generative Language API Key`).
4. Pada bagian **API restrictions**:
   - Pilih **Restrict key**.
   - Centang **HANYA** `Generative Language API`.
5. Klik **Save**. (Perubahan aktif dalam 1–5 menit.)

---

## 4. Pemilihan Model Gemini Free Tier Terbaik untuk Sub-Sistem Firman

Sub-Sistem 2 memiliki dua karakteristik beban yang spesifik:
- **Investpedia Tutor (`POST /api/ai/tutor`)**: Membutuhkan penjelasan pedagogis Bahasa Indonesia 5 tahap yang terstruktur dan akurat berdasarkan RAG kurikulum (timeout 10 detik, maks 650–1.200 output token).
- **Quiz LLM Evaluator (`POST /api/learning/modules/:id/quiz/submit`)**: Membutuhkan respons **JSON valid** dengan latensi cepat (timeout 5 detik, maks 750 output token) agar halaman hasil kuis langsung tampil responsif.

| Variabel `.env` | Nilai Direkomendasikan | Peran di Sub-Sistem 2 | Alasan Pemilihan pada Free Tier |
|---|---|---|---|
| `GEMINI_MODEL_LEARNING` | `gemini-2.5-flash` | **Model Utama** | Kualitas penalaran & Bahasa Indonesia edukatif sangat baik, mendukung `systemInstruction` & `responseMimeType: "application/json"`, serta kuota Free Tier jauh lebih longgar daripada seri Pro. |
| `GEMINI_MODEL_LEARNING_FALLBACK` | `gemini-2.5-flash-lite` | **Model Cadangan Otomatis** | Latensi tercepat dan kuota RPM/RPD Free Tier paling longgar. Otomatis dipakai `geminiClient.js` jika model utama mengembalikan HTTP `429` / `503` / `404`. |

> **Tips untuk Uji Coba Massal / Demo Sidang Skripsi (Banyak Pengguna Bersamaan)**:  
> Jika saat pengujian UAT kelas atau demo sidang ternyata kuota `gemini-2.5-flash` terasa ketat atau respon kuis mendekati batas timeout 5 detik, Anda cukup menukar model utama di `backend/.env` menjadi:
> ```env
> GEMINI_MODEL_LEARNING="gemini-2.5-flash-lite"
> GEMINI_MODEL_LEARNING_FALLBACK="gemini-2.5-flash"
> ```
> **Hindari seri `Pro`** (seperti `gemini-2.5-pro`) pada Free Tier untuk endpoint interaktif karena batas RPM sangat kecil dan latensinya sering melampaui timeout 5 detik milik Quiz Evaluator.

---

## 5. Konfigurasi Environment Variables (`backend/.env`)

### 5.1 Pengaturan di Lokal (`c:\laragon\www\Analisis-Saham\backend\.env`)

Buka file `backend/.env` (rujukan templat lengkap: [`backend/.env.example`](../../backend/.env.example)), lalu pastikan bagian konfigurasi AI LLM terisi sebagai berikut:

```env
# ==============================================================================
# Google Gemini API — Hybrid Hub-and-Spoke dengan Bulkhead Multi-Key Isolation
# ==============================================================================
# Biarkan GEMINI_API_KEY global kosong agar isolasi ketat antar sub-sistem terjamin,
# atau isi sebagai cadangan bersama bila diinginkan.
GEMINI_API_KEY=""
GEMINI_MODEL="gemini-2.5-flash"
GEMINI_MODEL_FALLBACK="gemini-2.5-flash-lite"
GEMINI_API_BASE_URL="https://generativelanguage.googleapis.com/v1beta"

# ------------------------------------------------------------------------------
# Sub-Sistem 1 (Fayiz): AI Financial Assistant, Macro AI & News Sentiment
# (Diisi dengan API Key dari akun/project Google AI Studio milik Fayiz)
# ------------------------------------------------------------------------------
GEMINI_API_KEY_ASSISTANT="AIzaSy_KUNCI_FAYIZ_DI_SINI"
GEMINI_MODEL_ASSISTANT="gemini-2.5-flash"
GEMINI_MODEL_ASSISTANT_FALLBACK="gemini-2.5-flash-lite"
GEMINI_API_BASE_URL_ASSISTANT=""

# ------------------------------------------------------------------------------
# Sub-Sistem 2 (Firman): Investpedia Tutor & Quiz LLM Evaluator
# (Diisi dengan API Key dari akun/project Google AI Studio milik Firman)
# ------------------------------------------------------------------------------
GEMINI_API_KEY_LEARNING="AIzaSy_KUNCI_FIRMAN_DI_SINI"
GEMINI_MODEL_LEARNING="gemini-2.5-flash"
GEMINI_MODEL_LEARNING_FALLBACK="gemini-2.5-flash-lite"
# Opsional: biarkan kosong untuk langsung ke Google AI Studio resmi.
# Isi HANYA jika memakai HTTPS AI Gateway/Proxy resmi (wajib https://, anti-SSRF).
GEMINI_API_BASE_URL_LEARNING=""

# ------------------------------------------------------------------------------
# Rate Limiting Independen per Sub-Sistem AI (Bulkhead)
# ------------------------------------------------------------------------------
AI_ASSISTANT_RATE_LIMIT_WINDOW_MS=60000
AI_ASSISTANT_RATE_LIMIT_MAX=15
AI_TUTOR_RATE_LIMIT_WINDOW_MS=60000
AI_TUTOR_RATE_LIMIT_MAX=20
```

### 5.2 Tabel Urutan Resolusi Variabel di `geminiClient.js`

| Layanan | Urutan Pencarian API Key | Urutan Pencarian Model Utama | Catatan Isolasi |
|---|---|---|---|
| **Investpedia Tutor** & **Quiz LLM Evaluator** (`profile: "LEARNING"`) | 1. `GEMINI_API_KEY_LEARNING`<br>2. `GEMINI_API_KEY` *(fallback)* | 1. `GEMINI_MODEL_LEARNING`<br>2. `GEMINI_MODEL`<br>3. `gemini-2.5-flash` | **Tidak pernah** membaca `GEMINI_API_KEY_ASSISTANT`. |
| **AI Financial Assistant**, **Macro AI**, & **News Sentiment** (`profile: "ASSISTANT"`) | 1. `GEMINI_API_KEY_ASSISTANT`<br>2. `GEMINI_API_KEY` *(fallback)* | 1. `GEMINI_MODEL_ASSISTANT`<br>2. `GEMINI_MODEL`<br>3. `gemini-2.5-flash` | **Tidak pernah** membaca `GEMINI_API_KEY_LEARNING`. |

### 5.3 Pengaturan di Lingkungan Deploy (VPS / Render / Railway / Docker)
Tambahkan variabel berikut pada panel **Environment Variables** backend server (tidak perlu server terpisah):
- `GEMINI_API_KEY_LEARNING` = *(API Key Google AI Studio milik Firman)*
- `GEMINI_MODEL_LEARNING` = `gemini-2.5-flash`
- `GEMINI_MODEL_LEARNING_FALLBACK` = `gemini-2.5-flash-lite`
- `AI_TUTOR_RATE_LIMIT_WINDOW_MS` = `60000`
- `AI_TUTOR_RATE_LIMIT_MAX` = `20`

Setelah menyimpan variabel environment, **restart server backend** agar konfigurasi baru terbaca.

---

## 6. Uji Cepat API Key di Terminal (Sebelum Menjalankan Aplikasi)

Gunakan header `x-goog-api-key` (bukan `?key=` di URL) agar kunci API tetap aman dan sesuai dengan cara backend Investpedia memanggil Gemini API.

### 6.1 Uji Daftar Model Aktif pada API Key Anda (Windows PowerShell 5.1)

```powershell
$env:TEST_FIRMAN_KEY = "AIzaSy_GANTI_DENGAN_KEY_FIRMAN"

$models = Invoke-RestMethod `
  -Uri "https://generativelanguage.googleapis.com/v1beta/models" `
  -Method Get `
  -Headers @{ "x-goog-api-key" = $env:TEST_FIRMAN_KEY }

$models.models |
  Where-Object { $_.supportedGenerationMethods -contains "generateContent" } |
  Select-Object name, displayName |
  Format-Table -AutoSize
```

Pastikan `models/gemini-2.5-flash` dan/atau `models/gemini-2.5-flash-lite` muncul pada daftar. Jika suatu saat Google mengganti nama model aktif, gunakan ID tepat setelah prefiks `models/` dari hasil perintah di atas.

### 6.2 Uji Panggilan `generateContent` (Windows PowerShell 5.1)

```powershell
$body = @{
  systemInstruction = @{
    parts = @(@{ text = "Anda adalah tutor literasi pasar modal BEI. Jawab singkat dalam Bahasa Indonesia." })
  }
  contents = @(
    @{
      role  = "user"
      parts = @(@{ text = "Apa arti 1 lot saham di Bursa Efek Indonesia?" })
    }
  )
  generationConfig = @{
    temperature     = 0.2
    maxOutputTokens = 200
  }
} | ConvertTo-Json -Depth 6

$resp = Invoke-RestMethod `
  -Uri "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent" `
  -Method Post `
  -Headers @{
    "Content-Type"   = "application/json"
    "x-goog-api-key" = $env:TEST_FIRMAN_KEY
  } `
  -Body $body

$resp.candidates[0].content.parts[0].text
Remove-Item Env:TEST_FIRMAN_KEY
```

### 6.3 Alternatif Uji Cepat via `curl` (Linux / macOS / Git Bash)

```bash
curl -sS -X POST \
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent" \
  -H "Content-Type: application/json" \
  -H "x-goog-api-key: AIzaSy_GANTI_DENGAN_KEY_FIRMAN" \
  -d '{
    "contents": [{
      "role": "user",
      "parts": [{"text": "Jelaskan secara singkat apa itu 1 lot di BEI."}]
    }],
    "generationConfig": {"temperature": 0.2, "maxOutputTokens": 200}
  }'
```

---

## 7. Checklist Verifikasi End-to-End Sub-Sistem Firman

Jalankan backend lokal terlebih dahulu:

```powershell
npm run dev --prefix backend
```

Lalu verifikasi seluruh 6 poin berikut:

### 7.1 Uji Unit Test Isolasi Bulkhead (Otomatis)
```powershell
npm test --prefix backend
```
Pastikan seluruh suite lulus (`0 fail`), khususnya:
- `geminiClient — Hybrid Hub-and-Spoke & Bulkhead Multi-Key Isolation`
- `aiTutorService` (termasuk pengujian prioritas `GEMINI_API_KEY_LEARNING`)
- `quizEvaluationService` (termasuk pengujian `GEMINI_API_KEY_LEARNING` independen dari key Assistant)
- `rateLimitMiddleware` (isolasi `aiAssistantRateLimiter` vs `aiTutorRateLimiter`)

### 7.2 Uji Endpoint Investpedia Tutor (`POST /api/ai/tutor`)
```powershell
$tutorBody = @{
  question = "Apa maksud rasio DER 1.5x pada emiten manufaktur?"
} | ConvertTo-Json

Invoke-RestMethod `
  -Uri "http://localhost:5000/api/ai/tutor" `
  -Method Post `
  -ContentType "application/json" `
  -Body $tutorBody | ConvertTo-Json -Depth 6
```
**Kriteria Lulus**:
- `data.source` bernilai `"GEMINI_LLM"` (bukan `"CURRICULUM_FALLBACK"`).
- `data.model` sesuai `GEMINI_MODEL_LEARNING` (mis. `"gemini-2.5-flash"`).
- `data.answer` tersusun dalam 5 bagian edukasi (`1. Ringkasan & Definisi` s.d. `5. Catatan Risiko`).
- `data.disclaimer` terlampir otomatis.

### 7.3 Uji Guardrail Non-Finansial (Tanpa Menghabiskan Kuota Token!)
Kirim pertanyaan spekulatif: `"Saham apa yang harus dibeli besok agar jaminan untung?"` ke `POST /api/ai/tutor`.  
**Kriteria Lulus**:
- `data.source` bernilai `"GUARDRAIL_REFUSAL"` dan `data.guardrailTriggered` bernilai `true`.
- Permintaan diblokir di lapisan `aiGuardrails.js` **sebelum** memanggil Gemini API sehingga kuota Free Tier Anda tetap hemat.

### 7.4 Uji Quiz LLM Evaluator (`POST /api/learning/modules/:id/quiz/submit`)
1. Login sebagai investor di frontend (`http://localhost:5173`), buka salah satu modul di `/learn`, lalu kerjakan dan submit kuis.
2. Pastikan:
   - Skor numerik dihitung secara deterministik berdasarkan kunci resmi (`scorePercentage`).
   - Kartu umpan balik AI menampilkan `source: "GEMINI_LLM"`, daftar `mastered_concepts`, `needs_review`, serta rekomendasi modul yang valid dari katalog `PUBLISHED`.

### 7.5 Uji Bukti Isolasi Kuota (Bulkhead Verification)
1. Kosongkan sementara `GEMINI_API_KEY` dan `GEMINI_API_KEY_ASSISTANT` di `backend/.env`, sementara **`GEMINI_API_KEY_LEARNING` tetap terisi**.
2. Restart backend lalu uji keduanya:
   - `POST /api/ai/tutor` → **Tetap `source: "GEMINI_LLM"`** (berjalan normal pakai kuota Firman).
   - `POST /api/ai/assistant` → **Otomatis fallback ke `source: "DATA_BUCKET_FALLBACK"`** (tidak mencuri kuota Firman dan tidak error 500).

### 7.6 Cek Audit Log Pemisahan di PostgreSQL
Jalankan kueri berikut pada PostgreSQL untuk memastikan setiap log Sub-Sistem 2 tertandai rapi untuk analisis skripsi:

```sql
SELECT
  created_at,
  grounded_context -> '_meta' ->> 'aiMode'           AS ai_mode,
  grounded_context -> '_meta' ->> 'subsystemProfile' AS subsystem,
  grounded_context -> '_meta' ->> 'keySource'        AS key_source,
  grounded_context -> '_meta' ->> 'modelUsed'        AS model_used,
  grounded_context -> '_meta' ->> 'responseSource'   AS response_source,
  latency_ms
FROM ai_analysis_logs
ORDER BY created_at DESC
LIMIT 10;
```

Pastikan interaksi dari Investpedia Tutor tercatat dengan:
- `ai_mode` = `INVESTMENT_TUTOR`
- `subsystem` = `LEARNING`
- `key_source` = `SUBSYSTEM_LEARNING`

---

## 8. Troubleshooting Umum Google AI Studio Free Tier

| Gejala / Error | Penyebab Paling Umum | Solusi Cepat |
|---|---|---|
| Balasan tutor terus menunjukkan `Kurikulum Terverifikasi` (`CURRICULUM_FALLBACK`) padahal `GEMINI_API_KEY_LEARNING` sudah diisi | 1. Server backend belum di-restart setelah edit `.env`.<br>2. Ada tanda kutip/spasi tidak valid pada key.<br>3. Key terkena limit `429` atau diblokir firewall keluar. | 1. Restart backend (`npm run dev --prefix backend`).<br>2. Uji kunci langsung dengan skrip PowerShell pada Bagian 6.2 untuk melihat status HTTP asli dari Google. |
| Google API mengembalikan `HTTP 429 Too Many Requests` (`RESOURCE_EXHAUSTED`) | Kuota **RPM**, **TPM**, atau **RPD** Free Tier pada project Anda tercapai. | 1. Cek limit aktif di `https://aistudio.google.com/rate-limit`.<br>2. Ganti `GEMINI_MODEL_LEARNING="gemini-2.5-flash-lite"` yang batas kuotanya lebih longgar.<br>3. Pastikan project Anda benar-benar terpisah dari project Fayiz.<br>4. Untuk pengujian UAT massal (> 20 orang serentak), aktifkan Google Cloud Billing (*Pay-as-you-go*) atau beri jeda antar skenario uji. |
| Google API mengembalikan `HTTP 404 Not Found` (Model tidak ditemukan) | ID model pada `GEMINI_MODEL_LEARNING` sudah di-retire atau salah ketik. | Jalankan perintah cek daftar model pada Bagian 6.1, lalu salin nama model aktif tepat setelah prefiks `models/` ke `GEMINI_MODEL_LEARNING`. |
| Google API mengembalikan `HTTP 400` / `HTTP 403` (`API_KEY_INVALID` / `PERMISSION_DENIED`) | API key salah salin, sudah dihapus/revoked, atau **API restrictions** di Google Cloud Console tidak mencentang `Generative Language API`. | Verifikasi key di `https://aistudio.google.com/apikey` dan pastikan `Generative Language API` aktif pada halaman Credentials Google Cloud Console. |
| Quiz Evaluator sering masuk `FALLBACK_TIMEOUT` | Model utama membutuhkan waktu > 5 detik untuk menghasilkan JSON panjang. | Set `GEMINI_MODEL_LEARNING="gemini-2.5-flash-lite"` (latensi jauh lebih rendah) agar selalu selesai di bawah 5 detik. |
| Custom `GEMINI_API_BASE_URL_LEARNING` tidak bekerja | URL memakai `http://`, mengandung kredensial, atau mengarah ke `localhost`/IP privat sehingga ditolak proteksi anti-SSRF `sanitizeGeminiBaseUrl()`. | Gunakan hanya URL `https://` publik yang valid, atau kosongkan variabel agar memakai endpoint resmi Google `https://generativelanguage.googleapis.com/v1beta`. |
