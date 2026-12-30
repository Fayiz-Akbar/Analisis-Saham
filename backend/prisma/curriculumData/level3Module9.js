import {
  OFFICIAL_REFS,
  REVIEWED_BY_LABEL,
  VERIFIED_AT_DATE,
  cleanOfficialRefs,
} from "./level1References.js";

/**
 * LEVEL 3 (MAHIR) - MODUL 9 (Urutan 1 Level Mahir, kompatibel slug eksisting):
 * Manajemen Risiko Portofolio, Diversifikasi & Portfolio Health Score (PHS)
 * 4 Micro-Lessons + 5 Kuis Evaluasi Bloom C3-C4
 */
export const LEVEL3_MODULE_9 = {
  slug: "manajemen-risiko-portofolio-dan-strategi-dca",
  title: "Manajemen Risiko Portofolio, Diversifikasi Modern & Portfolio Health Score (PHS)",
  submoduleTitle: "Manajemen Risiko & PHS",
  level: "ADVANCED",
  orderIndex: 1,
  estimatedMinutes: 30,
  isPublished: true,
  summary:
    "Menyambung langsung dari alokasi sektor Level Menengah: membedakan risiko sistematis vs tidak sistematis (Harry Markowitz), menghitung kinerja dan risiko portofolio secara matematis (ROI, r_t, simpangan baku sampel s, Max Drawdown), membedah metodologi komposit Portfolio Health Score (PHS) Investpedia, serta menerapkan position sizing dan disiplin rebalancing.",
  learningObjectives: [
    "Membedakan Risiko Sistematis (pasar) vs Risiko Tidak Sistematis (spesifik emiten) serta batas efektif diversifikasi lintas sektor (Markowitz)",
    "Menghitung ROI kumulatif (Rumus 2.1), imbal hasil periodik r_t (Rumus 2.2), volatilitas simpangan baku sampel s (Rumus 2.3), dan Max Drawdown",
    "Mengevaluasi skor komposit Portfolio Health Score (PHS) Investpedia termasuk normalisasi arah positif/terbalik, bobot 50/50, 4 zona, dan syarat kecukupan data n >= 2",
    "Merancang aturan position sizing, batas konsentrasi emiten/sektor, dan disiplin rebalancing berbasis ambang batas (threshold)",
  ],
  keywords: [
    "Manajemen Risiko",
    "Diversifikasi Markowitz",
    "Risiko Sistematis",
    "ROI",
    "Volatilitas",
    "Simpangan Baku Sampel",
    "Max Drawdown",
    "Portfolio Health Score",
    "Position Sizing",
    "Rebalancing",
  ],
  references: cleanOfficialRefs([
    OFFICIAL_REFS.MARKOWITZ_PORTFOLIO,
    OFFICIAL_REFS.OECD_COMPOSITE_INDICATORS,
    OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
    OFFICIAL_REFS.OJK_SIKAPI,
  ]),
  lessons: [
    {
      slug: "risiko-sistematis-vs-tidak-sistematis-dan-diversifikasi-markowitz",
      title: "Risiko Sistematis vs Tidak Sistematis & Prinsip Diversifikasi Modern (Markowitz)",
      submoduleTitle: "Teori Risiko & Diversifikasi",
      orderIndex: 1,
      estimatedDuration: 7,
      difficultyLevel: "ADVANCED",
      summary:
        "Memahami landasan Modern Portfolio Theory (Harry Markowitz, 1952): risiko mana yang dapat diredam dengan diversifikasi lintas sektor berkorelasi rendah, risiko mana yang tidak bisa dihilangkan, dan mengapa over-diversification justru melemahkan fokus.",
      learningObjectives: [
        "Membedakan Risiko Sistematis (Systematic Risk) dari Risiko Tidak Sistematis (Unsystematic Risk)",
        "Menjelaskan peran korelasi antar sektor IDX-IC dalam menekan fluktuasi portofolio menurut Markowitz",
        "Mengidentifikasi zona jumlah saham ideal untuk investor ritel agar terhindar dari konsentrasi ekstrem maupun over-diversification",
      ],
      keywords: [
        "Risiko Sistematis",
        "Risiko Tidak Sistematis",
        "Modern Portfolio Theory",
        "Korelasi Aset",
        "Diversifikasi",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.MARKOWITZ_PORTFOLIO,
        OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Harry Markowitz (1952) • CFA Portfolio Management",
          bloomLevel: "C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l91-hook",
            type: "callout",
            variant: "info",
            title: "Diversifikasi Bukan Sekadar 'Membeli Banyak Saham', Melainkan Mengelola Korelasi",
            content:
              "Peraih Nobel Ekonomi Harry Markowitz (1952) membuktikan bahwa risiko total portofolio tidak hanya bergantung pada risiko masing-masing saham, tetapi terutama pada bagaimana saham-saham tersebut bergerak bersama (korelasi). Itulah satu-satunya 'makan siang gratis' di dunia keuangan.",
          },
          {
            id: "l91-h1",
            type: "heading",
            level: 2,
            content: "1. Dua Komponen Risiko Total dalam Portofolio Saham",
          },
          {
            id: "l91-table",
            type: "table",
            hasHeader: true,
            caption: "Perbandingan Risiko Sistematis vs Risiko Tidak Sistematis",
            sourceLabel: "Harry Markowitz (1952) & CFA Level II/III",
            headers: ["Dimensi", "Risiko Tidak Sistematis (Spesifik)", "Risiko Sistematis (Risiko Pasar)"],
            rows: [
              ["Sumber Penyebab", "Masalah internal emiten/industri: kebakaran pabrik, gagal bayar utang, skandal manajemen, kalah saing.", "Faktor makro menyeluruh: kenaikan suku bunga global, resesi ekonomi, krisis geopolitik, pandemi."],
              ["Cakupan Dampak", "Hanya memukul 1 emiten atau 1 sektor tertentu.", "Memengaruhi hampir seluruh saham di bursa secara bersamaan."],
              ["Bisakah Diredam Diversifikasi Saham?", "YA. Dapat ditekan drastis dengan menyebar dana pada beberapa emiten di sektor berkorelasi rendah.", "TIDAK sepenuhnya lewat saham saja; dikelola melalui porsi kas/obligasi (alokasi aset) dan horizon waktu panjang."],
            ],
          },
          {
            id: "l91-h2",
            type: "heading",
            level: 2,
            content: "2. Risiko Over-Diversification vs Titik Efisien Investor Ritel",
          },
          {
            id: "l91-p1",
            type: "paragraph",
            content:
              "Secara statistik (*CFA Portfolio Management*), sebagian besar manfaat pengurangan risiko tidak sistematis sudah tercapai pada kisaran **6 hingga 12 saham berkualitas** yang tersebar di **minimal 3 hingga 5 sektor IDX-IC** dengan korelasi rendah (misalnya kombinasi Perbankan, Konsumer Primer, Telekomunikasi, dan Energi/Kesehatan). Memegang 35 saham sekaligus oleh investor individu (*over-diversification*) justru membuat pemantauan laporan keuangan mustahil dan hasilnya hanya menyalin indeks pasar tanpa keunggulan riset.",
          },
          {
            id: "l91-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Risiko Sistematis vs Tidak Sistematis dan Korelasi",
            question:
              "Manakah contoh peristiwa yang termasuk Risiko Tidak Sistematis (dapat diredam dengan diversifikasi lintas sektor) dibandingkan Risiko Sistematis?",
            options: [
              { key: "A", text: "Kenaikan suku bunga acuan global secara serentak" },
              { key: "B", text: "Satu emiten ritel mengalami kebakaran gudang utama dan kehilangan kontrak pemasoknya" },
              { key: "C", text: "Resesi ekonomi nasional yang menurunkan daya beli seluruh sektor" },
              { key: "D", text: "Gejolak kurs valuta asing global akibat krisis geopolitik" },
            ],
            correctAnswer: "B",
            explanation:
              "Kebakaran gudang dan kehilangan pemasok spesifik terjadi pada 1 perusahaan saja (risiko spesifik/tidak sistematis), sehingga dampaknya terhadap kekayaan total dapat diredam jika portofolio tersebar di sektor lain.",
          },
          {
            id: "l91-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Diversifikasi saham lintas sektor menekan Risiko Tidak Sistematis, sementara Risiko Sistematis dikelola lewat alokasi kas/aset & horizon panjang. 2) Kualitas diversifikasi ditentukan oleh korelasi antar sektor, bukan sekadar banyaknya kode saham.",
          },
        ],
      },
    },
    {
      slug: "mengukur-kinerja-dan-risiko-portofolio-roi-volatilitas-max-drawdown",
      title: "Mengukur Kinerja & Risiko Portofolio Secara Matematis: ROI, r_t, Volatilitas (s) & Max Drawdown",
      submoduleTitle: "Matematika Kinerja & Risiko",
      orderIndex: 2,
      estimatedDuration: 8,
      difficultyLevel: "ADVANCED",
      summary:
        "Membedah tiga formula deterministik inti evaluasi portofolio Investpedia: Return on Investment (Rumus 2.1), Imbal Hasil Periodik r_t (Rumus 2.2), Simpangan Baku Sampel s sebagai pengukur Volatilitas (Rumus 2.3), serta Max Drawdown.",
      learningObjectives: [
        "Menghitung ROI kumulatif portofolio (Rumus 2.1) dan imbal hasil periodik antar snapshot r_t (Rumus 2.2)",
        "Menghitung Volatilitas portofolio menggunakan Simpangan Baku Sampel s dengan pembagi (n - 1) (Rumus 2.3)",
        "Menghitung Max Drawdown dari titik puncak ke lembah terdalam untuk memahami risiko terburuk portofolio",
      ],
      keywords: [
        "ROI",
        "Imbal Hasil Periodik",
        "Simpangan Baku Sampel",
        "Volatilitas Portofolio",
        "Max Drawdown",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
        OFFICIAL_REFS.MARKOWITZ_PORTFOLIO,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "CFA Quantitative Risk • Rumus 2.1, 2.2 & 2.3 Investpedia",
          bloomLevel: "C3-C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l92-hook",
            type: "callout",
            variant: "info",
            title: "Dua Portofolio Sama-Sama Cuan +15%, Mengapa yang Satu Jauh Lebih Berisiko?",
            content:
              "Portofolio A tumbuh tenang +2%, +3%, +4%, +5% tanpa guncangan ekstrem. Portofolio B melonjak +30%, anjlok -28%, lalu naik lagi hingga berakhir +15%. Melihat ROI saja menyembunyikan bahaya fluktuasi; di sinilah Volatilitas (s) dan Max Drawdown wajib dihitung.",
          },
          {
            id: "l92-h1",
            type: "heading",
            level: 2,
            content: "1. Tiga Rumus Inti Kinerja & Volatilitas pada Mesin Investpedia",
          },
          {
            id: "l92-formula",
            type: "formula",
            title: "Rumus 2.1 (ROI), Rumus 2.2 (r_t), Rumus 2.3 (Volatilitas s) & Max Drawdown",
            expression:
              "Rumus 2.1 | ROI (%)      = ((Vt - V0) / V0) x 100%\nRumus 2.2 | r_t (%)      = ((V_t - V_{t-1}) / V_{t-1}) x 100%\nRumus 2.3 | Volatilitas s = sqrt( sum((r_t - r_bar)^2) / (n - 1) )\nMax Drawdown (%)         = ((Nilai Lembah Terendah - Nilai Puncak Sebelumnya) / Nilai Puncak) x 100%",
            explanation:
              "Pembagi (n - 1) pada Rumus 2.3 (koreksi Bessel untuk simpangan baku sampel) mensyaratkan n >= 2 periode imbal hasil agar penyebut tidak nol dan sebaran risiko dapat diukur secara valid.",
            sourceLabel: "CFA Institute & Spesifikasi Evaluasi Risiko Investpedia",
            variables: [
              { symbol: "V0 / Vt", meaning: "Modal awal portofolio (V0) dan nilai total portofolio terkini (Vt = Kas + Nilai Pasar Saham)" },
              { symbol: "r_t", meaning: "Persentase perubahan nilai portofolio dari snapshot t-1 ke snapshot t" },
              { symbol: "s", meaning: "Simpangan baku sampel imbal hasil periodik (semakin besar s, semakin liar gejolak portofolio)" },
            ],
          },
          {
            id: "l92-h2",
            type: "heading",
            level: 2,
            content: "2. Simulasi Numerik Menghitung r_t dan Simpangan Baku Sampel (s)",
          },
          {
            id: "l92-table",
            type: "table",
            hasHeader: true,
            caption: "Contoh Perhitungan 3 Snapshot (n = 2 Periode Imbal Hasil)",
            sourceLabel: "Simulasi Edukatif Rumus 2.2 & 2.3",
            headers: ["Snapshot", "Nilai Portofolio (V)", "Imbal Hasil Periodik (r_t)", "Selisih dari Rata-Rata (r_t - r_bar)"],
            rows: [
              ["Snapshot 0 (Awal)", "Rp 100.000.000", "-", "-"],
              ["Snapshot 1", "Rp 102.000.000", "+2,00%", "2,00% - 3,00% = -1,00%"],
              ["Snapshot 2", "Rp 106.080.000", "+4,00%", "4,00% - 3,00% = +1,00%"],
              ["Hasil Akhir", "ROI = +6,08%", "r_bar = +3,00% (n = 2)", "s = sqrt(((-1)^2 + (+1)^2) / (2 - 1)) = sqrt(2) = 1,4142%"],
            ],
          },
          {
            id: "l92-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Perhitungan Simpangan Baku Sampel (Volatilitas s) & Max Drawdown",
            question:
              "Sebuah portofolio sempat mencapai nilai puncak Rp 120.000.000, lalu terkoreksi turun hingga titik lembah Rp 96.000.000 sebelum pulih kembali. Berapakah Max Drawdown yang dialami portofolio tersebut?",
            options: [
              { key: "A", text: "-15%" },
              { key: "B", text: "-20%" },
              { key: "C", text: "-24%" },
              { key: "D", text: "-25%" },
            ],
            correctAnswer: "B",
            explanation:
              "Max Drawdown = ((Rp 96 Juta - Rp 120 Juta) / Rp 120 Juta) x 100% = (-Rp 24 Juta / Rp 120 Juta) x 100% = -20%. Catatan: untuk pulih dari -20%, portofolio butuh kenaikan +25%.",
          },
          {
            id: "l92-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Evaluasi portofolio mahir selalu memasangkan ROI (Rumus 2.1) dengan Volatilitas s (Rumus 2.3) dan Max Drawdown. 2) Simpangan baku sampel memakai pembagi (n - 1) sehingga minimal butuh n >= 2 periode imbal hasil (3 titik snapshot).",
          },
        ],
      },
    },
    {
      slug: "metodologi-indeks-komposit-portfolio-health-score-phs",
      title: "Metodologi Indeks Komposit Portfolio Health Score (PHS): Normalisasi, Bobot 50/50 & Zona Risiko",
      submoduleTitle: "Indeks Komposit PHS",
      orderIndex: 3,
      estimatedDuration: 8,
      difficultyLevel: "ADVANCED",
      summary:
        "Memahami transparansi penuh cara kerja fitur Portfolio Health Score (PHS) di Investpedia berdasarkan panduan indeks komposit OECD/JRC: normalisasi arah positif (ROI) vs arah terbalik (Volatilitas), pembobotan 50/50, 4 zona kesehatan, dan proteksi data minimum (n >= 2).",
      learningObjectives: [
        "Menjelaskan prinsip normalisasi arah positif (ROI) dan arah terbalik (Volatilitas s) ke skala 0 hingga 100 sesuai standar OECD/JRC",
        "Menghitung skor akhir Portfolio Health Score (PHS = 0,5 x Skor ROI + 0,5 x Skor Volatilitas) serta memetakan 4 zona kesehatannya",
        "Menjelaskan alasan ilmiah mengapa Investpedia menampilkan status DATA_INSUFFICIENT jika periode imbal hasil n < 2",
      ],
      keywords: [
        "Portfolio Health Score",
        "PHS",
        "Indeks Komposit OECD",
        "Normalisasi Skor",
        "DATA_INSUFFICIENT",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.OECD_COMPOSITE_INDICATORS,
        OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "OECD/JRC Composite Indicators • Spesifikasi PHS Investpedia",
          bloomLevel: "C3-C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l93-hook",
            type: "callout",
            variant: "info",
            title: "Mengapa Investpedia Tidak Menampilkan Skor PHS di Hari Pertama Anda Membeli Saham?",
            content:
              "Banyak aplikasi menampilkan skor kesehatan semu meski pengguna baru punya 1 titik data. Mengikuti standar statistik dan panduan indeks komposit OECD/JRC, Investpedia menerapkan transparansi penuh: tidak ada skor risiko tanpa minimal 2 periode imbal hasil (n >= 2).",
          },
          {
            id: "l93-h1",
            type: "heading",
            level: 2,
            content: "1. Arsitektur Matematis Portfolio Health Score (PHS) Investpedia",
          },
          {
            id: "l93-formula",
            type: "formula",
            title: "Normalisasi Skala 0-100 & Pembobotan 50/50 PHS Investpedia",
            expression:
              "Skor ROI (Arah Positif)        : ROI <= -20% -> 0 | ROI = 0% -> 50 | ROI >= +25% -> 100\nSkor Volatilitas (Terbalik)    : clamp(100 - (Volatilitas_s_persen x 10), 0, 100)\nPortfolio Health Score (PHS)   = 0,50 x Skor_ROI  +  0,50 x Skor_Volatilitas",
            explanation:
              "Mengikuti standar OECD/JRC, dua indikator bersatuan beda disatukan ke skala 0-100 terlebih dahulu. ROI berarah positif (makin tinggi makin baik), sedangkan Volatilitas s berarah terbalik (makin kecil gejolak makin tinggi skornya; s = 0% -> 100, s >= 10% per periode -> 0).",
            sourceLabel: "OECD/JRC Handbook & Mesin healthScoreService Investpedia",
            variables: [
              { symbol: "Bobot 50/50", meaning: "Keseimbangan setara antara imbal hasil (50%) dan stabilitas risiko (50%)" },
              { symbol: "Syarat n >= 2", meaning: "Minimal 3 snapshot (2 periode imbal hasil); jika n < 2 sistem menampilkan status DATA_INSUFFICIENT" },
            ],
          },
          {
            id: "l93-h2",
            type: "heading",
            level: 2,
            content: "2. Empat Zona Kesehatan Portofolio & Tindakan Evaluasinya",
          },
          {
            id: "l93-table",
            type: "table",
            hasHeader: true,
            caption: "Klasifikasi 4 Zona Portfolio Health Score (PHS) Investpedia",
            sourceLabel: "Spesifikasi Zona PHS Investpedia",
            headers: ["Rentang Skor PHS", "Zona Kesehatan", "Makna & Langkah Evaluasi"],
            rows: [
              ["0 - 30", "High Risk", "Imbal hasil tertekan atau volatilitas periodik sangat liar. Audit konsentrasi emiten/sektor dan kualitas fundamental portofolio."],
              ["31 - 60", "Moderate Risk", "Keseimbangan return dan risiko di level menengah. Periksa apakah ada 1 saham terlalu dominan memicu fluktuasi."],
              ["61 - 80", "Good Health", "Pertumbuhan positif dengan pengendalian volatilitas cukup baik. Pertahankan disiplin evaluasi berkala."],
              ["81 - 100", "Well Diversified / Excellent", "Imbal hasil positif kuat sekaligus fluktuasi periodik sangat terkendali lintas sektor."],
            ],
          },
          {
            id: "l93-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Kalkulasi Normalisasi dan Bobot 50/50 Portfolio Health Score (PHS)",
            question:
              "Sebuah portofolio memiliki ROI +12,5% (Skor Normalisasi ROI = 75) dan Volatilitas periodik s = 2,0% (Skor Normalisasi Volatilitas = 100 - 20 = 80) dengan n = 5 periode. Berapakah skor PHS dan zonanya?",
            options: [
              { key: "A", text: "PHS 55 (Moderate Risk)" },
              { key: "B", text: "PHS 78 (Good Health)" },
              { key: "C", text: "PHS 90 (Well Diversified / Excellent)" },
              { key: "D", text: "DATA_INSUFFICIENT karena n kurang dari 10" },
            ],
            correctAnswer: "B",
            explanation:
              "PHS = (0,5 x 75) + (0,5 x 80) = 37,5 + 40 = 77,5 (dibulatkan 78), berada pada zona 61-80 (Good Health).",
          },
          {
            id: "l93-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) PHS menggabungkan normalisasi ROI (50%, arah positif) dan Volatilitas s (50%, arah terbalik) pada skala 0-100. 2) Status DATA_INSUFFICIENT saat n < 2 menjaga integritas statistik agar pengguna tidak disesatkan skor semu. 3) Gunakan PHS sebagai alat evaluasi risiko edukatif, bukan sinyal transaksi otomatis.",
          },
        ],
      },
    },
    {
      slug: "position-sizing-batas-konsentrasi-dan-disiplin-rebalancing",
      title: "Position Sizing, Batas Konsentrasi & Disiplin Rebalancing Portofolio",
      submoduleTitle: "Eksekusi Manajemen Risiko",
      orderIndex: 4,
      estimatedDuration: 7,
      difficultyLevel: "ADVANCED",
      summary:
        "Menerjemahkan metrik risiko menjadi aturan operasional nyata: menentukan ukuran posisi awal (Position Sizing) sesuai keyakinan & profil risiko serta menerapkan dua metode Rebalancing (Kalender vs Ambang Batas) untuk menjaga portofolio tetap sehat.",
      learningObjectives: [
        "Menentukan ukuran posisi awal (Position Sizing) berbasis bobot target & batas risiko maksimal per emiten",
        "Membandingkan metode Calendar Rebalancing (berkala) dan Threshold Rebalancing (berbasis deviasi bobot)",
        "Menjelaskan bagaimana Rebalancing secara mekanis memaksa investor 'menjual sebagian yang sudah terlalu tinggi dan menambah yang tertinggal'",
      ],
      keywords: [
        "Position Sizing",
        "Rebalancing",
        "Calendar Rebalancing",
        "Threshold Rebalancing",
        "Manajemen Risiko Portofolio",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_PORTFOLIO_MGMT,
        OFFICIAL_REFS.MARKOWITZ_PORTFOLIO,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "CFA Asset Allocation & Rebalancing",
          bloomLevel: "C3-C4",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l94-hook",
            type: "callout",
            variant: "info",
            title: "Portofolio Awalnya Seimbang, Setahun Kemudian Satu Saham Menguasai 55%!",
            content:
              "Ketika satu saham melesat jauh lebih cepat dari yang lain, struktur risiko portofolio diam-diam bergeser menjadi sangat terkonsentrasi. Tanpa disiplin Rebalancing, keberhasilan masa lalu bisa berubah menjadi kerentanan terbesar saat sektor itu berbalik arah.",
          },
          {
            id: "l94-h1",
            type: "heading",
            level: 2,
            content: "1. Dua Metode Rebalancing Standar Institusional (CFA)",
          },
          {
            id: "l94-table",
            type: "table",
            hasHeader: true,
            caption: "Perbandingan Calendar Rebalancing vs Threshold Rebalancing",
            sourceLabel: "CFA Institute (Portfolio Rebalancing)",
            headers: ["Metode", "Cara Kerja", "Kelebihan & Keterbatasan"],
            rows: [
              ["Calendar Rebalancing", "Meninjau dan mengembalikan bobot ke target pada jadwal tetap (misal tiap 6 bulan atau akhir tahun).", "Sederhana, hemat biaya transaksi, dan mencegah overtrading; kurang responsif jika terjadi lonjakan ekstrem di tengah periode."],
              ["Threshold (Corridor) Rebalancing", "Menyesuaikan bobot hanya jika suatu aset/sektor menyimpang melampaui koridor batas (misal target 20% +/- 5%, sehingga tindakan dilakukan saat menyentuh >25% atau <15%).", "Disiplin mengendalikan risiko konsentrasi secara tepat waktu sambil tetap menghemat biaya transaksi saat pasar tenang."],
              ["Cash-Flow Rebalancing (Ramah Ritel)", "Mengalokasikan setoran dana bulanan baru (top-up / dividen) ke sektor yang bobotnya paling tertinggal tanpa harus menjual saham yang sedang menang.", "Sangat efisien biaya & pajak PPh Final 0,1% bagi investor yang rutin menabung saham (DCA)."],
            ],
          },
          {
            id: "l94-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Strategi Rebalancing dan Pengendalian Risiko Konsentrasi",
            question:
              "Seorang investor menargetkan bobot maksimal 25% untuk sektor Energi dengan koridor ambang batas +/-5%. Setelah reli harga komoditas, bobot sektor Energi membengkak menjadi 38% dari total portofolio. Apa tindakan Cash-Flow / Threshold Rebalancing yang paling disiplin?",
            options: [
              { key: "A", text: "Menambah pembelian saham Energi lagi karena sedang naik tinggi" },
              { key: "B", text: "Mengurangi sebagian posisi Energi kembali mendekati 25% (atau mengarahkan seluruh dana baru/dividen ke sektor defensif yang bobotnya tertinggal)" },
              { key: "C", text: "Menjual seluruh sektor lain agar portofolio 100% di Energi" },
              { key: "D", text: "Membiarkannya tanpa batas sampai harga komoditas jatuh" },
            ],
            correctAnswer: "B",
            explanation:
              "Rebalancing mengembalikan profil risiko ke koridor target secara objektif, mengunci sebagian kenaikan pada sektor yang membengkak, dan memperkuat sektor yang tertinggal.",
          },
          {
            id: "l94-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Position Sizing menjaga agar kesalahan pada satu emiten tidak pernah menghancurkan seluruh modal. 2) Gunakan kombinasi Calendar/Threshold atau Cash-Flow Rebalancing untuk menjaga skor kesehatan dan stabilitas volatilitas portofolio.",
          },
          {
            id: "l94-mission",
            type: "practice_mission",
            title: "Misi Praktik Modul 9: Evaluasi Portfolio Health Score (PHS) Anda",
            objective:
              "Terapkan konsep diversifikasi lintas sektor pada Portofolio Virtual dan periksa perhitungan ROI, Volatilitas (s), serta zona skor komposit pada halaman Portfolio Health Score.",
            checklist: [
              "Pastikan portofolio virtual Anda tersebar di minimal 3 sektor IDX-IC berbeda.",
              "Buka halaman Portfolio Health Score (PHS) dan periksa status kecukupan data (n >= 2), nilai ROI, Volatilitas periodik (s), serta skor PHS Anda.",
              "Catat 1 rencana perbaikan position sizing atau rebalancing di Catatan Belajar.",
            ],
            targetTab: "portfolio-health",
            ctaLabel: "Buka Portfolio Health Score",
          },
        ],
      },
    },
  ],
  quizzes: [
    {
      questionText:
        "Menurut Modern Portfolio Theory (Harry Markowitz), jenis risiko manakah yang dapat ditekan secara efektif melalui diversifikasi lintas sektor dengan korelasi rendah?",
      optionA: "Risiko Tidak Sistematis (spesifik emiten atau industri tertentu)",
      optionB: "Risiko Sistematis makro yang memukul seluruh bursa bersamaan",
      optionC: "Tarif pajak PPh Final penjualan saham 0,1%",
      optionD: "Jam perdagangan sesi I dan sesi II BEI",
      correctKey: "A",
      explanationText:
        "Diversifikasi lintas sektor menekan Risiko Tidak Sistematis (masalah internal 1 emiten/industri), sedangkan Risiko Sistematis memengaruhi pasar secara luas.",
      indicatorConcept: "Risiko Sistematis vs Tidak Sistematis (Markowitz)",
    },
    {
      questionText:
        "Seorang investor memulai portofolio dengan modal awal V0 = Rp 100.000.000 dan setelah satu tahun nilai total portofolionya (Kas + Saham) menjadi Vt = Rp 118.000.000. Berapakah ROI kumulatifnya (Rumus 2.1)?",
      optionA: "+15,25%",
      optionB: "+18,00%",
      optionC: "+118,00%",
      optionD: "+8,47%",
      correctKey: "B",
      explanationText:
        "ROI = ((Rp 118 Juta - Rp 100 Juta) / Rp 100 Juta) x 100% = +18,00%.",
      indicatorConcept: "Perhitungan ROI Portofolio (Rumus 2.1)",
    },
    {
      questionText:
        "Mengapa mesin Portfolio Health Score (PHS) Investpedia mensyaratkan minimal n >= 2 periode imbal hasil (minimal 3 titik snapshot) sebelum menerbitkan skor kesehatan?",
      optionA: "Karena simpangan baku sampel (Rumus 2.3) menggunakan pembagi (n - 1); jika n < 2 maka varians/volatilitas sampel tidak dapat dihitung secara sah",
      optionB: "Karena bursa saham hanya buka 2 hari seminggu",
      optionC: "Karena ROI baru boleh dihitung setelah 2 tahun",
      optionD: "Karena pengguna harus memiliki minimal 2 akun berbeda",
      correctKey: "A",
      explanationText:
        "Rumus simpangan baku sampel memiliki penyebut (n - 1). Dengan n < 2, pembagi menjadi nol atau negatif sehingga volatilitas tidak bermakna statistik.",
      indicatorConcept: "Syarat Kecukupan Data n >= 2 dan Simpangan Baku Sampel",
    },
    {
      questionText:
        "Dalam metodologi normalisasi Portfolio Health Score (PHS) Investpedia, mengapa indikator Volatilitas (s) menggunakan normalisasi arah terbalik (100 - s x 10)?",
      optionA: "Karena volatilitas tinggi berarti fluktuasi risiko lebih liar sehingga justru menurunkan skor kesehatan portofolio",
      optionB: "Karena volatilitas selalu bernilai negatif",
      optionC: "Agar portofolio paling berisiko mendapat skor 100",
      optionD: "Karena volatilitas tidak memengaruhi keamanan portofolio",
      correctKey: "A",
      explanationText:
        "Sesuai prinsip indeks komposit OECD/JRC, indikator risiko berarah terbalik: semakin rendah simpangan baku imbal hasil (makin stabil), semakin tinggi skor normalisasinya.",
      indicatorConcept: "Normalisasi Indeks Komposit PHS (Arah Positif vs Terbalik)",
    },
    {
      questionText:
        "Apa keunggulan utama 'Cash-Flow Rebalancing' (mengalokasikan dana top-up/dividen ke sektor yang tertinggal) dibanding menjual saham untuk rebalancing bagi investor ritel?",
      optionA: "Menghemat biaya transaksi broker dan pajak penjualan (PPh Final 0,1%) sambil tetap menjaga proporsi risiko target",
      optionB: "Menghapus kewajiban membeli dalam satuan 1 lot",
      optionC: "Menjamin harga saham tidak akan pernah turun",
      optionD: "Memungkinkan short selling di pasar reguler",
      correctKey: "A",
      explanationText:
        "Dengan menyalurkan kas masuk baru ke sektor yang bobotnya tertinggal, investor menjaga koridor alokasi tanpa memicu biaya jual dan PPh Final 0,1% yang tidak perlu.",
      indicatorConcept: "Position Sizing dan Disiplin Rebalancing Portofolio",
    },
  ],
};
