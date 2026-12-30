import {
  OFFICIAL_REFS,
  REVIEWED_BY_LABEL,
  VERIFIED_AT_DATE,
  cleanOfficialRefs,
} from "./level1References.js";

/**
 * LEVEL 1 (PEMULA) - MODUL 4 (Urutan 4 - Portofolio Dasar, Psikologi & Jembatan ke Fundamental/Sentimen):
 * Portofolio Dasar, Psikologi Pemula & Pengenalan Analisis Fundamental vs Sentimen (4 Micro-Lessons + 5 Kuis Bloom C1-C2)
 */
export const LEVEL1_MODULE_4 = {
  slug: "psikologi-dasar-dan-perencanaan-investor",
  title: "Portofolio Dasar, Psikologi Pemula & Pengenalan Fundamental vs Sentimen",
  submoduleTitle: "Portofolio, Psikologi & Kacamata Analisis",
  level: "BEGINNER",
  orderIndex: 4,
  estimatedMinutes: 25,
  isPublished: true,
  summary:
    "Menyambung langsung dari latihan Virtual Trading: membedah anatomi portofolio saham dasar (Weighted Average Buy Price & Unrealized/Realized P/L), mengendalikan emosi investor pemula (FOMO, Panic Selling, Investasi vs Spekulasi), serta mengenal dua kacamata analisis utama di Investpedia (Analisis Fundamental vs Analisis Sentimen) sebagai jembatan menuju Level Menengah.",
  learningObjectives: [
    "Menghitung Total Nilai Portofolio (Vt), Weighted Average Buy Price, serta membedakan Unrealized P/L dan Realized P/L",
    "Membedakan investasi jangka panjang vs trading/spekulasi serta mengidentifikasi jebakan emosi (FOMO, Panic Selling, Loss Aversion)",
    "Membedakan peran dan horizon Analisis Fundamental vs Analisis Sentimen Pasar di Investpedia",
    "Membaca klasifikasi sentimen berita saham (Positif, Netral, Negatif) secara rasional tanpa panik atau FOMO",
  ],
  keywords: [
    "Portofolio Saham",
    "Weighted Average Buy Price",
    "Unrealized PnL",
    "Realized PnL",
    "FOMO",
    "Panic Selling",
    "Loss Aversion",
    "Investasi vs Spekulasi",
    "Analisis Fundamental",
    "Analisis Sentimen",
  ],
  references: cleanOfficialRefs([
    OFFICIAL_REFS.CFA_PORTFOLIO_BASICS,
    OFFICIAL_REFS.KAHNEMAN_PROSPECT,
    OFFICIAL_REFS.GRAHAM_INTELLIGENT,
    OFFICIAL_REFS.BAKER_WURGLER_SENTIMENT,
  ]),
  lessons: [
    {
      slug: "anatomi-portofolio-dasar-avg-price-unrealized-realized-pnl",
      title: "Anatomi Portofolio Dasar: Kas vs Saham, Weighted Average Price & Unrealized/Realized P/L",
      submoduleTitle: "Membaca Portofolio Dasar",
      orderIndex: 1,
      estimatedDuration: 7,
      difficultyLevel: "BEGINNER",
      summary:
        "Langsung menyambung dari praktik Virtual Trading di Modul 3: memahami Total Nilai Portofolio (Vt), perhitungan Harga Beli Rata-Rata Tertimbang saat akumulasi, serta perbedaan Unrealized dan Realized P/L.",
      learningObjectives: [
        "Menghitung Total Nilai Portofolio (Vt = Saldo Kas + Nilai Pasar Saham Aktif)",
        "Menghitung Weighted Average Buy Price saat melakukan pembelian bertahap pada harga berbeda",
        "Membedakan Unrealized P/L (belum direalisasikan) dari Realized P/L (sudah direalisasikan saat jual)",
      ],
      keywords: [
        "Portofolio Saham",
        "Weighted Average Buy Price",
        "Unrealized P/L",
        "Realized P/L",
        "Total Nilai Portofolio",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_PORTFOLIO_BASICS,
        OFFICIAL_REFS.BEI_SPM,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "CFA Level I • Standar Portofolio Investpedia (BR-PTF)",
          bloomLevel: "C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l41-hook",
            type: "callout",
            variant: "info",
            title: "Membaca Angka Setelah Transaksi Pertama Anda",
            content:
              "Setelah mencoba membeli saham di Virtual Trading (Modul 3), Anda melihat deretan angka: Saldo Kas, Nilai Pasar, Avg Buy Price, dan Unrealized P/L. Mengapa Avg Buy Price berubah saat Anda membeli lagi, tetapi tetap sama ketika Anda menjual sebagian lot?",
          },
          {
            id: "l41-h1",
            type: "heading",
            level: 2,
            content: "1. Tiga Rumus Inti Anatomi Portofolio Saham",
          },
          {
            id: "l41-formula",
            type: "formula",
            title: "Formula Nilai Portofolio, Weighted Average Buy Price & P/L",
            expression:
              "Vt = Saldo Kas + Nilai Pasar Seluruh Saham Aktif\nAvg Price Baru = ((Qty Lama x Avg Lama) + (Qty Baru x Harga Baru)) / (Qty Lama + Qty Baru)\nUnrealized P/L = Qty Aktif x (Harga Pasar Terkini - Avg Buy Price)\nRealized P/L   = Qty Jual x (Harga Jual - Avg Buy Price)",
            explanation:
              "Weighted Average Buy Price hanya dihitung ulang saat terjadi pembelian tambahan (BUY). Penjualan (SELL) mengurangi jumlah lembar dan mengunci Realized P/L tanpa mengubah Avg Buy Price sisa saham.",
            sourceLabel: "CFA Institute • Aturan Portofolio Investpedia (BR-PTF-002 s.d. 005)",
            variables: [
              { symbol: "Vt", meaning: "Nilai total portofolio saat evaluasi (Kas + Nilai Pasar Saham)" },
              { symbol: "Unrealized P/L", meaning: "Laba/rugi berjalan (di atas kertas) pada saham yang masih dipegang" },
              { symbol: "Realized P/L", meaning: "Laba/rugi nyata yang sudah terkunci karena saham telah dijual" },
            ],
          },
          {
            id: "l41-h2",
            type: "heading",
            level: 2,
            content: "2. Simulasi Edukatif Akumulasi & Penjualan Sebagian",
          },
          {
            id: "l41-table",
            type: "table",
            hasHeader: true,
            caption:
              "Simulasi Edukatif: Perubahan Weighted Average Buy Price & Realized/Unrealized P/L",
            sourceLabel: "Simulasi Edukatif Portofolio",
            headers: ["Tahap Transaksi", "Aksi", "Total Kepemilikan", "Avg Buy Price", "Keterangan P/L"],
            rows: [
              ["Beli 1", "BUY 2 lot (200 lbr) @ Rp 4.000", "200 lembar", "Rp 4.000", "Modal beli = Rp 800.000"],
              ["Beli 2 (Averaging)", "BUY 2 lot (200 lbr) @ Rp 4.400", "400 lembar", "Rp 4.200", "((200x4.000)+(200x4.400))/400 = Rp 4.200"],
              ["Harga Naik ke Rp 4.600", "Belum dijual (Hold)", "400 lembar", "Rp 4.200", "Unrealized P/L = 400 x (4.600 - 4.200) = +Rp 160.000"],
              ["Jual Sebagian", "SELL 1 lot (100 lbr) @ Rp 4.600", "300 lembar", "Tetap Rp 4.200", "Realized P/L = 100 x (4.600 - 4.200) = +Rp 40.000; sisa 300 lbr masih punya Unrealized +Rp 120.000"],
            ],
          },
          {
            id: "l41-mvf",
            type: "myth_vs_fact",
            title: "Mitos vs Fakta Membaca Portofolio",
            items: [
              {
                myth: "Selama saham yang rugi -40% belum dijual, berarti saya belum mengalami kerugian sama sekali.",
                fact: "Secara kas memang belum direalisasikan (Unrealized Loss), tetapi kekayaan bersih portofolio (Vt) Anda secara riil sudah menyusut 40% dan tetap menanggung biaya peluang jika bisnisnya memburuk.",
                sourceLabel: "CFA Institute & Behavioral Finance",
              },
            ],
          },
          {
            id: "l41-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Perhitungan Weighted Average Buy Price",
            question:
              "Anda membeli 1 lot (100 lembar) saham X pada harga Rp 5.000, lalu membeli lagi 3 lot (300 lembar) saham X pada harga Rp 5.400. Berapakah Weighted Average Buy Price Anda sekarang?",
            options: [
              { key: "A", text: "Rp 5.200 per lembar" },
              { key: "B", text: "Rp 5.300 per lembar" },
              { key: "C", text: "Rp 5.400 per lembar" },
              { key: "D", text: "Rp 5.100 per lembar" },
            ],
            correctAnswer: "B",
            explanation:
              "Total biaya = (100 x Rp 5.000) + (300 x Rp 5.400) = Rp 500.000 + Rp 1.620.000 = Rp 2.120.000. Dibagi total 400 lembar = Rp 5.300 per lembar (bukan rata-rata sederhana Rp 5.200).",
          },
          {
            id: "l41-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Total Nilai Portofolio (Vt) = Kas Bebas + Nilai Pasar Saham Aktif. 2) Pembelian bertahap menghitung ulang Weighted Average Buy Price secara tertimbang; penjualan mengunci Realized P/L tanpa mengubah Avg Price sisa lot. 3) Di Level Menengah & Mahir, Anda akan mendalami alokasi sektor, ROI, volatilitas, dan Portfolio Health Score (PHS).",
          },
        ],
      },
    },
    {
      slug: "jebakan-emosi-investor-pemula-fomo-panic-selling",
      title: "Psikologi Investor Pemula: Investasi vs Spekulasi, FOMO, Panic Selling & Loss Aversion",
      submoduleTitle: "Psikologi & Mindset Investor",
      orderIndex: 2,
      estimatedDuration: 6,
      difficultyLevel: "BEGINNER",
      summary:
        "Memahami perbedaan mendasar antara Investasi Jangka Panjang, Trading Terukur, dan Spekulasi buta (Benjamin Graham) serta cara mengenali dan meredam jebakan emosi FOMO, Panic Selling, dan Loss Aversion (Kahneman & Tversky).",
      learningObjectives: [
        "Membedakan karakteristik Investasi Jangka Panjang, Trading Terukur, dan Spekulasi buta",
        "Menjelaskan dampak FOMO, Panic Selling, dan Herd Mentality terhadap hasil portofolio",
        "Memahami konsep Loss Aversion dari Prospect Theory dan 3 langkah pendinginan emosi",
      ],
      keywords: [
        "Investasi vs Spekulasi",
        "Trading",
        "FOMO",
        "Panic Selling",
        "Herd Mentality",
        "Loss Aversion",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.GRAHAM_INTELLIGENT,
        OFFICIAL_REFS.KAHNEMAN_PROSPECT,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Benjamin Graham • Kahneman & Tversky (Prospect Theory)",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l42-hook",
            type: "callout",
            variant: "info",
            title: "Siklus Klasik yang Paling Sering Membuat Pemula Rugi",
            content:
              "Sebuah saham naik 25% dalam seminggu dan viral di media sosial. Karena takut ketinggalan (FOMO), pemula membeli di harga puncak tanpa riset. Seminggu kemudian harga turun 15%, ia panik dan menjual rugi (Panic Selling). Mengapa pola ini berulang?",
          },
          {
            id: "l42-h1",
            type: "heading",
            level: 2,
            content: "1. Investasi Jangka Panjang vs Trading vs Spekulasi (Benjamin Graham)",
          },
          {
            id: "l42-table",
            type: "table",
            hasHeader: true,
            caption: "Perbedaan Objektif Investasi Jangka Panjang, Trading Terukur, dan Spekulasi",
            sourceLabel: "Benjamin Graham (The Intelligent Investor)",
            headers: ["Dimensi", "Investasi Jangka Panjang", "Trading Jangka Pendek", "Spekulasi Buta"],
            rows: [
              ["Fokus Utama", "Pertumbuhan nilai bisnis, laba jangka panjang, dan dividen.", "Momentum perubahan harga, volume, dan disiplin batas rugi ketat.", "Menebak arah harga dari rumor/firasat tanpa dasar analisis."],
              ["Alat Utama", "Analisis Fundamental (Laporan Keuangan, ROE, PER, PBV, DER).", "Analisis Teknikal (tren harga, support/resistance, stop-loss).", "Tidak ada kerangka terukur; hanya ikut kerumunan."],
              ["Komitmen Waktu", "Rendah-menengah (riset berkala tiap kuartal); cocok untuk mahasiswa & karyawan.", "Tinggi (butuh pemantauan layar aktif dan eksekusi cepat).", "Emosional dan tidak terstruktur."],
            ],
          },
          {
            id: "l42-h2",
            type: "heading",
            level: 2,
            content: "2. Tiga Jebakan Emosi & Akar Ilmiah Loss Aversion",
          },
          {
            id: "l42-p1",
            type: "paragraph",
            content:
              "Peraih Nobel Ekonomi **Daniel Kahneman dan Amos Tversky** (*Prospect Theory*) membuktikan fenomena **Loss Aversion**: rasa sakit psikologis akibat rugi Rp 1.000.000 terasa sekitar **dua kali lebih kuat** dibanding rasa senang saat untung Rp 1.000.000. Ketimpangan emosi ini memicu **FOMO** (takut ketinggalan saat pasar euforia), **Panic Selling** (jual panik saat pasar merah), dan **Herd Mentality** (ikut-ikutan mayoritas tanpa riset).",
          },
          {
            id: "l42-steps",
            type: "steps",
            title: "3 Langkah Pendinginan Emosi Sebelum Eksekusi Order",
            steps: [
              {
                title: "Terapkan Aturan Jeda 24 Jam untuk Saham Viral",
                description:
                  "Jika keinginan membeli muncul dari unggahan media sosial, tunda minimal 1 hari bursa untuk memeriksa laporan keuangan dan berita resminya.",
              },
              {
                title: "Tuliskan 3 Alasan Objektif di Catatan Belajar",
                description:
                  "Catat model bisnis, kinerja laba, dan risiko utamanya. Jika Anda belum bisa menjelaskan bisnisnya dalam 3 kalimat, tunda pembelian.",
              },
              {
                title: "Tetapkan Identitas Sejak Awal",
                description:
                  "Jangan membeli karena spekulasi lalu mendadak mengaku 'investor jangka panjang' hanya karena harga telanjur turun.",
              },
            ],
          },
          {
            id: "l42-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Konsep Loss Aversion, FOMO, dan Investasi vs Spekulasi",
            question:
              "Menurut Prospect Theory (Kahneman & Tversky), mengapa investor ritel sering bereaksi berlebihan (Panic Selling) saat nilai portofolionya turun 10%?",
            options: [
              { key: "A", text: "Karena rasa sakit emosional dari kerugian terasa jauh lebih kuat dibanding rasa senang dari keuntungan setara (Loss Aversion)" },
              { key: "B", text: "Karena BEI mewajibkan penjualan setiap kali harga turun 10%" },
              { key: "C", text: "Karena perusahaan yang harga sahamnya turun 10% pasti bangkrut" },
              { key: "D", text: "Karena dividen otomatis hangus saat harga turun" },
            ],
            correctAnswer: "A",
            explanation:
              "Loss Aversion membuat penderitaan akibat kerugian terasa sekitar 2x lebih intens daripada kepuasan keuntungan nominal sama, memicu keputusan emosional saat pasar memerah.",
          },
          {
            id: "l42-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Bedakan tegas Investasi berbasis analisis bisnis dari Spekulasi buta. 2) Loss Aversion menjelaskan akar FOMO dan Panic Selling. 3) Lawan emosi dengan jeda berpikir dan keputusan berbasis data.",
          },
        ],
      },
    },
    {
      slug: "investasi-jangka-panjang-vs-trading-jangka-pendek",
      title: "Dua Kacamata Analisis di Investpedia: Pengenalan Analisis Fundamental vs Sentimen",
      submoduleTitle: "Jembatan ke Level Menengah",
      orderIndex: 3,
      estimatedDuration: 6,
      difficultyLevel: "BEGINNER",
      summary:
        "Menjembatani seluruh fondasi Level Pemula menuju Level Menengah: memahami mengapa harga saham bergerak harian sekaligus bertumbuh jangka panjang melalui dua kacamata utama Sub-Sistem 1 Investpedia.",
      learningObjectives: [
        "Membedakan pertanyaan utama, sumber data, dan horizon waktu Analisis Fundamental vs Analisis Sentimen",
        "Mengenal 4 pilar ringkas Analisis Fundamental yang akan didalami di Level Menengah (Profitabilitas, Valuasi, Solvabilitas, Pertumbuhan)",
        "Memahami mengapa menggabungkan fundamental dan konteks sentimen menghasilkan keputusan lebih objektif",
      ],
      keywords: [
        "Analisis Fundamental",
        "Analisis Sentimen",
        "4 Pilar Fundamental",
        "Mesin Penimbang",
        "Jembatan Level Menengah",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.GRAHAM_INTELLIGENT,
        OFFICIAL_REFS.BAKER_WURGLER_SENTIMENT,
        OFFICIAL_REFS.CFA_PORTFOLIO_BASICS,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Benjamin Graham • Baker & Wurgler • CFA Level I",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l43-hook",
            type: "callout",
            variant: "info",
            title: "Sekarang Anda Sudah Tahu Cara Beli Saham: Lalu Bagaimana Memilih Sahamnya?",
            content:
              "Di Modul 1 sampai 3 Anda sudah menguasai apa itu saham, legalitas bursa, hingga cara menekan order virtual. Pertanyaan berikutnya yang paling menentukan: data apa yang dipakai untuk menilai saham mana yang layak dipelajari lebih dalam?",
          },
          {
            id: "l43-h1",
            type: "heading",
            level: 2,
            content: "1. Perbandingan Analisis Fundamental vs Analisis Sentimen Pasar",
          },
          {
            id: "l43-table",
            type: "table",
            hasHeader: true,
            caption: "Dua Kacamata Utama di Ekosistem Analisis Investpedia",
            sourceLabel: "Kerangka Sub-Sistem 1 Investpedia • Graham & Baker-Wurgler",
            headers: ["Aspek", "Analisis Fundamental", "Analisis Sentimen Pasar"],
            rows: [
              ["Pertanyaan Utama", "Seberapa sehat, menguntungkan, dan wajar harga bisnis ini?", "Bagaimana suasana optimisme/pesimisme pasar dan pemberitaan saat ini?"],
              ["Sumber Data Utama", "Laporan keuangan PSAK (Laba Rugi, Neraca, Arus Kas) dan 4 pilar rasio (ROE, PER, PBV, DER, Growth).", "Berita ekonomi & emiten (Positif/Netral/Negatif), rasio saham naik vs turun (Breadth), indeks global."],
              ["Horizon Pengaruh", "Jangka menengah hingga panjang (kuartalan hingga tahunan).", "Jangka pendek (harian hingga mingguan)."],
              ["Peran bagi Investor", "Fondasi utama memilih bisnis berkualitas dengan valuasi masuk akal.", "Radar konteks agar tidak kaget atau panik menghadapi gejolak berita sesaat."],
            ],
          },
          {
            id: "l43-quote",
            type: "quote",
            content:
              "Dalam jangka pendek, pasar saham bertindak seperti mesin pemungutan suara (sentimen), tetapi dalam jangka panjang ia bertindak seperti mesin penimbang (fundamental bisnis).",
            author: "Benjamin Graham",
            role: "Pengarang The Intelligent Investor",
          },
          {
            id: "l43-h2",
            type: "heading",
            level: 2,
            content: "2. Peta 4 Pilar Fundamental yang Akan Anda Pelajari di Level Menengah",
          },
          {
            id: "l43-list",
            type: "list",
            ordered: true,
            items: [
              "**Profitabilitas (ROE, ROA, NPM)**: Seberapa efisien bisnis mencetak laba dari modal dan penjualannya.",
              "**Valuasi (PER, PBV)**: Apakah harga saham saat ini tergolong wajar, terdiskon, atau terlalu mahal dibanding laba dan nilai bukunya.",
              "**Solvabilitas (DER)**: Seberapa sehat struktur utang perusahaan dibanding modal sendirinya.",
              "**Pertumbuhan (Revenue & Net Income Growth)**: Apakah penjualan dan laba perusahaan benar-benar bertumbuh konsisten dari tahun ke tahun.",
            ],
          },
          {
            id: "l43-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Perbedaan Analisis Fundamental dan Analisis Sentimen",
            question:
              "Jika Anda membandingkan tren laba bersih 5 tahun, efisiensi modal (ROE), dan rasio utang (DER) dua perusahaan perbankan sebelum mengambil keputusan, pendekatan apa yang sedang digunakan?",
            options: [
              { key: "A", text: "Analisis Fundamental" },
              { key: "B", text: "Analisis Sentimen Berita Harian" },
              { key: "C", text: "Spekulasi Harga Sesaat" },
              { key: "D", text: "Tebakan Acak" },
            ],
            correctAnswer: "A",
            explanation:
              "Analisis Fundamental mengevaluasi kualitas kinerja keuangan, efisiensi modal, pertumbuhan laba, dan risiko utang perusahaan berdasarkan data laporan keuangan.",
          },
          {
            id: "l43-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Analisis Fundamental menilai kesehatan dan nilai bisnis jangka panjang lewat 4 pilar rasio. 2) Analisis Sentimen membaca suasana pasar dan berita jangka pendek. 3) Keduanya saling melengkapi dan akan Anda bedah lebih dalam di Level Menengah dan Mahir.",
          },
        ],
      },
    },
    {
      slug: "pengenalan-analisis-sentimen-pasar-dan-berita-saham",
      title: "Membaca Sentimen Pasar & Berita Saham (Positif, Netral, Negatif) Secara Rasional",
      submoduleTitle: "Analisis Sentimen Dasar",
      orderIndex: 4,
      estimatedDuration: 6,
      difficultyLevel: "BEGINNER",
      summary:
        "Memahami mengapa harga saham bisa bergerak tajam dalam sehari meski laporan keuangan belum berubah, cara membaca polaritas berita (Positif, Netral, Negatif) di Investpedia, serta batas sehat penggunaan sentimen.",
      learningObjectives: [
        "Menjelaskan konsep Sentimen Investor sebagai ekspektasi pasar yang menggerakkan harga jangka pendek",
        "Membedakan polaritas sentimen berita saham: Positif, Netral, dan Negatif",
        "Menerapkan 3 aturan sehat agar tidak salah menjadikan label sentimen sebagai sinyal beli/jual otomatis",
      ],
      keywords: [
        "Analisis Sentimen",
        "Sentimen Berita",
        "Positif Netral Negatif",
        "Ekspektasi Pasar",
        "Noise",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.BAKER_WURGLER_SENTIMENT,
        OFFICIAL_REFS.GRAHAM_INTELLIGENT,
        OFFICIAL_REFS.BEI_SPM,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Baker & Wurgler (2007) • Sub-Sistem 1 Investpedia",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l44-hook",
            type: "callout",
            variant: "info",
            title: "Mengapa Harga Saham Bisa Turun 3% Hari Ini Padahal Perusahaan Mencetak Laba?",
            content:
              "Sering kali perusahaan mengumumkan laba positif, tetapi pasar sebelumnya berharap laba tumbuh lebih tinggi lagi, atau muncul kekhawatiran makro global. Reaksi ekspektasi jangka pendek inilah wujud nyata dari Sentimen Pasar.",
          },
          {
            id: "l44-h1",
            type: "heading",
            level: 2,
            content: "1. Tiga Polaritas Sentimen Berita pada Investpedia",
          },
          {
            id: "l44-p1",
            type: "paragraph",
            content:
              "Dalam literatur keuangan (*Baker & Wurgler, 2007*), **Sentimen Investor** adalah kecenderungan optimisme atau pesimisme pelaku pasar terhadap prospek saham di luar fakta fundamental murni. Halaman **Market Sentiment** dan **Stock Detail** di Investpedia mengklasifikasikan berita ke dalam 3 label:",
          },
          {
            id: "l44-table",
            type: "table",
            hasHeader: true,
            caption: "Tiga Kategori Polaritas Sentimen Berita Saham pada Investpedia",
            sourceLabel: "Kerangka Analisis Sentimen Sub-Sistem 1 Investpedia",
            headers: ["Label Sentimen", "Makna Umum", "Contoh Headline Ilustratif"],
            rows: [
              ["Positif (Bullish)", "Kabar yang mendukung prospek pertumbuhan laba, ekspansi, dividen, atau pelonggaran ekonomi.", "'Laba Bersih Emiten X Tumbuh 18% YoY Melampaui Perkiraan'"],
              ["Netral", "Informasi faktual rutin, jadwal administratif, atau berita berimbang yang belum mengubah prospek bisnis.", "'Emiten Y Mengumumkan Jadwal RUPS Tahunan Bulan Depan'"],
              ["Negatif (Bearish)", "Kabar risiko seperti tekanan margin, kenaikan biaya bahan baku, sanksi, atau perlambatan daya beli.", "'Kenaikan Biaya Bahan Baku Menekan Margin Laba Emiten Z di Kuartal III'"],
            ],
          },
          {
            id: "l44-h2",
            type: "heading",
            level: 2,
            content: "2. Tiga Aturan Sehat Menggunakan Sentimen bagi Pemula",
          },
          {
            id: "l44-list",
            type: "list",
            ordered: true,
            items: [
              "**Utamakan Sumber Kredibel**: Prioritaskan Keterbukaan Informasi BEI dan media bisnis terverifikasi, bukan rumor anonim.",
              "**Pisahkan Gangguan Sesaat (Noise) vs Perubahan Fundamental**: Berita negatif sesaat bisa menurunkan harga sementara tanpa merusak bisnis jangka panjang.",
              "**Bukan Sinyal Beli/Jual Otomatis**: Label *Positif* bukan perintah beli seketika, dan label *Negatif* bukan perintah jual panik. Selalu padukan dengan Analisis Fundamental.",
            ],
          },
          {
            id: "l44-mvf",
            type: "myth_vs_fact",
            title: "Mitos vs Fakta Analisis Sentimen",
            items: [
              {
                myth: "Jika hari ini muncul 3 berita berlabel Positif, harga saham pasti naik besok pagi.",
                fact: "Pasar sering kali sudah memperhitungkan kabar baik lebih dulu (*priced-in*), atau tertekan oleh sentimen global. Sentimen mengukur suasana informasi saat ini, bukan alat ramalan pasti harga besok.",
                sourceLabel: "Baker & Wurgler (2007) • Guardrail Investpedia",
              },
            ],
          },
          {
            id: "l44-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Peran dan Batas Analisis Sentimen Berita",
            question:
              "Bagaimana sikap paling rasional bagi investor pemula ketika melihat sebuah emiten memiliki label berita 'Negatif' di halaman Sentimen Pasar?",
            options: [
              { key: "A", text: "Langsung menjual seluruh saham seketika tanpa membaca isi beritanya" },
              { key: "B", text: "Membaca isi dan sumber beritanya untuk menilai apakah hanya gangguan sementara atau benar-benar merusak fundamental jangka panjang" },
              { key: "C", text: "Mengabaikan semua berita keuangan selamanya" },
              { key: "D", text: "Langsung membeli sebanyak-banyaknya tanpa mengecek laporan keuangan" },
            ],
            correctAnswer: "B",
            explanation:
              "Analisis sentimen berfungsi sebagai radar konteks informasi. Investor rasional selalu memverifikasi sumber berita dan menilai dampaknya terhadap fundamental bisnis.",
          },
          {
            id: "l44-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi & Siap Melangkah ke Level Menengah!",
            content:
              "1) Sentimen pasar mencerminkan optimisme/pesimisme yang menggerakkan harga jangka pendek. 2) Label Positif, Netral, dan Negatif adalah radar konteks, bukan sinyal beli/jual tunggal. 3) Selamat! Anda telah menuntaskan seluruh fondasi Level 1 Pemula dan siap membedah Laporan Keuangan PSAK & 4 Pilar Fundamental di Level 2 Menengah.",
          },
          {
            id: "l44-mission",
            type: "practice_mission",
            title: "Misi Praktik Modul 4: Cek Portofolio Virtual & Sentimen Pasar Hari Ini",
            objective:
              "Lengkapi siklus belajar Level 1 Anda dengan memeriksa catatan Portofolio Virtual (Avg Buy Price & Unrealized P/L) sekaligus mengamati Sentimen Pasar & Berita terbaru.",
            checklist: [
              "Buka halaman Portofolio Virtual untuk mengecek Saldo Kas, Nilai Saham, Avg Buy Price, dan Unrealized P/L hasil latihan Modul 3.",
              "Lanjutkan ke halaman Market Sentiment dan baca minimal 2 berita terbaru beserta label sentimennya (Positif/Netral/Negatif).",
              "Tuliskan kesimpulan singkat Anda apakah berita hari ini tergolong noise sesaat atau katalis fundamental.",
            ],
            targetTab: "market",
            ctaLabel: "Buka Market Sentiment",
          },
        ],
      },
    },
  ],
  quizzes: [
    {
      questionText:
        "Investor membeli 2 lot saham A di Rp 3.000/lembar, lalu membeli lagi 2 lot saham A di Rp 3.600/lembar. Berapakah Weighted Average Buy Price saham A tersebut?",
      optionA: "Rp 3.000",
      optionB: "Rp 3.300",
      optionC: "Rp 3.600",
      optionD: "Rp 3.450",
      correctKey: "B",
      explanationText:
        "Total biaya = (200 x Rp 3.000) + (200 x Rp 3.600) = Rp 600.000 + Rp 720.000 = Rp 1.320.000. Dibagi total 400 lembar = Rp 3.300/lembar.",
      indicatorConcept: "Kalkulasi Weighted Average Buy Price",
    },
    {
      questionText:
        "Jika seorang investor memiliki 5 lot saham dengan Avg Buy Price Rp 4.000 lalu menjual 2 lot pada harga Rp 4.500, bagaimana status Avg Buy Price pada sisa 3 lot dan berapakah Realized P/L-nya?",
      optionA: "Avg Buy Price sisa tetap Rp 4.000; Realized P/L sebesar +Rp 100.000",
      optionB: "Avg Buy Price sisa berubah menjadi Rp 4.500; Realized P/L Rp 0",
      optionC: "Avg Buy Price sisa turun menjadi Rp 3.500; Realized P/L +Rp 250.000",
      optionD: "Avg Buy Price sisa menjadi Rp 0; Realized P/L +Rp 900.000",
      correctKey: "A",
      explanationText:
        "Penjualan sebagian mengurangi jumlah lot tanpa mengubah Avg Buy Price sisa saham (tetap Rp 4.000). Realized P/L = 200 lembar x (Rp 4.500 - Rp 4.000) = +Rp 100.000.",
      indicatorConcept: "Perbedaan Unrealized P/L dan Realized P/L",
    },
    {
      questionText:
        "Dorongan membeli saham secara terburu-buru semata karena melihat harganya sudah melonjak tajam dan viral di media sosial tanpa riset fundamental disebut...",
      optionA: "Diversifikasi",
      optionB: "Compounding",
      optionC: "FOMO (Fear of Missing Out)",
      optionD: "Settlement T+2",
      correctKey: "C",
      explanationText:
        "FOMO (Fear of Missing Out) adalah bias emosional takut ketinggalan keuntungan yang sering menyebabkan investor pemula membeli pada harga puncak tanpa analisis.",
      indicatorConcept: "Jebakan Psikologis FOMO, Panic Selling, dan Loss Aversion",
    },
    {
      questionText:
        "Apa perbedaan fokus utama antara Analisis Fundamental dan Analisis Sentimen Pasar di Investpedia?",
      optionA: "Analisis Fundamental menilai kesehatan laporan keuangan dan nilai bisnis jangka panjang; Analisis Sentimen membaca suasana optimisme/pesimisme pasar dan berita jangka pendek",
      optionB: "Analisis Fundamental hanya membaca rumor; Analisis Sentimen hanya membaca neraca keuangan",
      optionC: "Analisis Fundamental khusus deposito; Analisis Sentimen khusus saham",
      optionD: "Keduanya identik dan selalu menghasilkan keputusan yang sama",
      correctKey: "A",
      explanationText:
        "Analisis Fundamental mengevaluasi kinerja bisnis melalui 4 pilar rasio keuangan jangka menengah-panjang, sedangkan Analisis Sentimen memantau suasana pasar dan berita jangka pendek.",
      indicatorConcept: "Perbedaan Analisis Fundamental dan Analisis Sentimen",
    },
    {
      questionText:
        "Apa fungsi utama label sentimen berita (Positif, Netral, Negatif) pada halaman Market Sentiment & Stock Detail Investpedia?",
      optionA: "Menjamin prediksi pasti harga saham besok pagi",
      optionB: "Menggantikan sepenuhnya kebutuhan membaca laporan keuangan",
      optionC: "Menjadi radar informasi suasana dan ekspektasi pasar jangka pendek yang melengkapi analisis fundamental",
      optionD: "Memberikan perintah beli otomatis setiap kali ada satu berita positif",
      correctKey: "C",
      explanationText:
        "Sentimen berita berfungsi sebagai konteks informasi tambahan yang melengkapi analisis fundamental, bukan sinyal beli/jual otomatis maupun alat ramalan harga pasti.",
      indicatorConcept: "Peran dan Batas Analisis Sentimen Berita",
    },
  ],
};
