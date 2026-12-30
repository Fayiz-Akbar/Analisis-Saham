import {
  OFFICIAL_REFS,
  REVIEWED_BY_LABEL,
  VERIFIED_AT_DATE,
  cleanOfficialRefs,
} from "./level1References.js";

/**
 * LEVEL 3 (MAHIR) - MODUL 12 (Urutan 4 Level Mahir - Capstone Penutup Seluruh Kurikulum):
 * Behavioral Finance Tingkat Lanjut, Investment Thesis & Studi Kasus Komprehensif End-to-End
 * 4 Micro-Lessons + 5 Kuis Evaluasi Bloom C3-C4
 */
export const LEVEL3_MODULE_12 = {
  slug: "behavioral-finance-dan-investment-thesis",
  title: "Behavioral Finance Tingkat Lanjut, Investment Thesis & Studi Kasus End-to-End",
  submoduleTitle: "Behavioral Finance & Capstone End-to-End",
  level: "ADVANCED",
  orderIndex: 4,
  estimatedMinutes: 32,
  isPublished: true,
  summary:
    "Puncak perjalanan kurikulum Investpedia: mengatasi bias kognitif tingkat lanjut (Anchoring, Confirmation Bias, Sunk Cost, Disposition Effect), menyusun Investment Thesis tertulis lengkap dengan deteksi Accounting Red Flags (Howard Schilit), menguasai disiplin menjual (Sell Discipline), serta menuntaskan studi kasus komprehensif end-to-end seluruh fitur Investpedia.",
  learningObjectives: [
    "Mengenali dan memitigasi 4 bias kognitif lanjutan (Anchoring, Confirmation Bias, Sunk Cost Fallacy, Disposition Effect) menurut Kahneman & CFA Behavioral Finance",
    "Menyusun Investment Thesis tertulis 5 komponen, Pre-Buy Checklist, serta mendeteksi Accounting Red Flags pada laporan keuangan (Howard Schilit)",
    "Menerapkan 3 kriteria objektif Sell Discipline (Philip Fisher & Benjamin Graham) untuk membedakan tesis rusak dari fluktuasi harga normal",
    "Menjalankan alur kerja riset, simulasi, eksekusi virtual, dan audit PHS secara menyeluruh (end-to-end) pada ekosistem Investpedia",
  ],
  keywords: [
    "Behavioral Finance",
    "Anchoring",
    "Confirmation Bias",
    "Sunk Cost Fallacy",
    "Disposition Effect",
    "Investment Thesis",
    "Accounting Red Flags",
    "Sell Discipline",
    "Capstone End-to-End",
  ],
  references: cleanOfficialRefs([
    OFFICIAL_REFS.KAHNEMAN_PROSPECT,
    OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
    OFFICIAL_REFS.SCHILIT_SHENANIGANS,
    OFFICIAL_REFS.FISHER_GROWTH,
    OFFICIAL_REFS.GRAHAM_INTELLIGENT,
  ]),
  lessons: [
    {
      slug: "bias-kognitif-lanjutan-anchoring-confirmation-sunk-cost-disposition",
      title: "Bias Kognitif Tingkat Lanjut: Anchoring, Confirmation Bias, Sunk Cost & Disposition Effect",
      submoduleTitle: "Behavioral Finance Lanjutan",
      orderIndex: 1,
      estimatedDuration: 7,
      difficultyLevel: "ADVANCED",
      summary:
        "Memperdalam psikologi investor dari Level 1 (FOMO & Loss Aversion) ke 4 bias kognitif halus yang kerap menjebak investor berpengalaman sekalipun, beserta protokol praktis untuk meredamnya.",
      learningObjectives: [
        "Membedakan mekanisme Anchoring Bias, Confirmation Bias, Sunk Cost Fallacy, dan Disposition Effect",
        "Menjelaskan mengapa Disposition Effect membuat investor terlalu cepat menjual saham pemenang dan terlalu lama menahan saham pecundang",
        "Menerapkan teknik 'Devil's Advocate' (mencari argumen kontra) untuk mematahkan Confirmation Bias",
      ],
      keywords: [
        "Anchoring Bias",
        "Confirmation Bias",
        "Sunk Cost Fallacy",
        "Disposition Effect",
        "Behavioral Finance",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.KAHNEMAN_PROSPECT,
        OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Daniel Kahneman • CFA Behavioral Finance",
          bloomLevel: "C3-C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l121-hook",
            type: "callout",
            variant: "info",
            title: "Musuh Terbesar Investor Mahir Bukan Lagi Kurangnya Data, Melainkan Bias Otaknya Sendiri",
            content:
              "Bahkan analis yang hafal semua rasio keuangan tetap bisa merugi besar jika terpaku pada harga masa lalu (Anchoring), hanya membaca berita yang membenarkan pilihannya (Confirmation Bias), atau enggan cut loss karena 'sayang sudah rugi dalam' (Sunk Cost).",
          },
          {
            id: "l121-h1",
            type: "heading",
            level: 2,
            content: "1. Empat Bias Kognitif Lanjutan & Penawarnya",
          },
          {
            id: "l121-table",
            type: "table",
            hasHeader: true,
            caption: "Anatomi 4 Bias Behavioral Finance Tingkat Lanjut & Cara Memitigasinya",
            sourceLabel: "Daniel Kahneman (Thinking, Fast and Slow) & CFA Level III",
            headers: ["Nama Bias", "Gejala Nyata di Pasar Saham", "Protokol Penawar Objektif"],
            rows: [
              ["Anchoring Bias", "Menganggap saham Rp 1.000 pasti murah hanya karena pernah menyentuh Rp 5.000 dua tahun lalu, tanpa mengecek fundamental barunya.", "Lupakan harga masa lalu; nilai ulang bisnis dari nol menggunakan laba, arus kas, dan nilai buku terkini."],
              ["Confirmation Bias", "Hanya mencari ulasan positif atas saham yang sudah dibeli dan mengabaikan laporan risiko atau berita negatif material.", "Wajib tulis minimal 3 alasan mengapa tesis Anda bisa SALAH (Devil's Advocate / Bear Case) sebelum membeli."],
              ["Sunk Cost Fallacy", "Terus menahan atau menambah modal di bisnis yang fundamentalnya sudah rusak hanya karena sudah telanjur rugi besar di sana.", "Tanyakan: 'Jika hari ini saya memegang uang tunai, apakah saya mau membeli saham ini lagi?' Jika tidak, evaluasi untuk keluar."],
              ["Disposition Effect", "Terburu-buru menjual saham bagus yang baru naik +10% (takut cuan hilang), sambil menahan saham rusak yang rugi -40% berharap 'balik modal'.", "Keputusan jual-beli wajib merujuk pada tesis fundamental & valuasi, bukan pada harga beli pribadi Anda."],
            ],
          },
          {
            id: "l121-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Identifikasi Anchoring, Confirmation Bias, Sunk Cost, dan Disposition Effect",
            question:
              "Seorang investor menjual saham A yang bisnisnya terus bertumbuh pesat hanya karena sudah untung +12%, sementara ia tetap menahan saham B yang merugi -35% dan bisnisnya terus menyusut karena berharap suatu saat kembali ke harga belinya. Bias perilaku apakah ini?",
            options: [
              { key: "A", text: "Disposition Effect (terlalu cepat merealisasikan keuntungan pemenang dan terlalu lama menahan pecundang)" },
              { key: "B", text: "Diversifikasi Markowitz" },
              { key: "C", text: "Cash-Flow Rebalancing" },
              { key: "D", text: "Margin of Safety" },
            ],
            correctAnswer: "A",
            explanation:
              "Disposition Effect (berakar dari Prospect Theory Kahneman & Tversky) mendorong investor 'memetik bunga dan menyiram gulma': cepat menjual pemenang dan menahan pecundang demi menghindari rasa sakit merealisasikan kerugian.",
          },
          {
            id: "l121-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Kenali 4 bias tingkat lanjut: Anchoring, Confirmation Bias, Sunk Cost, dan Disposition Effect. 2) Obat paling ampuh melawan bias adalah proses tertulis sebelum transaksi: Investment Thesis dan Bear Case yang objektif.",
          },
        ],
      },
    },
    {
      slug: "menyusun-investment-thesis-accounting-red-flags-dan-pre-buy-checklist",
      title: "Menyusun Investment Thesis, Deteksi Accounting Red Flags & Pre-Buy Checklist Terukur",
      submoduleTitle: "Investment Thesis & Red Flags",
      orderIndex: 2,
      estimatedDuration: 8,
      difficultyLevel: "ADVANCED",
      summary:
        "Mengubah riset pasar modal dari sekadar firasat menjadi dokumen profesional: 5 komponen Investment Thesis tertulis, 5 Accounting Red Flags untuk mendeteksi manipulasi/pelemahan kualitas laba (Howard Schilit), dan Pre-Buy Checklist.",
      learningObjectives: [
        "Menyusun dokumen Investment Thesis ringkas berisi 5 elemen: Model Bisnis & Moat, Kualitas Keuangan, Valuasi & MoS, Katalis/Risiko (Bear Case), dan Kriteria Jual",
        "Mengidentifikasi 5 Accounting Red Flags utama (divergensi CFO vs Laba, lonjakan piutang tak wajar, utang jangka pendek menumpuk, pergantian auditor mendadak, transaksi afiliasi tak transparan)",
        "Menerapkan Pre-Buy Checklist sebelum menekan tombol BUY pada Virtual Trading maupun investasi nyata",
      ],
      keywords: [
        "Investment Thesis",
        "Accounting Red Flags",
        "Howard Schilit",
        "Pre-Buy Checklist",
        "Bear Case",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.SCHILIT_SHENANIGANS,
        OFFICIAL_REFS.CFA_FSA_EQUITY,
        OFFICIAL_REFS.POJK_KETERBUKAAN_MATERIAL,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Howard Schilit (Financial Shenanigans) • CFA Equity Research",
          bloomLevel: "C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l122-hook",
            type: "callout",
            variant: "info",
            title: "Jika Anda Tidak Bisa Menulis Alasan Membeli dalam 1 Halaman, Anda Belum Siap Membeli",
            content:
              "Manajer investasi profesional tidak pernah membeli saham hanya dari ingatan. Investment Thesis tertulis menjadi kompas rasional yang melindungi Anda saat pasar bergejolak 6 bulan kemudian.",
          },
          {
            id: "l122-h1",
            type: "heading",
            level: 2,
            content: "1. Lima Elemen Wajib dalam Investment Thesis Ringkas",
          },
          {
            id: "l122-steps",
            type: "steps",
            title: "Template 5 Poin Investment Thesis (Simpan di Catatan Belajar Investpedia)",
            steps: [
              {
                title: "1. Pemahaman Bisnis & Economic Moat",
                description:
                  "Bagaimana perusahaan menghasilkan uang, apa keunggulan kompetitifnya (5 pilar Moat), dan di sektor IDX-IC mana ia beroperasi?",
              },
              {
                title: "2. Bukti Kesehatan 3 Laporan Keuangan & 4 Pilar Rasio",
                description:
                  "Catat tren Pendapatan, Laba, CFO/FCF, ROE, Margin, DER (atau CAR/NPL untuk bank) selama minimal 3-5 tahun terakhir.",
              },
              {
                title: "3. Valuasi & Margin of Safety",
                description:
                  "Bandingkan PER, PBV vs ROE, dan rasio pelengkap terhadap rata-rata historis & pesaing sejenis (Peer Comparison).",
              },
              {
                title: "4. Bear Case (Skenario Terburuk & Risiko Utama)",
                description:
                  "Tuliskan minimal 2-3 ancaman paling mungkin yang bisa menggagalkan tesis ini (suku bunga, pesaing baru, regulasi, komoditas).",
              },
              {
                title: "5. Position Sizing & Kriteria Evaluasi / Jual",
                description:
                  "Tentukan bobot maksimal di portofolio dan kondisi fundamental spesifik apa yang akan membuat Anda mengakui tesis salah dan keluar.",
              },
            ],
          },
          {
            id: "l122-h2",
            type: "heading",
            level: 2,
            content: "2. Lima Accounting Red Flags yang Wajib Dicek (Howard Schilit)",
          },
          {
            id: "l122-list",
            type: "list",
            ordered: true,
            items: [
              "**Laba Bersih Terus Naik, tetapi Arus Kas Operasi (CFO) Negatif Berulang**: Indikasi penjualan agresif yang belum tertagih menjadi uang tunai.",
              "**Piutang Usaha atau Persediaan Tumbuh Jauh Lebih Cepat daripada Pendapatan**: Sinyal barang tidak laku atau penagihan pelanggan bermasalah.",
              "**Beban Utang Jangka Pendek Menumpuk Melampaui Kas & Current Ratio < 1x**: Risiko krisis likuiditas atau gagal bayar (*default*).",
              "**Sering Mengandalkan Laba Non-Operasional / Revaluasi Aset**: Menutupi bisnis inti yang sebenarnya merugi.",
              "**Notasi Khusus BEI (misal E, L, M, X) atau Opini Audit Selain Wajar Tanpa Pengecualian (WTP)**: Peringatan dini tata kelola dan kelangsungan usaha (*going concern*).",
            ],
          },
          {
            id: "l122-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Deteksi Accounting Red Flags (Howard Schilit)",
            question:
              "Manakah kombinasi indikator laporan keuangan berikut yang merupakan Accounting Red Flag serius menurut kerangka kualitas laba (Howard Schilit)?",
            options: [
              { key: "A", text: "Pendapatan naik 10%, tetapi Piutang Usaha melonjak 65% sementara Arus Kas Operasi (CFO) negatif 2 tahun berturut-turut" },
              { key: "B", text: "Arus Kas Operasi (CFO) lebih besar dari Laba Bersih dan Free Cash Flow positif konsisten" },
              { key: "C", text: "Emiten rutin melunasi utang dari kas operasional dan meraih opini audit WTP" },
              { key: "D", text: "CFI negatif karena perusahaan membangun pabrik baru yang dibiayai dari CFO" },
            ],
            correctAnswer: "A",
            explanation:
              "Lonjakan piutang jauh melampaui pertumbuhan penjualan disertai CFO negatif berulang adalah sinyal klasik pengakuan pendapatan agresif atau pelanggan gagal bayar.",
          },
          {
            id: "l122-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Investment Thesis tertulis (termasuk Bear Case dan kriteria jual) adalah pagar disiplin investor mahir. 2) Selalu lakukan skrining Accounting Red Flags (terutama CFO vs Laba dan piutang) sebelum membeli.",
          },
        ],
      },
    },
    {
      slug: "disiplin-menahan-hold-vs-menjual-sell-discipline",
      title: "Disiplin Menahan (Hold) vs Menjual (Sell Discipline): Tesis Rusak vs Fluktuasi Normal",
      submoduleTitle: "Sell Discipline",
      orderIndex: 3,
      estimatedDuration: 7,
      difficultyLevel: "ADVANCED",
      summary:
        "Menjawab pertanyaan tersulit bagi investor: kapan sebaiknya menahan saham yang sedang turun dan kapan wajib menjual? Mengacu pada 3 kriteria objektif Philip Fisher, Benjamin Graham, dan Peter Lynch.",
      learningObjectives: [
        "Menerapkan 3 kriteria objektif kapan menjual saham menurut Philip Fisher & Value Investing",
        "Membedakan koreksi harga akibat sentimen pasar (fluktuasi normal) dari kerusakan fundamental (tesis rusak)",
        "Menghindari kesalahan menjual saham compounder berkualitas terlalu cepat semata karena harga naik sementara",
      ],
      keywords: [
        "Sell Discipline",
        "Hold Discipline",
        "Philip Fisher",
        "Tesis Rusak",
        "Opportunity Cost",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.FISHER_GROWTH,
        OFFICIAL_REFS.GRAHAM_INTELLIGENT,
        OFFICIAL_REFS.LYNCH_ONE_UP,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Philip Fisher • Benjamin Graham • Peter Lynch",
          bloomLevel: "C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l123-hook",
            type: "callout",
            variant: "info",
            title: "Membeli Itu Mudah; Menentukan Kapan Menahan dan Kapan Menjual Adalah Ujian Sesungguhnya",
            content:
              "Banyak investor belajar keras cara membeli, tetapi menjual secara emosional: menjual terlalu cepat saat baru untung sedikit, atau tidak pernah menjual ketika bisnis sudah hancur. Philip Fisher merumuskan 3 alasan objektif yang jelas untuk menjual.",
          },
          {
            id: "l123-h1",
            type: "heading",
            level: 2,
            content: "1. Empat Alasan Rasional untuk Menjual (Sell Discipline)",
          },
          {
            id: "l123-table",
            type: "table",
            hasHeader: true,
            caption: "Alasan Rasional Menjual vs Alasan Emosional yang Harus Dihindari",
            sourceLabel: "Philip Fisher (Common Stocks) & Benjamin Graham",
            headers: ["Alasan Menjual yang RASIONAL", "Alasan Menjual yang EMOSIONAL (Hindari)"],
            rows: [
              ["1. Kesalahan Analisis Awal (Fisher #1): Baru menyadari fakta bahwa asumsi bisnis/laporan keuangan awal keliru.", "Menjual hanya karena harga turun -10% akibat sentimen makro tanpa perubahan fundamental."],
              ["2. Fundamental & Moat Memburuk Permanen (Fisher #2): Laba & pangsa pasar terus tergerus, utang melonjak, atau Fakta Material merusak tesis.", "Menjual saham compounder hebat hanya karena baru naik +15% dan takut 'cuan hilang' (Disposition Effect)."],
              ["3. Valuasi Sangat Ekstrem Overvalued (Graham): Harga melampaui nilai intrinsik secara tidak masuk akal (euforia ekstrem).", "Menjual karena ikut-ikutan panik komentar di grup media sosial."],
              ["4. Peluang Jauh Lebih Baik / Rebalancing & Kebutuhan Dana (Fisher #3): Ada peluang dengan rasio risiko-imbal hasil jauh lebih unggul, bobot melewati batas konsentrasi, atau target waktu keuangan telah tercapai.", "Menjual tanpa evaluasi ulang laporan keuangan terbaru."],
            ],
          },
          {
            id: "l123-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Kriteria Objektif Sell Discipline (Philip Fisher & Graham)",
            question:
              "Manakah skenario berikut yang merupakan alasan paling rasional untuk menjual suatu saham menurut disiplin investasi jangka panjang (Philip Fisher & Graham)?",
            options: [
              { key: "A", text: "Emiten kehilangan lisensi produk utamanya dan arus kas operasinya berubah negatif 4 kuartal berturut-turut sehingga tesis awal tidak lagi berlaku" },
              { key: "B", text: "Harga saham turun 4% hari ini karena indeks AS semalam terkoreksi" },
              { key: "C", text: "Harga saham naik 10% dalam sebulan sementara kinerja laba justru melampaui ekspektasi dan valuasi masih wajar" },
              { key: "D", text: "Teman menyarankan pindah ke saham lain yang sedang viral tanpa data" },
            ],
            correctAnswer: "A",
            explanation:
              "Kehilangan lisensi produk inti dan rusaknya arus kas operasi berarti tesis fundamental telah patah secara struktural (alasan rasional #2 menurut Philip Fisher).",
          },
          {
            id: "l123-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Jual hanya karena alasan objektif: analisis awal salah, tesis/Moat rusak, valuasi ekstrem overvalued, rebalancing/peluang jauh lebih baik, atau target waktu tercapai. 2) Jangan menjual bisnis hebat hanya karena fluktuasi sentimen sementara.",
          },
        ],
      },
    },
    {
      slug: "studi-kasus-komprehensif-end-to-end-ekosistem-investpedia",
      title: "Studi Kasus Komprehensif End-to-End: Dari Screening Fundamental & Sentimen hingga Audit PHS",
      submoduleTitle: "Capstone End-to-End Investpedia",
      orderIndex: 4,
      estimatedDuration: 10,
      difficultyLevel: "ADVANCED",
      summary:
        "Menyintesis seluruh 12 Modul (Level 1, 2, dan 3) ke dalam satu alur kerja lengkap dari hulu ke hilir menggunakan seluruh fitur Sub-Sistem 1 dan Sub-Sistem 2 Investpedia.",
      learningObjectives: [
        "Menjalankan alur kerja lengkap 7 langkah: Kesiapan Dana -> Makro/Sentimen -> Screener & Peer Comparison -> Bedah 3 Laporan & Red Flags -> Simulasi Historis/DCA -> Eksekusi Virtual Trading -> Audit Portfolio Health Score (PHS)",
        "Mengintegrasikan seluruh guardrail edukasi: non-rekomendasi, aturan lot penuh BEI, disiplin diversifikasi, dan catatan Investment Thesis tertulis",
        "Menggunakan seluruh ekosistem Investpedia secara mandiri dan berkelanjutan setelah menuntaskan kurikulum",
      ],
      keywords: [
        "Studi Kasus End-to-End",
        "Workflow Investor",
        "Screener",
        "DCA Simulator",
        "Virtual Trading",
        "Portfolio Health Score",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
        OFFICIAL_REFS.BEI_SPM,
        OFFICIAL_REFS.OJK_SIKAPI,
        OFFICIAL_REFS.OECD_COMPOSITE_INDICATORS,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Sintesis 12 Modul • Tier 1 Regulasi RI & Tier 2 CFA/OECD",
          bloomLevel: "C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l124-hook",
            type: "callout",
            variant: "info",
            title: "Menyatukan Seluruh Ilmu Level 1, 2, dan 3 dalam Satu Siklus Praktik Nyata",
            content:
              "Selamat datang di pelajaran terakhir (Lesson 48) Kurikulum Investpedia! Sekarang Anda tidak lagi melihat fitur-fitur Investpedia sebagai menu terpisah, melainkan satu sistem kerja analisis dan manajemen risiko yang utuh.",
          },
          {
            id: "l124-h1",
            type: "heading",
            level: 2,
            content: "1. Peta Alur Kerja 7 Langkah Investor Rasional di Investpedia",
          },
          {
            id: "l124-steps",
            type: "steps",
            title: "Workflow End-to-End Sub-Sistem 1 + Sub-Sistem 2 Investpedia",
            steps: [
              {
                title: "Langkah 1 - Verifikasi Kesiapan & Peta Makro (Level 1 + Modul 11)",
                description:
                  "Pastikan dana simulasi/investasi adalah dana dingin. Buka Market Sentiment untuk membaca Fear & Greed IDX80, BI-Rate/kurs USD/IDR, komoditas, dan Rotasi Sektor.",
              },
              {
                title: "Langkah 2 - Corong Stock Screener & Peer Comparison (Modul 6 & 7)",
                description:
                  "Saring 80 emiten IDX80 dengan filter multi-indikator (ROE, Margin, PER/PBV, DER non-bank). Adu 2-3 kandidat dari sektor IDX-IC yang sama di Stock Comparison.",
              },
              {
                title: "Langkah 3 - Audit 3 Laporan Keuangan, Moat & Sentimen Berita (Modul 5 & 8)",
                description:
                  "Buka Stock Detail kandidat terpilih: cek tren Laba Rugi, Neraca, CFO/FCF, deteksi Accounting Red Flags, verifikasi Economic Moat, dan pisahkan berita noise vs Fakta Material (POJK 31/2015).",
              },
              {
                title: "Langkah 4 - Uji Skenario di Historical Simulator & DCA Realistic Lot Mode (Modul 10)",
                description:
                  "Jalankan simulasi Lump Sum historis dan DCA bulanan (perhatikan Cash Rollover lot penuh) untuk memahami karakter volatilitas dan drawdown historis emiten tersebut.",
              },
              {
                title: "Langkah 5 - Tulis Investment Thesis 5 Poin & Bear Case (Modul 12)",
                description:
                  "Catat alasan objektif, estimasi valuasi/Margin of Safety, bobot maksimal (Position Sizing), dan kriteria jual di Catatan Belajar.",
              },
              {
                title: "Langkah 6 - Eksekusi Terukur di Virtual Trading (Modul 3 & 4)",
                description:
                  "Beli secara bertahap berbasis lot penuh (100 lembar) tanpa short selling, dan pantau Weighted Average Buy Price serta Alokasi Sektor (minimal 3 sektor, hindari konsentrasi >40% per sektor).",
              },
              {
                title: "Langkah 7 - Audit Berkala Portfolio Health Score (PHS) & Rebalancing (Modul 9)",
                description:
                  "Setelah terkumpul minimal n >= 2 periode imbal hasil, evaluasi ROI, Volatilitas sampel (s), dan zona PHS Anda. Lakukan Cash-Flow/Threshold Rebalancing bila bobot menyimpang atau tesis berubah.",
              },
            ],
          },
          {
            id: "l124-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Sintesis Alur Kerja Komprehensif End-to-End Investpedia",
            question:
              "Dalam alur kerja komprehensif 7 langkah di Investpedia, mengapa proses dimulai dari Stock Screener + Audit Laporan Keuangan & Investment Thesis SEBELUM menekan tombol BUY di Virtual Trading?",
            options: [
              { key: "A", text: "Agar setiap keputusan pembelian dilandasi bukti fundamental, kesadaran risiko/Bear Case, dan rencana position sizing yang terukur, bukan emosi FOMO sesaat" },
              { key: "B", text: "Karena Virtual Trading hanya buka satu hari dalam setahun" },
              { key: "C", text: "Agar tidak perlu mengecek Portfolio Health Score di kemudian hari" },
              { key: "D", text: "Karena Stock Screener otomatis menjamin saham pasti naik 50%" },
            ],
            correctAnswer: "A",
            explanation:
              "Disiplin proses dari penyaringan fundamental, audit risiko, uji simulasi, hingga tesis tertulis adalah pembeda utama antara investor terdidik dan spekulan impulsif.",
          },
          {
            id: "l124-summary",
            type: "callout",
            variant: "summary",
            title: "Selamat! Anda Menuntaskan Seluruh 3 Level (12 Modul, 48 Pelajaran) Kurikulum Investpedia",
            content:
              "Anda kini memiliki peta lengkap literasi pasar modal Indonesia: mulai dari kesiapan keuangan nol, legalitas OJK/BEI/KSEI, pembacaan 3 laporan keuangan PSAK, 4 pilar rasio fundamental, analisis sentimen & makro, simulasi backtesting/DCA realistis, hingga manajemen risiko kuantitatif (PHS) dan disiplin Investment Thesis. Terus asah jam terbang Anda dengan aman melalui seluruh perangkat analisis dan simulasi di Investpedia!",
          },
          {
            id: "l124-mission",
            type: "practice_mission",
            title: "Misi Capstone Akhir: Jalankan Siklus Riset-Simulasi-Audit PHS End-to-End",
            objective:
              "Praktikkan seluruh 7 langkah workflow Investpedia pada 1 emiten IDX80 pilihan Anda dari penyaringan awal hingga audit kesehatan portofolio.",
            checklist: [
              "Saring 1 kandidat IDX80 lewat Stock Screener dan periksa fundamental + berita sentimennya di Stock Detail.",
              "Uji skenario akumulasi 12 bulan di DCA Simulator, lalu tulis Investment Thesis 5 poin di Catatan Belajar.",
              "Eksekusi posisi terukur di Virtual Trading lintas minimal 3 sektor dan pantau evolusi skor Portfolio Health Score (PHS) Anda.",
            ],
            targetTab: "screener",
            ctaLabel: "Mulai Misi di Stock Screener",
          },
        ],
      },
    },
  ],
  quizzes: [
    {
      questionText:
        "Seorang investor menganggap saham X di harga Rp 1.200 'pasti sangat murah' hanya karena 3 tahun lalu pernah berada di Rp 4.800, tanpa memeriksa bahwa labanya kini turun 80%. Bias perilaku apakah yang sedang dialaminya?",
      optionA: "Anchoring Bias (terpaku pada angka harga historis sebagai jangkar penilaian)",
      optionB: "Diversifikasi lintas sektor",
      optionC: "Threshold Rebalancing",
      optionD: "Compounding",
      correctKey: "A",
      explanationText:
        "Anchoring Bias membuat investor menilai murah/mahal berdasarkan angka harga masa lalu, bukan berdasarkan kapasitas laba dan nilai bisnis saat ini.",
      indicatorConcept: "Bias Kognitif Anchoring",
    },
    {
      questionText:
        "Teknik 'Devil's Advocate' (mewajibkan diri menulis minimal 3 alasan mengapa tesis saham pilihan bisa salah / Bear Case sebelum membeli) paling efektif untuk memitigasi bias apa?",
      optionA: "Confirmation Bias (kecenderungan hanya mencari informasi yang membenarkan keyakinan sendiri)",
      optionB: "Risiko inflasi tahunan",
      optionC: "Aturan fraksi harga BEI",
      optionD: "Settlement T+2 KPEI",
      correctKey: "A",
      explanationText:
        "Memaksa diri menyusun argumen tandingan (Bear Case) secara aktif membongkar titik buta yang biasanya disembunyikan oleh Confirmation Bias.",
      indicatorConcept: "Mitigasi Confirmation Bias dengan Bear Case",
    },
    {
      questionText:
        "Menurut kerangka deteksi kualitas laba (Howard Schilit), sinyal laporan keuangan manakah yang patut diwaspadai sebagai Accounting Red Flag?",
      optionA: "Laba bersih akrual selalu positif selama 3 tahun, namun Arus Kas Operasi (CFO) selalu negatif dan piutang usaha menumpuk jauh lebih cepat dari penjualan",
      optionB: "CFO selalu melampaui Laba Bersih dan Free Cash Flow positif stabil",
      optionC: "Rasio DER turun bertahap dari kas operasional sendiri",
      optionD: "Perusahaan menerbitkan laporan keuangan auditan WTP tepat waktu sesuai POJK 14/2022",
      correctKey: "A",
      explanationText:
        "Divergensi kronis antara laba akrual yang naik dan CFO yang negatif disertai lonjakan piutang menandakan kualitas laba lemah atau pengakuan penjualan yang terlalu agresif.",
      indicatorConcept: "Deteksi Accounting Red Flags (Howard Schilit)",
    },
    {
      questionText:
        "Menurut disiplin menjual (Sell Discipline) Philip Fisher dan Benjamin Graham, mengapa fluktuasi turun -10% akibat sentimen makro sementara BUKAN alasan otomatis menjual saham berfundamental prima?",
      optionA: "Karena penurunan harga semata tanpa perubahan fundamental/Moat bisnis tidak mematahkan Investment Thesis jangka panjang",
      optionB: "Karena investor dilarang menjual saham sebelum 10 tahun",
      optionC: "Karena bursa mengunci tombol jual saat harga turun 10%",
      optionD: "Karena kerugian -10% pasti pulih keesokan harinya",
      correctKey: "A",
      explanationText:
        "Sell Discipline memisahkan kebisingan harga jangka pendek dari kerusakan tesis bisnis. Saham dijual bila tesis patah, valuasi ekstrem overvalued, rebalancing, atau kebutuhan dana tercapai.",
      indicatorConcept: "Sell Discipline: Tesis Rusak vs Fluktuasi Normal",
    },
    {
      questionText:
        "Dalam siklus kerja end-to-end Investpedia, bagaimana urutan integrasi yang paling tepat antara Sub-Sistem 1 (Analisis) dan Sub-Sistem 2 (Simulasi & Evaluasi)?",
      optionA: "Analisis Makro/Sentimen & Screening Fundamental -> Audit Laporan & Tulis Investment Thesis -> Uji Simulasi Historis/DCA -> Eksekusi Terukur Virtual Trading -> Audit Berkala Portfolio Health Score (PHS)",
      optionB: "Langsung membeli seluruh modal di 1 saham viral pada Virtual Trading, lalu baru membaca laporan keuangan setelah rugi",
      optionC: "Menghitung Portfolio Health Score sebelum memiliki transaksi atau snapshot sama sekali",
      optionD: "Memakai AI Financial Assistant sebagai perintah beli otomatis tanpa verifikasi data",
      correctKey: "A",
      explanationText:
        "Alur hulu-ke-hilir yang disiplin memadukan riset fundamental & sentimen (Sub-Sistem 1) dengan pengujian simulasi, eksekusi terukur, dan evaluasi risiko PHS (Sub-Sistem 2).",
      indicatorConcept: "Integrasi End-to-End Sub-Sistem 1 dan Sub-Sistem 2 Investpedia",
    },
  ],
};
