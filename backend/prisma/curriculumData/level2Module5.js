import {
  OFFICIAL_REFS,
  REVIEWED_BY_LABEL,
  VERIFIED_AT_DATE,
  cleanOfficialRefs,
} from "./level1References.js";

/**
 * LEVEL 2 (MENENGAH) - MODUL 5 (Urutan 1 Level Menengah):
 * Membaca 3 Pilar Laporan Keuangan Emiten (Standar PSAK)
 * 4 Micro-Lessons + 5 Kuis Evaluasi Bloom C2-C3
 */
export const LEVEL2_MODULE_5 = {
  slug: "membaca-laporan-keuangan-emiten-psak",
  title: "Membaca 3 Pilar Laporan Keuangan Emiten (Standar PSAK)",
  submoduleTitle: "Laporan Keuangan Emiten (PSAK)",
  level: "INTERMEDIATE",
  orderIndex: 1,
  estimatedMinutes: 28,
  isPublished: true,
  summary:
    "Fondasi wajib sebelum menghitung rasio fundamental: memahami kewajiban pelaporan berkala emiten BEI (kuartalan, tahunan, dan TTM) serta cara membedah Laporan Laba Rugi (EPS), Neraca (BVPS), dan Laporan Arus Kas (CFO & Free Cash Flow) sesuai standar PSAK Indonesia.",
  learningObjectives: [
    "Membedakan laporan keuangan kuartalan (Q1-Q3), tahunan auditan (FY), serta konsep Trailing Twelve Months (TTM)",
    "Membedah struktur Laporan Laba Rugi PSAK 201 dari Pendapatan hingga Laba Bersih dan Laba per Saham (EPS)",
    "Membaca Neraca PSAK 201 (Aset = Liabilitas + Ekuitas) dan menghitung Nilai Buku per Saham (BVPS)",
    "Mengevaluasi kualitas laba melalui Laporan Arus Kas PSAK 207 (CFO, CFI, CFF) dan Free Cash Flow (FCF)",
  ],
  keywords: [
    "Laporan Keuangan",
    "PSAK 201",
    "PSAK 207",
    "TTM",
    "Laba Rugi",
    "EPS",
    "Neraca",
    "BVPS",
    "Arus Kas",
    "Free Cash Flow",
  ],
  references: cleanOfficialRefs([
    OFFICIAL_REFS.POJK_LAPKEU_BERKALA,
    OFFICIAL_REFS.IAI_PSAK_201,
    OFFICIAL_REFS.IAI_PSAK_207,
    OFFICIAL_REFS.CFA_FSA_EQUITY,
  ]),
  lessons: [
    {
      slug: "laporan-keuangan-emiten-bei-kuartalan-tahunan-ttm",
      title: "Laporan Keuangan Emiten di BEI: Kuartalan, Tahunan Auditan & Konsep TTM",
      submoduleTitle: "Keterbukaan Laporan Keuangan",
      orderIndex: 1,
      estimatedDuration: 6,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Memahami mengapa setiap emiten terbuka wajib menerbitkan laporan keuangan berkala sesuai POJK No. 14/2022, perbedaan periode Q1-Q3 vs FY auditan, serta cara kerja angka Trailing Twelve Months (TTM) di halaman analisis Investpedia.",
      learningObjectives: [
        "Menjelaskan jadwal dan kewajiban penyampaian laporan keuangan berkala emiten BEI berdasarkan POJK No. 14/2022",
        "Membedakan perbandingan YoY (Year-on-Year) vs QoQ (Quarter-on-Quarter) serta status Unaudited vs Audited",
        "Menghitung angka kinerja 12 bulan terakhir (TTM) agar rasio fundamental tetap akurat di tengah tahun",
      ],
      keywords: [
        "POJK 14/2022",
        "Laporan Keuangan Berkala",
        "Kuartalan",
        "Audited",
        "TTM",
        "YoY",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.POJK_LAPKEU_BERKALA,
        OFFICIAL_REFS.IAI_PSAK_201,
        OFFICIAL_REFS.CFA_FSA_EQUITY,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "POJK No. 14/POJK.04/2022 • PSAK 201",
          bloomLevel: "C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l51-hook",
            type: "callout",
            variant: "info",
            title: "Rapor Resmi Bisnis yang Wajib Dibuka ke Publik",
            content:
              "Di Level Pemula Anda sudah mengenal bahwa membeli saham berarti membeli kepemilikan bisnis. Di Level Menengah ini, kita mulai memeriksa 'rapor kesehatan' bisnis tersebut secara objektif melalui Laporan Keuangan resmi yang disampaikan ke BEI dan OJK.",
          },
          {
            id: "l51-h1",
            type: "heading",
            level: 2,
            content: "1. Jadwal Resmi Pelaporan Emiten BEI (POJK No. 14/2022)",
          },
          {
            id: "l51-p1",
            type: "paragraph",
            content:
              "Berdasarkan **POJK No. 14/POJK.04/2022**, setiap perusahaan tercatat (Tbk) di Bursa Efek Indonesia wajib melaporkan laporan keuangan berkala secara transparan melalui situs Keterbukaan Informasi BEI. Emiten yang terlambat menyampaikan laporan dapat dikenai sanksi peringatan, denda, hingga **Notasi Khusus (L)** atau suspensi perdagangan.",
          },
          {
            id: "l51-table",
            type: "table",
            hasHeader: true,
            caption: "Periode Laporan Keuangan Emiten Indonesia & Status Audit",
            sourceLabel: "POJK No. 14/POJK.04/2022",
            headers: ["Periode", "Cakupan Bulan", "Status Umum", "Batas Penyampaian (Tanpa Audit/Audit)"],
            rows: [
              ["Kuartal I (Q1 / 3M)", "Januari - Maret", "Umumnya Unaudited", "Akhir bulan ke-1 setelah periode (akhir April)"],
              ["Tengah Tahunan (Q2 / 6M)", "Januari - Juni", "Unaudited / Limited Review", "Akhir bulan ke-1 (akhir Juli) jika tanpa audit; bulan ke-2 jika review terbatas"],
              ["Kuartal III (Q3 / 9M)", "Januari - September", "Umumnya Unaudited", "Akhir bulan ke-1 setelah periode (akhir Oktober)"],
              ["Tahunan (FY / 12M)", "Januari - Desember", "Wajib Audited (KAP terdaftar OJK)", "Akhir bulan ke-3 setelah akhir tahun buku (akhir Maret tahun berikutnya)"],
            ],
          },
          {
            id: "l51-h2",
            type: "heading",
            level: 2,
            content: "2. Mengapa Investor Wajib Paham YoY, QoQ, dan TTM?",
          },
          {
            id: "l51-list",
            type: "list",
            ordered: false,
            items: [
              "**YoY (Year-on-Year)**: Membandingkan periode yang sama lintas tahun (misal Q2 2025 vs Q2 2024). Paling adil untuk bisnis musiman seperti ritel Lebaran atau agribisnis.",
              "**QoQ (Quarter-on-Quarter)**: Membandingkan kuartal berjalan terhadap kuartal tepat sebelumnya (misal Q2 vs Q1) untuk menangkap momentum jangka pendek.",
              "**TTM (Trailing Twelve Months)**: Akumulasi kinerja **4 kuartal terakhir (12 bulan berjalan)** agar rasio tahunan seperti ROE dan PER tetap mutakhir meski tahun buku berjalan belum selesai.",
            ],
          },
          {
            id: "l51-formula",
            type: "formula",
            title: "Formula Trailing Twelve Months (TTM)",
            expression:
              "TTM = Laporan Berjalan Tahun Ini (YTD) + Laporan Tahunan Tahun Lalu (FY) - Periode Sama Tahun Lalu",
            explanation:
              "Contoh: Jika laporan terbaru adalah 9M 2025 (Jan-Sep 2025), maka Laba TTM = Laba 9M 2025 + Laba FY 2024 - Laba 9M 2024 (setara Q4 2024 + Q1-Q3 2025).",
            sourceLabel: "CFA Institute (Financial Statement Analysis)",
            variables: [
              { symbol: "YTD", meaning: "Year-to-Date, akumulasi kinerja sejak awal tahun hingga kuartal terbaru" },
              { symbol: "FY", meaning: "Full Year, total kinerja 12 bulan penuh tahun buku sebelumnya" },
            ],
          },
          {
            id: "l51-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Konsep Trailing Twelve Months (TTM)",
            question:
              "Sebuah emiten mencatat Laba Bersih FY 2024 sebesar Rp 1.000 Miliar, Laba 6M 2024 sebesar Rp 450 Miliar, dan Laba 6M 2025 sebesar Rp 550 Miliar. Berapakah Laba Bersih TTM per Juni 2025?",
            options: [
              { key: "A", text: "Rp 900 Miliar" },
              { key: "B", text: "Rp 1.000 Miliar" },
              { key: "C", text: "Rp 1.100 Miliar" },
              { key: "D", text: "Rp 1.550 Miliar" },
            ],
            correctAnswer: "C",
            explanation:
              "TTM = YTD 6M 2025 (Rp 550 M) + FY 2024 (Rp 1.000 M) - 6M 2024 (Rp 450 M) = Rp 1.100 Miliar.",
          },
          {
            id: "l51-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Emiten BEI wajib merilis laporan kuartalan dan tahunan auditan sesuai POJK No. 14/2022. 2) Gunakan perbandingan YoY untuk meredam efek musiman. 3) Gunakan angka TTM (12 bulan terakhir) agar perhitungan rasio fundamental di tengah tahun tetap setara satu tahun penuh.",
          },
        ],
      },
    },
    {
      slug: "bedah-laporan-laba-rugi-income-statement-dan-eps",
      title: "Bedah Laporan Laba Rugi (Income Statement): Pendapatan, Laba Usaha, Laba Bersih & EPS",
      submoduleTitle: "Pilar 1: Laporan Laba Rugi",
      orderIndex: 2,
      estimatedDuration: 7,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Memahami aliran uang dari penjualan teratas (Top Line) hingga laba bersih pemilik entitas induk (Bottom Line) sesuai PSAK 201, serta cara menghitung Laba per Saham (EPS) sebagai bahan baku rasio PER.",
      learningObjectives: [
        "Menelusuri struktur berjenjang Laporan Laba Rugi PSAK 201 dari Pendapatan hingga Laba Bersih",
        "Membedakan Laba Kotor, Laba Usaha (EBIT), dan Laba Bersih yang dapat diatribusikan kepada pemilik entitas induk",
        "Menghitung Earnings Per Share (EPS) serta mewaspadai laba satu kali (one-off gain)",
      ],
      keywords: [
        "Laporan Laba Rugi",
        "Income Statement",
        "Pendapatan",
        "Laba Usaha",
        "Laba Bersih",
        "EPS",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.IAI_PSAK_201,
        OFFICIAL_REFS.CFA_FSA_EQUITY,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "PSAK 201 (IAI) • CFA Level I FSA",
          bloomLevel: "C2-C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l52-hook",
            type: "callout",
            variant: "info",
            title: "Penjualan Naik 30%, Mengapa Laba Bersihnya Justru Turun?",
            content:
              "Banyak pemula hanya melirik angka penjualan atau langsung melompat ke baris laba paling bawah. Padahal, dengan membaca struktur berjenjang Laporan Laba Rugi, Anda bisa langsung mendeteksi apakah masalahnya ada di harga bahan baku, beban promosi, atau beban bunga utang.",
          },
          {
            id: "l52-h1",
            type: "heading",
            level: 2,
            content: "1. Lima Lapisan Utama Laporan Laba Rugi (PSAK 201)",
          },
          {
            id: "l52-table",
            type: "table",
            hasHeader: true,
            caption: "Ilustrasi Struktur Laporan Laba Rugi Emiten Konsumer (dalam Rp Miliar)",
            sourceLabel: "PSAK 201 (IAI) • Ilustrasi Edukatif",
            headers: ["Pos Laporan Laba Rugi", "Nilai", "Makna Operasional"],
            rows: [
              ["Pendapatan / Penjualan Neto (Top Line)", "Rp 10.000", "Total omzet penjualan barang/jasa setelah potongan & retur."],
              ["(-) Beban Pokok Penjualan (COGS)", "(Rp 6.000)", "Biaya langsung bahan baku, produksi pabrik, dan distribusi langsung."],
              ["= Laba Kotor (Gross Profit)", "Rp 4.000", "Sisa margin dari proses produksi inti sebelum biaya operasional."],
              ["(-) Beban Usaha (Penjualan, Umum & Admin)", "(Rp 2.000)", "Gaji kantor, pemasaran, sewa, serta penyusutan operasional."],
              ["= Laba Usaha (Operating Profit / EBIT)", "Rp 2.000", "Kinerja murni bisnis inti sebelum bunga utang dan pajak."],
              ["(+/-) Beban Bunga, Pendapatan Lain & Pajak", "(Rp 500)", "Biaya pendanaan utang, kurs, serta pajak penghasilan badan."],
              ["= Laba Bersih Pemilik Entitas Induk (Bottom Line)", "Rp 1.500", "Laba akhir yang benar-benar menjadi hak pemegang saham publik."],
            ],
          },
          {
            id: "l52-h2",
            type: "heading",
            level: 2,
            content: "2. Laba per Saham (EPS) & Perhatian pada Laba Non-Rutin",
          },
          {
            id: "l52-formula",
            type: "formula",
            title: "Rumus Earnings Per Share (EPS)",
            expression:
              "EPS = Laba Bersih Pemilik Entitas Induk / Jumlah Saham Beredar Rata-Rata Tertimbang",
            explanation:
              "EPS menerjemahkan total laba perusahaan ke skala per 1 lembar saham agar dapat dibandingkan langsung dengan harga pasar saham (menjadi dasar rasio PER di Modul 7).",
            sourceLabel: "PSAK 233 / CFA Institute Level I",
            variables: [
              { symbol: "Laba Pemilik Entitas Induk", meaning: "Bukan total laba konsolidasi yang masih bercampur kepentingan non-pengendali (minoritas)" },
              { symbol: "Saham Beredar", meaning: "Jumlah lembar saham publik & pengendali yang beredar aktif (tidak termasuk saham treasuri)" },
            ],
          },
          {
            id: "l52-mvf",
            type: "myth_vs_fact",
            title: "Mitos vs Fakta Membaca Laba Bersih",
            items: [
              {
                myth: "Laba bersih yang melonjak 200% dalam setahun otomatis berarti bisnis inti perusahaan sangat berkembang.",
                fact: "Lonjakan laba bersih bisa berasal dari pos satu kali (one-off gain) seperti penjualan tanah atau selisih kurs. Selalu bandingkan pertumbuhan Laba Bersih dengan Laba Usaha (EBIT) dan Pendapatan.",
                sourceLabel: "CFA Institute (Quality of Earnings)",
              },
            ],
          },
          {
            id: "l52-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Perhitungan EPS dan Laba Pemilik Entitas Induk",
            question:
              "Emiten ABC mencatat Laba Bersih yang dapat diatribusikan kepada pemilik entitas induk sebesar Rp 600 Miliar dengan jumlah saham beredar 3 Miliar lembar. Berapakah nilai EPS emiten tersebut?",
            options: [
              { key: "A", text: "Rp 150 per lembar" },
              { key: "B", text: "Rp 200 per lembar" },
              { key: "C", text: "Rp 300 per lembar" },
              { key: "D", text: "Rp 600 per lembar" },
            ],
            correctAnswer: "B",
            explanation:
              "EPS = Rp 600.000.000.000 / 3.000.000.000 lembar = Rp 200 per lembar saham.",
          },
          {
            id: "l52-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Baca Laporan Laba Rugi secara berjenjang: Pendapatan -> Laba Kotor -> Laba Usaha (EBIT) -> Laba Bersih Pemilik Entitas Induk. 2) EPS membagi laba bersih pemilik induk dengan jumlah saham beredar. 3) Waspadai laba melonjak akibat pos non-operasional (one-off gain).",
          },
        ],
      },
    },
    {
      slug: "bedah-neraca-balance-sheet-aset-liabilitas-ekuitas-bvps",
      title: "Bedah Neraca (Balance Sheet): Aset, Liabilitas, Ekuitas & Nilai Buku per Saham (BVPS)",
      submoduleTitle: "Pilar 2: Neraca (Posisi Keuangan)",
      orderIndex: 3,
      estimatedDuration: 7,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Memahami foto posisi kekayaan dan kewajiban perusahaan pada satu titik tanggal melalui persamaan akuntansi Aset = Liabilitas + Ekuitas (PSAK 201), membedakan pos lancar vs tidak lancar, serta menghitung Book Value per Share (BVPS).",
      learningObjectives: [
        "Menjelaskan persamaan fundamental Neraca PSAK 201: Aset = Liabilitas + Ekuitas",
        "Membedakan Aset Lancar/Tidak Lancar serta Liabilitas Jangka Pendek/Panjang untuk menilai ketahanan finansial",
        "Menghitung Book Value per Share (BVPS) sebagai dasar rasio PBV",
      ],
      keywords: [
        "Neraca",
        "Balance Sheet",
        "Aset",
        "Liabilitas",
        "Ekuitas",
        "BVPS",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.IAI_PSAK_201,
        OFFICIAL_REFS.CFA_FSA_EQUITY,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "PSAK 201 (IAI) • CFA Level I FSA",
          bloomLevel: "C2-C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l53-hook",
            type: "callout",
            variant: "info",
            title: "Laba Rugi Itu 'Video Kinerja', Neraca Itu 'Foto Kekayaan'",
            content:
              "Jika Laporan Laba Rugi merekam performa selama satu periode (misalnya 1 tahun), maka Neraca (Laporan Posisi Keuangan) adalah foto saldo harta, utang, dan modal bersih perusahaan tepat pada satu tanggal penutupan buku (misal 31 Desember).",
          },
          {
            id: "l53-h1",
            type: "heading",
            level: 2,
            content: "1. Persamaan Akuntansi & Komponen Utama Neraca",
          },
          {
            id: "l53-formula",
            type: "formula",
            title: "Persamaan Neraca & Rumus Nilai Buku per Saham (BVPS)",
            expression:
              "Total Aset = Total Liabilitas (Utang) + Total Ekuitas (Modal Bersih)\nEkuitas Pemilik Induk = Total Aset - Total Liabilitas - Kepentingan Non-Pengendali\nBVPS = Ekuitas Pemilik Entitas Induk / Jumlah Saham Beredar",
            explanation:
              "Ekuitas adalah kekayaan bersih milik pemegang saham setelah seluruh kewajiban (utang) perusahaan dikurangkan dari total asetnya.",
            sourceLabel: "PSAK 201 (IAI) • CFA Level I",
            variables: [
              { symbol: "Aset Lancar", meaning: "Kas, piutang usaha, dan persediaan yang dapat dicairkan dalam <= 12 bulan" },
              { symbol: "Liabilitas Jangka Pendek", meaning: "Utang usaha dan utang bank yang jatuh tempo dalam <= 12 bulan" },
              { symbol: "BVPS", meaning: "Book Value per Share, nilai kekayaan bersih akuntansi per 1 lembar saham" },
            ],
          },
          {
            id: "l53-table",
            type: "table",
            hasHeader: true,
            caption: "Anatomi Pos Penting Neraca yang Wajib Diperhatikan Investor",
            sourceLabel: "PSAK 201 (IAI)",
            headers: ["Kelompok Neraca", "Contoh Pos Utama", "Hal Kritis yang Dicek Investor"],
            rows: [
              ["Aset Lancar", "Kas & Setara Kas, Piutang Usaha, Persediaan", "Apakah kas cukup menutup utang jatuh tempo dekat? Apakah piutang menumpuk tak tertagih?"],
              ["Aset Tidak Lancar", "Aset Tetap (Pabrik/Mesin), Properti Investasi, Goodwill", "Seberapa besar kapasitas produksi dan apakah ada goodwill berlebih dari akuisisi mahal?"],
              ["Liabilitas Jangka Pendek", "Utang Usaha, Utang Bank Jangka Pendek, Beban Akrual", "Beban kewajiban mendesak dalam 12 bulan ke depan (uji likuiditas)."],
              ["Liabilitas Jangka Panjang", "Obligasi, Pinjaman Bank Jangka Panjang, Liabilitas Sewa", "Beban bunga berkala dan risiko gagal bayar saat suku bunga naik."],
              ["Ekuitas", "Modal Disetor, Saldo Laba (Retained Earnings)", "Saldo laba yang terus bertumbuh menandakan bisnis konsisten mengakumulasi kekayaan."],
            ],
          },
          {
            id: "l53-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Persamaan Neraca dan Perhitungan BVPS",
            question:
              "Sebuah emiten memiliki Total Aset Rp 10 Triliun, Total Liabilitas Rp 4 Triliun (tanpa kepentingan non-pengendali), dan jumlah saham beredar 4 Miliar lembar. Berapakah Ekuitas dan BVPS emiten tersebut?",
            options: [
              { key: "A", text: "Ekuitas Rp 6 Triliun; BVPS Rp 1.500 per lembar" },
              { key: "B", text: "Ekuitas Rp 14 Triliun; BVPS Rp 3.500 per lembar" },
              { key: "C", text: "Ekuitas Rp 4 Triliun; BVPS Rp 1.000 per lembar" },
              { key: "D", text: "Ekuitas Rp 6 Triliun; BVPS Rp 2.500 per lembar" },
            ],
            correctAnswer: "A",
            explanation:
              "Ekuitas = Aset (Rp 10 T) - Liabilitas (Rp 4 T) = Rp 6 Triliun. BVPS = Rp 6.000 Miliar / 4 Miliar lembar = Rp 1.500 per lembar.",
          },
          {
            id: "l53-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Neraca mematuhi persamaan Aset = Liabilitas + Ekuitas pada tanggal pelaporan. 2) Ekuitas yang terus tumbuh dari Saldo Laba mencerminkan penciptaan nilai jangka panjang. 3) BVPS adalah bahan baku utama rasio valuasi PBV, sedangkan Liabilitas vs Ekuitas menjadi bahan baku DER.",
          },
        ],
      },
    },
    {
      slug: "bedah-laporan-arus-kas-cfo-cfi-cff-dan-free-cash-flow",
      title: "Bedah Laporan Arus Kas (Cash Flow): CFO, CFI, CFF & Free Cash Flow",
      submoduleTitle: "Pilar 3: Laporan Arus Kas",
      orderIndex: 4,
      estimatedDuration: 8,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Menguji kejujuran laba akuntansi lewat aliran uang tunai nyata sesuai PSAK 207: memahami Arus Kas Operasi (CFO), Investasi (CFI), Pendanaan (CFF), serta menghitung Free Cash Flow (FCF).",
      learningObjectives: [
        "Menjelaskan mengapa Laba Bersih (basis akrual) tidak selalu sama dengan uang tunai masuk (basis kas)",
        "Membedakan 3 aktivitas Laporan Arus Kas PSAK 207: CFO, CFI, dan CFF",
        "Menghitung Free Cash Flow (FCF = CFO - CapEx) dan menggunakannya untuk menguji kualitas laba",
      ],
      keywords: [
        "Laporan Arus Kas",
        "PSAK 207",
        "CFO",
        "CFI",
        "CFF",
        "CapEx",
        "Free Cash Flow",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.IAI_PSAK_207,
        OFFICIAL_REFS.DAMODARAN_VALUATION,
        OFFICIAL_REFS.CFA_FSA_EQUITY,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "PSAK 207 (IAI) • Damodaran • CFA Level I",
          bloomLevel: "C2-C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l54-hook",
            type: "callout",
            variant: "info",
            title: "Perusahaan Mencetak Laba Rp 500 Miliar, Tetapi Kasnya Kosong. Bagaimana Bisa?",
            content:
              "Laporan Laba Rugi memakai prinsip akrual: penjualan secara kredit (piutang) sudah dicatat sebagai laba meski uang tunainya belum dibayar pelanggan. Laporan Arus Kas (PSAK 207) bertindak sebagai 'detektor kebohongan' untuk mengecek apakah laba itu benar-benar berubah menjadi uang tunai.",
          },
          {
            id: "l54-h1",
            type: "heading",
            level: 2,
            content: "1. Tiga Aktivitas Utama Laporan Arus Kas (PSAK 207)",
          },
          {
            id: "l54-table",
            type: "table",
            hasHeader: true,
            caption: "Karakteristik Sehat 3 Pilar Arus Kas Perusahaan Mapan",
            sourceLabel: "PSAK 207 (IAI) & CFA Institute",
            headers: ["Aktivitas Arus Kas", "Sumber Masuk / Keluar", "Tanda Umum pada Bisnis Sehat"],
            rows: [
              ["CFO (Cash Flow from Operating)", "Penerimaan kas dari pelanggan dikurangi pembayaran pemasok, gaji, bunga, dan pajak.", "Wajib POSITIF konsisten dan idealnya setara atau lebih besar dari Laba Bersih (CFO >= Net Income)."],
              ["CFI (Cash Flow from Investing)", "Belanja modal pabrik/mesin (CapEx), akuisisi bisnis, atau penjualan aset tetap.", "Umumnya NEGATIF wajar karena perusahaan berinvestasi merawat/memperluas kapasitas usaha."],
              ["CFF (Cash Flow from Financing)", "Penerbitan/pelunasan utang, penerbitan saham, buyback, dan pembayaran dividen tunai.", "Umumnya NEGATIF pada perusahaan mapan (rutin bayar dividen & melunasi utang dari kas sendiri)."],
            ],
          },
          {
            id: "l54-h2",
            type: "heading",
            level: 2,
            content: "2. Free Cash Flow (FCF): Sisa Kas Bebas bagi Pemilik Bisnis",
          },
          {
            id: "l54-formula",
            type: "formula",
            title: "Rumus Free Cash Flow (FCF)",
            expression:
              "Free Cash Flow (FCF) = Arus Kas Operasi (CFO) - Belanja Modal (CapEx)",
            explanation:
              "FCF adalah sisa uang tunai nyata setelah bisnis membayar seluruh biaya operasional sekaligus merawat/menambah aset tetap (CapEx). Dari FCF inilah dividen berkelanjutan, pelunasan utang, dan buyback saham dibiayai.",
            sourceLabel: "Aswath Damodaran & CFA Institute",
            variables: [
              { symbol: "CFO", meaning: "Arus kas neto yang diperoleh dari aktivitas operasi" },
              { symbol: "CapEx", meaning: "Capital Expenditure (perolehan aset tetap pada aktivitas investasi)" },
            ],
          },
          {
            id: "l54-mvf",
            type: "myth_vs_fact",
            title: "Mitos vs Fakta Laporan Arus Kas",
            items: [
              {
                myth: "Arus Kas Investasi (CFI) yang negatif adalah pertanda buruk karena perusahaan kehilangan uang.",
                fact: "CFI negatif justru normal pada bisnis sehat yang sedang membeli mesin, membuka gerai baru, atau membangun infrastruktur produktif (CapEx), asalkan dibiayai dari CFO yang kuat.",
                sourceLabel: "PSAK 207 & CFA Corporate Finance",
              },
            ],
          },
          {
            id: "l54-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Perhitungan Free Cash Flow dan Kualitas Laba CFO",
            question:
              "Sebuah emiten mencatat Laba Bersih Rp 400 Miliar, Arus Kas Operasi (CFO) Rp 520 Miliar, dan Belanja Modal (CapEx) Rp 170 Miliar. Berapakah Free Cash Flow (FCF) emiten tersebut?",
            options: [
              { key: "A", text: "Rp 230 Miliar" },
              { key: "B", text: "Rp 350 Miliar" },
              { key: "C", text: "Rp 690 Miliar" },
              { key: "D", text: "Rp 520 Miliar" },
            ],
            correctAnswer: "B",
            explanation:
              "FCF = CFO (Rp 520 Miliar) - CapEx (Rp 170 Miliar) = Rp 350 Miliar. Karena CFO (Rp 520 M) > Laba Bersih (Rp 400 M) dan FCF positif, kualitas laba kasnya sangat baik.",
          },
          {
            id: "l54-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Laba akuntansi berbasis akrual wajib diverifikasi dengan Arus Kas Operasi (CFO). 2) Bisnis mapan umumnya memiliki pola CFO positif, CFI negatif (CapEx produktif), dan CFF negatif (bayar dividen/utang). 3) Free Cash Flow (CFO - CapEx) adalah bahan bakar sejati dividen dan ekspansi tanpa berutang berlebih.",
          },
          {
            id: "l54-mission",
            type: "practice_mission",
            title: "Misi Praktik Modul 5: Audit 3 Pilar Laporan Keuangan Emiten IDX80",
            objective:
              "Terapkan langsung cara membaca Laba Rugi, Neraca, dan Arus Kas pada data primer emiten IDX80 di halaman Stock Detail Investpedia.",
            checklist: [
              "Buka Stock Detail saham BBCA atau TLKM, lalu gulir ke bagian ringkasan fundamental dan laporan keuangan.",
              "Periksa tren Pendapatan, Laba Bersih, serta Total Ekuitas selama beberapa periode terakhir.",
              "Catat 1 pengamatan penting Anda di Catatan Belajar apakah pertumbuhan labanya sejalan dengan pertumbuhan pendapatan.",
            ],
            targetTab: "stock-detail",
            targetSymbol: "BBCA",
            ctaLabel: "Buka Stock Detail BBCA",
          },
        ],
      },
    },
  ],
  quizzes: [
    {
      questionText:
        "Mengapa investor menengah menggunakan angka Trailing Twelve Months (TTM) saat mengevaluasi emiten pada pertengahan tahun (misal setelah rilis laporan Kuartal II)?",
      optionA: "Karena laporan tahunan sebelumnya sudah tidak sah secara hukum",
      optionB: "Agar perhitungan rasio tahunan (seperti PER dan ROE) tetap mencerminkan akumulasi 12 bulan kinerja terbaru secara setara",
      optionC: "Untuk menggandakan laba kuartal II agar terlihat lebih besar",
      optionD: "Karena BEI melarang penggunaan laporan kuartalan",
      correctKey: "B",
      explanationText:
        "TTM menggabungkan 4 kuartal terakhir (12 bulan berjalan) sehingga metrik tahunan seperti ROE dan PER tetap akurat dan mutakhir tanpa bias periode parsial.",
      indicatorConcept: "Konsep Trailing Twelve Months (TTM)",
    },
    {
      questionText:
        "Dalam Laporan Laba Rugi (PSAK 201), pos manakah yang paling akurat mencerminkan profitabilitas murni bisnis inti perusahaan sebelum pengaruh bunga utang dan pajak?",
      optionA: "Laba Usaha (Operating Profit / EBIT)",
      optionB: "Pendapatan Lain-Lain dari penjualan aset tetap",
      optionC: "Total Aset Lancar",
      optionD: "Arus Kas Pendanaan (CFF)",
      correctKey: "A",
      explanationText:
        "Laba Usaha (EBIT) diperoleh dari Pendapatan dikurangi COGS dan beban usaha operasional, sehingga menunjukkan kinerja bisnis inti sebelum bunga utang dan pajak.",
      indicatorConcept: "Struktur Laporan Laba Rugi PSAK 201",
    },
    {
      questionText:
        "Sebuah perusahaan mencatat Total Aset Rp 8 Triliun, Total Liabilitas Rp 3 Triliun (tanpa kepentingan non-pengendali), dan jumlah saham beredar 2 Miliar lembar. Berapakah Book Value per Share (BVPS) perusahaan tersebut?",
      optionA: "Rp 1.500",
      optionB: "Rp 2.500",
      optionC: "Rp 4.000",
      optionD: "Rp 5.500",
      correctKey: "B",
      explanationText:
        "Ekuitas = Aset (Rp 8 T) - Liabilitas (Rp 3 T) = Rp 5 Triliun. BVPS = Rp 5.000 Miliar / 2 Miliar lembar = Rp 2.500 per lembar.",
      indicatorConcept: "Persamaan Neraca dan Perhitungan BVPS",
    },
    {
      questionText:
        "Sebuah emiten melaporkan Laba Bersih Rp 300 Miliar selama 3 tahun berturut-turut, namun Arus Kas Operasi (CFO) selalu negatif karena piutang membengkak. Apa kesimpulan paling tepat?",
      optionA: "Perusahaan tersebut sangat sehat karena laba akuntansinya selalu positif",
      optionB: "Kualitas labanya patut diwaspadai karena laba akrual belum berhasil dikonversi menjadi uang tunai nyata",
      optionC: "Perusahaan wajib langsung membagikan dividen tunai 100%",
      optionD: "Arus kas operasi tidak ada hubungannya dengan operasional perusahaan",
      correctKey: "B",
      explanationText:
        "Sesuai prinsip kualitas laba (PSAK 207 & CFA), CFO yang terus negatif di tengah laba positif adalah sinyal peringatan bahwa penjualan kredit belum tertagih menjadi kas.",
      indicatorConcept: "Kualitas Laba dan Arus Kas Operasi (CFO)",
    },
    {
      questionText:
        "Jika sebuah emiten memiliki Arus Kas Operasi (CFO) sebesar Rp 900 Miliar dan Belanja Modal (CapEx) sebesar Rp 250 Miliar, berapakah Free Cash Flow (FCF) emiten tersebut?",
      optionA: "Rp 650 Miliar",
      optionB: "Rp 1.150 Miliar",
      optionC: "Rp 250 Miliar",
      optionD: "Rp 900 Miliar",
      correctKey: "A",
      explanationText:
        "Free Cash Flow (FCF) = CFO (Rp 900 Miliar) - CapEx (Rp 250 Miliar) = Rp 650 Miliar.",
      indicatorConcept: "Perhitungan Free Cash Flow (FCF)",
    },
  ],
};
