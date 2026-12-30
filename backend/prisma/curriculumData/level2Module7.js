import {
  OFFICIAL_REFS,
  REVIEWED_BY_LABEL,
  VERIFIED_AT_DATE,
  cleanOfficialRefs,
} from "./level1References.js";

/**
 * LEVEL 2 (MENENGAH) - MODUL 7 (Urutan 3 Level Menengah, kompatibel slug eksisting):
 * Analisis Fundamental: Solvabilitas (DER), Valuasi (PER/PBV) & Stock Screening
 * Urutan Pedagogis: Risk-before-Price (L7.1 Utang/Solvabilitas nyambung langsung dari L6.4 DuPont Leverage -> L7.2 PER & Value Trap -> L7.3 PBV & Matriks PBV-ROE -> L7.4 Screening Multi-Indikator & Peer Comparison)
 * 4 Micro-Lessons + 5 Kuis Evaluasi Bloom C2-C3
 */
export const LEVEL2_MODULE_7 = {
  slug: "valuasi-per-pbv-dan-solvabilitas-der",
  title: "Analisis Fundamental: Solvabilitas (DER), Valuasi (PER & PBV) & Stock Screening",
  submoduleTitle: "Pilar Solvabilitas, Valuasi & Screening",
  level: "INTERMEDIATE",
  orderIndex: 3,
  estimatedMinutes: 29,
  isPublished: true,
  summary:
    "Melanjutkan audit leverage dari Modul 6: memeriksa keamanan utang dan likuiditas (DER & Current Ratio + pengecualian sektor perbankan) terlebih dahulu sebelum menilai kewajaran harga saham menggunakan PER, PBV-ROE Matrix, serta teknik Stock Screening multi-indikator.",
  learningObjectives: [
    "Menghitung Debt to Equity Ratio (DER) dan Current Ratio serta menjelaskan mengapa neraca bank tidak dinilai dengan DER konvensional",
    "Menghitung Price to Earnings Ratio (PER) dan Earnings Yield serta membedakan saham terdiskon dari jebakan murah (Value Trap)",
    "Menghitung Price to Book Value (PBV) dan menerapkan matriks PBV vs ROE untuk valuasi perbankan dan emiten padat aset",
    "Menyusun filter Stock Screening multi-indikator, Peer Comparison apple-to-apple, serta mengenal Dividend Yield, PEG, dan EV/EBITDA",
  ],
  keywords: [
    "DER",
    "Current Ratio",
    "Solvabilitas",
    "PER",
    "Earnings Yield",
    "Value Trap",
    "PBV",
    "PBV ROE Matrix",
    "Stock Screening",
    "PEG Ratio",
  ],
  references: cleanOfficialRefs([
    OFFICIAL_REFS.DAMODARAN_VALUATION,
    OFFICIAL_REFS.CFA_FSA_EQUITY,
    OFFICIAL_REFS.GRAHAM_INTELLIGENT,
    OFFICIAL_REFS.LYNCH_ONE_UP,
    OFFICIAL_REFS.OJK_SIKAPI,
  ]),
  lessons: [
    {
      slug: "solvabilitas-der-current-ratio-dan-pengecualian-bank",
      title: "Solvabilitas & Likuiditas: DER, Current Ratio & Pengecualian Sektor Perbankan",
      submoduleTitle: "Pilar Solvabilitas & Keamanan Utang",
      orderIndex: 1,
      estimatedDuration: 7,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Menyambung langsung dari audit DuPont (Modul 6): memastikan bisnis aman dari risiko gagal bayar melalui Debt to Equity Ratio (DER) dan Current Ratio sebelum kita menaksir harga wajarnya.",
      learningObjectives: [
        "Menghitung Debt to Equity Ratio (DER) dan Current Ratio dari Neraca emiten",
        "Membedakan utang berbunga (interest-bearing debt) vs utang operasional seperti utang usaha",
        "Menjelaskan secara akurat mengapa DER tinggi (5x-8x) di sektor perbankan bersifat normal karena Dana Pihak Ketiga (DPK)",
      ],
      keywords: [
        "DER",
        "Debt to Equity Ratio",
        "Current Ratio",
        "Solvabilitas",
        "Likuiditas",
        "DPK Perbankan",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_FSA_EQUITY,
        OFFICIAL_REFS.DAMODARAN_VALUATION,
        OFFICIAL_REFS.OJK_SIKAPI,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "CFA Credit & Solvency Ratios • OJK Perbankan",
          bloomLevel: "C2-C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l71-hook",
            type: "callout",
            variant: "info",
            title: "Cek Keamanan Bisnis Dulu Sebelum Bertanya 'Apakah Harganya Murah?'",
            content:
              "Perusahaan yang terlilit utang berlebihan bisa tampak 'sangat murah' di pasar karena investor lain takut akan risiko gagal bayar. Prinsip investasi sehat (Graham & CFA): pastikan perusahaan mampu bertahan hidup lebih dulu melalui audit Solvabilitas dan Likuiditas.",
          },
          {
            id: "l71-h1",
            type: "heading",
            level: 2,
            content: "1. Rumus DER (Solvabilitas) & Current Ratio (Likuiditas Jangka Pendek)",
          },
          {
            id: "l71-formula",
            type: "formula",
            title: "Rumus Debt to Equity Ratio (DER) & Current Ratio",
            expression:
              "DER           = Total Liabilitas (atau Total Utang Berbunga) / Total Ekuitas\nCurrent Ratio = Aset Lancar / Liabilitas Jangka Pendek",
            explanation:
              "DER mengukur seberapa besar porsi utang dibanding modal bersih sendiri (risiko jangka panjang). Current Ratio mengukur apakah aset lancar cukup menutup kewajiban yang jatuh tempo dalam 12 bulan ke depan (risiko likuiditas jangka pendek).",
            sourceLabel: "CFA Institute (Solvency & Liquidity Ratios)",
            variables: [
              { symbol: "DER <= 1,0x", meaning: "Patokan umum konservatif untuk emiten non-keuangan (modal sendiri >= total kewajiban)" },
              { symbol: "Current Ratio >= 1,5x", meaning: "Bantalan likuiditas sehat agar perusahaan tidak tersendat membayar utang jangka pendek" },
            ],
          },
          {
            id: "l71-h2",
            type: "heading",
            level: 2,
            content: "2. Pengecualian Wajib Tahu: Mengapa DER Bank Selalu Tinggi?",
          },
          {
            id: "l71-p1",
            type: "paragraph",
            content:
              "Kesalahan paling sering pemula saat memakai **Stock Screener** adalah memasang filter `DER <= 1x` secara global sehingga seluruh bank besar (`BBCA`, `BBRI`, `BMRI`, `BBNI`) ikut terbuang. Dalam akuntansi perbankan (PSAK & OJK), **tabungan, giro, dan deposito nasabah (Dana Pihak Ketiga / DPK)** dicatat sebagai **Liabilitas** di Neraca bank, karena uang tersebut adalah titipan nasabah yang disalurkan kembali sebagai kredit. Oleh karena itu, DER bank wajar berada di kisaran **5x hingga 8x**, dan kesehatan permodalan bank diukur dengan **CAR (Capital Adequacy Ratio)** serta kualitas kredit (**NPL**).",
          },
          {
            id: "l71-mvf",
            type: "myth_vs_fact",
            title: "Mitos vs Fakta Rasio Utang (DER)",
            items: [
              {
                myth: "Bank dengan DER 6,0x sangat berbahaya dan hampir bangkrut dibanding pabrik dengan DER 0,8x.",
                fact: "Tidak bisa dibandingkan langsung. Liabilitas utama bank adalah simpanan nasabah (DPK) yang memang menjadi 'bahan baku' bisnis perbankan. Untuk bank, pantau CAR, NPL, CASA, dan LDR; sedangkan DER konservatif <= 1x berlaku untuk emiten non-keuangan.",
                sourceLabel: "Aswath Damodaran (Valuing Financial Service Firms) & OJK",
              },
            ],
          },
          {
            id: "l71-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Perhitungan DER dan Pengecualian Sektor Perbankan",
            question:
              "Emiten manufaktur non-keuangan memiliki Total Liabilitas Rp 1,2 Triliun dan Total Ekuitas Rp 2 Triliun. Berapakah rasio DER emiten tersebut dan bagaimana kategorinya?",
            options: [
              { key: "A", text: "DER 0,6x - tergolong konservatif dan sehat (utang lebih kecil dari modal sendiri)" },
              { key: "B", text: "DER 1,67x - tergolong sangat berisiko" },
              { key: "C", text: "DER 6,0x - normal untuk pabrik" },
              { key: "D", text: "DER 0,375x - tidak memiliki utang sama sekali" },
            ],
            correctAnswer: "A",
            explanation:
              "DER = Rp 1,2 Triliun / Rp 2,0 Triliun = 0,6x. Karena <= 1,0x untuk emiten non-keuangan, struktur permodalannya konservatif.",
          },
          {
            id: "l71-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Untuk emiten non-keuangan, DER <= 1,0x dan Current Ratio >= 1,5x adalah penyaring keamanan awal yang kuat. 2) Jangan pernah memakai filter DER konvensional untuk sektor Perbankan/Keuangan karena DPK nasabah tercatat sebagai liabilitas. 3) Setelah bisnis terbukti efisien dan aman, barulah kita menilai kewajaran harganya lewat PER dan PBV.",
          },
        ],
      },
    },
    {
      slug: "valuasi-price-to-earnings-ratio-per-dan-value-trap",
      title: "Valuasi Price to Earnings Ratio (PER) & Earnings Yield: Harga Murah vs Value Trap",
      submoduleTitle: "Pilar Valuasi Laba (PER)",
      orderIndex: 2,
      estimatedDuration: 7,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Memahami rasio valuasi paling populer di pasar saham (PER dan kebalikannya Earnings Yield), cara membandingkannya dengan rata-rata historis & pesaing, serta ciri jebakan saham murah (Value Trap).",
      learningObjectives: [
        "Menghitung Price to Earnings Ratio (PER) dan Earnings Yield (1 / PER) dari Harga Saham dan EPS",
        "Menafsirkan apakah PER suatu emiten tergolong wajar berdasarkan pertumbuhan laba dan rata-rata sektor",
        "Mengidentifikasi 3 ciri jebakan Value Trap pada saham ber-PER rendah",
      ],
      keywords: [
        "PER",
        "P/E Ratio",
        "Earnings Yield",
        "Valuasi Saham",
        "Value Trap",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.DAMODARAN_VALUATION,
        OFFICIAL_REFS.GRAHAM_INTELLIGENT,
        OFFICIAL_REFS.CFA_FSA_EQUITY,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Aswath Damodaran • Benjamin Graham • CFA Level I",
          bloomLevel: "C2-C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l72-hook",
            type: "callout",
            variant: "info",
            title: "Saham Harga Rp 9.000 Bisa Lebih Murah dari Saham Harga Rp 500!",
            content:
              "Nominal harga per lembar TIDAK menunjukkan mahal atau murahnya saham. Sama seperti membandingkan harga properti dengan pendapatan sewanya, PER membandingkan harga saham terhadap laba per lembar (EPS) yang dihasilkan bisnisnya.",
          },
          {
            id: "l72-h1",
            type: "heading",
            level: 2,
            content: "1. Rumus PER & Earnings Yield",
          },
          {
            id: "l72-formula",
            type: "formula",
            title: "Rumus Price to Earnings Ratio (PER) & Earnings Yield",
            expression:
              "PER            = Harga Saham per Lembar / EPS Tahunan (atau TTM)\nEarnings Yield = (EPS / Harga Saham) x 100%  =  (1 / PER) x 100%",
            explanation:
              "PER 10x berarti investor bersedia membayar Rp 10 untuk setiap Rp 1 laba tahunan (atau secara intuitif setara 10 tahun balik modal jika laba konstan). Earnings Yield-nya adalah 1/10 = 10%, yang bisa dibandingkan langsung dengan imbal hasil obligasi negara (SBN ~6%).",
            sourceLabel: "Aswath Damodaran & Benjamin Graham",
            variables: [
              { symbol: "Trailing PER", meaning: "Menggunakan EPS 12 bulan terakhir (TTM) yang sudah terealisasi" },
              { symbol: "Forward PER", meaning: "Menggunakan proyeksi estimasi EPS 12 bulan ke depan" },
              { symbol: "Earnings Yield", meaning: "Persentase imbal hasil laba tahunan per rupiah harga saham" },
            ],
          },
          {
            id: "l72-h2",
            type: "heading",
            level: 2,
            content: "2. Hati-Hati Value Trap: Mengapa PER 3x Belum Tentu Murah?",
          },
          {
            id: "l72-list",
            type: "list",
            ordered: true,
            items: [
              "**Laba Satu Kali (One-Off Gain)**: EPS melonjak sementara dari penjualan aset, membuat PER terlihat 3x padahal tahun depan laba kembali normal.",
              "**Puncak Siklus Komoditas**: Pada saham batu bara/sawit saat harga komoditas di puncak, laba sangat besar (PER tampak 2x-4x), tetapi saat harga komoditas turun laba anjlok drastis dan PER mendadak melonjak.",
              "**Bisnis Sekarat (Structural Decline)**: Pasar menghargai murah karena pendapatan dan pangsa pasar terus menyusut setiap tahun atau utang menggunung.",
            ],
          },
          {
            id: "l72-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Perhitungan PER dan Earnings Yield",
            question:
              "Saham emiten P diperdagangkan pada harga Rp 3.000/lembar dengan EPS TTM Rp 250. Berapakah rasio PER dan Earnings Yield saham tersebut?",
            options: [
              { key: "A", text: "PER 10x; Earnings Yield 10%" },
              { key: "B", text: "PER 12x; Earnings Yield 8,33%" },
              { key: "C", text: "PER 15x; Earnings Yield 6,67%" },
              { key: "D", text: "PER 8x; Earnings Yield 12,5%" },
            ],
            correctAnswer: "B",
            explanation:
              "PER = Rp 3.000 / Rp 250 = 12x. Earnings Yield = (250 / 3.000) x 100% = 8,33%.",
          },
          {
            id: "l72-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) PER mengukur kelipatan harga terhadap laba (EPS); Earnings Yield (1/PER) memudahkan perbandingan terhadap bunga SBN/deposito. 2) Jangan pernah membeli hanya karena PER sangat rendah tanpa mengecek apakah itu Value Trap (laba satu kali, puncak komoditas, atau bisnis menyusut).",
          },
        ],
      },
    },
    {
      slug: "valuasi-price-to-book-value-pbv-dan-matriks-pbv-roe",
      title: "Valuasi Price to Book Value (PBV) & Matriks PBV vs ROE (Kunci Valuasi Bank & Aset)",
      submoduleTitle: "Pilar Valuasi Aset (PBV)",
      orderIndex: 3,
      estimatedDuration: 7,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Memahami rasio PBV yang membandingkan harga pasar dengan nilai buku bersih (BVPS) serta mengapa PBV wajib selalu dibaca berpasangan dengan ROE (Matriks PBV-ROE menurut Aswath Damodaran).",
      learningObjectives: [
        "Menghitung Price to Book Value (PBV) dari Harga Saham dan Book Value per Share (BVPS)",
        "Menjelaskan mengapa PBV sangat ideal untuk menilai sektor perbankan, pembiayaan, dan emiten padat aset",
        "Menerapkan Matriks PBV vs ROE untuk membedakan saham 'premium yang layak' dari saham 'murah tapi tidak efisien'",
      ],
      keywords: [
        "PBV",
        "Price to Book Value",
        "BVPS",
        "Matriks PBV ROE",
        "Valuasi Perbankan",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.DAMODARAN_VALUATION,
        OFFICIAL_REFS.CFA_FSA_EQUITY,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Aswath Damodaran • CFA Equity Valuation",
          bloomLevel: "C2-C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l73-hook",
            type: "callout",
            variant: "info",
            title: "Mengapa Bank dengan PBV 4x Bisa Tetap Menarik, Sementara Bank PBV 0,6x Terus Ditinggalkan?",
            content:
              "Banyak pemula mengira 'PBV di bawah 1x pasti murah dan PBV di atas 3x pasti mahal'. Dalam ilmu valuasi modern (Damodaran), nilai wajar PBV ditentukan langsung oleh kemampuan modal tersebut mencetak laba (ROE).",
          },
          {
            id: "l73-h1",
            type: "heading",
            level: 2,
            content: "1. Rumus PBV & Hubungan Matematisnya dengan ROE",
          },
          {
            id: "l73-formula",
            type: "formula",
            title: "Rumus PBV & Keterkaitan PBV-ROE-PER",
            expression:
              "PBV = Harga Saham per Lembar / Book Value per Share (BVPS)\nPBV = PER x ROE   (hubungan identitas fundamental)",
            explanation:
              "PBV 1,5x berarti pasar menghargai ekuitas perusahaan sebesar 1,5 kali nilai buku akuntansinya. Semakin tinggi dan konsisten ROE suatu emiten di atas biaya modalnya, semakin wajar pasar memberinya kelipatan PBV lebih tinggi.",
            sourceLabel: "Aswath Damodaran (Valuing Financial Service Firms)",
            variables: [
              { symbol: "BVPS", meaning: "Ekuitas Pemilik Entitas Induk / Jumlah Saham Beredar" },
              { symbol: "PBV < 1x", meaning: "Harga pasar lebih rendah dari nilai buku akuntansi (perlu cek apakah ROE juga rendah)" },
            ],
          },
          {
            id: "l73-h2",
            type: "heading",
            level: 2,
            content: "2. Membaca Matriks PBV vs ROE (4 Kuadran Valuasi)",
          },
          {
            id: "l73-table",
            type: "table",
            hasHeader: true,
            caption: "Matriks Evaluasi PBV vs ROE (Kerangka Aswath Damodaran)",
            sourceLabel: "Aswath Damodaran & CFA Level II",
            headers: ["Kuadran", "Karakteristik", "Interpretasi Analis"],
            rows: [
              ["ROE Tinggi + PBV Rendah/Moderat", "Modal sangat produktif namun dihargai pasar dengan kelipatan rendah.", "Kandidat terkuat potensi undervalued (wajib tetap cek utang & prospek bisnis)."],
              ["ROE Tinggi + PBV Tinggi", "Perusahaan berkualitas prima (blue chip) dihargai premium oleh pasar.", "Wajar secara fundamental; cek apakah harga masih masuk akal dibanding rata-rata PBV historis 5 tahunnya."],
              ["ROE Rendah + PBV Rendah (< 1x)", "Modal tidak produktif (misal ROE 3% di bawah bunga deposito) sehingga pasar memberi diskon.", "Sering kali BUKAN murah, melainkan cerminan kinerja modal yang kurang efisien."],
              ["ROE Rendah + PBV Tinggi", "Kinerja laba lemah namun harga sangat mahal akibat euforia/spekulasi.", "Risiko koreksi valuasi sangat tinggi (overvalued)."],
            ],
          },
          {
            id: "l73-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Perhitungan PBV dan Matriks PBV vs ROE",
            question:
              "Saham sebuah bank diperdagangkan di Rp 4.500/lembar dengan BVPS Rp 3.000 dan ROE konsisten 18%. Berapakah rasio PBV bank tersebut?",
            options: [
              { key: "A", text: "0,67x" },
              { key: "B", text: "1,5x" },
              { key: "C", text: "2,0x" },
              { key: "D", text: "3,0x" },
            ],
            correctAnswer: "B",
            explanation:
              "PBV = Rp 4.500 / Rp 3.000 = 1,5x. Dengan ROE 18%, PBV 1,5x setara PER sekitar 8,3x (1,5 / 0,18), tergolong sangat rasional untuk dianalisis lebih lanjut.",
          },
          {
            id: "l73-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) PBV membandingkan harga saham dengan nilai buku bersih (BVPS) dan sangat efektif untuk sektor perbankan & aset. 2) Jangan pernah membaca PBV sendirian tanpa menyandingkannya dengan ROE (PBV = PER x ROE). 3) Saham PBV < 1x dengan ROE sangat rendah belum tentu murah.",
          },
        ],
      },
    },
    {
      slug: "teknik-stock-screening-peer-comparison-dan-rasio-pelengkap",
      title: "Stock Screening Multi-Indikator, Peer Comparison & Rasio Pelengkap (Dividend Yield, PEG, EV/EBITDA)",
      submoduleTitle: "Screening & Komparasi Emiten",
      orderIndex: 4,
      estimatedDuration: 8,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Menggabungkan seluruh 4 pilar fundamental ke dalam alur kerja nyata di Investpedia: menyaring emiten lewat Stock Screener, mengadu pesaing sejenis (Peer Comparison), dan mengenal 3 rasio pelengkap profesional.",
      learningObjectives: [
        "Menyusun kombinasi filter Stock Screening multi-indikator yang logis tanpa terperangkap filter tunggal",
        "Menerapkan aturan Peer Comparison (Apple-to-Apple) dalam satu sektor IDX-IC yang sama",
        "Menghitung dan memahami peran 3 rasio pelengkap: Dividend Yield, PEG Ratio, dan EV/EBITDA",
      ],
      keywords: [
        "Stock Screener",
        "Peer Comparison",
        "Apple-to-Apple",
        "Dividend Yield",
        "PEG Ratio",
        "EV/EBITDA",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_FSA_EQUITY,
        OFFICIAL_REFS.LYNCH_ONE_UP,
        OFFICIAL_REFS.DAMODARAN_VALUATION,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "CFA Relative Valuation • Peter Lynch • Damodaran",
          bloomLevel: "C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l74-hook",
            type: "callout",
            variant: "info",
            title: "Menyaring 80 Saham IDX80 Menjadi 3 Kandidat Terbaik dalam 5 Menit",
            content:
              "Di Investpedia tersedia 80 saham unggulan IDX80. Mustahil membaca semua laporan keuangan satu per satu secara acak. Analis profesional bekerja dengan corong bertahap: Stock Screener -> Peer Comparison -> Riset Mendalam.",
          },
          {
            id: "l74-h1",
            type: "heading",
            level: 2,
            content: "1. Tiga Rasio Pelengkap Kelas Profesional",
          },
          {
            id: "l74-formula",
            type: "formula",
            title: "Rumus Dividend Yield, PEG Ratio, dan EV/EBITDA",
            expression:
              "Dividend Yield = (Dividen Tunai Tahunan per Saham / Harga Saham) x 100%\nPEG Ratio      = PER / Laju Pertumbuhan EPS Tahunan (%)\nEV / EBITDA    = (Market Cap + Total Utang - Kas) / EBITDA",
            explanation:
              "Dividend Yield mengukur arus kas dividen tahunan; PEG Ratio (Peter Lynch) menyesuaikan PER dengan kecepatan pertumbuhan laba (PEG <= 1 sering menjadi tolok ukur pertumbuhan wajar); EV/EBITDA menilai perusahaan lintas struktur utang (sangat berguna di sektor telekomunikasi & manufaktur padat modal).",
            sourceLabel: "Peter Lynch & Aswath Damodaran",
            variables: [
              { symbol: "EV", meaning: "Enterprise Value, nilai total bisnis termasuk utang dikurangi kas" },
              { symbol: "EBITDA", meaning: "Laba operasional sebelum bunga, pajak, depresiasi, dan amortisasi" },
            ],
          },
          {
            id: "l74-h2",
            type: "heading",
            level: 2,
            content: "2. Alur Kerja Screening & Peer Comparison (Apple-to-Apple)",
          },
          {
            id: "l74-steps",
            type: "steps",
            title: "4 Langkah Penyaringan Fundamental di Investpedia",
            steps: [
              {
                title: "Pilih Sektor yang Sama Lebih Dulu",
                description:
                  "Bandingkan bank dengan bank, konsumer dengan konsumer, atau tambang dengan tambang (Peer Comparison). Jangan membandingkan PER/DER bank dengan ritel.",
              },
              {
                title: "Terapkan Filter Gabungan (Multi-Indikator)",
                description:
                  "Contoh filter non-bank: ROE >= 15% (kualitas), DER <= 1,0x (keamanan utang), PER <= 15x (valuasi wajar). Untuk bank: lepas filter DER dan fokus ke ROE + PBV.",
              },
              {
                title: "Adu 2 hingga 3 Kandidat di Stock Comparison",
                description:
                  "Bandingkan berdampingan tren margin, pertumbuhan laba, valuasi, dan Dividend Yield dari kandidat terbaik hasil saringan.",
              },
              {
                title: "Verifikasi Kualitatif & Berita (Modul 8)",
                description:
                  "Angka Screener adalah pintu masuk, bukan keputusan akhir. Langkah berikutnya di Modul 8 adalah memeriksa keunggulan bisnis (Moat) dan Sentimen Berita.",
              },
            ],
          },
          {
            id: "l74-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Penggunaan PEG Ratio dan Peer Comparison Apple-to-Apple",
            question:
              "Emiten A memiliki PER 18x dengan pertumbuhan laba tahunan konsisten 20% (PEG 0,9), sedangkan Emiten B di sektor sama memiliki PER 12x dengan pertumbuhan laba 6% (PEG 2,0). Berdasarkan konsep PEG Ratio (Peter Lynch), pernyataan mana yang tepat?",
            options: [
              { key: "A", text: "Emiten A relatif lebih menarik terhadap laju pertumbuhannya karena PEG-nya lebih rendah (0,9 vs 2,0)" },
              { key: "B", text: "Emiten B pasti selalu lebih baik semata karena PER nominalnya lebih kecil" },
              { key: "C", text: "PEG Ratio tidak mempertimbangkan pertumbuhan laba" },
              { key: "D", text: "Kedua emiten tidak boleh dibandingkan meski berada di sektor yang sama" },
            ],
            correctAnswer: "A",
            explanation:
              "PEG = PER / Growth(%). Emiten A punya PEG 18/20 = 0,9 (<= 1), menandakan harga yang dibayar relatif sepadan dengan kecepatan pertumbuhan labanya dibanding Emiten B (PEG 12/6 = 2,0).",
          },
          {
            id: "l74-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Stock Screener bekerja optimal jika menggabungkan filter kualitas (ROE), keamanan (DER non-bank), dan valuasi (PER/PBV). 2) Selalu lakukan Peer Comparison dalam sektor IDX-IC yang sama. 3) Rasio pelengkap (Dividend Yield, PEG, EV/EBITDA) mempertajam analisis sebelum masuk ke faktor kualitatif & sentimen di Modul 8.",
          },
          {
            id: "l74-mission",
            type: "practice_mission",
            title: "Misi Praktik Modul 7: Saring Emiten IDX80 di Stock Screener",
            objective:
              "Praktikkan penyaringan multi-indikator di fitur Stock Screener Investpedia, lalu pilih 2 kandidat dari sektor yang sama untuk dibandingkan.",
            checklist: [
              "Buka halaman Stock Screener dan terapkan filter gabungan non-bank (misal ROE >= 15%, PER <= 15x, DER <= 1x).",
              "Catat 2 hingga 3 emiten IDX80 yang lolos filter dari sektor yang sama.",
              "Buka halaman Stock Comparison untuk mengadu PER, PBV, ROE, DER, dan Dividend Yield kandidat tersebut secara apple-to-apple.",
            ],
            targetTab: "screener",
            ctaLabel: "Buka Stock Screener",
          },
        ],
      },
    },
  ],
  quizzes: [
    {
      questionText:
        "Mengapa rasio Debt to Equity Ratio (DER) pada bank besar yang sehat di Indonesia lazim berada di kisaran 5x hingga 8x, berbeda jauh dari batas konservatif <= 1x pada perusahaan manufaktur?",
      optionA: "Karena bank selalu mengambil pinjaman berisiko tinggi",
      optionB: "Karena simpanan dana nasabah (Dana Pihak Ketiga / DPK seperti tabungan & deposito) secara akuntansi tercatat sebagai liabilitas di neraca bank",
      optionC: "Karena bank tidak memiliki ekuitas sama sekali",
      optionD: "Karena OJK mewajibkan bank memiliki DER minimal 10x",
      correctKey: "B",
      explanationText:
        "Dalam neraca perbankan, DPK nasabah dicatat sebagai liabilitas yang disalurkan menjadi kredit. Oleh sebab itu, audit permodalan bank memakai CAR dan NPL, bukan filter DER konvensional non-bank.",
      indicatorConcept: "Solvabilitas DER dan Pengecualian Sektor Perbankan",
    },
    {
      questionText:
        "Saham emiten X diperdagangkan di harga Rp 3.600 per lembar dengan EPS tahunan Rp 300. Berapakah rasio Price to Earnings Ratio (PER) saham X?",
      optionA: "8x",
      optionB: "10x",
      optionC: "12x",
      optionD: "15x",
      correctKey: "C",
      explanationText:
        "PER = Harga Saham (Rp 3.600) / EPS (Rp 300) = 12x.",
      indicatorConcept: "Perhitungan Price to Earnings Ratio (PER)",
    },
    {
      questionText:
        "Manakah situasi berikut yang paling tepat menggambarkan jebakan 'Value Trap' pada saham ber-PER rendah?",
      optionA: "Emiten punya PER 9x, ROE 18%, CFO kuat, dan laba tumbuh 14% per tahun selama 5 tahun",
      optionB: "Emiten punya PER 3,5x karena laba tahun berjalan melonjak dari pos penjualan aset satu kali, sementara pendapatan bisnis intinya terus turun 3 tahun berturut-turut",
      optionC: "Emiten punya PBV 1,4x dengan ROE 17% di sektor perbankan",
      optionD: "Emiten punya Dividend Yield 5% yang dibiayai dari Free Cash Flow positif",
      correctKey: "B",
      explanationText:
        "Value Trap terjadi saat rasio valuasi tampak sangat murah karena laba sementara (one-off gain) atau puncak siklus, padahal fundamental bisnis intinya sedang menyusut.",
      indicatorConcept: "Identifikasi Value Trap pada Valuasi PER",
    },
    {
      questionText:
        "Menurut kerangka Matriks PBV vs ROE (Aswath Damodaran), mengapa saham yang diperdagangkan pada PBV 0,5x dengan ROE konsisten hanya 2% per tahun belum tentu merupakan peluang 'murah'?",
      optionA: "Karena diskon PBV tersebut mencerminkan modal perusahaan tidak produktif (imbal hasil modal lebih rendah dari bunga deposito/SBN)",
      optionB: "Karena saham dengan PBV di bawah 1x dilarang diperdagangkan di BEI",
      optionC: "Karena PBV tidak memiliki hubungan apa pun dengan ekuitas",
      optionD: "Karena ROE 2% menandakan perusahaan bebas risiko",
      correctKey: "A",
      explanationText:
        "Nilai wajar PBV berbanding lurus dengan kemampuan modal menghasilkan ROE. Modal yang hanya mencetak ROE 2% (di bawah tingkat bebas risiko) wajar dihargai pasar di bawah nilai bukunya.",
      indicatorConcept: "Valuasi PBV dan Matriks PBV vs ROE",
    },
    {
      questionText:
        "Sebuah emiten membagikan dividen tunai Rp 200 per lembar dalam setahun dan harga sahamnya saat ini Rp 4.000 per lembar. Berapakah Dividend Yield emiten tersebut?",
      optionA: "2%",
      optionB: "4%",
      optionC: "5%",
      optionD: "8%",
      correctKey: "C",
      explanationText:
        "Dividend Yield = (Rp 200 / Rp 4.000) x 100% = 5% per tahun.",
      indicatorConcept: "Perhitungan Dividend Yield dan Rasio Pelengkap",
    },
  ],
};
