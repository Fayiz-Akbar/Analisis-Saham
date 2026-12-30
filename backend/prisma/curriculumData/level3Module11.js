import {
  OFFICIAL_REFS,
  REVIEWED_BY_LABEL,
  VERIFIED_AT_DATE,
  cleanOfficialRefs,
} from "./level1References.js";

/**
 * LEVEL 3 (MAHIR) - MODUL 11 (Urutan 3 Level Mahir):
 * Ekonomi Makro, Analisis Sentimen Tingkat Lanjut (Fear & Greed IDX80) & Rotasi Sektor
 * 4 Micro-Lessons + 5 Kuis Evaluasi Bloom C3-C4
 */
export const LEVEL3_MODULE_11 = {
  slug: "ekonomi-makro-dan-siklus-pasar-indonesia",
  title: "Ekonomi Makro, Sentimen Tingkat Lanjut (Fear & Greed IDX80) & Rotasi Sektor",
  submoduleTitle: "Makro, Fear & Greed & Rotasi Sektor",
  level: "ADVANCED",
  orderIndex: 3,
  estimatedMinutes: 30,
  isPublished: true,
  summary:
    "Memahami penggerak arus modal besar di pasar saham Indonesia: transmisi kebijakan moneter (BI-Rate & The Fed) dan inflasi ke sektor IDX, pengaruh bursa global, kurs USD/IDR, dan komoditas strategis, membedah 5 indikator Indeks Fear & Greed IDX80 serta Rotasi Sektor Investpedia, hingga sintesis Top-Down dan Bottom-Up.",
  learningObjectives: [
    "Menjelaskan transmisi perubahan BI-Rate, suku bunga The Fed, dan inflasi terhadap valuasi serta kinerja sektor-sektor saham BEI",
    "Menganalisis hubungan bursa global (S&P 500, Nasdaq, Nikkei, Hang Seng, STI), kurs USD/IDR, dan komoditas (WTI/Brent, Batubara, Emas, Tembaga) terhadap emiten IDX80",
    "Membedah 5 indikator dan bobot Indeks Komposit Fear & Greed IDX80 Investpedia serta membaca Rotasi Sektor secara kontrarian tanpa terjebak market timing",
    "Menggabungkan pendekatan Top-Down (Makro & Sentimen) dengan Bottom-Up (Fundamental & Valuasi) dalam menyusun alokasi portofolio",
  ],
  keywords: [
    "Ekonomi Makro",
    "BI-Rate",
    "The Fed",
    "Kurs USD/IDR",
    "Komoditas",
    "Fear and Greed IDX80",
    "Rotasi Sektor",
    "Top-Down vs Bottom-Up",
  ],
  references: cleanOfficialRefs([
    OFFICIAL_REFS.BI_MONETER,
    OFFICIAL_REFS.BPS_INFLASI,
    OFFICIAL_REFS.MARKS_MARKET_CYCLE,
    OFFICIAL_REFS.OECD_COMPOSITE_INDICATORS,
    OFFICIAL_REFS.BAKER_WURGLER_SENTIMENT,
    OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
  ]),
  lessons: [
    {
      slug: "kebijakan-moneter-bi-rate-the-fed-inflasi-dan-transmisi-sektor",
      title: "Kebijakan Moneter (BI-Rate & The Fed), Inflasi & Transmisinya ke Sektor Saham IDX",
      submoduleTitle: "Kebijakan Moneter & Inflasi",
      orderIndex: 1,
      estimatedDuration: 7,
      difficultyLevel: "ADVANCED",
      summary:
        "Memahami mengapa pengumuman suku bunga Bank Indonesia (BI-Rate) dan Federal Reserve AS (Fed Funds Rate) langsung menggerakkan valuasi pasar saham, serta sektor IDX mana yang sensitif terhadap kenaikan atau penurunan suku bunga.",
      learningObjectives: [
        "Menjelaskan mekanisme transmisi suku bunga acuan (BI-Rate & The Fed) ke biaya pinjaman, daya beli, dan valuasi saham",
        "Membedakan dampak rezim suku bunga naik (tightening) vs turun (easing) terhadap sektor Perbankan, Properti, Teknologi, dan Konsumer",
        "Menjelaskan hubungan selisih suku bunga RI-AS (interest rate differential) dengan arus modal asing (foreign flow)",
      ],
      keywords: [
        "BI-Rate",
        "The Fed",
        "Transmisi Moneter",
        "Inflasi",
        "Arus Modal Asing",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.BI_MONETER,
        OFFICIAL_REFS.BPS_INFLASI,
        OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Bank Indonesia (Kebijakan Moneter) • BPS • CFA Macroeconomics",
          bloomLevel: "C3-C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l111-hook",
            type: "callout",
            variant: "info",
            title: "Suku Bunga Adalah 'Gravitasi' bagi Valuasi Seluruh Aset Keuangan",
            content:
              "Ketika Bank Indonesia menaikkan atau menurunkan BI-Rate sebesar 0,25% (25 bps), dampaknya merambat ke bunga KPR, beban utang korporasi, imbal hasil SBN, hingga harga wajar saham di BEI. Memahami transmisi ini membantu Anda membaca iklim makro dengan tenang.",
          },
          {
            id: "l111-h1",
            type: "heading",
            level: 2,
            content: "1. Peta Transmisi Rezim Suku Bunga ke Sektor Saham Indonesia",
          },
          {
            id: "l111-table",
            type: "table",
            hasHeader: true,
            caption: "Dampak Umum Perubahan Suku Bunga Acuan (BI-Rate) terhadap Sektor IDX-IC",
            sourceLabel: "Bank Indonesia & CFA Macroeconomics",
            headers: ["Sektor IDX-IC", "Saat Suku Bunga Naik (Tightening)", "Saat Suku Bunga Turun (Easing)"],
            rows: [
              ["Properti & Otomotif", "Tertekan: cicilan KPR/kredit kendaraan mahal sehingga permintaan melambat.", "Diuntungkan: cicilan lebih terjangkau memicu pemulihan penjualan."],
              ["Perbankan (Financials)", "Biaya dana (deposito) naik & pertumbuhan kredit melambat; bank ber-CASA tinggi lebih tahan banting.", "Biaya dana turun, kualitas kredit membaik, dan permintaan kredit ekspansi meningkat."],
              ["Teknologi & Growth Utang Tinggi", "Valuasi tertekan karena tingkat diskonto (biaya modal) naik dan bunga utang membengkak.", "Valuasi cenderung pulih seiring biaya modal dan beban bunga menurun."],
              ["Konsumer Primer (Defensif)", "Relatif paling stabil karena menjual kebutuhan harian, meski daya beli kelas menengah tetap dipantau.", "Kinerja stabil cenderung membaik saat daya beli pulih."],
            ],
          },
          {
            id: "l111-h2",
            type: "heading",
            level: 2,
            content: "2. Mengapa Investor Indonesia Wajib Memantau The Fed?",
          },
          {
            id: "l111-p1",
            type: "paragraph",
            content:
              "Amerika Serikat adalah penerbit mata uang cadangan utama dunia (USD). Jika **The Fed** menaikkan suku bunga tinggi sehingga imbal hasil obligasi AS (*US Treasury*) melonjak, sebagian dana institusi global cenderung keluar sementara dari pasar negara berkembang (*emerging markets* termasuk Indonesia) menuju aset USD. Untuk menjaga stabilitas Rupiah dan mengendalikan inflasi impor, Bank Indonesia mempertimbangkan selisih suku bunga (*interest rate differential*) saat menetapkan **BI-Rate**.",
          },
          {
            id: "l111-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Transmisi Kebijakan Moneter BI-Rate ke Sektor Saham",
            question:
              "Ketika inflasi mereda dan Bank Indonesia memulai siklus penurunan BI-Rate secara bertahap, sektor manakah yang secara historis paling cepat merasakan perbaikan sentimen dari turunnya biaya cicilan dan bunga pinjaman?",
            options: [
              { key: "A", text: "Sektor Properti, Perbankan, dan emiten sensitif suku bunga lainnya" },
              { key: "B", text: "Hanya saham yang sudah delisting dari bursa" },
              { key: "C", text: "Tidak ada dampak sama sekali karena suku bunga terpisah dari pasar modal" },
              { key: "D", text: "Seluruh sektor pasti turun bersamaan saat suku bunga diturunkan" },
            ],
            correctAnswer: "A",
            explanation:
              "Penurunan suku bunga menurunkan biaya kredit (KPR/modal kerja) dan biaya diskonto valuasi, sehingga sektor Properti dan Perbankan biasanya merespons positif lebih awal.",
          },
          {
            id: "l111-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) BI-Rate dan The Fed memengaruhi biaya utang, daya beli, arus modal asing, dan valuasi pasar modal. 2) Kenali sensitivitas tiap sektor IDX-IC terhadap rezim suku bunga agar Anda tidak salah menafsirkan perlambatan siklikal sebagai kerusakan bisnis permanen.",
          },
        ],
      },
    },
    {
      slug: "bursa-global-kurs-usd-idr-dan-komoditas-strategis",
      title: "Bursa Global, Kurs USD/IDR & Harga Komoditas Strategis terhadap Emiten IDX80",
      submoduleTitle: "Global, Valas & Komoditas",
      orderIndex: 2,
      estimatedDuration: 8,
      difficultyLevel: "ADVANCED",
      summary:
        "Membaca panel Indeks Global dan Komoditas di halaman Market Sentiment Investpedia: dampak S&P 500, Nasdaq, Nikkei, Hang Seng, STI, pelemahan/penguatan Rupiah (USD/IDR), serta harga Minyak WTI/Brent, Batubara, Emas, dan Tembaga terhadap laba emiten Indonesia.",
      learningObjectives: [
        "Menjelaskan transmisi sentimen 6 indeks global utama (S&P 500, Dow Jones, Nasdaq, Nikkei 225, Hang Seng, STI) ke pembukaan pasar BEI",
        "Menganalisis mengapa pelemahan Rupiah (USD/IDR naik) berdampak berbeda antara emiten eksportir (pendapatan USD) vs importir bahan baku (biaya USD)",
        "Memetakan hubungan harga komoditas strategis (Minyak WTI/Brent, Batubara, Emas, Tembaga) ke sektor Energi & Bahan Baku IDX80",
      ],
      keywords: [
        "Bursa Global",
        "S&P 500",
        "Kurs USD/IDR",
        "Minyak WTI",
        "Batubara",
        "Emas",
        "Tembaga",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.BI_MONETER,
        OFFICIAL_REFS.BEI_INDEKS,
        OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Bank Indonesia • Sub-Sistem 1 Market Sentiment Investpedia",
          bloomLevel: "C3-C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l112-hook",
            type: "callout",
            variant: "info",
            title: "Mengapa Panel Market Sentiment Investpedia Memantau 6 Bursa Global & 6 Komoditas/Valas?",
            content:
              "Pasar saham Indonesia tidak berdiri di ruang hampa. Ekonomi Indonesia sangat terkait dengan ekspor komoditas dan arus modal Asia-AS. Memahami hubungan global-valas-komoditas membuat Anda langsung mengerti 'mengapa sektor Energi hijau saat sektor Konsumer merah'.",
          },
          {
            id: "l112-h1",
            type: "heading",
            level: 2,
            content: "1. Peta Pengaruh Kurs USD/IDR & Komoditas Strategis pada Emiten IDX80",
          },
          {
            id: "l112-table",
            type: "table",
            hasHeader: true,
            caption: "Pemetaan Indikator Komoditas & Valas di Halaman Market Sentiment Investpedia",
            sourceLabel: "Definisi Indikator Sub-Sistem 1 Investpedia (marketSentimentService)",
            headers: ["Indikator Global / Komoditas", "Sektor IDX80 Terkait", "Mekanisme Dampak Fundamental & Sentimen"],
            rows: [
              ["Kurs USD / IDR (Polaritas Terbalik)", "Perbankan, Konsumer, Farmasi, Utang USD", "Jika USD/IDR naik (Rupiah melemah): sentimen makro domestik & biaya bahan baku impor tertekan (polaritas negatif di indeks sentimen), namun eksportir berpendapatan USD justru mendapat tambahan selisih kurs."],
              ["Minyak Mentah WTI & Brent", "Energi (Hulu Migas & Jasa Energi)", "Kenaikan harga minyak mendorong pendapatan produsen migas (misal MEDC, ELSA), tetapi menaikkan biaya logistik/BBM sektor transportasi."],
              ["Indeks Batubara Global", "Energi (Pertambangan Batubara)", "Sangat menentukan margin dan arus kas emiten batubara (misal ADRO, PTBA, ITMG); sangat siklikal terhadap permintaan listrik Asia."],
              ["Emas Dunia & Tembaga Industri", "Bahan Baku (Basic Materials)", "Emas sering menguat saat ketidakpastian global/suku bunga turun; Tembaga mencerminkan aktivitas industri global & transisi energi (misal ANTM, MDKA, AMMN, INCO)."],
              ["Bursa AS (S&P 500, DJI, Nasdaq) & Asia (Nikkei, HSI, STI)", "Sentimen Risk-On / Risk-Off IHSG & IDX80", "Menjadi barometer selera risiko investor global sebelum pembukaan sesi I BEI pukul 09.00 WIB."],
            ],
          },
          {
            id: "l112-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Dampak Kurs USD/IDR dan Polaritas Terbalik Sentimen",
            question:
              "Mengapa pada mesin Market Sentiment Investpedia, indikator Kurs USD/IDR memiliki 'polaritas terbalik' (kenaikan angka USD/IDR dinilai negatif bagi sentimen pasar domestik secara umum)?",
            options: [
              { key: "A", text: "Karena kenaikan kurs USD/IDR berarti nilai tukar Rupiah melemah, yang berisiko memicu arus keluar modal asing dan menaikkan biaya impor serta beban utang valas domestik" },
              { key: "B", text: "Karena kenaikan USD/IDR berarti Rupiah menguat drastis" },
              { key: "C", text: "Karena emiten Indonesia tidak boleh bertransaksi dalam Rupiah" },
              { key: "D", text: "Karena USD/IDR adalah harga saham perusahaan teknologi AS" },
            ],
            correctAnswer: "A",
            explanation:
              "Saat angka USD/IDR naik (misal Rp 15.500 -> Rp 16.400), Rupiah melemah. Secara agregat pasar modal domestik (terutama Big Cap Perbankan dan Konsumer), pelemahan Rupiah menekan selera risiko asing dan meningkatkan biaya impor.",
          },
          {
            id: "l112-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Enam bursa global mencerminkan arah risk-on/risk-off global, sementara komoditas (WTI/Brent, Batubara, Emas, Tembaga) menggerakkan laba sektor Energi & Bahan Baku IDX80. 2) Pelemahan Rupiah (USD/IDR naik) menekan sentimen domestik & importir, namun bisa menguntungkan eksportir murni berpendapatan USD.",
          },
        ],
      },
    },
    {
      slug: "bedah-indeks-komposit-fear-and-greed-idx80-dan-rotasi-sektor",
      title: "Bedah Indeks Komposit Fear & Greed IDX80 (5 Indikator) & Rotasi Sektor Multi-Horizon",
      submoduleTitle: "Fear & Greed IDX80 & Rotasi Sektor",
      orderIndex: 3,
      estimatedDuration: 8,
      difficultyLevel: "ADVANCED",
      summary:
        "Memahami transparansi penuh 5 indikator pembentuk Indeks Fear & Greed IDX80 di Investpedia (Momentum 25%, Breadth 20%, Sentimen Berita 7H 25%, Volatilitas 15%, Global & Komoditas 15%), 6 zona psikologi pasar, Rotasi Sektor multi-horizon, serta prinsip kontrarian anti-market timing (Howard Marks).",
      learningObjectives: [
        "Menyebutkan 5 indikator pembentuk Indeks Fear & Greed IDX80 Investpedia beserta bobotnya (25%, 20%, 25%, 15%, 15%)",
        "Menafsirkan 6 zona Fear & Greed (Extreme Fear 0-24 hingga Extreme Greed 75-100) dengan kacamata kontrarian Howard Marks",
        "Membaca Rotasi Sektor multi-horizon tanpa jatuh ke perilaku mengejar sektor yang sudah naik ekstrem (chasing performance)",
      ],
      keywords: [
        "Fear and Greed IDX80",
        "Indeks Komposit Sentimen",
        "Rotasi Sektor",
        "Contrarian Investing",
        "Howard Marks",
        "Anti-Market Timing",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.MARKS_MARKET_CYCLE,
        OFFICIAL_REFS.OECD_COMPOSITE_INDICATORS,
        OFFICIAL_REFS.BAKER_WURGLER_SENTIMENT,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Howard Marks • OECD/JRC • Mesin Fear & Greed IDX80 Investpedia",
          bloomLevel: "C3-C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l113-hook",
            type: "callout",
            variant: "info",
            title: "Membaca Pendulum Psikologi Pasar Seperti Termometer, Bukan Bola Kristal",
            content:
              "Howard Marks (Mastering the Market Cycle) menggambarkan pasar seperti pendulum yang terus berayun antara ketakutan ekstrem (Extreme Fear) dan keserakahan ekstrem (Extreme Greed). Indeks Fear & Greed IDX80 di Investpedia mengukur posisi pendulum tersebut secara transparan.",
          },
          {
            id: "l113-h1",
            type: "heading",
            level: 2,
            content: "1. Lima Indikator Pembentuk Indeks Fear & Greed IDX80 Investpedia",
          },
          {
            id: "l113-table",
            type: "table",
            hasHeader: true,
            caption: "Struktur Pembobotan 5 Indikator Indeks Komposit Fear & Greed IDX80",
            sourceLabel: "Metodologi marketSentimentService Investpedia & OECD/JRC",
            headers: ["Indikator Pembentuk", "Bobot", "Cara Pengukuran di Sistem"],
            rows: [
              ["1. Momentum IDX80", "25%", "Posisi indeks terhadap rata-rata 20 hari perdagangan (MA20), tren 5 hari, dan perubahan harian."],
              ["2. Sentimen Berita 7 Hari", "25%", "Rata-rata tertimbang polaritas berita IDX80/makro 7 hari terakhir: Bobot = Recency Decay x Kredibilitas Sumber x Confidence."],
              ["3. Breadth IDX80", "20%", "Perbandingan jumlah konstituen IDX80 yang menguat (Advancing) vs melemah (Declining)."],
              ["4. Volatilitas 20 Hari", "15%", "Realized volatility tahunan 20 hari (arah terbalik: volatilitas melonjak tinggi menandakan Fear)."],
              ["5. Global & Komoditas", "15%", "Gabungan arah 6 indeks bursa global utama, komoditas strategis, serta Kurs USD/IDR (polaritas terbalik)."],
            ],
          },
          {
            id: "l113-h2",
            type: "heading",
            level: 2,
            content: "2. Enam Zona Fear & Greed & Batas Anti-Market Timing",
          },
          {
            id: "l113-formula",
            type: "formula",
            title: "Skala 6 Zona Indeks Fear & Greed IDX80 Investpedia",
            expression:
              "0-24: Extreme Fear  |  25-34: Bearish  |  35-44: Fear\n45-55: Netral       |  56-74: Greed    |  75-100: Extreme Greed",
            explanation:
              "Prinsip kontrarian Howard Marks: saat skor masuk Extreme Greed (75-100), waspadai valuasi mahal dan jangan FOMO; saat skor masuk Extreme Fear (0-24), evaluasi daftar saham berfundamental kuat dengan lebih tenang. Namun JANGAN pernah memakai skor Fear & Greed untuk all-in atau all-out (market timing), karena pasar bisa bertahan di zona Extreme Fear berbulan-bulan.",
            sourceLabel: "Howard Marks & Spesifikasi Fear & Greed IDX80 Investpedia",
            variables: [
              { symbol: "Rotasi Sektor", meaning: "Perpindahan arus kinerja antar 11 sektor IDX-IC pada horizon 1H, 1M, 3B, hingga 12B mengikuti siklus ekonomi" },
            ],
          },
          {
            id: "l113-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Komponen Fear & Greed IDX80 dan Sikap Kontrarian Anti-Market Timing",
            question:
              "Ketika Indeks Fear & Greed IDX80 menyentuh skor 82 (Extreme Greed) dan semua sektor melonjak tajam selama 2 bulan, tindakan paling bijak bagi investor mahir adalah...",
            options: [
              { key: "A", text: "Menambah utang margin untuk mengejar saham yang paling banyak naik karena takut ketinggalan" },
              { key: "B", text: "Meningkatkan kewaspadaan terhadap valuasi yang sudah mahal, meninjau ulang Margin of Safety, dan mengecek apakah bobot sektor perlu rebalancing" },
              { key: "C", text: "Langsung menjual 100% seluruh portofolio hari itu juga karena yakin besok pasti crash" },
              { key: "D", text: "Mengabaikan laporan keuangan selama skor masih di atas 75" },
            ],
            correctAnswer: "B",
            explanation:
              "Extreme Greed bukan tombol jual 100% (anti-market timing), melainkan sinyal kewaspadaan tinggi agar tidak membeli tanpa Margin of Safety dan disiplin menjaga koridor risiko portofolio.",
          },
          {
            id: "l113-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Indeks Fear & Greed IDX80 merangkum 5 sinyal (Momentum 25%, Berita 7H 25%, Breadth 20%, Volatilitas 15%, Global/Komoditas 15%). 2) Gunakan skor dan Rotasi Sektor sebagai radar iklim pasar dan pengingat disiplin valuasi, bukan alat market timing all-in/all-out.",
          },
        ],
      },
    },
    {
      slug: "sintesis-makro-top-down-sentimen-dan-fundamental-bottom-up",
      title: "Sintesis Makro (Top-Down), Sentimen Pasar & Valuasi Fundamental (Bottom-Up)",
      submoduleTitle: "Integrasi Top-Down & Bottom-Up",
      orderIndex: 4,
      estimatedDuration: 7,
      difficultyLevel: "ADVANCED",
      summary:
        "Menyatukan seluruh wawasan Sub-Sistem 1 Investpedia dalam satu alur analisis profesional: menggabungkan lensa Top-Down (Makro, Siklus Ekonomi, Rotasi Sektor) dengan lensa Bottom-Up (Kualitas Bisnis, Moat, Valuasi) serta memanfaatkan AI Macro Assistant secara kritis.",
      learningObjectives: [
        "Membedakan alur analisis Top-Down (Makro -> Sektor -> Emiten) dengan Bottom-Up (Emiten -> Sektor -> Makro)",
        "Merancang sintesis hibrida agar pemilihan saham tetap kokoh secara bisnis sekaligus peka terhadap iklim makro",
        "Menggunakan AI Macro Assistant di Investpedia sebagai alat bantu ringkasan data tanpa menyerahkan keputusan akhir kepada AI",
      ],
      keywords: [
        "Top-Down Investing",
        "Bottom-Up Investing",
        "Analisis Hibrida",
        "Alokasi Aset",
        "AI Macro Assistant",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
        OFFICIAL_REFS.MARKS_MARKET_CYCLE,
        OFFICIAL_REFS.BI_MONETER,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "CFA Portfolio Strategy (Top-Down & Bottom-Up)",
          bloomLevel: "C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l114-hook",
            type: "callout",
            variant: "info",
            title: "Perahu Hebat Tetap Lebih Cepat Melaju Saat Berlayar Searah Arus Angin",
            content:
              "Analis Bottom-Up fokus mencari 'perahu terbaik' (emiten dengan ROE tinggi, utang rendah, Moat kuat). Analis Top-Down fokus membaca 'cuaca dan arus angin' (BI-Rate, inflasi, komoditas, Fear & Greed). Investor mahir memadukan keduanya.",
          },
          {
            id: "l114-h1",
            type: "heading",
            level: 2,
            content: "1. Perbandingan Top-Down vs Bottom-Up & Sintesis Hibrida",
          },
          {
            id: "l114-table",
            type: "table",
            hasHeader: true,
            caption: "Memadukan Pendekatan Top-Down dan Bottom-Up dalam Alur Kerja Investpedia",
            sourceLabel: "CFA Institute (Equity Portfolio Strategies)",
            headers: ["Pendekatan", "Urutan Analisis", "Peran Utama dalam Alokasi Portofolio"],
            rows: [
              ["Top-Down", "Ekonomi Makro & Global -> Iklim Sentimen & Rotasi Sektor -> Seleksi Emiten.", "Menentukan porsi Kas Bebas vs Saham serta bobot sektor siklikal vs defensif sesuai fase siklus ekonomi."],
              ["Bottom-Up", "Laporan Keuangan & 4 Pilar Rasio Emiten -> Economic Moat -> Valuasi & MoS.", "Memilih emiten spesifik terbaik di tiap sektor yang mampu bertahan dan bertumbuh lintas siklus."],
              ["Sintesis Hibrida (Disarankan)", "Pilih emiten berkualitas (Bottom-Up), lalu kalibrasi porsi & tempo akumulasi dengan konteks makro/sentimen (Top-Down).", "Mencegah beli emiten lemah meski sektornya sedang populer, sekaligus mencegah kaget menghadapi tekanan makro."],
            ],
          },
          {
            id: "l114-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Sintesis Pendekatan Top-Down dan Bottom-Up",
            question:
              "Seorang analis memulai riset dengan mengecek tren penurunan BI-Rate dan rotasi sektor menuju Properti & Perbankan, lalu menggunakan Stock Screener untuk memilih 2 emiten dengan ROE tertinggi dan utang paling konservatif di sektor tersebut. Pendekatan apakah ini?",
            options: [
              { key: "A", text: "Pendekatan Hibrida (Top-Down untuk memetakan sektor diuntungkan makro, dilanjutkan Bottom-Up untuk menyaring kualitas fundamental emiten)" },
              { key: "B", text: "Murni spekulasi rumor tanpa analisis" },
              { key: "C", text: "Hanya analisis teknikal menit-an" },
              { key: "D", text: "Mengabaikan faktor makro sepenuhnya" },
            ],
            correctAnswer: "A",
            explanation:
              "Memulai dari konteks makro/sektor (Top-Down) lalu mengunci pemilihan emiten berdasarkan rasio fundamental dan kualitas bisnis (Bottom-Up) adalah praktik standar pendekatan hibrida.",
          },
          {
            id: "l114-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Top-Down membaca iklim makro & rotasi sektor untuk kalibrasi risiko; Bottom-Up memilih kualitas bisnis & valuasi terbaik. 2) Gunakan fitur Market Sentiment & AI Macro Assistant di Investpedia untuk mempercepat sintesis data, sambil tetap memegang kendali penuh atas keputusan Anda.",
          },
          {
            id: "l114-mission",
            type: "practice_mission",
            title: "Misi Praktik Modul 11: Bedah 5 Indikator Fear & Greed IDX80 & Rotasi Sektor",
            objective:
              "Gunakan halaman Market Sentiment di Investpedia untuk membaca kondisi makro-sentimen terkini dan membandingkannya dengan interpretasi AI Macro Assistant.",
            checklist: [
              "Buka halaman Market Sentiment dan periksa skor Fear & Greed IDX80 serta kontribusi 5 indikator pembentuknya.",
              "Cek pergerakan 6 bursa global, komoditas (WTI, Batubara, Emas, USD/IDR), dan peta Rotasi Sektor multi-horizon.",
              "Tanyakan ringkasan iklim makro hari ini ke AI Macro Assistant, lalu bandingkan dengan analisis Top-Down Anda sendiri.",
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
        "Bagaimana mekanisme transmisi kenaikan suku bunga acuan (BI-Rate) terhadap valuasi saham secara umum?",
      optionA: "Menaikkan biaya pinjaman korporasi dan tingkat imbal hasil obligasi bebas risiko (tingkat diskonto), sehingga cenderung menekan kelipatan valuasi saham jangka pendek",
      optionB: "Menghapus kewajiban perusahaan membayar bunga utang",
      optionC: "Menurunkan bunga KPR dan deposito secara langsung",
      optionD: "Membuat seluruh emiten otomatis mencetak laba dua kali lipat",
      correctKey: "A",
      explanationText:
        "Suku bunga lebih tinggi menaikkan beban bunga utang korporasi sekaligus membuat obligasi/deposito lebih kompetitif dibanding saham, sehingga tingkat diskonto valuasi saham meningkat.",
      indicatorConcept: "Transmisi Kebijakan Moneter BI-Rate ke Pasar Saham",
    },
    {
      questionText:
        "Jika harga Minyak WTI dan Indeks Batubara Global melonjak tajam dalam beberapa bulan terakhir, sektor IDX-IC manakah yang paling langsung terdampak positif pada sisi pendapatan?",
      optionA: "Sektor Energi (khususnya produsen migas dan pertambangan batubara)",
      optionB: "Sektor Kesehatan (Rumah Sakit)",
      optionC: "Sektor Konsumer Primer pengimpor gandum",
      optionD: "Sektor Telekomunikasi Menara",
      correctKey: "A",
      explanationText:
        "Kenaikan harga jual komoditas energi langsung meningkatkan rata-rata harga jual (ASP) dan margin pendapatan emiten hulu migas dan pertambangan batubara.",
      indicatorConcept: "Korelasi Komoditas Global dengan Sektor IDX80",
    },
    {
      questionText:
        "Pada mesin Indeks Komposit Fear & Greed IDX80 Investpedia, dua indikator manakah yang masing-masing memegang bobot terbesar (25% + 25% = 50% total skor)?",
      optionA: "Momentum IDX80 (25%) dan Sentimen Berita 7 Hari (25%)",
      optionB: "Volatilitas (25%) dan Global/Komoditas (25%)",
      optionC: "Breadth (25%) dan Dividen (25%)",
      optionD: "PER (25%) dan DER (25%)",
      correctKey: "A",
      explanationText:
        "Bobot 5 indikator Fear & Greed IDX80 Investpedia adalah: Momentum IDX80 (25%), Sentimen Berita 7H (25%), Breadth IDX80 (20%), Volatilitas 20H (15%), dan Global & Komoditas (15%).",
      indicatorConcept: "Arsitektur 5 Indikator Indeks Fear & Greed IDX80",
    },
    {
      questionText:
        "Mengapa investor mahir menolak menggunakan skor Extreme Fear (0-24) atau Extreme Greed (75-100) sebagai tombol 'all-in' atau 'all-out' (market timing ekstrem)?",
      optionA: "Karena sentimen pasar bisa bertahan di zona ekstrem jauh lebih lama dari perkiraan; indikator ini lebih tepat dipakai sebagai pengingat disiplin valuasi, kas bebas, dan rebalancing bertahap",
      optionB: "Karena skor Fear & Greed hanya diperbarui 5 tahun sekali",
      optionC: "Karena bursa melarang jual beli saat skor di bawah 25",
      optionD: "Karena Extreme Fear selalu berarti perusahaan bangkrut",
      correctKey: "A",
      explanationText:
        "Sesuai Howard Marks (Mastering the Market Cycle), pembacaan siklus pasar membantu mengkalibrasi agresivitas/kehati-hatian secara bertahap, bukan menebak puncak atau dasar absolut pasar.",
      indicatorConcept: "Pembacaan Kontrarian dan Batas Anti-Market Timing",
    },
    {
      questionText:
        "Apa perbedaan utama fokus antara analisis Top-Down dan Bottom-Up?",
      optionA: "Top-Down memulai dari kondisi ekonomi makro & rotasi sektor menuju emiten; Bottom-Up memulai dari fundamental, Moat, dan valuasi spesifik tiap perusahaan",
      optionB: "Top-Down khusus untuk pemula; Bottom-Up hanya untuk obligasi",
      optionC: "Top-Down melarang membaca laporan keuangan; Bottom-Up melarang membaca berita",
      optionD: "Keduanya tidak boleh digabungkan dalam satu kerangka investasi",
      correctKey: "A",
      explanationText:
        "Top-Down dan Bottom-Up saling melengkapi: Top-Down mengkalibrasi alokasi sektor & kas terhadap iklim makro, sedangkan Bottom-Up memastikan hanya bisnis berkualitas dan wajar harganya yang dipilih.",
      indicatorConcept: "Sintesis Analisis Top-Down dan Bottom-Up",
    },
  ],
};
