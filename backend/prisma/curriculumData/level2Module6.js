import {
  OFFICIAL_REFS,
  REVIEWED_BY_LABEL,
  VERIFIED_AT_DATE,
  cleanOfficialRefs,
} from "./level1References.js";

/**
 * LEVEL 2 (MENENGAH) - MODUL 6 (Urutan 2 Level Menengah, kompatibel slug eksisting):
 * Analisis Fundamental: Profitabilitas & Pertumbuhan Kualitas Bisnis
 * 4 Micro-Lessons + 5 Kuis Evaluasi Bloom C2-C3
 */
export const LEVEL2_MODULE_6 = {
  slug: "analisis-profitabilitas-roe-dan-npm",
  title: "Analisis Fundamental: Profitabilitas, Pertumbuhan & Audit Kualitas ROE",
  submoduleTitle: "Pilar Profitabilitas & Growth",
  level: "INTERMEDIATE",
  orderIndex: 2,
  estimatedMinutes: 27,
  isPublished: true,
  summary:
    "Menilai kualitas mesin pencetak laba sebuah perusahaan menggunakan pilar Profitabilitas (ROE, ROA, GPM, OPM, NPM), konsistensi pertumbuhan multi-tahun (Revenue/Net Income Growth & CAGR), serta audit kualitas ROE dengan kerangka DuPont.",
  learningObjectives: [
    "Menghitung dan menafsirkan Return on Equity (ROE) serta Return on Assets (ROA) sesuai standar CFA",
    "Membedah efisiensi bisnis lewat tiga lapis margin: Gross Profit Margin (GPM), Operating Margin (OPM), dan Net Profit Margin (NPM)",
    "Menghitung pertumbuhan tahunan (YoY) dan Compound Annual Growth Rate (CAGR) untuk menguji konsistensi ekspansi",
    "Mengurai ROE menggunakan Dekomposisi DuPont (NPM x Asset Turnover x Equity Multiplier) untuk membedakan laba sehat vs dongkrakan utang",
  ],
  keywords: [
    "ROE",
    "ROA",
    "GPM",
    "OPM",
    "NPM",
    "Revenue Growth",
    "Net Income Growth",
    "CAGR",
    "DuPont Analysis",
  ],
  references: cleanOfficialRefs([
    OFFICIAL_REFS.CFA_FSA_EQUITY,
    OFFICIAL_REFS.DAMODARAN_VALUATION,
    OFFICIAL_REFS.IAI_PSAK_201,
  ]),
  lessons: [
    {
      slug: "return-on-equity-roe-dan-return-on-assets-roa",
      title: "Return on Equity (ROE) & Return on Assets (ROA): Mengukur Efisiensi Penciptaan Laba",
      submoduleTitle: "Efisiensi Modal & Aset",
      orderIndex: 1,
      estimatedDuration: 7,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Memahami dua metrik utama efisiensi manajemen: seberapa besar laba bersih yang dihasilkan dari setiap rupiah modal pemegang saham (ROE) dan dari seluruh aset operasional perusahaan (ROA).",
      learningObjectives: [
        "Menghitung ROE dan ROA dari data Laporan Laba Rugi dan Neraca",
        "Memahami standar komparasi ROE terhadap tingkat imbal hasil bebas risiko (SBN) dan rata-rata sektor",
        "Menjelaskan mengapa perbedaan besar antara ROE dan ROA mengindikasikan penggunaan utang (leverage)",
      ],
      keywords: ["ROE", "ROA", "Profitabilitas", "Ekuitas", "Efisiensi Modal"],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_FSA_EQUITY,
        OFFICIAL_REFS.DAMODARAN_VALUATION,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "CFA Level I FSA • Damodaran",
          bloomLevel: "C2-C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l61-hook",
            type: "callout",
            variant: "info",
            title: "Dua Bisnis Sama-Sama Untung Rp 500 Miliar, Mana yang Lebih Efisien?",
            content:
              "Perusahaan A mencetak laba Rp 500 Miliar dengan modal sendiri (Ekuitas) Rp 2,5 Triliun. Perusahaan B juga untung Rp 500 Miliar, tetapi butuh modal Rp 10 Triliun. Tanpa rasio ROE, keduanya tampak sama; dengan ROE, jelas Perusahaan A empat kali lebih efisien memutar modal pemegang saham.",
          },
          {
            id: "l61-h1",
            type: "heading",
            level: 2,
            content: "1. Formula Resmi ROE dan ROA",
          },
          {
            id: "l61-formula",
            type: "formula",
            title: "Rumus Return on Equity (ROE) & Return on Assets (ROA)",
            expression:
              "ROE = (Laba Bersih Pemilik Entitas Induk / Rata-Rata Total Ekuitas) x 100%\nROA = (Laba Bersih / Rata-Rata Total Aset) x 100%",
            explanation:
              "Dalam praktik analisis standar CFA, penyebut idealnya menggunakan rata-rata Ekuitas/Aset awal dan akhir periode (atau Ekuitas akhir periode pada penyaringan cepat). ROE mengukur hasil bagi pemegang saham, sedangkan ROA mengukur produktivitas seluruh aset (baik dari modal sendiri maupun utang).",
            sourceLabel: "CFA Institute (Financial Ratio Analysis)",
            variables: [
              { symbol: "ROE", meaning: "Tingkat pengembalian atas modal bersih pemegang saham (%)" },
              { symbol: "ROA", meaning: "Tingkat pengembalian atas seluruh aset yang dikelola perusahaan (%)" },
            ],
          },
          {
            id: "l61-h2",
            type: "heading",
            level: 2,
            content: "2. Membaca Patokan ROE & ROA Secara Kontekstual",
          },
          {
            id: "l61-table",
            type: "table",
            hasHeader: true,
            caption: "Panduan Interpretasi Umum ROE & ROA pada Pasar Modal Indonesia",
            sourceLabel: "CFA Institute & Karakteristik Sektor BEI",
            headers: ["Metrik", "Benchmark Umum Non-Bank", "Catatan Khusus Sektor Perbankan"],
            rows: [
              ["ROE", ">= 15% konsisten dianggap sangat efisien (jauh melampaui bunga deposito/SBN ~6%).", "Bank besar berkualitas umumnya mencetak ROE 14% - 22%."],
              ["ROA", ">= 5% - 10% menandakan aset produktif tanpa perlu utang berlebih.", "ROA bank secara alami kecil (1,5% - 3,5%) karena aset bank sangat besar berupa penyaluran kredit dari dana nasabah (DPK)."],
              ["Selisih ROE vs ROA", "Jika ROE sangat tinggi tapi ROA tipis, cek rasio utangnya.", "Selisih besar di bank adalah normal karena model bisnis intermediasi dana pihak ketiga."],
            ],
          },
          {
            id: "l61-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Perhitungan Return on Equity (ROE)",
            question:
              "Emiten barang konsumsi mencatat Laba Bersih pemilik entitas induk Rp 450 Miliar dengan Ekuitas Rp 2.500 Miliar (Rp 2,5 Triliun). Berapakah nilai ROE emiten tersebut?",
            options: [
              { key: "A", text: "15%" },
              { key: "B", text: "18%" },
              { key: "C", text: "20%" },
              { key: "D", text: "22,5%" },
            ],
            correctAnswer: "B",
            explanation:
              "ROE = (Rp 450 Miliar / Rp 2.500 Miliar) x 100% = 18%. Angka ini menandakan setiap Rp 100 modal ekuitas mampu menghasilkan Rp 18 laba bersih dalam setahun.",
          },
          {
            id: "l61-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) ROE mengukur efisiensi laba terhadap modal pemilik (Ekuitas), sedangkan ROA mengukur efisiensi terhadap seluruh Aset. 2) Selalu bandingkan ROE/ROA antar perusahaan dalam sektor yang sama (apple-to-apple). 3) Jangan menilai ROE tinggi secara membabi buta sebelum mengaudit utangnya.",
          },
        ],
      },
    },
    {
      slug: "bedah-margin-laba-gpm-opm-dan-npm",
      title: "Bedah Tiga Lapis Margin: Gross Profit Margin (GPM), Operating Margin (OPM) & NPM",
      submoduleTitle: "Efisiensi Margin Laba",
      orderIndex: 2,
      estimatedDuration: 6,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Memahami bagaimana perusahaan menjaga daya tawar harga (pricing power) dan disiplin biaya melalui tiga lapisan rasio margin: GPM, OPM, dan Net Profit Margin (NPM).",
      learningObjectives: [
        "Menghitung Gross Profit Margin (GPM), Operating Profit Margin (OPM), dan Net Profit Margin (NPM)",
        "Mengidentifikasi letak kekuatan atau kebocoran biaya bisnis dari tren ketiga margin tersebut",
        "Memahami mengapa standar NPM berbeda drastis antar industri (ritel tipis vs perangkat lunak/bank tebal)",
      ],
      keywords: ["GPM", "OPM", "NPM", "Margin Laba", "Pricing Power"],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_FSA_EQUITY,
        OFFICIAL_REFS.IAI_PSAK_201,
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
            id: "l62-hook",
            type: "callout",
            variant: "info",
            title: "Berapa Rupiah yang Tersisa dari Setiap Rp 100 Penjualan?",
            content:
              "Jika sebuah minimarket memiliki Net Profit Margin 3% sementara bank besar punya NPM 35%, apakah minimarket itu buruk? Belum tentu. Margin harus dibaca sesuai model bisnis dan trennya dari tahun ke tahun.",
          },
          {
            id: "l62-h1",
            type: "heading",
            level: 2,
            content: "1. Tiga Lapisan Rasio Margin & Fungsinya",
          },
          {
            id: "l62-formula",
            type: "formula",
            title: "Rumus GPM, OPM, dan NPM",
            expression:
              "GPM = (Laba Kotor / Pendapatan) x 100%\nOPM = (Laba Usaha / Pendapatan) x 100%\nNPM = (Laba Bersih / Pendapatan) x 100%",
            explanation:
              "GPM mencerminkan kekuatan merek dan kendali biaya produksi; OPM mencerminkan efisiensi operasional kantor/pemasaran; NPM mencerminkan hasil bersih akhir setelah beban bunga dan pajak.",
            sourceLabel: "CFA Institute (Profitability Ratios)",
            variables: [
              { symbol: "GPM", meaning: "Gross Profit Margin, indikator pricing power & efisiensi bahan baku" },
              { symbol: "OPM", meaning: "Operating Profit Margin, indikator disiplin biaya operasional inti" },
              { symbol: "NPM", meaning: "Net Profit Margin, persentase pendapatan yang benar-benar menjadi laba bersih" },
            ],
          },
          {
            id: "l62-table",
            type: "table",
            hasHeader: true,
            caption: "Diagnosis Cepat Perubahan Margin Emiten",
            sourceLabel: "CFA Institute FSA",
            headers: ["Gejala yang Terlihat", "Kemungkinan Penyebab Bisnis", "Tindakan Analisis Lanjutan"],
            rows: [
              ["GPM turun tajam", "Harga bahan baku melonjak & perusahaan tidak mampu menaikkan harga jual.", "Cek apakah kenaikan bahan baku bersifat sementara atau perusahaan kalah bersaing."],
              ["GPM stabil, OPM turun", "Beban pemasaran, gaji, atau ekspansi cabang membengkak lebih cepat dari penjualan.", "Evaluasi apakah ekspansi tersebut akan menghasilkan pendapatan baru tahun depan."],
              ["OPM stabil, NPM turun", "Beban bunga utang meningkat tajam atau ada rugi kurs/pajak satu kali.", "Periksa rasio utang (DER) dan catatan atas laporan keuangan."],
            ],
          },
          {
            id: "l62-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Perhitungan Net Profit Margin (NPM)",
            question:
              "Sebuah emiten mencatat Pendapatan Rp 800 Miliar dan Laba Bersih Rp 120 Miliar. Berapakah Net Profit Margin (NPM) emiten tersebut dan apa artinya?",
            options: [
              { key: "A", text: "15% - artinya setiap Rp 100 penjualan menyisakan Rp 15 laba bersih" },
              { key: "B", text: "12% - artinya setiap Rp 100 penjualan menyisakan Rp 12 laba bersih" },
              { key: "C", text: "20% - artinya setiap Rp 100 aset menyisakan Rp 20 kas" },
              { key: "D", text: "6,67% - artinya perusahaan membutuhkan 6,67 tahun untuk balik modal" },
            ],
            correctAnswer: "A",
            explanation:
              "NPM = (Rp 120 Miliar / Rp 800 Miliar) x 100% = 15%, yang berarti Rp 15 dari setiap Rp 100 pendapatan berhasil dipertahankan sebagai laba bersih.",
          },
          {
            id: "l62-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) GPM mengukur kendali produksi dan daya tawar harga, OPM mengukur efisiensi operasional, NPM mengukur sisa laba akhir. 2) Selalu amati tren 3-5 tahun dan bandingkan dengan pesaing satu sektor (ritel bermargin tipis wajar jika perputaran barangnya sangat cepat).",
          },
        ],
      },
    },
    {
      slug: "analisis-pertumbuhan-revenue-net-income-growth-dan-cagr",
      title: "Analisis Pertumbuhan (Growth): Revenue Growth, Net Income Growth & CAGR Multi-Tahun",
      submoduleTitle: "Pilar Pertumbuhan Bisnis",
      orderIndex: 3,
      estimatedDuration: 7,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Mengukur laju ekspansi bisnis secara objektif melalui pertumbuhan Pendapatan dan Laba Bersih tahunan (YoY) serta tingkat pertumbuhan tahunan majemuk (CAGR) untuk menyaring lonjakan sesaat.",
      learningObjectives: [
        "Menghitung laju pertumbuhan tahunan (YoY) Pendapatan dan Laba Bersih",
        "Menghitung dan menafsirkan CAGR (Compound Annual Growth Rate) periode 3 hingga 5 tahun",
        "Membedakan pertumbuhan sehat (Revenue & Net Income tumbuh seiring) dari pertumbuhan semu akibat efisiensi sesaat",
      ],
      keywords: [
        "Revenue Growth",
        "Net Income Growth",
        "CAGR",
        "Pertumbuhan Majemuk",
        "Kualitas Pertumbuhan",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_FSA_EQUITY,
        OFFICIAL_REFS.DAMODARAN_VALUATION,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "CFA Level I Quantitative & Equity Analysis",
          bloomLevel: "C2-C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l63-hook",
            type: "callout",
            variant: "info",
            title: "Mengapa Harga Saham Emiten Bertumbuh Konsisten Cenderung Naik Jangka Panjang?",
            content:
              "Dalam jangka panjang, harga saham mengikuti pertumbuhan laba per sahamnya. Namun pertumbuhan satu tahun saja mudah menipu (misalnya efek pemulihan dari basis rendah tahun lalu). Di sinilah CAGR multi-tahun berperan.",
          },
          {
            id: "l63-h1",
            type: "heading",
            level: 2,
            content: "1. Rumus Pertumbuhan YoY & CAGR Multi-Tahun",
          },
          {
            id: "l63-formula",
            type: "formula",
            title: "Rumus Growth YoY & Compound Annual Growth Rate (CAGR)",
            expression:
              "Growth YoY = ((Nilai Tahun Ini - Nilai Tahun Lalu) / Nilai Tahun Lalu) x 100%\nCAGR       = ((Nilai Akhir / Nilai Awal)^(1 / n) - 1) x 100%",
            explanation:
              "CAGR meratakan fluktuasi naik-turun tahunan menjadi satu angka laju pertumbuhan majemuk tahunan yang setara selama n tahun (misal 3 atau 5 tahun).",
            sourceLabel: "CFA Institute (Quantitative Methods)",
            variables: [
              { symbol: "n", meaning: "Jumlah interval tahun antara Nilai Awal dan Nilai Akhir (misal 2021 ke 2024 berarti n = 3)" },
              { symbol: "Revenue Growth", meaning: "Pertumbuhan permintaan/skala bisnis (Top Line)" },
              { symbol: "Net Income Growth", meaning: "Pertumbuhan laba akhir bagi pemegang saham (Bottom Line)" },
            ],
          },
          {
            id: "l63-h2",
            type: "heading",
            level: 2,
            content: "2. Empat Pola Pertumbuhan Pendapatan vs Laba Bersih",
          },
          {
            id: "l63-table",
            type: "table",
            hasHeader: true,
            caption: "Matriks Membaca Kualitas Pertumbuhan Emiten",
            sourceLabel: "Kerangka Analisis Fundamental Investpedia",
            headers: ["Pola Kinerja", "Interpretasi Bisnis", "Contoh Sinyal"],
            rows: [
              ["Revenue Naik + Net Income Naik Lebih Cepat", "Sangat sehat: penjualan ekspansi sekaligus terjadi skala ekonomi (operating leverage).", "Tanda bisnis kuat dengan margin membaik."],
              ["Revenue Stagnan + Net Income Naik", "Laba naik karena pemangkasan biaya atau pos satu kali. Ada batas maksimal pemangkasan biaya.", "Perlu cek keberlanjutan sumber pertumbuhan ke depan."],
              ["Revenue Naik + Net Income Turun", "Ekspansi agresif menggerus margin (perang diskon atau biaya bunga membengkak).", "Waspada profitless growth bila terjadi berulang."],
              ["Revenue Turun + Net Income Turun", "Bisnis sedang menyusut akibat tekanan siklus komoditas atau kehilangan pangsa pasar.", "Tunggu bukti pemulihan fundamental sebelum menilai murah."],
            ],
          },
          {
            id: "l63-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Interpretasi Kualitas Pertumbuhan Revenue vs Net Income",
            question:
              "Sebuah emiten mencatat Pendapatan 2024 sebesar Rp 2.000 Miliar dan naik menjadi Rp 2.300 Miliar pada 2025, sementara Laba Bersih naik dari Rp 200 Miliar menjadi Rp 240 Miliar. Bagaimana penilaian pertumbuhan emiten ini?",
            options: [
              { key: "A", text: "Revenue tumbuh 15% dan Laba Bersih tumbuh 20% - pertumbuhan berkualitas karena laba tumbuh lebih cepat dari penjualan (margin membaik)" },
              { key: "B", text: "Revenue tumbuh 20% dan Laba Bersih tumbuh 15% - margin sedang menyusut" },
              { key: "C", text: "Keduanya stagnan di 10%" },
              { key: "D", text: "Pertumbuhan tidak sehat karena pendapatan lebih besar dari laba bersih" },
            ],
            correctAnswer: "A",
            explanation:
              "Revenue Growth = (2.300 - 2.000)/2.000 = 15%; Net Income Growth = (240 - 200)/200 = 20%. Laba bersih tumbuh melampaui pertumbuhan pendapatan menandakan efisiensi/margin meningkat.",
          },
          {
            id: "l63-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Evaluasi pertumbuhan minimal 3 hingga 5 tahun menggunakan CAGR agar tidak tertipu lonjakan satu tahun. 2) Pertumbuhan paling berkualitas terjadi saat Pendapatan dan Laba Bersih sama-sama tumbuh positif serta margin terjaga/membaik.",
          },
        ],
      },
    },
    {
      slug: "audit-kualitas-roe-dengan-kerangka-dupont-dasar",
      title: "Audit Kualitas ROE dengan Kerangka DuPont: Membedakan Laba Sehat vs Efek Utang Tinggi",
      submoduleTitle: "Audit Kualitas Profitabilitas",
      orderIndex: 4,
      estimatedDuration: 7,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Mengurai rasio ROE ke dalam 3 mesin penggeraknya (Net Profit Margin, Asset Turnover, dan Equity Multiplier) agar Anda mampu membedakan ROE tinggi yang sehat dari ROE tinggi yang rapuh akibat utang besar.",
      learningObjectives: [
        "Menguraikan rumus 3-komponen Dekomposisi DuPont (ROE = NPM x Asset Turnover x Equity Multiplier)",
        "Membedakan perusahaan dengan ROE tinggi berbasis margin/efisiensi vs ROE tinggi berbasis utang (leverage)",
        "Menjadikan analisis DuPont sebagai jembatan menuju audit solvabilitas (DER) pada Modul 7",
      ],
      keywords: [
        "DuPont Analysis",
        "Asset Turnover",
        "Equity Multiplier",
        "Financial Leverage",
        "Kualitas ROE",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_FSA_EQUITY,
        OFFICIAL_REFS.DAMODARAN_VALUATION,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "CFA Level I (DuPont Decomposition)",
          bloomLevel: "C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l64-hook",
            type: "callout",
            variant: "info",
            title: "Sama-Sama Punya ROE 24%, Tetapi Risiko Keduanya Bak Langit dan Bumi",
            content:
              "Emiten X punya ROE 24% karena produknya sangat laris dan marginnya tebal dengan utang minimal. Emiten Y juga punya ROE 24%, tetapi marginnya tipis dan utangnya 5 kali lipat modal sendiri. Kerangka DuPont langsung membuka kedok perbedaan keduanya.",
          },
          {
            id: "l64-h1",
            type: "heading",
            level: 2,
            content: "1. Tiga Mesin Penggerak ROE (Dekomposisi DuPont)",
          },
          {
            id: "l64-formula",
            type: "formula",
            title: "Persamaan 3-Faktor DuPont",
            expression:
              "ROE = Net Profit Margin (NPM)  x  Asset Turnover  x  Equity Multiplier\nROE = (Laba Bersih / Pendapatan) x (Pendapatan / Aset) x (Aset / Ekuitas)",
            explanation:
              "Secara aljabar, Pendapatan dan Aset saling meniadakan sehingga kembali menjadi Laba Bersih / Ekuitas (ROE). Dengan memecahnya, kita melihat secara persis dari mana sumber ROE tinggi berasal.",
            sourceLabel: "CFA Institute (DuPont Analysis)",
            variables: [
              { symbol: "NPM", meaning: "Efisiensi profitabilitas per rupiah penjualan (daya tawar harga)" },
              { symbol: "Asset Turnover", meaning: "Seberapa cepat perusahaan memutar asetnya menjadi penjualan (efisiensi operasional)" },
              { symbol: "Equity Multiplier", meaning: "Total Aset / Total Ekuitas, pengukur daya ungkit utang (Financial Leverage)" },
            ],
          },
          {
            id: "l64-table",
            type: "table",
            hasHeader: true,
            caption: "Studi Kasus DuPont: Membandingkan Dua Emiten Non-Bank dengan ROE Sama-Sama 24%",
            sourceLabel: "Simulasi Edukatif CFA DuPont",
            headers: ["Komponen DuPont", "Emiten X (Kualitas Bisnis Kuat)", "Emiten Y (Didongkrak Utang Tinggi)"],
            rows: [
              ["Net Profit Margin (NPM)", "16% (margin tebal)", "4% (margin sangat tipis)"],
              ["Asset Turnover", "1,0x (putaran aset sehat)", "1,0x (putaran aset sama)"],
              ["Equity Multiplier (Aset/Ekuitas)", "1,5x (utang sangat konservatif)", "6,0x (utang sangat besar, 5x ekuitas)"],
              ["Hasil Akhir ROE", "16% x 1,0 x 1,5 = 24%", "4% x 1,0 x 6,0 = 24%"],
              ["Ketahanan Saat Krisis", "Tinggi: beban bunga ringan & margin tebal.", "Rapuh: sedikit penurunan penjualan bisa langsung memicu rugi karena beban bunga besar."],
            ],
          },
          {
            id: "l64-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Dekomposisi DuPont (NPM x Asset Turnover x Leverage)",
            question:
              "Sebuah perusahaan non-bank memiliki Net Profit Margin 10%, Asset Turnover 1,2x, dan Equity Multiplier (Aset/Ekuitas) 1,5x. Berapakah ROE perusahaan tersebut menurut rumus DuPont?",
            options: [
              { key: "A", text: "12%" },
              { key: "B", text: "15%" },
              { key: "C", text: "18%" },
              { key: "D", text: "27%" },
            ],
            correctAnswer: "C",
            explanation:
              "ROE = NPM (10%) x Asset Turnover (1,2) x Equity Multiplier (1,5) = 18%.",
          },
          {
            id: "l64-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Kerangka DuPont membongkar ROE menjadi 3 penggerak: Margin (NPM), Perputaran Aset (Asset Turnover), dan Leverage Utang (Equity Multiplier). 2) ROE tinggi dari NPM atau Asset Turnover jauh lebih berkelanjutan daripada ROE tinggi akibat utang berlebihan. 3) Di Modul 7 berikutnya, kita akan mengaudit utang (DER) lebih dalam sebelum menilai harga saham (PER & PBV).",
          },
          {
            id: "l64-mission",
            type: "practice_mission",
            title: "Misi Praktik Modul 6: Adu Profitabilitas & Pertumbuhan 2 Emiten Sejenis",
            objective:
              "Gunakan fitur Stock Comparison di Investpedia untuk membandingkan kualitas profitabilitas (ROE, ROA, NPM) dan pertumbuhan laba dua emiten dalam sektor yang sama.",
            checklist: [
              "Buka fitur Stock Comparison dan pilih 2 emiten dalam sektor sama (misal BBCA vs BBRI, atau ICBP vs MYOR).",
              "Bandingkan angka ROE, ROA, Net Profit Margin, dan pertumbuhan laba keduanya.",
              "Identifikasi emiten mana yang mencetak ROE lebih efisien dan tuliskan alasannya di Catatan Belajar.",
            ],
            targetTab: "komparasi",
            ctaLabel: "Buka Stock Comparison",
          },
        ],
      },
    },
  ],
  quizzes: [
    {
      questionText:
        "Emiten konsumer memiliki Laba Bersih pemilik entitas induk Rp 400 Miliar dan Ekuitas Rp 2.000 Miliar (Rp 2 Triliun). Berapakah nilai Return on Equity (ROE) emiten tersebut?",
      optionA: "10%",
      optionB: "15%",
      optionC: "20%",
      optionD: "25%",
      correctKey: "C",
      explanationText:
        "ROE = (Laba Bersih Rp 400 Miliar / Ekuitas Rp 2.000 Miliar) x 100% = 20%.",
      indicatorConcept: "Perhitungan Return on Equity (ROE)",
    },
    {
      questionText:
        "Sebuah perusahaan mencatat Pendapatan Rp 500 Miliar dan Laba Bersih Rp 75 Miliar dalam setahun. Berapakah Net Profit Margin (NPM) perusahaan tersebut?",
      optionA: "10%",
      optionB: "12%",
      optionC: "15%",
      optionD: "18%",
      correctKey: "C",
      explanationText:
        "NPM = (Laba Bersih Rp 75 Miliar / Pendapatan Rp 500 Miliar) x 100% = 15%.",
      indicatorConcept: "Perhitungan Net Profit Margin (NPM)",
    },
    {
      questionText:
        "Jika Gross Profit Margin (GPM) perusahaan stabil di 45%, tetapi Operating Profit Margin (OPM) turun drastis dari 25% menjadi 14%, di pos manakah sumber pembengkakan biaya paling mungkin terjadi?",
      optionA: "Biaya produksi bahan baku pabrik (COGS)",
      optionB: "Beban usaha operasional (pemasaran, gaji kantor, administrasi umum)",
      optionC: "Tarif PPh Final bursa 0,1%",
      optionD: "Jumlah saham beredar",
      correctKey: "B",
      explanationText:
        "Selisih antara Laba Kotor (GPM) dan Laba Usaha (OPM) adalah beban operasional (penjualan, umum, dan administrasi). Jika GPM stabil namun OPM turun, berarti beban usaha meningkat lebih cepat daripada pendapatan.",
      indicatorConcept: "Analisis Lapisan Margin GPM, OPM, dan NPM",
    },
    {
      questionText:
        "Mengapa investor menengah menilai kinerja pertumbuhan 3 hingga 5 tahun menggunakan CAGR dibandingkan hanya melihat pertumbuhan 1 tahun terakhir?",
      optionA: "Karena CAGR selalu menghasilkan angka lebih besar daripada pertumbuhan tahunan",
      optionB: "Karena CAGR mengukur laju pertumbuhan majemuk tahunan yang konsisten sekaligus menyaring distorsi lonjakan satu tahun",
      optionC: "Karena CAGR menghilangkan kewajiban membaca laporan keuangan",
      optionD: "Karena laporan keuangan 1 tahun terakhir tidak pernah diaudit",
      correctKey: "B",
      explanationText:
        "CAGR meratakan fluktuasi tahunan menjadi satu tingkat pertumbuhan tahunan majemuk sehingga konsistensi ekspansi bisnis jangka menengah terlihat objektif.",
      indicatorConcept: "Analisis Pertumbuhan dan CAGR Multi-Tahun",
    },
    {
      questionText:
        "Dalam Dekomposisi DuPont, dua emiten non-bank sama-sama punya ROE 22%. Emiten A memiliki NPM 14% dan Equity Multiplier 1,4x; Emiten B memiliki NPM 4% dan Equity Multiplier 5,5x. Mana kesimpulan paling tepat?",
      optionA: "Emiten B jauh lebih aman karena utangnya lebih besar",
      optionB: "Emiten A memiliki kualitas ROE lebih sehat karena ditopang margin kuat dengan leverage utang konservatif",
      optionC: "Keduanya memiliki tingkat risiko keuangan yang identik",
      optionD: "ROE tidak dipengaruhi oleh margin maupun utang",
      correctKey: "B",
      explanationText:
        "DuPont menunjukkan ROE Emiten A berasal dari margin bisnis yang sehat dengan utang rendah, sementara ROE Emiten B sangat bergantung pada leverage utang tinggi yang rentan saat suku bunga naik atau ekonomi melambat.",
      indicatorConcept: "Audit Kualitas ROE dengan Kerangka DuPont",
    },
  ],
};
