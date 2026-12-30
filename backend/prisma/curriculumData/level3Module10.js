import {
  OFFICIAL_REFS,
  REVIEWED_BY_LABEL,
  VERIFIED_AT_DATE,
  cleanOfficialRefs,
} from "./level1References.js";

/**
 * LEVEL 3 (MAHIR) - MODUL 10 (Urutan 2 Level Mahir):
 * Strategi Investasi Jangka Panjang, Historical Backtesting & DCA Mode Lot Realistis
 * 4 Micro-Lessons + 5 Kuis Evaluasi Bloom C3-C4
 */
export const LEVEL3_MODULE_10 = {
  slug: "strategi-investasi-jangka-panjang-dan-dca",
  title: "Strategi Investasi Jangka Panjang, Historical Backtesting & DCA Mode Lot Realistis",
  submoduleTitle: "Simulasi Historis, DCA & Strategi",
  level: "ADVANCED",
  orderIndex: 2,
  estimatedMinutes: 30,
  isPublished: true,
  summary:
    "Menguasai mesin simulasi kuantitatif Sub-Sistem 2 Investpedia (Historical Backtesting Lump Sum dan DCA Realistic Lot Mode dengan Cash Rollover) serta membedah tiga mazhab strategi investasi jangka panjang: Value Investing (Margin of Safety), Growth Investing, dan Dividend Investing.",
  learningObjectives: [
    "Menjelaskan mekanisme Simulasi Investasi Historis (Lump Sum), pengelolaan sisa kas lot, isolasi skenario, dan bahaya bias hindsight/overfitting",
    "Menerapkan algoritma DCA Mode Lot Realistis (1 lot = 100 lembar, Cash Rollover, pergeseran hari libur bursa) serta membandingkan profil DCA vs Lump Sum",
    "Menghitung dan menerapkan prinsip Margin of Safety dalam Value Investing (Graham & Klarman)",
    "Membedakan karakteristik, keunggulan, dan risiko Growth Investing vs Dividend Investing sesuai profil tujuan investor",
  ],
  keywords: [
    "Historical Backtesting",
    "Lump Sum",
    "Hindsight Bias",
    "Dollar-Cost Averaging",
    "DCA Realistic Lot Mode",
    "Cash Rollover",
    "Value Investing",
    "Margin of Safety",
    "Growth Investing",
    "Dividend Investing",
  ],
  references: cleanOfficialRefs([
    OFFICIAL_REFS.BEI_PERATURAN_IIA,
    OFFICIAL_REFS.GRAHAM_INTELLIGENT,
    OFFICIAL_REFS.KLARMAN_MOS,
    OFFICIAL_REFS.FISHER_GROWTH,
    OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
  ]),
  lessons: [
    {
      slug: "simulasi-investasi-historis-historical-backtesting-dan-bias-hindsight",
      title: "Simulasi Investasi Historis (Backtesting Mode Lump Sum): Cara Kerja, Isolasi & Bahaya Bias Hindsight",
      submoduleTitle: "Historical Backtesting (Lump Sum)",
      orderIndex: 1,
      estimatedDuration: 7,
      difficultyLevel: "ADVANCED",
      summary:
        "Memahami cara kerja fitur Historical Simulator di Investpedia (eksekusi Lump Sum berbasis harga penutupan historis BEI, sisa kas lot, dan isolasi penuh dari saldo virtual utama) serta jebakan kognitif backtesting seperti Hindsight Bias dan Survivorship Bias.",
      learningObjectives: [
        "Menjelaskan alur kalkulasi Historical Backtesting Mode Lump Sum (entry bar, floor lot bulat, remaining cash, exit valuation)",
        "Memahami mengapa Historical Simulator dan DCA Simulator terisolasi penuh dari saldo kas Virtual Trading utama",
        "Mengidentifikasi 3 bias utama saat membaca hasil backtesting: Hindsight Bias, Cherry-Picking Date, dan Survivorship Bias",
      ],
      keywords: [
        "Historical Backtesting",
        "Lump Sum",
        "Remaining Cash",
        "Hindsight Bias",
        "Survivorship Bias",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
        OFFICIAL_REFS.BEI_PERATURAN_IIA,
        OFFICIAL_REFS.OJK_SIKAPI,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "CFA Backtesting Standards • OJK • historicalSimService Investpedia",
          bloomLevel: "C3-C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l101-hook",
            type: "callout",
            variant: "info",
            title: "Kinerja Masa Lalu Adalah Laboratorium Belajar, Bukan Mesin Peramal Masa Depan",
            content:
              "Pernah berpikir 'Andaikan saya menaruh Rp 20 Juta di saham BBCA sejak 2021'? Historical Simulator membantu Anda menguji skenario tersebut secara objektif pada data historis nyata BEI, sekaligus melatih kepekaan terhadap jebakan bias masa lalu.",
          },
          {
            id: "l101-h1",
            type: "heading",
            level: 2,
            content: "1. Cara Kerja Mesin Historical Simulator (Lump Sum) Investpedia",
          },
          {
            id: "l101-formula",
            type: "formula",
            title: "Algoritma Historical Backtesting Mode Lump Sum Realistis",
            expression:
              "Harga 1 Lot Masuk = Harga Penutupan Hari Bursa Aktif (>= startDate) x 100\nJumlah Lot Dibeli = floor(Modal Awal / Harga 1 Lot Masuk)\nSisa Kas (Cash)   = Modal Awal - (Jumlah Lot x Harga 1 Lot Masuk)\nNilai Akhir Total = (Jumlah Lot x 100 x Harga Keluar) + Sisa Kas",
            explanation:
              "Jika startDate jatuh pada hari libur bursa, sistem otomatis bergeser ke hari bursa aktif berikutnya; jika endDate hari libur, sistem mengambil hari bursa aktif terakhir sebelumnya. Seluruh skenario terisolasi penuh (isolatedFromVirtualBalance) sehingga tidak mengubah saldo Virtual Trading utama.",
            sourceLabel: "Peraturan BEI No. II-A & Mesin historicalSimService Investpedia",
            variables: [
              { symbol: "Sisa Kas", meaning: "Uang kembalian yang tidak cukup membeli 1 lot penuh; tetap dihitung dalam Nilai Akhir Total (tidak hangus)" },
              { symbol: "Isolasi Skenario", meaning: "Bebas bereksperimen ratusan kali tanpa merusak catatan Portofolio Virtual maupun skor PHS" },
            ],
          },
          {
            id: "l101-h2",
            type: "heading",
            level: 2,
            content: "2. Tiga Jebakan Bias yang Wajib Dihindari Saat Membaca Backtest",
          },
          {
            id: "l101-list",
            type: "list",
            ordered: true,
            items: [
              "**Hindsight Bias (Merasa 'Sudah Tahu dari Dulu')**: Melihat grafik masa lalu yang sudah terjadi membuat risiko krisis saat itu terasa mudah dilewati, padahal di dunia nyata kita tidak tahu kapan harga berhenti turun.",
              "**Date Cherry-Picking**: Memilih tanggal mulai tepat di dasar krisis (misal Maret 2020) membuat return tampak luar biasa; uji juga skenario terburuk dengan memulai tepat di puncak sebelum krisis.",
              "**Survivorship Bias**: Kita cenderung hanya menguji saham yang hari ini masih bertahan dan sukses di IDX80, melupakan emiten masa lalu yang gagal atau delisting.",
            ],
          },
          {
            id: "l101-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Kalkulasi Lump Sum Lot Bulat dan Sisa Kas Historical Simulator",
            question:
              "Anda menguji Historical Backtesting dengan modal Rp 10.000.000 pada saham X saat harga masuk Rp 4.500/lembar (Rp 450.000/lot), dan harga keluar setahun kemudian Rp 5.000/lembar. Berapa lot dibeli, sisa kas, dan nilai akhir totalnya?",
            options: [
              { key: "A", text: "22 lot dibeli (Rp 9.900.000), sisa kas Rp 100.000, nilai akhir total Rp 11.100.000 (+11,0%)" },
              { key: "B", text: "22,22 lot dibeli, sisa kas Rp 0, nilai akhir Rp 11.111.111" },
              { key: "C", text: "20 lot dibeli, sisa kas Rp 1.000.000, nilai akhir Rp 10.000.000" },
              { key: "D", text: "22 lot dibeli, sisa kas Rp 100.000 hangus, nilai akhir Rp 11.000.000" },
            ],
            correctAnswer: "A",
            explanation:
              "floor(10.000.000 / 450.000) = 22 lot (2.200 lembar = Rp 9.900.000). Sisa kas Rp 100.000 tidak hangus. Nilai saham akhir = 2.200 x Rp 5.000 = Rp 11.000.000 + sisa kas Rp 100.000 = Rp 11.100.000.",
          },
          {
            id: "l101-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Historical Simulator mematuhi satuan lot penuh BEI (100 lembar), menyimpan sisa kas secara akurat, dan terisolasi dari saldo virtual utama. 2) Uji berbagai rentang tanggal (termasuk puncak sebelum krisis) agar tidak terjebak Hindsight Bias dan Cherry-Picking.",
          },
        ],
      },
    },
    {
      slug: "simulasi-dca-mode-lot-realistis-cash-rollover-vs-lump-sum",
      title: "Simulasi Dollar-Cost Averaging (DCA) Mode Lot Realistis & Cash Rollover vs Lump Sum",
      submoduleTitle: "DCA Realistic Lot Mode",
      orderIndex: 2,
      estimatedDuration: 8,
      difficultyLevel: "ADVANCED",
      summary:
        "Memahami keunggulan DCA Mode Lot Realistis di Investpedia dibandingkan kalkulator DCA fraksional biasa: mekanisme Cash Rollover bulanan, penyesuaian hari libur bursa, serta perbandingan empiris DCA vs Lump Sum.",
      learningObjectives: [
        "Menghitung alur bulanan DCA Realistic Lot Mode: Dana Tersedia = Anggaran Bulanan + Cash Rollover bulan lalu",
        "Menjelaskan bagaimana sistem menangani bulan di mana dana belum cukup membeli 1 lot penuh dan tanggal eksekusi yang jatuh pada hari libur bursa",
        "Membandingkan kapan strategi DCA lebih unggul secara psikologis/risiko dibanding Lump Sum",
      ],
      keywords: [
        "Dollar-Cost Averaging",
        "DCA Realistic Lot Mode",
        "Cash Rollover",
        "Holiday Shifting",
        "DCA vs Lump Sum",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.BEI_PERATURAN_IIA,
        OFFICIAL_REFS.GRAHAM_INTELLIGENT,
        OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Peraturan BEI No. II-A • Benjamin Graham • dcaService Investpedia",
          bloomLevel: "C3-C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l102-hook",
            type: "callout",
            variant: "info",
            title: "Anggaran Nabung Saham Rp 500.000/Bulan, Harga 1 Lot Rp 885.000: Bisa DCA?",
            content:
              "Kalkulator saham luar negeri sering mengasumsikan Anda bisa membeli 0,56 lot (fraksional) yang mustahil dilakukan di Pasar Reguler BEI. Investpedia menggunakan DCA Mode Lot Realistis dengan Cash Rollover agar hasil simulasi 100% sesuai aturan BEI.",
          },
          {
            id: "l102-h1",
            type: "heading",
            level: 2,
            content: "1. Algoritma DCA Mode Lot Realistis & Cash Rollover (BR-DCA)",
          },
          {
            id: "l102-formula",
            type: "formula",
            title: "Algoritma Bulanan DCA Realistic Lot Mode Investpedia",
            expression:
              "Dana Tersedia (Bulan t)  = Anggaran Bulanan + Rollover Kas (Bulan t-1)\nLot Dibeli (Bulan t)     = floor(Dana Tersedia / (Harga Penutupan x 100))\nRollover Kas (Bulan t)   = Dana Tersedia - (Lot Dibeli x Harga Penutupan x 100)",
            explanation:
              "Jika tanggal eksekusi rutin (misal tanggal 1) jatuh di hari Sabtu/Minggu/libur bursa, sistem otomatis bergeser ke hari perdagangan bursa aktif berikutnya (Next Trading Day). Jika dana belum cukup 1 lot (Lot Dibeli = 0), seluruh dana otomatis disimpan sebagai Cash Rollover untuk bulan depan.",
            sourceLabel: "Peraturan BEI No. II-A & Mesin dcaService Investpedia",
            variables: [
              { symbol: "Cash Rollover", meaning: "Akumulasi sisa kas yang belum cukup membeli 1 lot penuh; digabungkan otomatis pada anggaran bulan berikutnya" },
              { symbol: "Average Cost", meaning: "Total dana dibelanjakan ke saham dibagi total lembar terkumpul (lebih banyak lot terbeli saat harga diskon)" },
            ],
          },
          {
            id: "l102-table",
            type: "table",
            hasHeader: true,
            caption: "Simulasi 3 Bulan DCA Mode Lot Realistis (Anggaran Rp 500.000/bulan)",
            sourceLabel: "Simulasi Edukatif Cash Rollover BEI",
            headers: ["Bulan", "Harga / Lot", "Dana Tersedia", "Lot Dibeli", "Cash Rollover Akhir"],
            rows: [
              ["Bulan 1", "Rp 850.000 (Rp 8.500/lbr)", "Rp 500.000", "0 lot (belum cukup 1 lot)", "Rp 500.000"],
              ["Bulan 2", "Rp 800.000 (Rp 8.000/lbr)", "Rp 500.000 + Rp 500.000 = Rp 1.000.000", "1 lot (Rp 800.000)", "Rp 200.000"],
              ["Bulan 3", "Rp 700.000 (Rp 7.000/lbr)", "Rp 500.000 + Rp 200.000 = Rp 700.000", "1 lot (Rp 700.000)", "Rp 0"],
            ],
          },
          {
            id: "l102-h2",
            type: "heading",
            level: 2,
            content: "2. Kapan DCA vs Lump Sum Lebih Tepat?",
          },
          {
            id: "l102-p1",
            type: "paragraph",
            content:
              "Dalam pasar yang terus naik stabil (*bull market*), **Lump Sum** secara matematis cenderung menghasilkan return lebih tinggi karena seluruh modal langsung bekerja sejak hari pertama. Namun pada pasar yang bergejolak/turun lebih dulu (*volatile/sideways/bear market*), **DCA** secara otomatis membeli lebih banyak lot saat harga turun sehingga menurunkan harga beli rata-rata, sekaligus paling realistis bagi karyawan/mahasiswa yang berinvestasi dari arus kas gaji bulanan tanpa stres menebak titik terendah pasar.",
          },
          {
            id: "l102-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Mekanisme Cash Rollover DCA Realistic Lot Mode",
            question:
              "Investor menjalankan DCA rutin Rp 600.000/bulan pada saham berharga Rp 4.500/lembar (Rp 450.000/lot) selama 2 bulan (asumsi harga tetap). Berapakah total lot terbeli dan sisa Cash Rollover setelah Bulan ke-2?",
            options: [
              { key: "A", text: "Bulan 1 beli 1 lot (rollover Rp 150.000); Bulan 2 dana Rp 750.000 beli 1 lot (rollover Rp 300.000) -> Total 2 lot, rollover Rp 300.000" },
              { key: "B", text: "Bulan 1 beli 1,33 lot; Bulan 2 beli 1,33 lot -> Total 2,66 lot" },
              { key: "C", text: "Total 2 lot, sisa Rp 150.000 hangus setiap akhir bulan" },
              { key: "D", text: "Total 3 lot tanpa sisa kas" },
            ],
            correctAnswer: "A",
            explanation:
              "Bulan 1: Rp 600rb -> 1 lot (Rp 450rb), rollover Rp 150rb. Bulan 2: Rp 600rb + Rp 150rb = Rp 750rb -> 1 lot (Rp 450rb), rollover Rp 300rb. (Di Bulan 3: Rp 600rb + Rp 300rb = Rp 900rb -> bisa beli 2 lot sekaligus!).",
          },
          {
            id: "l102-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) DCA Mode Lot Realistis menjaga kepatuhan 1 lot = 100 lembar lewat Cash Rollover dan pergeseran otomatis hari libur bursa. 2) DCA menghilangkan stres market timing dan sangat cocok untuk arus kas gaji bulanan.",
          },
        ],
      },
    },
    {
      slug: "value-investing-dan-prinsip-margin-of-safety",
      title: "Value Investing & Prinsip Margin of Safety: Membeli Bisnis Berkualitas di Bawah Nilai Intrinsik",
      submoduleTitle: "Mazhab Value Investing",
      orderIndex: 3,
      estimatedDuration: 8,
      difficultyLevel: "ADVANCED",
      summary:
        "Memahami filosofi inti Benjamin Graham dan Seth Klarman: membedakan Harga Pasar dari Nilai Intrinsik serta menerapkan bantalan keamanan (Margin of Safety) untuk melindungi modal dari ketidakpastian dan kesalahan estimasi.",
      learningObjectives: [
        "Membedakan konsep Harga Pasar (Market Price) dari Nilai Intrinsik (Intrinsic Value)",
        "Menghitung persentase Margin of Safety (MoS) dari estimasi nilai wajar dan harga pasar saat ini",
        "Menjelaskan mengapa Margin of Safety berfungsi melindungi modal saat proyeksi bisnis meleset atau ekonomi melambat",
      ],
      keywords: [
        "Value Investing",
        "Nilai Intrinsik",
        "Margin of Safety",
        "Benjamin Graham",
        "Seth Klarman",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.GRAHAM_INTELLIGENT,
        OFFICIAL_REFS.KLARMAN_MOS,
        OFFICIAL_REFS.DAMODARAN_VALUATION,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Benjamin Graham • Seth Klarman • Damodaran",
          bloomLevel: "C3-C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l103-hook",
            type: "callout",
            variant: "info",
            title: "Analogi Jembatan Insinyur: Mengapa Jembatan untuk Truk 10 Ton Dibangun Mampu Menahan 30 Ton?",
            content:
              "Tidak ada insinyur yang membangun jembatan pas-pasan hanya kuat menahan 10,1 ton. Dalam investasi, Benjamin Graham menyebut bantalan pengaman tersebut sebagai Margin of Safety: ruang kesalahan agar modal tetap terlindungi meski estimasi kita tidak sempurna.",
          },
          {
            id: "l103-h1",
            type: "heading",
            level: 2,
            content: "1. Rumus Margin of Safety & Rentang Nilai Intrinsik",
          },
          {
            id: "l103-formula",
            type: "formula",
            title: "Formula Margin of Safety (MoS)",
            expression:
              "Margin of Safety (%) = ((Estimasi Nilai Intrinsik - Harga Pasar Saat Ini) / Estimasi Nilai Intrinsik) x 100%",
            explanation:
              "Semakin besar ketidakpastian bisnis atau siklikalnya sektor, semakin lebar Margin of Safety yang dibutuhkan (umumnya 20% hingga 35%+ pada pendekatan konservatif). Ingat: Nilai Intrinsik adalah RENTANG estimasi, bukan angka pasti tunggal.",
            sourceLabel: "Benjamin Graham & Seth Klarman (Margin of Safety)",
            variables: [
              { symbol: "Nilai Intrinsik", meaning: "Taksiran konservatif nilai bisnis berbasis kapasitas arus kas, laba, dan aset jangka panjang" },
              { symbol: "MoS", meaning: "Persentase diskon harga pasar terhadap nilai intrinsik sebagai peredam risiko kesalahan analisis" },
            ],
          },
          {
            id: "l103-quote",
            type: "quote",
            content:
              "Harga adalah apa yang Anda bayar; nilai adalah apa yang Anda dapatkan. Margin of Safety ada untuk membuat proyeksi yang presisi menjadi tidak mutlak diperlukan.",
            author: "Benjamin Graham & Warren Buffett",
            role: "Tradisi Value Investing",
          },
          {
            id: "l103-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Kalkulasi dan Fungsi Margin of Safety",
            question:
              "Berdasarkan riset fundamental konservatif (PER historis, PBV-ROE, dan FCF), Anda menaksir rentang nilai wajar saham M di sekitar Rp 4.000/lembar. Jika Anda mensyaratkan Margin of Safety minimal 25%, berapakah batas harga beli maksimal Anda?",
            options: [
              { key: "A", text: "Rp 3.500 per lembar" },
              { key: "B", text: "Rp 3.000 per lembar" },
              { key: "C", text: "Rp 2.500 per lembar" },
              { key: "D", text: "Rp 5.000 per lembar" },
            ],
            correctAnswer: "B",
            explanation:
              "Batas harga beli dengan MoS 25% = Rp 4.000 x (1 - 0,25) = Rp 3.000 per lembar. Diskon Rp 1.000 memberi bantalan jika kinerja aktual ternyata sedikit di bawah perkiraan.",
          },
          {
            id: "l103-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Value Investing berfokus membeli bisnis sehat dengan diskon memadai dari nilai intrinsiknya. 2) Margin of Safety melindungi modal dari ketidakpastian masa depan dan risiko salah hitung.",
          },
        ],
      },
    },
    {
      slug: "growth-investing-vs-dividend-investing-menyelaraskan-strategi",
      title: "Growth Investing vs Dividend Investing: Menyelaraskan Strategi dengan Tujuan & Profil Risiko",
      submoduleTitle: "Strategi Growth vs Dividend",
      orderIndex: 4,
      estimatedDuration: 7,
      difficultyLevel: "ADVANCED",
      summary:
        "Membandingkan secara objektif tiga gaya investasi jangka panjang (Value, Growth ala Philip Fisher, dan Dividend Investing) agar Anda mampu merancang kombinasi portofolio yang selaras dengan tahap usia, kebutuhan arus kas, dan profil risiko.",
      learningObjectives: [
        "Membandingkan fokus rasio, karakteristik emiten, dan sumber imbal hasil pada Value, Growth, dan Dividend Investing",
        "Mengidentifikasi jebakan Dividend Trap (Dividend Yield sangat tinggi tapi laba/FCF menyusut dan payout ratio >100%)",
        "Menyusun kombinasi strategi (Core-Satellite) yang selaras dengan tujuan keuangan pribadi",
      ],
      keywords: [
        "Growth Investing",
        "Dividend Investing",
        "Dividend Payout Ratio",
        "Dividend Trap",
        "Core-Satellite Strategy",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.FISHER_GROWTH,
        OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
        OFFICIAL_REFS.LYNCH_ONE_UP,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Philip Fisher • Peter Lynch • CFA Equity Strategies",
          bloomLevel: "C3-C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l104-hook",
            type: "callout",
            variant: "info",
            title: "Tidak Ada Satu Gaya Investasi Terbaik untuk Semua Orang",
            content:
              "Mahasiswa usia 21 tahun yang mengejar akumulasi jangka 15 tahun memiliki kebutuhan berbeda dengan pensiunan usia 60 tahun yang membutuhkan arus kas dividen rutin. Kuncinya adalah keselarasan strategi dengan tujuan dan psikologi Anda.",
          },
          {
            id: "l104-h1",
            type: "heading",
            level: 2,
            content: "1. Peta Perbandingan Value vs Growth vs Dividend Investing",
          },
          {
            id: "l104-table",
            type: "table",
            hasHeader: true,
            caption: "Karakteristik 3 Gaya Investasi Saham Jangka Panjang",
            sourceLabel: "CFA Equity Strategies & Philip Fisher",
            headers: ["Dimensi", "Value Investing", "Growth Investing (Philip Fisher)", "Dividend Investing"],
            rows: [
              ["Fokus Emiten", "Bisnis sehat yang sedang terdiskon di bawah nilai intrinsik (MoS).", "Perusahaan ekspansif dengan pertumbuhan pendapatan & laba cepat (CAGR tinggi) + Moat kuat.", "Perusahaan mapan dengan arus kas FCF kuat dan rekam jejak dividen tunai konsisten."],
              ["Metrik Kunci", "PER, PBV vs ROE, EV/EBITDA, Margin of Safety.", "Revenue & EPS Growth, ROE tinggi, PEG Ratio, Reinvestment Rate.", "Dividend Yield, Dividend Payout Ratio (DPR), stabilitas FCF & histori pembagian 5 tahun."],
              ["Risiko Khas", "Value Trap (murah karena bisnis mulai usang).", "Valuasi mahal rentan terkoreksi tajam jika pertumbuhan melambat.", "Dividend Trap (yield tampak 15% karena harga jatuh atau laba komoditas sesaat)."],
            ],
          },
          {
            id: "l104-mvf",
            type: "myth_vs_fact",
            title: "Mitos vs Fakta Dividend Investing",
            items: [
              {
                myth: "Saham dengan Dividend Yield 18% selalu merupakan investasi pendapatan pasif paling aman.",
                fact: "Waspadai Dividend Trap! Yield tinggi pada emiten komoditas sering terjadi hanya saat harga komoditas di puncak siklus, lalu tahun depan dividen anjlok dan harga saham turun melampaui nilai dividennya. Cek konsistensi 5 tahun dan kemampuan Free Cash Flow.",
                sourceLabel: "CFA Equity Strategies",
              },
            ],
          },
          {
            id: "l104-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Identifikasi Dividend Trap dan Dividend Payout Ratio (DPR)",
            question:
              "Emiten Z menawarkan Dividend Yield 14%, tetapi Dividend Payout Ratio-nya 140% (membagi dividen melebihi laba bersih dengan mengambil utang) dan Free Cash Flow negatif. Situasi ini disebut...",
            options: [
              { key: "A", text: "Dividend Trap - pembagian dividen tidak berkelanjutan secara fundamental dan berisiko turun drastis di masa depan" },
              { key: "B", text: "Margin of Safety sempurna" },
              { key: "C", text: "Pertumbuhan organik sehat" },
              { key: "D", text: "Efek Compounding tanpa risiko" },
            ],
            correctAnswer: "A",
            explanation:
              "Dividen yang berkelanjutan wajib dibiayai dari laba dan Free Cash Flow positif dengan DPR proporsional. Membagi dividen dari utang saat FCF negatif adalah tanda klasik Dividend Trap.",
          },
          {
            id: "l104-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Value, Growth, dan Dividend Investing dapat dikombinasikan (misal portofolio inti di emiten kualitas/dividen + satelit di emiten bertumbuh). 2) Selalu uji keberlanjutan dividen lewat FCF & histori 5 tahun agar terhindar dari Dividend Trap.",
          },
          {
            id: "l104-mission",
            type: "practice_mission",
            title: "Misi Praktik Modul 10: Adu DCA Realistic Lot Mode vs Historical Lump Sum",
            objective:
              "Bandingkan langsung hasil akumulasi DCA Mode Lot Realistis (dengan Cash Rollover) melawan Lump Sum pada emiten IDX80 yang sama di Investpedia.",
            checklist: [
              "Buka DCA Simulator, pilih 1 emiten IDX80 (misal BBRI atau BBCA), atur anggaran bulanan dan periode 12 hingga 24 bulan.",
              "Amati tabel eksekusi bulanan: cek bulan mana terjadi pergeseran hari libur bursa dan berapa Cash Rollover yang terakumulasi.",
              "Bandingkan hasil akhir DCA melawan komparasi Lump Sum yang ditampilkan, lalu catat pelajaran utamanya di Catatan Belajar.",
            ],
            targetTab: "simulasi-dca",
            ctaLabel: "Buka DCA Simulator",
          },
        ],
      },
    },
  ],
  quizzes: [
    {
      questionText:
        "Dalam Simulasi Investasi Historis (Historical Backtesting) Investpedia, mengapa kita dianjurkan menguji beberapa rentang tanggal berbeda termasuk periode tepat sebelum krisis pasar?",
      optionA: "Untuk menghindari bias pemilihan tanggal (Cherry-Picking) dan Hindsight Bias agar kita melihat risiko penurunan riil suatu saham",
      optionB: "Karena simulasi hanya boleh dijalankan pada tahun genap",
      optionC: "Agar saldo Virtual Trading utama bertambah otomatis",
      optionD: "Untuk memastikan harga saham selalu naik di setiap tanggal",
      correctKey: "A",
      explanationText:
        "Menguji berbagai periode (termasuk masuk di puncak sebelum koreksi) mencegah ilusi return tinggi akibat Cherry-Picking dan melatih kesiapan menghadapi drawdown nyata.",
      indicatorConcept: "Bias Historical Backtesting (Hindsight & Cherry-Picking)",
    },
    {
      questionText:
        "Dalam DCA Mode Lot Realistis di Investpedia, apa yang terjadi jika anggaran bulanan Rp 500.000 belum cukup membeli 1 lot saham seharga Rp 8.850/lembar (Rp 885.000/lot)?",
      optionA: "Sistem membeli 0,56 lot pecahan secara paksa",
      optionB: "Pembelian bulan itu adalah 0 lot dan seluruh Rp 500.000 disimpan sebagai Cash Rollover untuk digabungkan ke anggaran bulan berikutnya",
      optionC: "Dana Rp 500.000 hangus otomatis di akhir bulan",
      optionD: "Sistem meminjam dana otomatis dari broker",
      correctKey: "B",
      explanationText:
        "Mengikuti Peraturan BEI No. II-A (1 lot = 100 lembar), sistem menyimpan dana yang belum mencukupi 1 lot penuh sebagai Cash Rollover agar dapat mengeksekusi lot bulat di bulan berikutnya.",
      indicatorConcept: "DCA Realistic Lot Mode dan Cash Rollover",
    },
    {
      questionText:
        "Pada tanggal 1 setiap bulan yang dipilih sebagai jadwal DCA, ternyata jatuh pada hari Minggu (bursa libur). Bagaimana mesin DCA Investpedia memproses eksekusi bulan tersebut?",
      optionA: "Membatalkan seluruh simulasi",
      optionB: "Menggeser tanggal eksekusi secara otomatis ke hari perdagangan bursa aktif berikutnya (Next Trading Day)",
      optionC: "Menggunakan harga acak buatan",
      optionD: "Melewati bulan tersebut tanpa menambah anggaran",
      correctKey: "B",
      explanationText:
        "Mesin DCA memakai aturan Next Trading Day (findNextTradingBar) sehingga transaksi dieksekusi pada harga penutupan hari bursa aktif terdekat setelah tanggal target.",
      indicatorConcept: "Penanganan Hari Libur Bursa pada Simulasi DCA",
    },
    {
      questionText:
        "Menurut Benjamin Graham dan Seth Klarman, apa fungsi utama Margin of Safety dalam strategi Value Investing?",
      optionA: "Menghilangkan seluruh volatilitas harian pasar saham",
      optionB: "Memberikan bantalan pengaman terhadap ketidakpastian bisnis dan kesalahan estimasi nilai intrinsik dengan membeli pada harga terdiskon",
      optionC: "Menjamin keuntungan cepat dalam 1 minggu",
      optionD: "Menghindari pembayaran pajak dividen",
      correctKey: "B",
      explanationText:
        "Margin of Safety melindungi modal dari kesalahan perhitungan analis maupun kejadian tak terduga dengan mensyaratkan selisih diskon antara estimasi nilai intrinsik dan harga beli.",
      indicatorConcept: "Prinsip Margin of Safety (Value Investing)",
    },
    {
      questionText:
        "Indikator kombinasi manakah yang paling tepat untuk mendeteksi keberlanjutan dividen agar terhindar dari Dividend Trap?",
      optionA: "Hanya memilih saham dengan Dividend Yield paling tinggi di urutan pertama screener",
      optionB: "Memeriksa konsistensi pembagian dividen 5 tahun terakhir, Dividend Payout Ratio (DPR) wajar, dan kecukupan Free Cash Flow (FCF)",
      optionC: "Membeli tepat 1 hari sebelum Ex Date lalu langsung menjual tanpa melihat laporan keuangan",
      optionD: "Memilih emiten yang membagi dividen dengan menambah utang baru",
      correctKey: "B",
      explanationText:
        "Dividen yang sehat dan berkelanjutan ditopang oleh Free Cash Flow positif, rasio pembayaran (DPR) yang tidak mengorbankan modal kerja, serta rekam jejak konsisten lintas siklus.",
      indicatorConcept: "Evaluasi Dividend Investing vs Dividend Trap",
    },
  ],
};
