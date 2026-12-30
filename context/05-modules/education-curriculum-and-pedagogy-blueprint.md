# Cetak Biru Fitur Edukasi Investpedia: Kurikulum, Pedagogi, Kredibilitas Sumber & Pengalaman Belajar EdTech

> **Status Dokumen**: Blueprint Arsitektur Edukasi, Kurikulum & Tata Kelola Kebenaran Materi (Pre-Implementation Specification)
> **Lingkup**: Sub-Sistem 2 (`Learning Center`, `CMS Learning Content Studio`, `Quiz & LLM Evaluator`, `AI Investment Tutor`) dan integrasi praktik ke Sub-Sistem 1 (`Stock Detail`, `Screener`, `Comparison`, `Virtual Trading`, `DCA Simulator`, `Portfolio`)
> **Sumber Kebenaran Kode Aktual**: Diverifikasi langsung terhadap `backend/prisma/schema.prisma`, `backend/src/utils/structuredContentEngine.js`, `backend/src/services/cmsLearningService.js`, `backend/prisma/masterData.js`, `frontend/src/components/learning/*`, dan `frontend/src/components/admin/LearningContentStudio.jsx`.

---

## 1. Ringkasan Eksekutif & Tujuan Desain

Agar fitur edukasi Investpedia tidak sekadar menjadi "kumpulan artikel blog saham", melainkan sebuah **platform pembelajaran pasar modal yang terstruktur, akurat secara keilmuan, dan membangun kepercayaan tinggi layaknya platform EdTech terkemuka (seperti Ruangguru, Khan Academy, atau Sekolah Pasar Modal BEI)**, seluruh rancangan wajib berdiri di atas **4 pilar utama**:

1. **Pilar Ilmu Pembelajaran (*Learning Science & Pedagogy*)**: Materi disusun berdasarkan teori beban kognitif (*Cognitive Load Theory*), *micro-learning*, Taksonomi Bloom (C1 hingga C4), pola anatomi pelajaran 7 tahap yang konsisten, *active recall* di dalam bacaan, serta *mastery learning*.
2. **Pilar Kebenaran & Otoritas Sumber (*Truth & Trust Architecture*)**: Setiap konsep, regulasi, dan rumus dipetakan secara eksplisit ke **4 Tier Otoritas Sumber** (Regulator/SRO Indonesia seperti OJK, BEI, KSEI, KPEI, SIPF, DJP, IAI/PSAK; Literatur Akademik & Standar Profesi seperti CFA Institute, Graham, Damodaran, Markowitz, Kahneman; serta Data Primer Laporan Keuangan Emiten IDX), dilengkapi sitasi jelas, tanggal verifikasi, riwayat revisi, dan pemisahan tegas antara **Fakta Regulasi** vs **Kerangka Analisis**.
3. **Pilar Pengalaman Belajar EdTech (*Guided Learning UX*)**: Pengalaman belajar terpandu dari asesmen pemetaan awal (*diagnostic check*), peta jalur belajar (*roadmap*), ruang baca interaktif dengan indikator progres dan kotak referensi resmi, kuis 2 lapis (formatif di tengah materi + sumatif di akhir modul dengan evaluasi LLM `KF-17`), serta AI Tutor kontekstual yang terikat pada kurikulum resmi.
4. **Pilar Praktik Terintegrasi (*Learn-by-Doing Loop*)**: Keunggulan unik Investpedia dibanding platform edukasi video/artikel konvensional adalah ketersediaan alat pasar riil di dalam satu aplikasi. Setiap modul ditutup dengan **Misi Praktik Terpandu** langsung ke fitur Stock Detail IDX80, Screener, Comparison, Virtual Trading (1 lot = 100 lembar), dan DCA Simulator.

---

## 2. Audit Kondisi Aktual (*As-Is Assessment*) pada Codebase Investpedia

Sebelum merancang pengembangan baru, berikut pemetaan faktual atas fondasi yang **sudah tersedia di kode aktual** versus **kesenjangan kritis** yang perlu diselesaikan.

### 2.1 Fondasi Teknis yang Sudah Sangat Kuat (Siap Dimanfaatkan)

| Komponen | Lokasi di Repositori | Kapabilitas Aktual yang Sudah Tersedia |
|---|---|---|
| **Hierarki CMS 3 Lapis** | `backend/prisma/schema.prisma` | `LearningCourse` -> `LearningModule` -> `LearningLesson` beserta `LearningLessonRevision` (riwayat versi & audit perubahan), `LearningLessonProgress`, dan `LearningNote` (catatan belajar per materi). |
| **16 Tipe Blok Konten Terstruktur** | `backend/src/utils/structuredContentEngine.js` & `StructuredLessonRenderer.jsx` | Mendukung `heading`, `paragraph`, `list`, `callout` (6 varian: `info`, `note`, `tip`, `warning`, `concept`, `summary`), `image`, `video`, `attachment`, `table`, `code`, `formula` (beserta `expression`, `explanation`, `variables`), `quote`, `interactive_quiz` (`multiple_choice`, `true_false`, `short_answer`), `accordion`, `steps`, `divider`, dan `related`. |
| **Metadata Pedagogis & LLM-Ready** | `LearningModule` & `LearningLesson` (`schema.prisma`) | Sudah memiliki kolom `summary`, `learningObjectives` (JSON), `estimatedDuration`, `keywords`, `tags`, `references` (JSON), `difficultyLevel`, `status` (`DRAFT`/`PUBLISHED`/`ARCHIVED`), `version`, `publishedAt`, `plainTextContent`, dan `contentChunks` untuk RAG AI Tutor. |
| **Sistem Progres & Mastery Gating** | `LearningLessonReader.jsx`, `LearningWorkspaceView.jsx`, `userLearningService.js` | Sudah mendukung pembukaan modul berjenjang (`isUnlocked`, `PASSING_SCORE_THRESHOLD`), pelacakan progres per lesson, serta pemisahan tegas antara progres baca materi dan skor kuis. |
| **Kuis Deterministik + Evaluasi LLM** | `quizEvaluationService.js`, `ModuleQuizPage.jsx` | Penilaian pilihan ganda A-D 100% deterministik berbasis kunci jawaban resmi, pembahasan per soal, indikator konsep (`indicatorConcept`), serta evaluasi formatif LLM (`KF-17`) dengan *graceful fallback*. |
| **AI Investment Tutor Kontekstual** | `aiTutorService.js`, `AiTutorDrawer.jsx` | Membaca materi `PUBLISHED` aktif + top-3 chunk RAG kurikulum dengan guardrail anti-saran jual/beli. |
| **Admin Learning Content Studio** | `frontend/src/components/admin/LearningContentStudio.jsx` | Editor CMS terintegrasi untuk mengelola course, module, lesson, blok konten, kuis, dan pratinjau langsung (*live preview*). |

### 2.2 Kesenjangan Kritis (*As-Is Gaps*) yang Menahan Kualitas EdTech

1. **Cakupan Kurikulum Masih Terlalu Tipis (Baru 5 Modul, 1 Lesson per Modul)**:
   Berdasarkan `backend/prisma/masterData.js`, saat ini baru tersedia 5 modul dengan total estimasi baca sekitar 35 menit (2 modul Pemula, 2 modul Menengah, 1 modul Mahir). Banyak fondasi esensial pasar modal Indonesia belum diajarkan, seperti: peran SRO (OJK, BEI, KPEI, KSEI, SIPF), RDN & SID, *tick size* / fraksi harga, ARA/ARB, penyelesaian T+2, pajak & biaya transaksi, aksi korporasi (*cum/ex date* dividen, *stock split*, *right issue*, *buyback*), pembacaan 3 laporan keuangan PSAK (Laba Rugi, Neraca, Arus Kas/FCF), *economic moat*, psikologi/bias kognitif investor, ekonomi makro, serta deteksi investasi bodong & Notasi Khusus BEI.
2. **Struktur Penyajian Masih Berbentuk "Artikel Datar"**:
   Saat ini `ensureCmsHierarchyInitialized()` di `cmsLearningService.js` memetakan 1 modul menjadi 1 lesson tunggal. Belum ada pemecahan menjadi *micro-lessons* berdurasi 4 hingga 7 menit yang berurutan secara pedagogis.
3. **Arsitektur Kepercayaan Sumber (*Citation & Verification UX*) Belum Menonjol**:
   Kolom `references` saat ini hanya menampilkan daftar 1 hingga 2 tautan umum di bagian paling bawah (`idx.co.id`, `sikapiuangmu.ojk.go.id`). Belum ada klasifikasi tingkat otoritas sumber (Regulator vs Akademik vs Data Primer), belum ada nomor dokumen/regulasi spesifik, belum ada sitasi *inline* pada klaim angka/aturan, serta belum ada *Trust Strip* (tanggal verifikasi terakhir, basis regulasi berlaku, dan status audit kurator).
4. **Belum Ada Pemanfaatan Maksimal 16 Blok Interaktif Secara Konsisten**:
   Dari 5 modul yang ada, baru sebagian kecil yang memakai blok `interactive_quiz`, `steps`, `accordion`, atau `table`. Belum ada standar baku anatomi lesson yang memastikan setiap materi memiliki *hook*, analogi, formula terbedah, studi kasus, mitos vs fakta, dan cek pemahaman.
5. **Koneksi Teori ke Praktik (*Learn-by-Doing*) Belum Terbangun**:
   Setelah selesai membaca materi (misal tentang ROE, PER, PBV, atau DCA), pengguna tidak langsung diarahkan ke misi praktik nyata di Screener IDX80, Stock Detail, Virtual Trading, atau DCA Simulator.

---

## 3. Fondasi Ilmu Pembelajaran (*Learning Science & Instructional Design*)

Platform edukasi yang dipercaya pengguna (seperti Ruangguru *ruangbelajar*, Khan Academy, Coursera, dan Sekolah Pasar Modal BEI) tidak hanya menumpuk teks teori, melainkan menerapkan prinsip ilmu pendidikan (*instructional design*) secara disiplin.

### 3.1 Prinsip Pedagogi Inti yang Diterapkan di Investpedia

| Prinsip Ilmu Pembelajaran | Makna Ilmiah | Implementasi Konkret di Investpedia |
|---|---|---|
| **Cognitive Load Theory (John Sweller)** | Memori kerja manusia terbatas; terlalu banyak istilah baru sekaligus menyebabkan kelelahan kognitif dan pengguna berhenti belajar. | 1 *micro-lesson* hanya membahas **1 konsep inti utama** (durasi 4 hingga 7 menit, sekitar 600 hingga 1.000 kata), memecah konsep kompleks (seperti Laporan Keuangan) menjadi 4 lesson terpisah. |
| **Scaffolding & Spiral Curriculum (Jerome Bruner)** | Konsep diperkenalkan dari tingkat intuitif/konkret lalu diperdalam secara bertahap di level berikutnya. | Konsep "Kepemilikan Bisnis & Laba" di Level Pemula muncul kembali sebagai "Laba Rugi, ROE & NPM" di Level Menengah, lalu sebagai "Valuasi Margin of Safety & Quality Screening" di Level Mahir. |
| **Taksonomi Bloom Revisi (Anderson & Krathwohl)** | Tujuan belajar dan soal evaluasi harus mengukur level kognitif yang jelas, bukan sekadar hafalan definisi. | **Level Pemula**: C1 (Mengingat) & C2 (Memahami). **Level Menengah**: C2 (Memahami) & C3 (Menerapkan perhitungan & interpretasi rasio). **Level Mahir**: C3 (Menerapkan) & C4 (Menganalisis kasus, risiko portofolio, dan trade-off keputusan). |
| **Active Recall & Testing Effect (Roediger & Karpicke)** | Menguji diri sendiri di tengah proses belajar meningkatkan retensi memori jauh lebih kuat dibanding membaca ulang secara pasif. | Menyisipkan 1 hingga 2 blok `interactive_quiz` (Uji Pemahaman Singkat) langsung di dalam lesson sebelum pengguna melanjut ke sub-bab berikutnya, dilanjutkan kuis sumatif modul di akhir. |
| **Dual Coding Theory (Allan Paivio)** | Otak memproses informasi verbal dan visual melalui dua jalur paralel; gabungan teks + visual/tabel/diagram melipatgandakan pemahaman. | Setiap lesson wajib menggabungkan narasi terstruktur dengan minimal 2 elemen visual/skematis: blok `table` perbandingan, blok `formula` dengan bedah variabel, blok `steps` alur proses, atau diagram/ilustrasi konsep. |
| **Situated Learning / Learn-by-Doing** | Pengetahuan finansial hanya melekat ketika langsung dipraktikkan pada konteks nyata. | Setiap akhir modul menyertakan **Misi Praktik Investpedia** yang mengarahkan pengguna menguji konsep pada data IDX80 asli (Screener, Stock Detail, Virtual Trading, DCA Simulator). |
| **Mastery Learning (Benjamin Bloom)** | Pelajar melangkah ke materi lanjut setelah menguasai fondasi, dengan umpan balik korektif yang spesifik. | Mempertahankan *mastery gating* antar-modul (lulus kuis minimal 70% hingga 80% dengan hak mengulang tanpa batas) ditambah umpan balik diagnostik LLM (`KF-17`) yang menunjuk tepat ke lesson yang perlu diulang. |

### 3.2 Anatomi Baku 7 Tahap per Micro-Lesson (*Standard Lesson Blueprint*)

Agar setiap materi di Investpedia terasa rapi, konsisten, dan berstandar EdTech profesional (serta mudah dikelola oleh admin melalui `LearningContentStudio`), setiap *micro-lesson* wajib mengikuti **7 tahap penyajian** yang dipetakan langsung ke tipe blok `structuredContentEngine.js` yang sudah ada:

```text
[HEADER KREDIBILITAS]
Judul + Level + Estimasi Menit + Badge Verifikasi & Basis Regulasi + Tujuan Pembelajaran (Bloom)
        │
        ▼
Tahap 1: HOOK & KONTEKS NYATA (1 paragraf + callout/quote)
  -> Memulai dari pertanyaan atau dilema nyata investor ritel Indonesia.
        │
        ▼
Tahap 2: KONSEP INTI & ANALOGI SEDERHANA (heading H2 + paragraph + list)
  -> Definisi akurat sesuai literatur/regulasi, disertai analogi sehari-hari yang tepat.
        │
        ▼
Tahap 3: ATURAN RESMI / FORMULA & BEDAH VARIABEL (formula + table + steps)
  -> Rumus matematis lengkap dengan keterangan setiap variabel, atau tabel aturan resmi BEI/OJK.
        │
        ▼
Tahap 4: STUDI KASUS NUMERIK / SIMULASI EMITEN IDX (table + paragraph + steps)
  -> Contoh perhitungan langkah demi langkah menggunakan skenario realistis saham BEI
     (diberi label tegas: "Contoh Ilustrasi Edukatif" atau "Data Historis Laporan Keuangan").
        │
        ▼
Tahap 5: MITOS VS FAKTA & JEBAKAN UMUM (callout variant="warning" + accordion)
  -> Membongkar kesalahpahaman populer (misal "PER rendah pasti murah", "DER tinggi di bank itu bahaya").
        │
        ▼
Tahap 6: CEK PEMAHAMAN LANGSUNG / ACTIVE RECALL (interactive_quiz block)
  -> 1-2 pertanyaan interaktif singkat (pilihan ganda / benar-salah) lengkap dengan pembahasan instan.
        │
        ▼
Tahap 7: RANGKUMAN, PRAKTIK & REFERENSI TERVERIFIKASI (callout variant="summary" + related + references)
  -> 3 poin intisari, ajakan praktik ke fitur Investpedia, dan daftar sumber resmi bertingkat.
```

> **Catatan Penting**: Pola 7 tahap ini **100% kompatibel** dengan `StructuredLessonRenderer.jsx` yang sudah ada saat ini. Admin maupun tim kurator konten bisa langsung menyusun materi sekelas platform EdTech tanpa menunggu penulisan ulang seluruh engine renderer.

---

## 4. Arsitektur Kebenaran, Akurasi & Verifikasi Sumber (*Truth & Trust Architecture*)

Kepercayaan pengguna pada platform edukasi keuangan ditentukan oleh satu hal: **apakah setiap klaim, aturan, rumus, dan contoh bisa dilacak ke sumber otoritatif yang sah, atau hanya opini semata?**

### 4.1 Hierarki 4 Tier Otoritas Sumber Pasar Modal

Seluruh materi di Investpedia wajib mengikuti aturan rujukan bertingkat berikut:

| Tier | Kategori Otoritas | Lembaga / Referensi Resmi yang Diakui | Kegunaan dalam Materi Investpedia |
|---|---|---|---|
| **Tier 1 (Primer Hukum & Regulasi RI)** | Regulator, Undang-Undang, SRO Pasar Modal & Standar Akuntansi Indonesia | 1. **OJK** (POJK, SEOJK, Portal Edukasi *Sikapi Uangmu*, Statistik Pasar Modal, Satgas PASTI)<br>2. **UU Pasar Modal** (UU No. 8/1995 & UU No. 4/2023 tentang P2SK)<br>3. **PT Bursa Efek Indonesia (BEI / IDX)** (Peraturan Perdagangan No. II-A, Sekolah Pasar Modal BEI, Metodologi Indeks IDX/IHSG/IDX80/IDX-IC, Papan Pencatatan & Notasi Khusus)<br>4. **KSEI** (SID, SRE, AKSes KSEI, RDN, Distribusi Dividen)<br>5. **KPEI** (Kliring & Penyelesaian Transaksi T+2)<br>6. **Indonesia SIPF** (Dana Perlindungan Pemodal)<br>7. **IAI (PSAK)** (PSAK 201 Penyajian Laporan Keuangan, PSAK 207 Laporan Arus Kas)<br>8. **DJP / Kemenkeu** (PP No. 14/1997 PPh Final penjualan saham 0,1%, aturan pajak dividen UU HPP) | **Sumber kebenaran mutlak** untuk seluruh aturan mekanisme bursa, hukum perlindungan investor, struktur laporan keuangan Indonesia, satuan lot, jadwal aksi korporasi, dan perpajakan transaksi saham. |
| **Tier 2 (Standar Profesi & Literatur Akademik)** | Kurikulum Sertifikasi Profesi Keuangan, Metodologi Indeks Komposit & Buku Teks Kanonikal | 1. **CFA Institute Curriculum** (Financial Statement Analysis, Equity Valuation, Portfolio Management, Behavioral Finance)<br>2. **Aswath Damodaran** (*Investment Valuation*, *The Little Book of Valuation*, NYU Stern)<br>3. **Benjamin Graham & David Dodd** (*The Intelligent Investor*, *Security Analysis*)<br>4. **Harry Markowitz** (*Portfolio Selection*, 1952, Modern Portfolio Theory)<br>5. **Daniel Kahneman & Amos Tversky** (*Prospect Theory*, *Thinking, Fast and Slow*)<br>6. **Pat Dorsey** (*The Little Book That Builds Wealth*) & **Michael Porter** (*Competitive Strategy*)<br>7. **Malcolm Baker & Jeffrey Wurgler** (*Investor Sentiment in the Stock Market*, 2007) & **Tim Loughran & Bill McDonald** (*When Is a Liability Not a Liability?*, 2011, Financial Sentiment Analysis)<br>8. **Howard Marks** (*Mastering the Market Cycle*)<br>9. **OECD & European Commission JRC** (*Handbook on Constructing Composite Indicators*)<br>10. **Bank Indonesia (BI) & BPS** (Konsep suku bunga acuan BI-Rate, inflasi IHK, PDB) | **Sumber kebenaran konseptual, statistik & matematis** untuk definisi rasio fundamental (ROE, ROA, NPM, PER, PBV, DER, EV/EBITDA, FCF, CAGR), analisis sentimen berita/pasar, metodologi indeks komposit (PHS & *Fear & Greed*), diversifikasi, simulasi *backtesting*/DCA, *economic moat*, dan *behavioral finance*. |
| **Tier 3 (Data Primer Emiten)** | Dokumen Keterbukaan Informasi Resmi Emiten | 1. Laporan Keuangan Teraudit (*Audited Financial Statements*) & Laporan Tahunan (*Annual Report*) resmi di `idx.co.id`<br>2. Materi *Public Expose* & Prospektus IPO resmi emiten IDX80 | Digunakan untuk **studi kasus nyata** dengan wajib mencantumkan **periode laporan** (misal: *"Data Laporan Keuangan Tahunan FY2024"*), bukan angka tanpa tahun. |
| **Tier 4 (DILARANG sebagai Sumber Tunggal)** | Opini Publik & Non-Terverifikasi | Forum anonim, akun *influencer* media sosial, grup sinyal saham, artikel blog tanpa sitasi primer, atau hasil generasi AI tanpa verifikasi manual kurator. | **Dilarang keras** dijadikan rujukan materi. Materi hasil draf bantuan AI wajib melalui verifikasi silang terhadap Tier 1 atau Tier 2 sebelum dipublikasikan. |

### 4.2 Prinsip Pemisahan Tegas: Fakta Regulasi vs Kerangka Analisis vs Ilustrasi

Salah satu kesalahan terbesar materi edukasi saham di internet adalah mencampuradukkan aturan baku dengan opini atau "angka sakti" (contoh: *"PER di bawah 10 pasti murah"*, *"ROE wajib di atas 20%"*). Di Investpedia, setiap pernyataan wajib diklasifikasikan dengan disiplin berikut:

1. **Fakta Regulasi / Matematis (Pasti & Objektif)**:
   - Contoh benar: *"Berdasarkan Peraturan BEI No. II-A, satuan perdagangan di pasar reguler adalah 1 lot = 100 lembar saham."* atau *"ROE = Laba Bersih / Total Ekuitas × 100%."*
   - Wajib disertai rujukan Tier 1 atau Tier 2.
2. **Aturan Praktis / Kerangka Interpretasi (*Rule of Thumb* Kontekstual)**:
   - Contoh salah (DILARANG): *"Saham dengan DER di atas 1x adalah perusahaan buruk dan harus dihindari."*
   - Contoh benar (WAJIB): *"Pada sektor manufaktur atau konsumer, DER di bawah 1x umumnya menunjukkan struktur utang konservatif. Namun, pendekatan ini tidak berlaku untuk sektor perbankan karena simpanan nasabah secara akuntansi dicatat sebagai liabilitas sehingga DER bank sehat lazim berada di atas 4x hingga 8x."*
3. **Ilustrasi Numerik Edukatif**:
   - Apabila menggunakan angka contoh untuk memudahkan pemahaman hitung-hitungan (misal harga Rp 5.000/lembar atau laba Rp 100 miliar), wajib diberi label tegas **"Simulasi Edukatif"** (bukan harga pasar real-time saat ini) agar pengguna tidak salah mengira itu sebagai data *live* hari ini.
4. **Aturan Parameter Dinamis (Anti-Informasi Kedaluwarsa)**:
   - Untuk aturan bursa yang pernah atau dapat berubah sewaktu-waktu oleh BEI/regulator (seperti persentase persis ARA/ARB simetris/asimetris, jadwal jam perdagangan terbaru, atau tarif *brokerage fee* per sekuritas), materi wajib menjelaskan **prinsip mekanismenya** serta mencantumkan **tanggal verifikasi regulasi** dan tautan langsung ke laman resmi BEI agar informasi tidak menyesatkan di kemudian hari.

### 4.3 Mekanisme Kredibilitas Visual di Antarmuka (*Trust Architecture UI*)

Agar kepercayaan pengguna langsung terbangun sejak 5 detik pertama membuka materi, antarmuka `LearningLessonReader.jsx` menampilkan 4 elemen transparansi:

1. **Header Trust Strip (Indikator Kredibilitas Ringkas)**:
   - Menampilkan: Tingkat Kurikulum, Estimasi Baca, **Versi Materi** (misal `v1.2`), **Terakhir Diverifikasi** (misal `Diverifikasi: Des 2026`), dan **Tag Otoritas Sumber** (misal `Basis: BEI II-A • OJK • CFA`).
2. **Inline Citation Badges**:
   - Pada blok `formula`, `table`, atau `callout` regulasi, menyertakan label sumber ringkas di pojok kanan blok (misal `Sumber: Peraturan BEI No. II-A` atau `Sumber: PSAK 201 / IAI`).
3. **Structured Reference Drawer / Section di Bawah Lesson**:
   - Mengelompokkan referensi berdasarkan Tier (`Regulasi & Otoritas RI`, `Literatur Akademik & Standar Profesi`, `Data Primer Emiten`), menampilkan nama penerbit, kode dokumen/tahun, ringkasan bagian yang dirujuk, dan tautan eksternal aman (`getSafeExternalUrl`).
4. **Disclaimer Kepatuhan Edukasi Non-Rekomendasi**:
   - Footer konsisten dan tidak mengganggu yang menjelaskan bahwa materi disusun semata-mata untuk literasi pasar modal dan bukan merupakan rekomendasi beli/jual efek maupun jasa Penasihat Investasi berizin OJK.

---

## 5. Master Silabus Kurikulum Lengkap Investpedia (3 Level, 12 Modul, 48 Micro-Lessons)

Kurikulum berikut dirancang untuk mencakup **seluruh spektrum ilmu investasi saham di pasar modal Indonesia (IDX)** sekaligus **seluruh domain inti Sub-Sistem 1 dan Sub-Sistem 2 Investpedia** (Analisis Fundamental, Analisis Sentimen Pasar & Berita, Simulasi *Virtual Trading*, Simulasi Historis *Lump Sum*, Simulasi DCA Mode Lot Realistis, serta Manajemen Portofolio & *Portfolio Health Score*). Seluruh kurikulum tetap memakai 3 tingkatan `DifficultyLevel` di `schema.prisma` (`BEGINNER`, `INTERMEDIATE`, `ADVANCED`) dan menjaga kompatibilitas terhadap 5 slug modul eksisting.

### 5.1 Matriks *Spiral Curriculum*: Pemetaan 4 Domain Inti Investpedia Lintas 3 Level

Mengikuti prinsip *Spiral Curriculum* (Jerome Bruner), keempat pilar fungsional Investpedia tidak ditumpuk di satu level saja, melainkan diajarkan berjenjang sesuai kesiapan kognitif Taksonomi Bloom (C1 hingga C4):

| Domain Inti Sistem | Level 1: Pemula (`BEGINNER` / C1-C2) | Level 2: Menengah (`INTERMEDIATE` / C2-C3) | Level 3: Mahir (`ADVANCED` / C3-C4) | Fitur Investpedia Terhubung |
|---|---|---|---|---|
| **1. Analisis Fundamental (Sub-Sistem 1)** | Pengenalan konsep fundamental ("bisnis di balik ticker"), perbedaan fundamental vs sentimen vs spekulasi, serta pembacaan metrik dasar (*Market Cap*, sektor IDX-IC, dividen). *(L1.2, L3.1, L3.3)* | Pembacaan 3 pilar laporan keuangan PSAK (Laba Rugi, Neraca, Arus Kas/FCF), 4 pilar rasio (Profitabilitas ROE/ROA/NPM + *DuPont*, Valuasi PER/PBV/PEG/EV-EBITDA, Solvabilitas DER & pengecualian bank, *Growth* CAGR), *Economic Moat*, serta teknik *Stock Screening* & *Peer Comparison*. *(Modul 5, 6, 7, L8.1)* | *Value Investing* & *Margin of Safety*, deteksi *accounting red flags*, penyusunan *Investment Thesis*, serta integrasi fundamental dengan siklus makroekonomi dan valuasi lintas sektor. *(L10.3, L10.4, L11.4, L12.2)* | Stock Detail, Financial Statements, Stock Screener, Stock Comparison, AI Financial Assistant |
| **2. Analisis Sentimen Pasar & Berita (Sub-Sistem 1)** | Apa itu sentimen pasar & berita saham (Positif, Netral, Negatif), mengapa harga saham bergerak mengikuti ekspektasi jangka pendek, serta membedakan berita kredibel vs rumor. *(L1.2, L3.4)* | Analisis sentimen berita secara terstruktur (polaritas berita, bobot kredibilitas sumber, peluruhan kebaruan/*recency decay*), *Market Breadth* (*Advancing vs Declining*), *Top Movers & Volume Turnover*, serta memisahkan *noise* harian dari katalis fundamental material. *(L8.2, L8.3)* | Bedah **Indeks Komposit *Fear & Greed* IDX80** (5 indikator: Momentum 25%, *Breadth* 20%, Sentimen Berita 7H 25%, Volatilitas 15%, Global & Komoditas 15%), bursa global (S&P 500, Dow, Nasdaq, Nikkei, Hang Seng, STI), komoditas strategis (Minyak, Emas, Batu Bara, Nikel, CPO), *Sector Rotation* multi-horizon, serta pembacaan kontrarian anti-*market timing*. *(Modul 11)* | Market Sentiment, News Sentiment, Sector Rotation, AI Macro Assistant |
| **3. Seluruh Fitur Simulasi (Sub-Sistem 2)** | **Virtual Trading (*Paper Trading*)**: konsep modal virtual awal, order BUY/SELL satuan 1 lot penuh (100 lembar), aturan *no short selling*, isolasi tanpa risiko uang riil, dan manfaat latihan eksekusi. *(L2.1, L2.4)* | Penerapan **Virtual Trading** untuk mempraktikkan keputusan berbasis riset fundamental & sentimen (bukan tebak harga), serta pencatatan jurnal transaksi evaluasi. *(L8.4, Misi Modul 5-8)* | **Simulasi Investasi Historis (*Historical Backtesting* Mode *Lump Sum*)** berbasis data harga penutupan aktual + sisa kas lot & bahaya bias *hindsight*, serta **Simulasi DCA Mode Lot Realistis & *Cash Rollover*** vs *Lump Sum* (dengan isolasi penuh dari saldo virtual utama). *(L10.1, L10.2)* | Virtual Trading Simulator, Historical Investment Simulator, DCA Realistic Lot Simulator |
| **4. Konsep Portofolio & *Portfolio Health Score* (Sub-Sistem 2)** | **Anatomi Portofolio Dasar**: Saldo Kas vs Nilai Pasar Saham, Total Nilai Portofolio ($V_t$), perhitungan *Weighted Average Buy Price* saat akumulasi (mengapa jual tidak ubah *avg price*), serta *Unrealized* vs *Realized P/L*. *(L4.2)* | **Pengelolaan Portofolio Menengah**: Alokasi aset per emiten & bobot per sektor vs Kas Bebas, identifikasi risiko konsentrasi berlebih, dan audit kronologis riwayat transaksi (*Transaction History*). *(L8.4)* | **Diversifikasi Modern (Markowitz MPT)**, formulasi matematis **ROI** (Rumus 2.1), **Imbal Hasil Periodik $r_t$** (Rumus 2.2), **Volatilitas / Simpangan Baku Sampel $s$** (Rumus 2.3), **Metodologi Indeks Komposit *Portfolio Health Score* (PHS)** (normalisasi arah positif vs terbalik, pembobotan, zona kesehatan, & **syarat kecukupan data $n \ge 2$**), *Position Sizing*, serta *Rebalancing*. *(Modul 9)* | Portfolio Summary & Holdings, Transaction History, Portfolio Health Score (PHS) |

### 5.2 Peta Ringkas Kurikulum

| Level (`DifficultyLevel`) | Fokus Kompetensi & Target Bloom | Jumlah Modul | Jumlah Micro-Lessons | Estimasi Total |
|---|---|---:|---:|---:|
| **Level 1: Pemula (`BEGINNER`)** | Ekosistem legal pasar modal RI, mekanisme BEI & *Virtual Trading*, dividen/aksi korporasi/sentimen dasar, anatomi portofolio & psikologi pemula (**Bloom C1-C2**) | 4 Modul | 16 Lessons | ~95 menit |
| **Level 2: Menengah (`INTERMEDIATE`)** | 3 pilar laporan keuangan PSAK, 4 pilar analisis fundamental + *screening/comparison*, analisis sentimen berita & *market breadth*, serta alokasi portofolio (**Bloom C2-C3**) | 4 Modul | 16 Lessons | ~115 menit |
| **Level 3: Mahir (`ADVANCED`)** | Diversifikasi & *Portfolio Health Score* (ROI, Volatilitas $s$, $n \ge 2$), *Backtesting* Historis & DCA Lot Realistis, Sentimen *Fear & Greed*/Makro/Rotasi Sektor, serta *Behavioral Finance* & *Investment Thesis* (**Bloom C3-C4**) | 4 Modul | 16 Lessons | ~120 menit |
| **TOTAL KURIKULUM** | **Jalur Lengkap Seluruh Ilmu Investasi & Fitur Investpedia** | **12 Modul** | **48 Micro-Lessons** | **~5,5 Jam** |

---

### LEVEL 1: INVESTASI SAHAM PEMULA (`BEGINNER`)
*Course Slug: `investasi-saham-pemula` | Target Kognitif: Bloom C1 (Mengingat) & C2 (Memahami) | Urutan "Dari 0 Sejati" (v2.1)*

#### Modul 1: Mulai dari Nol: Investasi, Kesiapan Keuangan & Mengenal Saham
*Slug: `fondasi-investasi-dan-ekosistem-pasar-modal`*
- **Lesson 1.1**: Mengapa Berinvestasi? Inflasi, Daya Beli & Kekuatan *Compounding* *(5 mnt - Pratinjau Gratis)*
  - *Sumber*: OJK (*Sikapi Uangmu*), BPS (Konsep Inflasi IHK).
- **Lesson 1.2**: Kesiapan Sebelum Mulai: Dana Darurat, Dana Dingin, Profil Risiko & Peta Instrumen (*Risk-Return*: Deposito, SBN, Reksa Dana vs Saham) *(6 mnt)*
  - *Sumber*: OJK (*Sikapi Uangmu*), Sekolah Pasar Modal BEI.
- **Lesson 1.3**: Apa Itu Saham? Bukti Kepemilikan Bisnis, Hak & Risiko Utama *(6 mnt)*
  - *Sumber*: UU No. 8/1995 & UU No. 4/2023 (P2SK), Sekolah Pasar Modal BEI.
- **Lesson 1.4**: Cara Saham Menghasilkan Untung & Rugi: *Capital Gain*, *Capital Loss* & Dividen Tunai *(6 mnt)*
  - *Sumber*: Sekolah Pasar Modal BEI, KSEI, DJP (Ketentuan Pajak Dividen UU HPP).
- **Misi Praktik Investpedia**: Kunjungi **Dashboard IDX80** untuk mengenal bisnis nyata di balik kode 4 huruf emiten resmi di BEI.

#### Modul 2: Ekosistem Legal Pasar Modal RI, Indeks & Aksi Korporasi
*Slug: `mekanisme-harga-ihsg-dan-market-cap` (Kompatibel & memperluas modul eksisting)*
- **Lesson 2.1**: Arsitektur Pengaman Pasar Modal RI: OJK, BEI, KPEI, KSEI, SIPF & Sekuritas *(6 mnt)*
  - *Sumber*: UU No. 4/2023 (P2SK), OJK, KSEI, KPEI, Indonesia SIPF.
- **Lesson 2.2**: Langkah Legal Memulai: SID, SRE, RDN, AKSes KSEI & Anti-Investasi Bodong (Prinsip 2L) *(6 mnt)*
  - *Sumber*: KSEI (Panduan AKSes & SID), OJK & Satgas PASTI.
- **Lesson 2.3**: Membaca Peta Bursa: IHSG, Indeks IDX80/LQ45, Sektor IDX-IC & Kapitalisasi Pasar (*Market Cap*) *(6 mnt)*
  - *Sumber*: Buku Panduan Indeks BEI & Klasifikasi Industri IDX-IC.
- **Lesson 2.4**: Aksi Korporasi Wajib Tahu: Jadwal Dividen (*Cum/Ex Date*), *Stock Split*, *Right Issue* (HMETD), *Buyback* & IPO *(7 mnt)*
  - *Sumber*: POJK terkait HMETD & Buyback, Panduan Aksi Korporasi BEI, KSEI.
- **Misi Praktik Investpedia**: Petakan sektor IDX-IC dan klasifikasi *Market Cap* di **Dashboard IDX80**, lalu tambahkan 3 emiten favorit ke **Watchlist**.

#### Modul 3: Mekanisme Perdagangan BEI & Latihan *Virtual Trading*
*Slug: `mengenal-saham-bei-dan-satuan-lot` (Kompatibel & memperluas modul eksisting)*
- **Lesson 3.1**: Satuan Perdagangan Lot (1 Lot = 100 Lembar) & Kalkulasi Modal Transaksi *(5 mnt)*
  - *Sumber*: Peraturan BEI No. II-A tentang Perdagangan Efek Bersifat Ekuitas.
- **Lesson 3.2**: Membaca *Orderbook* (Bid & Offer/Ask), Fraksi Harga (*Tick Size*), dan Jam Perdagangan BEI *(7 mnt)*
  - *Sumber*: Peraturan BEI No. II-A (Tabel 5 Kelompok Fraksi Harga & Sesi Perdagangan).
- **Lesson 3.3**: Batas *Auto Rejection* (ARA/ARB), Penyelesaian T+2, Biaya & Pajak 0,1%, serta Papan & Notasi Khusus BEI *(7 mnt)*
  - *Sumber*: Peraturan BEI No. II-A, KPEI (Settlement T+2), DJP (PP No. 14/1997 PPh Final penjualan 0,1%), Panduan Papan & Notasi Khusus BEI.
- **Lesson 3.4**: Mengenal Simulasi *Virtual Trading* (*Paper Trading*): Order BUY/SELL Lot Penuh, *No Short Selling*, dan Latihan Tanpa Risiko Uang Nyata *(6 mnt)*
  - *Sumber*: Sekolah Pasar Modal BEI, OJK (*Sikapi Uangmu*), Spesifikasi Virtual Trading Investpedia (`KF-09` hingga `KF-10`).
- **Misi Praktik Investpedia**: Buka **Virtual Trading Simulator** dan eksekusi order beli virtual pertama berbasis lot penuh, lalu lanjutkan ke Modul 4 untuk membedah angka portofolionya.

#### Modul 4: Portofolio Dasar, Psikologi Pemula & Pengenalan Fundamental vs Sentimen
*Slug: `psikologi-dasar-dan-perencanaan-investor`*
- **Lesson 4.1**: Anatomi Portofolio Dasar: Kas vs Nilai Pasar ($V_t$), *Weighted Average Buy Price*, serta *Unrealized* vs *Realized P/L* *(7 mnt - langsung menyambung dari praktik Virtual Trading)*
  - *Sumber*: CFA Institute (Portfolio Accounting Basics), Standar Portofolio Investpedia (`BR-PTF`).
- **Lesson 4.2**: Psikologi Investor Pemula: Investasi vs Trading/Spekulasi, FOMO, *Panic Selling*, *Herd Mentality* & *Loss Aversion* *(6 mnt)*
  - *Sumber*: Benjamin Graham (*The Intelligent Investor*), Daniel Kahneman & Amos Tversky (*Prospect Theory*).
- **Lesson 4.3**: Dua Kacamata Analisis di Investpedia: Pengenalan Analisis Fundamental vs Analisis Sentimen *(6 mnt - jembatan langsung menuju Level 2 Menengah)*
  - *Sumber*: Benjamin Graham, Baker & Wurgler (2007), CFA Level I.
- **Lesson 4.4**: Membaca Sentimen Pasar & Berita Saham (Positif, Netral, Negatif) Secara Rasional *(6 mnt)*
  - *Sumber*: Baker & Wurgler (2007), Prinsip Keterbukaan Informasi BEI.
- **Misi Praktik Investpedia**: Periksa *Weighted Average Buy Price* & *Unrealized P/L* hasil latihan di **Portofolio Virtual**, lalu amati berita & sentimen terbaru di **Market Sentiment**.

---

### LEVEL 2: INVESTASI SAHAM MENENGAH (`INTERMEDIATE`)
*Course Slug: `investasi-saham-menengah` | Target Kognitif: Bloom C2 (Memahami) & C3 (Menerapkan)*

#### Modul 5: Membaca 3 Pilar Laporan Keuangan Emiten (Standar PSAK)
*Slug: `membaca-laporan-keuangan-emiten-psak`*
- **Lesson 5.1**: Mengenal Laporan Keuangan Emiten di Keterbukaan Informasi BEI & Konsep Kuartalan, Tahunan, dan TTM *(6 mnt)*
  - *Sumber*: POJK Penyampaian Laporan Keuangan Berkala, IDX Keterbukaan Informasi.
- **Lesson 5.2**: Bedah Laporan Laba Rugi (*Income Statement*): Pendapatan, Laba Kotor, Laba Usaha, Laba Bersih & EPS *(7 mnt)*
  - *Sumber*: IAI (PSAK 201 Penyajian Laporan Keuangan), CFA Institute Level I.
- **Lesson 5.3**: Bedah Neraca (*Balance Sheet*): Aset Lancar/Tidak Lancar, Liabilitas, Ekuitas, Kas & Nilai Buku (BVPS) *(7 mnt)*
  - *Sumber*: IAI (PSAK 201), CFA Institute Level I.
- **Lesson 5.4**: Bedah Laporan Arus Kas (*Cash Flow*): CFO, CFI, CFF & *Free Cash Flow* (Mengapa Laba ≠ Uang Tunai) *(8 mnt)*
  - *Sumber*: IAI (PSAK 207 Laporan Arus Kas), Aswath Damodaran.
- **Misi Praktik Investpedia**: Buka **Stock Detail** untuk 1 emiten IDX80 (misal `BBCA` atau `TLKM`), buka tab **Laporan Keuangan**, dan periksa tren Pendapatan, Laba Bersih, serta Total Ekuitas selama 4 kuartal/tahunan.

#### Modul 6: Analisis Fundamental Pilar Profitabilitas & Pertumbuhan Kualitas Bisnis
*Slug: `analisis-profitabilitas-roe-dan-npm` (Kompatibel & memperluas modul eksisting)*
- **Lesson 6.1**: Return on Equity (ROE) & Return on Assets (ROA): Mengukur Efisiensi Penciptaan Laba *(7 mnt)*
  - *Sumber*: CFA Institute (Financial Ratio Analysis), Damodaran.
- **Lesson 6.2**: Bedah Margin: *Gross Profit Margin*, *Operating Margin*, dan *Net Profit Margin* (NPM) *(6 mnt)*
  - *Sumber*: CFA Institute, PSAK 201.
- **Lesson 6.3**: Analisis Pertumbuhan (*Growth*): *Revenue Growth*, *Net Income Growth*, dan CAGR Multi-Tahun *(7 mnt)*
  - *Sumber*: CFA Institute (Corporate Finance & Equity Analysis).
- **Lesson 6.4**: Audit Kualitas ROE dengan Kerangka *DuPont* Dasar: Membedakan Laba Sehat vs Efek Utang Tinggi *(7 mnt)*
  - *Sumber*: CFA Institute (*DuPont Decomposition*: Margin × Turnover × Leverage).
- **Misi Praktik Investpedia**: Buka **Stock Comparison** dan bandingkan ROE, ROA, NPM, dan pertumbuhan laba 2 emiten dalam sektor yang sama (misal `BBCA` vs `BBRI`, atau `ICBP` vs `MYOR`).

#### Modul 7: Analisis Fundamental Pilar Solvabilitas, Valuasi (PER/PBV) & Stock Screening
*Slug: `valuasi-per-pbv-dan-solvabilitas-der` (Kompatibel & memperluas modul eksisting; alur Risk-before-Price menyambung langsung dari L6.4 DuPont Leverage)*
- **Lesson 7.1**: Solvabilitas & Likuiditas: Debt to Equity Ratio (DER), *Current Ratio*, dan Pengecualian Sektor Perbankan *(7 mnt)*
  - *Sumber*: CFA Institute (Credit & Solvency Ratios), OJK (Karakteristik Neraca Perbankan / DPK).
- **Lesson 7.2**: Price to Earnings Ratio (PER) & *Earnings Yield*: Memahami Harga Murah vs *Value Trap* *(7 mnt)*
  - *Sumber*: Aswath Damodaran (*Investment Valuation*), Benjamin Graham.
- **Lesson 7.3**: Price to Book Value (PBV) & Matriks PBV vs ROE (Standar Valuasi Sektor Perbankan & Aset) *(7 mnt)*
  - *Sumber*: Aswath Damodaran (*Valuing Financial Service Firms*).
- **Lesson 7.4**: Teknik *Stock Screening* Multi-Indikator, *Peer Comparison* (*Apple-to-Apple*) & Rasio Pelengkap (Dividend Yield, PEG, EV/EBITDA) *(8 mnt)*
  - *Sumber*: CFA Institute (Relative Valuation & Screening), Peter Lynch (PEG), Damodaran (Enterprise Value Multiples).
- **Misi Praktik Investpedia**: Buka **Stock Screener** dan terapkan filter gabungan (`ROE >= 15%`, `PER <= 15x`, `DER <= 1x` non-bank), lalu pilih 2 hingga 3 emiten sejenis untuk diadu pada fitur **Stock Comparison**.

#### Modul 8: Analisis Kualitatif, Analisis Sentimen Berita & Alokasi Portofolio Menengah
*Slug: `analisis-kualitatif-sektor-dan-berita-pasar`*
- **Lesson 8.1**: *Economic Moat* (5 Sumber Keunggulan Kompetitif) & Karakteristik Siklus Sektor IDX-IC *(7 mnt)*
  - *Sumber*: Pat Dorsey (*The Little Book That Builds Wealth*), Michael Porter (*Five Forces*), Klasifikasi Sektor IDX-IC (BEI).
- **Lesson 8.2**: Analisis Sentimen Berita & *Market Breadth* Menengah: Polaritas Berita, Kredibilitas Sumber, *Recency Decay*, *Advancing vs Declining*, dan *Top Movers* *(8 mnt)*
  - *Sumber*: Loughran & McDonald (2011, Financial Text Sentiment), Baker & Wurgler (2007), Metodologi Sentimen Pasar Investpedia.
- **Lesson 8.3**: Memadukan Analisis Fundamental dengan Sentimen Berita: Membedakan *Noise* Harian dari Katalis Fundamental Material *(7 mnt)*
  - *Sumber*: POJK Keterbukaan Informasi Material, CFA Behavioral & Event-Driven Analysis.
- **Lesson 8.4**: Pengelolaan Portofolio Menengah: Alokasi Aset & Bobot Sektor vs Kas Bebas, Risiko Konsentrasi, dan Evaluasi Riwayat Transaksi *(7 mnt)*
  - *Sumber*: CFA Institute (Portfolio Construction Basics), OJK (Diversifikasi Investor Ritel).
- **Misi Praktik Investpedia**: Buka **Stock Detail** satu emiten untuk membaca panel **Berita & Sentimen**, uji relevansinya lewat **AI Financial Assistant**, lalu periksa grafik **Alokasi Sektor & Aset** di halaman **Portofolio** Anda.

---

### LEVEL 3: INVESTASI SAHAM MAHIR (`ADVANCED`)
*Course Slug: `investasi-saham-mahir` | Target Kognitif: Bloom C3 (Menerapkan) & C4 (Menganalisis)*

#### Modul 9: Manajemen Risiko, Diversifikasi & *Portfolio Health Score* (PHS)
*Slug: `manajemen-risiko-portofolio-dan-strategi-dca` (Kompatibel & memperluas modul eksisting)*
- **Lesson 9.1**: Risiko Sistematis vs Tidak Sistematis & Prinsip Diversifikasi Lintas Sektor yang Efektif *(7 mnt)*
  - *Sumber*: Harry Markowitz (*Portfolio Selection*, 1952), CFA Portfolio Management.
- **Lesson 9.2**: Mengukur Kinerja & Risiko Portofolio Secara Matematis: ROI ($V_t$ vs $V_0$), Imbal Hasil Periodik ($r_t$), Volatilitas / Simpangan Baku Sampel ($s$), dan *Max Drawdown* *(8 mnt)*
  - *Sumber*: CFA Institute (Portfolio Risk & Return), Statistik Keuangan Dasar (Rumus 2.1, 2.2, dan 2.3).
- **Lesson 9.3**: Metodologi Indeks Komposit *Portfolio Health Score* (PHS): Normalisasi Arah Positif vs Terbalik, Pembobotan Risiko-Imbal Hasil, Zona Kesehatan & Syarat Kecukupan Data ($n \ge 2$) *(8 mnt)*
  - *Sumber*: OECD & European Commission JRC (*Handbook on Constructing Composite Indicators*), Desain Evaluasi Risiko PHS (`KF-13` & `KF-14`).
- **Lesson 9.4**: *Position Sizing*, Batas Konsentrasi Emiten/Sektor, dan Disiplin *Rebalancing* Portofolio *(7 mnt)*
  - *Sumber*: CFA Institute (Asset Allocation & Rebalancing).
- **Misi Praktik Investpedia**: Bangun portofolio simulasi lintas minimal 3 sektor di **Virtual Trading**, pantau snapshot harian, dan evaluasi nilai ROI, Volatilitas ($s$), serta skor komposit pada halaman **Portfolio Health Score (PHS)**.

#### Modul 10: Strategi Investasi Jangka Panjang & Simulasi Historis (*Backtesting* & DCA)
*Slug: `strategi-investasi-jangka-panjang-dan-dca`*
- **Lesson 10.1**: Simulasi Investasi Historis (*Historical Backtesting* Mode *Lump Sum*): Cara Kerja Uji Data Historis, Pengelolaan Sisa Kas Lot, Isolasi Skenario & Bahaya Bias *Hindsight* *(7 mnt)*
  - *Sumber*: CFA Institute (Backtesting & Historical Simulation Pitfalls), OJK (Prinsip *Past Performance Is Not Indicative of Future Results*).
- **Lesson 10.2**: Simulasi *Dollar-Cost Averaging* (DCA) Mode Lot Realistis & *Cash Rollover*: Algoritma Lot Bulat vs Fraksional serta Perbandingan Empiris DCA vs *Lump Sum* *(8 mnt)*
  - *Sumber*: Benjamin Graham (*The Intelligent Investor*), Peraturan Satuan Lot BEI No. II-A, Spesifikasi DCA Investpedia (`BR-DCA-001` hingga `BR-DCA-005`).
- **Lesson 10.3**: *Value Investing* & Prinsip *Margin of Safety*: Membeli Bisnis Berkualitas di Bawah Nilai Intrinsik *(8 mnt)*
  - *Sumber*: Benjamin Graham & David Dodd (*Security Analysis*), Seth Klarman (*Margin of Safety*).
- **Lesson 10.4**: *Growth Investing* vs *Dividend Investing*: Menyelaraskan Strategi dengan Tujuan & Profil Risiko *(7 mnt)*
  - *Sumber*: Philip Fisher (*Common Stocks and Uncommon Profits*), CFA Equity Strategies.
- **Misi Praktik Investpedia**: Jalankan **Simulasi Historis (*Lump Sum*)** dan **DCA Simulator (Mode Lot Realistis)** pada emiten IDX80 yang sama selama periode 12 hingga 24 bulan, lalu bandingkan harga beli rata-rata, total lot, sisa kas *rollover*, dan kurva nilai portofolio keduanya.

#### Modul 11: Analisis Sentimen Tingkat Lanjut, Ekonomi Makro & Rotasi Sektor
*Slug: `ekonomi-makro-dan-siklus-pasar-indonesia`*
- **Lesson 11.1**: Kebijakan Moneter (BI-Rate & Suku Bunga The Fed), Inflasi & Transmisinya ke Sektor Saham IDX *(7 mnt)*
  - *Sumber*: Bank Indonesia (Kerangka Kebijakan Moneter), BPS, CFA Macroeconomics.
- **Lesson 11.2**: Bursa Global (S&P 500, Dow Jones, Nasdaq, Nikkei, Hang Seng, STI), Kurs USD/IDR & Harga Komoditas Strategis (Minyak, Emas, Batu Bara, Nikel, CPO) *(8 mnt)*
  - *Sumber*: Bank Indonesia, Analisis Korelasi Komoditas & Sektor Ekspor IDX.
- **Lesson 11.3**: Bedah Indeks Komposit *Fear & Greed* Pasar & Rotasi Sektor Multi-Horizon: 5 Indikator Pembentuk (Momentum, *Breadth*, Sentimen Berita 7H, Volatilitas, Global/Komoditas), Pembacaan Kontrarian & Batas Anti-*Market Timing* *(8 mnt)*
  - *Sumber*: Howard Marks (*Mastering the Market Cycle*), OECD/JRC Composite Indicators, Baker & Wurgler (2007), Metodologi *Fear & Greed IDX80* Investpedia.
- **Lesson 11.4**: Sintesis Makro, Sentimen Pasar & Valuasi Fundamental dalam Keputusan Alokasi Aset *(7 mnt)*
  - *Sumber*: CFA Institute (Top-Down vs Bottom-Up Investing).
- **Misi Praktik Investpedia**: Buka **Market Sentiment** di Investpedia, bedah 5 skor komponen *Fear & Greed IDX80*, cek indeks global dan komoditas, amati **Rotasi Sektor**, lalu jalankan **AI Macro Assistant** untuk membandingkan interpretasi Anda.

#### Modul 12: *Behavioral Finance* & Kerangka Keputusan Investasi (*Investment Thesis*)
*Slug: `behavioral-finance-dan-investment-thesis`*
- **Lesson 12.1**: Bias Kognitif Tingkat Lanjut: *Anchoring*, *Confirmation Bias*, *Sunk Cost Fallacy*, dan *Disposition Effect* *(7 mnt)*
  - *Sumber*: Daniel Kahneman (*Thinking, Fast and Slow*), CFA Behavioral Finance.
- **Lesson 12.2**: Menyusun *Investment Thesis*, Deteksi *Accounting Red Flags* & *Pre-Buy Checklist* Terukur *(8 mnt)*
  - *Sumber*: CFA Equity Research Process, Howard Schilit (*Financial Shenanigans* - konsep deteksi kualitas laba).
- **Lesson 12.3**: Disiplin Menahan (*Hold*) vs Menjual (*Sell Discipline*): Membedakan Tesis Rusak vs Fluktuasi Pasar Normal *(7 mnt)*
  - *Sumber*: Philip Fisher, Benjamin Graham, Peter Lynch.
- **Lesson 12.4**: Studi Kasus Komprehensif End-to-End: Dari *Screening* Fundamental & Sentimen IDX80, Simulasi DCA/Historis, hingga Audit *Portfolio Health Score* *(10 mnt)*
  - *Sumber*: Sintesis seluruh kerangka Tier 1 & Tier 2 menggunakan data primer IDX80.
- **Misi Praktik Investpedia**: Pilih 1 emiten IDX80 lewat **Screener**, cek fundamental & sentimennya di **Stock Detail + AI Financial Assistant**, uji skenario akumulasinya di **DCA Simulator**, tuliskan *Investment Thesis* 5 poin di **Catatan Belajar**, lalu eksekusi di **Virtual Trading** dan evaluasi dampaknya di **Portfolio Health Score**.

---

## 6. Desain Pengalaman Belajar Ala Platform EdTech Kredibel (UX & Produk)

Bagian ini merinci bagaimana Investpedia menyajikan seluruh materi di atas agar terasa setara dengan platform EdTech besar (seperti Ruangguru atau Khan Academy) dalam hal kejelasan jalur, rasa percaya, dan interaksi, **sambil tetap mempertahankan identitas visual editorial-finansial Investpedia** (tidak meniru warna/gaya visual produk lain secara mentah).

### 6.1 Peta Perjalanan Pengguna (*End-to-End Learner Journey*)

```mermaid
flowchart LR
    A["1. Masuk /learn\n(Landing atau Workspace)"] --> B{"Pengguna Baru?\n(Opsional)"}
    B -->|"Ya"| C["Diagnostic Check\n5 Soal Pemetaan\n(Pemula/Menengah/Mahir)"]
    B -->|"Tidak / Lewati"| D["Learning Roadmap\n3 Level • 12 Modul • 48 Lessons"]
    C --> D
    D --> E["Ruang Baca Lesson\n• Trust Strip & Basis Regulasi\n• 7-Stage Structured Blocks\n• Cek Pemahaman In-Lesson\n• AI Tutor & Study Notes"]
    E --> F["Kuis Evaluasi Modul\n• Skor Deterministik A-D\n• Pembahasan Resmi\n• Evaluasi Formatif LLM (KF-17)\n• Tautan Ulang Lesson Lemah"]
    F --> G["Misi Praktik Investpedia\n(Screener / Stock Detail / Market Sentiment /\nVirtual Trading / Historical & DCA / PHS)"]
    G -->|"Lulus >= Threshold"| H["Buka Modul Berikutnya\n& Update Mastery Progress"]
```

### 6.2 Peningkatan Spesifik pada Komponen Frontend Eksisting

| Area UX | Komponen Aktual | Peningkatan EdTech yang Direkomendasikan | Alasan Pedagogis & Kepercayaan |
|---|---|---|---|
| **Pemetaan Awal (Onboarding)** | `LearningWorkspaceView.jsx` | Tambahkan kartu opsional **"Cek Level Pemahaman (2 Menit)"** berisi 5 soal diagnostik lintas level. Hasilnya menyarankan titik mulai ideal (Pemula / Menengah / Mahir) tanpa memaksa mengunci akses baca. | Menghindari kebosanan pengguna berpengalaman dan mencegah pemula langsung melompat ke materi yang terlalu berat. |
| **Katalog & Peta Modul** | `LearningRoadmapView.jsx` | Tampilkan jumlah *micro-lessons*, estimasi waktu total, prasyarat, label kompetensi Bloom, dan indikator status 3 lapis per modul: **Baca Materi**, **Kuis Lulus**, dan **Misi Praktik**. | Memberi kejelasan progres seperti *learning path* Ruangguru/Coursera sehingga pengguna tahu persis di mana posisinya. |
| **Header Kepercayaan Materi** | `LearningLessonReader.jsx` | Tambahkan **Editorial Trust Strip** ringkas di bawah judul: `v1.x`, `Terakhir Diverifikasi: [Tanggal]`, `Basis: [BEI II-A / OJK / CFA]`, dan badge `Edukasi Non-Rekomendasi`. | Secara visual menjawab pertanyaan pengguna: *"Apakah materi ini masih relevan dan akurat?"* |
| **Navigasi Dalam Materi** | `LearningLessonReader.jsx` & `LearningSidebar.jsx` | Tambahkan **Mini Table of Contents** otomatis dari blok `heading` H2 + **Reading Progress Bar** tipis di atas *sticky topbar*. | Membantu *scannability* materi panjang dan memberi umpan balik visual kemajuan baca. |
| **Cek Pemahaman Tengah Materi** | `StructuredLessonRenderer.jsx` | Optimalkan blok `interactive_quiz` yang sudah ada agar hadir di setiap *micro-lesson* (1 hingga 2 butir) dengan indikator visual *"Cek Pemahaman"* dan opsi coba lagi. | Mengaktifkan *active recall* selama membaca, bukan hanya di akhir modul. |
| **Kotak Referensi Bertingkat** | `LearningLessonReader.jsx` | Upgrade seksi `Referensi` menjadi kartu terstruktur yang menampilkan **Tier Otoritas** (`Regulator RI`, `Standar Profesi`, `Data Primer`), nama penerbit, kode regulasi/tahun, catatan cakupan, dan tautan aman. | Bukti nyata bahwa materi bukan karangan bebas, melainkan merujuk sumber otoritatif yang dapat dicek langsung oleh pengguna. |
| **Kartu Misi Praktik (*Learn-by-Doing*)** | `StructuredLessonRenderer.jsx` (blok baru `practice_mission` atau varian `related`) | Di akhir lesson terakhir tiap modul, tampilkan kartu aksi terpandu dengan daftar langkah praktik (2-3 checklist) dan tombol langsung menuju fitur Investpedia terkait (`/screener`, `/stock/BBCA`, `/virtual-trading`, `/dca-simulator`). | Menyatukan teori edukasi dan aplikasi pasar modal nyata dalam satu alur tanpa putus. |
| **AI Tutor Terpandu per Lesson** | `AiTutorDrawer.jsx` | Sediakan 3 *quick-prompt chips* kontekstual sesuai lesson aktif (misal: *"Beri analogi sederhana untuk materi ini"*, *"Contoh penerapannya di saham BBCA"*, *"Beri saya 1 soal latihan tambahan"*). | Menjadikan AI Tutor terasa seperti mentor pribadi layaknya fitur tanya-tutor EdTech, namun tetap terikat pada sumber resmi kurikulum. |
| **Umpan Balik Kuis -> Remediation** | `AiFeedbackNarrativeCard.jsx` & `QuizResultCard.jsx` | Pada bagian *"Konsep yang Perlu Ditinjau Ulang"* dari hasil LLM (`KF-17`), tautkan langsung ke **slug micro-lesson spesifik** yang membahas indikator konsep tersebut. | Memperpendek jarak dari "tahu salah di mana" menjadi "langsung belajar ulang bagian yang tepat". |

---

## 7. Keselarasan Skema Data, Kontrak Blok & Tata Kelola Editorial (*CMS Governance*)

### 7.1 Prinsip Zero-Disruption terhadap `schema.prisma`

Kabar baiknya: **90% struktur database sudah ada di `backend/prisma/schema.prisma`**. Kita tidak perlu merombak tabel dari nol. Strategi terbaik adalah memaksimalkan struktur JSON tervalidasi yang sudah ada terlebih dahulu, lalu menambahkan kolom audit editorial secara **aditif** saat dibutuhkan.

#### A. Upgrade Kontrak JSON `references` (Langsung Kompatibel tanpa Migrasi DB)

Saat ini `LearningLesson.references` bertipe `Json @default("[]")` dengan objek sederhana `{ title, url, source }`. Upgrade kontraknya secara *backward-compatible* (kode lama tetap terbaca, data baru jauh lebih kaya):

```json
[
  {
    "id": "ref-bei-iia",
    "title": "Peraturan Nomor II-A tentang Perdagangan Efek Bersifat Ekuitas",
    "source": "PT Bursa Efek Indonesia (BEI)",
    "authorityTier": "TIER_1_REGULATOR",
    "documentCode": "SK Direksi BEI Kep-00061/BEI/07-2023 (dan pembaruan terkait)",
    "publishedYear": 2023,
    "url": "https://www.idx.co.id/id/peraturan/peraturan-bei",
    "verifiedAt": "2026-12-29",
    "scopeNote": "Rujukan resmi satuan perdagangan 1 lot = 100 lembar, fraksi harga (tick size), dan jam perdagangan."
  },
  {
    "id": "ref-cfa-fsa",
    "title": "Financial Statement Analysis & Equity Valuation",
    "source": "CFA Institute Curriculum",
    "authorityTier": "TIER_2_ACADEMIC",
    "documentCode": "CFA Level I & II",
    "publishedYear": 2025,
    "url": "https://www.cfainstitute.org",
    "verifiedAt": "2026-12-29",
    "scopeNote": "Standar formula rasio profitabilitas (ROE, ROA, NPM) dan dekomposisi DuPont."
  }
]
```

#### B. Usulan 2 Tipe Blok Baru pada `structuredContentEngine.js` (Fase 2/3)

Di luar 16 tipe blok yang sudah ada, hanya ada **2 tipe blok tambahan** yang benar-benar memberikan nilai tambah unik bagi platform edukasi pasar modal:

1. **`practice_mission`** *(Misi Praktik Investpedia)*:
   - Field: `title`, `objective`, `checklist` (array 2-3 langkah konkret), `targetTab` (`screener` | `stock-detail` | `comparison` | `virtual-trading` | `dca` | `market`), `targetSymbol` (opsional, misal `"BBCA"`), `ctaLabel`.
   - Manfaat: Menyambungkan langsung teori ke praktik pada alat Investpedia secara terstruktur dan tervalidasi (bukan tautan manual sembarangan).
2. **`myth_vs_fact`** *(Kartu Perbandingan Mitos vs Fakta)*:
   - Field: `title`, `items: [{ myth, fact, sourceLabel }]`.
   - Manfaat: Pola pedagogi paling efektif untuk meluruskan kesalahpahaman umum pasar saham Indonesia secara visual yang mudah dipindai (*scannable*).

#### C. Perluasan Kolom Aditif Opsional pada `schema.prisma` (Fase 3)

Jika ingin mendukung dashboard audit editorial admin dan pelaporan akurasi secara terindeks di PostgreSQL:

- Pada `LearningLesson`:
  - `lastVerifiedAt DateTime? @map("last_verified_at") @db.Timestamptz(6)`
  - `reviewedByName String? @map("reviewed_by_name") @db.VarChar(100)`
  - `regulatoryBasis String? @map("regulatory_basis") @db.VarChar(200)` *(ringkasan teks untuk badge header, misal `"BEI II-A • OJK • PSAK 201"`)*
- Pada `QuizQuestion`:
  - `bloomLevel String @default("C2") @map("bloom_level") @db.VarChar(10)` (`C1`, `C2`, `C3`, `C4`)
  - `relatedLessonSlug String? @map("related_lesson_slug") @db.VarChar(200)` *(memungkinkan tautan remediation otomatis ke micro-lesson yang tepat saat pengguna menjawab salah)*

### 7.2 Editorial Quality Gate (SOP Kurasi Admin Sebelum `PUBLISHED`)

Untuk menjaga kualitas dan kepercayaan pengguna ketika administrator menambahkan atau mengedit materi melalui `LearningContentStudio.jsx`, terapkan **Daftar Periksa Pra-Publikasi (*Pre-Publish Quality Gate*)** pada `validateLessonForPublication()` di `structuredContentEngine.js`:

| No | Kriteria Kualitas Editorial | Tingkat Aturan | Pemeriksaan Otomatis / Manual |
|---|---|---|---|
| 1 | **Tujuan Pembelajaran Terukur** | Wajib (Hard Gate) | Minimal 2 item pada `learningObjectives`. |
| 2 | **Otoritas Sumber Terverifikasi** | Wajib (Hard Gate) | Minimal 1 entri `references` dengan URL HTTPS valid dan `source` terisi (disarankan minimal 1 `TIER_1_REGULATOR` atau `TIER_2_ACADEMIC`). |
| 3 | **Struktur Pedagogis Memadai** | Wajib (Hard Gate) | Minimal memiliki blok `heading`, `paragraph`, dan minimal 1 blok penguat pemahaman (`formula`, `table`, `steps`, atau `callout`). |
| 4 | **Active Recall di Dalam Materi** | Rekomendasi Kuat (Warning) | Minimal 1 blok `interactive_quiz` per lesson untuk uji pemahaman mandiri. |
| 5 | **Kepatuhan Anti-Financial Advice** | Wajib (Hard Gate) | Pemindaian otomatis menolak kalimat ajakan beli/jual saham tertentu, jaminan keuntungan pasti, atau target harga spekulatif. |
| 6 | **Jejak Revisi & Tanggal Verifikasi** | Wajib (Hard Gate) | Setiap pembaruan materi `PUBLISHED` wajib mengisi `changeSummary` (tersimpan di `LearningLessonRevision`) dan memperbarui `verifiedAt`. |

### 7.3 Kebijakan Kesegaran Konten (*Content Freshness & Audit Cycle*)

Aturan pasar modal Indonesia bersifat dinamis. Untuk mencegah materi menjadi usang dan menggerus kepercayaan pengguna:

- **Materi Konseptual / Teori (Tier 2: Formula rasio, akuntansi dasar, MPT, psikologi)**: Audit tahunan (setiap 12 bulan).
- **Materi Regulasi & Mekanisme Bursa (Tier 1: ARA/ARB, Fraksi Harga, Jam Bursa, Pajak, Notasi Khusus, POJK)**: Audit setiap **6 bulan** atau **segera (maks. 14 hari)** setiap kali BEI/OJK/DJP menerbitkan surat keputusan perubahan aturan.
- **Materi Contoh Data Emiten (Tier 3)**: Wajib mencantumkan label eksplisit periode data (misal *"Berdasarkan Laporan Keuangan Tahunan FY2024"* atau *"Ilustrasi Numerik Edukatif"*), sehingga tidak pernah terasa salah meskipun harga pasar harian berubah.

---

## 8. Standar Penulisan Bank Soal Kuis Evaluasi (Berbasis Taksonomi Bloom)

Agar kuis di akhir modul benar-benar menguji pemahaman (bukan jebakan hafalan semata) dan bersinergi optimal dengan **Evaluasi Pemahaman LLM (`KF-17`)**, setiap modul memiliki **4 hingga 6 butir soal** dengan komposisi seimbang:

| Level Modul | Proporsi Kognitif Bloom | Karakteristik Soal yang Diterapkan |
|---|---|---|
| **Pemula (`BEGINNER`)** | 40% C1 (Mengingat) + 60% C2 (Memahami) | Pengenalan istilah & peran lembaga (OJK/BEI/KSEI), simulasi hitung modal lot sederhana, pemetaan jadwal cum/ex date dividen, dan skenario perilaku FOMO. |
| **Menengah (`INTERMEDIATE`)** | 30% C2 (Memahami) + 70% C3 (Menerapkan) | Studi kasus numerik pendek (hitung ROE, NPM, PER, PBV, DER dari ringkasan data 2 emiten), identifikasi anomali laba vs arus kas, dan pengecualian DER sektor perbankan. |
| **Mahir (`ADVANCED`)** | 30% C3 (Menerapkan) + 70% C4 (Menganalisis) | Analisis studi kasus portofolio (risiko konsentrasi sektor, dampak *cash rollover* DCA saat harga turun, analisis *margin of safety*, dampak kenaikan suku bunga ke sektor tertentu, serta deteksi bias kognitif). |

**Aturan Wajib Tiap Butir Soal (`QuizQuestion`)**:
1. Setiap soal wajib memetakan `indicatorConcept` yang spesifik dan seragam (misal `"Interpretasi DER pada Sektor Perbankan"`, bukan label generik `"Valuasi"`).
2. `explanationText` wajib menjelaskan **mengapa kunci jawaban benar** sekaligus **mengapa pengecoh utama salah**, serta menyebut rumus atau dasar regulasinya.
3. Kunci jawaban tetap dinilai 100% deterministik oleh backend; LLM hanya menyusun analisis kualitatif capaian indikator dan merekomendasikan micro-lesson yang perlu dibaca ulang.

---

## 9. Peta Jalan Implementasi Bertahap (*Phased Rollout Plan*)

Agar eksekusi rapi, terukur, dan tidak merusak fitur yang sudah berjalan di produksi/pengembangan:

### Fase 1: Fondasi Kredibilitas & Upgrade 5 Modul Eksisting (*Zero Breaking Changes*)
- [ ] Perluas struktur `references` pada `structuredContentEngine.js` dan `LearningLessonReader.jsx` agar mendukung metadata `authorityTier`, `documentCode`, `publishedYear`, `verifiedAt`, dan `scopeNote` (tetap *backward-compatible* dengan format lama).
- [ ] Tambahkan **Editorial Trust Strip** (versi, tanggal verifikasi, basis regulasi, badge edukasi non-rekomendasi) serta **Mini Table of Contents** & *reading progress bar* di `LearningLessonReader.jsx`.
- [ ] Restrukturisasi 5 modul eksisting di `masterData.js` / `cmsLearningService.js` agar menerapkan **Anatomi 7 Tahap** lengkap dengan *micro-lessons*, sumber Tier 1/2 yang spesifik, mitos vs fakta, dan blok `interactive_quiz`.
- [ ] **Verifikasi**: `npm test --prefix backend`, `npm run lint --prefix frontend`, `npm run build --prefix frontend`.

### Fase 2: Ekspansi Kurikulum Penuh (12 Modul, 48 Micro-Lessons) & Misi Praktik
- [ ] Susun dan kurasi seluruh konten 7 modul baru serta perluas 5 modul eksisting (total 12 modul, 48 *micro-lessons* mencakup Fundamental, Sentimen, seluruh fitur Simulasi, dan Portofolio/PHS) lengkap dengan sitasi resmi OJK, BEI, KSEI, KPEI, SIPF, PSAK, DJP, CFA, Damodaran, Graham, Markowitz, Kahneman, Baker-Wurgler, Loughran-McDonald, Howard Marks, dan OECD/JRC.
- [ ] Susun bank soal evaluasi (total 60 hingga 72 soal terpetakan ke Bloom C1-C4 dan `indicatorConcept`).
- [ ] Tambahkan dukungan blok `practice_mission` dan `myth_vs_fact` pada `structuredContentEngine.js` dan `StructuredLessonRenderer.jsx` agar setiap modul terhubung langsung ke fitur Screener, Stock Detail, Comparison, Market Sentiment, Virtual Trading, Historical Simulator, DCA Simulator, dan Portfolio Health Score.
- [ ] Buat skrip seeding kurikulum idempoten yang aman (tidak menimpa kustomisasi admin yang sudah diedit).
- [ ] **Verifikasi**: Validasi semua slug, render blok, sanitasi URL/XSS, dan uji *end-to-end* progres belajar + kuis.

### Fase 3: Peningkatan UX EdTech & Tata Kelola Editorial CMS
- [ ] Tambahkan fitur opsional **Diagnostic Placement Check (5 soal)** di `LearningWorkspaceView.jsx` untuk merekomendasikan level mulai bagi pengguna baru.
- [ ] Tambahkan tautan *remediation* langsung dari hasil Evaluasi LLM Kuis (`AiFeedbackNarrativeCard.jsx`) menuju *micro-lesson* spesifik yang membahas konsep yang masih lemah.
- [ ] Tambahkan *quick-prompt chips* kontekstual di `AiTutorDrawer.jsx` sesuai lesson aktif.
- [ ] Tambahkan kolom aditif editorial (`lastVerifiedAt`, `reviewedByName`, `regulatoryBasis`, `bloomLevel`, `relatedLessonSlug`) via migrasi Prisma aditif dan aktifkan **Pre-Publish Editorial Quality Gate** di `LearningContentStudio.jsx`.
- [ ] **Verifikasi**: `npx --prefix backend prisma validate`, migrasi lokal, `npm run lint --prefix frontend`, `npm run build --prefix frontend`.

### Fase 4: Sinkronisasi RAG AI Tutor & Audit Kualitas Konten
- [ ] Pastikan seluruh 48 *micro-lessons* menghasilkan `plainTextContent` dan `contentChunks` terindeks agar `aiTutorService.js` selalu menjawab berbasis materi resmi terbaru lengkap dengan sitasi lesson.
- [ ] Sinkronkan dokumentasi `context/05-modules/investment-learning.md` dan `context/03-management/decisions.md` (ADR standar kurikulum & otoritas sumber).

---

## 10. Keputusan Terkunci & Status Eksekusi

Keputusan ruang lingkup yang telah disepakati bersama pengguna untuk implementasi bertahap:

1. **Prioritas Eksekusi Konten (TERKUNCI & SELESAI LEVEL 1)**: Mulai bertahap dari **Level 1 Pemula (4 Modul, 16 Micro-Lessons, 20 Soal Kuis)** melalui modul data terpisah (`backend/prisma/curriculumData/level1*.js`) dan layanan sinkronisasi idempoten (`backend/src/services/curriculumSeedService.js`) sebelum melangkah ke Level 2 Menengah dan Level 3 Mahir.
2. **Akses Pengguna Tamu (*Guest*) vs Login (TERKUNCI & TERIMPLEMENTASI)**: Lesson pertama di setiap tingkat (`BEGINNER`, `INTERMEDIATE`, `ADVANCED`) dibuka sebagai **Pratinjau Gratis tanpa login** (`isFreePreview: true`), sementara lesson ke-2 dan seterusnya tetap dilindungi autentikasi (`401 AUTH_REQUIRED_LESSON`).
3. **Skema Migrasi DB Fase 1 (TERKUNCI & TERIMPLEMENTASI)**: Mengikuti pendekatan **zero-migration JSON-first** pada Fase 1 dengan memanfaatkan `contentBlocks.meta` (`verifiedAt`, `reviewedBy`, `regulatoryBasis`, `bloomLevel`) serta format `references` terstruktur (`authorityTier`, `documentCode`, `publishedYear`, `verifiedAt`, `scopeNote`), dan menambahkan 2 tipe blok baru (`myth_vs_fact`, `practice_mission`). Migrasi Prisma aditif hanya ditambahkan pada Fase 3 apabila diperlukan indexing SQL khusus di dashboard audit admin.
