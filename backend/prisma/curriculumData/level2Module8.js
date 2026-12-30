import {
  OFFICIAL_REFS,
  REVIEWED_BY_LABEL,
  VERIFIED_AT_DATE,
  cleanOfficialRefs,
} from "./level1References.js";

/**
 * LEVEL 2 (MENENGAH) - MODUL 8 (Urutan 4 Level Menengah - Penutup Level 2 & Jembatan ke Level 3):
 * Analisis Kualitatif, Analisis Sentimen Berita Menengah & Alokasi Portofolio
 * 4 Micro-Lessons + 5 Kuis Evaluasi Bloom C2-C3
 */
export const LEVEL2_MODULE_8 = {
  slug: "analisis-kualitatif-sektor-dan-berita-pasar",
  title: "Analisis Kualitatif (Moat), Sentimen Berita Menengah & Alokasi Portofolio",
  submoduleTitle: "Kualitatif, Sentimen & Portofolio Menengah",
  level: "INTERMEDIATE",
  orderIndex: 4,
  estimatedMinutes: 29,
  isPublished: true,
  summary:
    "Melengkapi analisis angka fundamental dengan tiga dimensi penting investor menengah: mengevaluasi keunggulan kompetitif (Economic Moat) & siklus sektor IDX-IC, membaca Analisis Sentimen Berita & Market Breadth secara objektif, membedakan noise vs katalis material (POJK 31/2015), serta mengelola alokasi sektor dan risiko konsentrasi portofolio.",
  learningObjectives: [
    "Mengidentifikasi 5 sumber keunggulan kompetitif (Economic Moat) dan karakteristik siklus sektor IDX-IC",
    "Mengevaluasi sinyal Analisis Sentimen Berita (kredibilitas sumber, recency decay) dan Market Breadth (Advancing vs Declining, Top Movers)",
    "Membedakan gangguan berita sesaat (noise) dari Fakta Material (POJK No. 31/2015) yang mengubah tesis fundamental",
    "Mengevaluasi alokasi aset & bobot sektor terhadap kas bebas untuk mengendalikan risiko konsentrasi portofolio",
  ],
  keywords: [
    "Economic Moat",
    "Siklus Sektor IDX-IC",
    "Sentimen Berita",
    "Market Breadth",
    "Recency Decay",
    "Fakta Material POJK 31/2015",
    "Alokasi Sektor",
    "Risiko Konsentrasi",
  ],
  references: cleanOfficialRefs([
    OFFICIAL_REFS.DORSEY_MOAT,
    OFFICIAL_REFS.LOUGHRAN_MCDONALD,
    OFFICIAL_REFS.BAKER_WURGLER_SENTIMENT,
    OFFICIAL_REFS.POJK_KETERBUKAAN_MATERIAL,
    OFFICIAL_REFS.BEI_INDEKS,
    OFFICIAL_REFS.CFA_PORTFOLIO_BASICS,
  ]),
  lessons: [
    {
      slug: "economic-moat-dan-karakteristik-siklus-sektor-idx-ic",
      title: "Economic Moat (5 Sumber Keunggulan Bisnis) & Karakteristik Siklus Sektor IDX-IC",
      submoduleTitle: "Analisis Kualitatif Bisnis",
      orderIndex: 1,
      estimatedDuration: 7,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Menjawab pertanyaan di balik angka laporan keuangan: mengapa perusahaan tertentu mampu mempertahankan ROE dan margin tinggi selama puluhan tahun (Economic Moat menurut Pat Dorsey & Porter) serta bagaimana sifat siklikal vs defensif sektor IDX-IC.",
      learningObjectives: [
        "Mengidentifikasi 5 pilar Economic Moat (Intangible Assets, Switching Costs, Network Effect, Cost Advantage, Efficient Scale)",
        "Membedakan sektor Defensif (Consumer Non-Cyclicals, Healthcare) vs sektor Siklikal (Energy, Basic Materials, Property)",
        "Menghubungkan kualitas Moat dengan konsistensi GPM dan ROE multi-tahun",
      ],
      keywords: [
        "Economic Moat",
        "Keunggulan Kompetitif",
        "Sektor Defensif",
        "Sektor Siklikal",
        "IDX-IC",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.DORSEY_MOAT,
        OFFICIAL_REFS.BEI_INDEKS,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Pat Dorsey (Morningstar) • Porter • IDX-IC BEI",
          bloomLevel: "C2-C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l81-hook",
            type: "callout",
            variant: "info",
            title: "Angka Laporan Keuangan Merekam Masa Lalu; Economic Moat Melindungi Masa Depan",
            content:
              "Dalam bisnis bebas, margin tebal selalu mengundang pesaing baru masuk untuk memangkas harga. Hanya perusahaan yang memiliki 'parit pelindung' (Economic Moat) yang mampu mempertahankan laba dan pangsa pasarnya bertahun-tahun.",
          },
          {
            id: "l81-h1",
            type: "heading",
            level: 2,
            content: "1. Lima Sumber Economic Moat (Kerangka Pat Dorsey / Morningstar)",
          },
          {
            id: "l81-table",
            type: "table",
            hasHeader: true,
            caption: "Lima Pilar Keunggulan Kompetitif Berkelanjutan & Ilustrasinya di Pasar Indonesia",
            sourceLabel: "Pat Dorsey (The Little Book That Builds Wealth)",
            headers: ["Sumber Moat", "Mekanisme Perlindungan", "Contoh Ilustratif Bisnis di Indonesia"],
            rows: [
              ["Intangible Assets (Aset Tak Berwujud)", "Merek kuat yang memberi pricing power, paten, atau izin regulasi khusus.", "Merek makanan/minuman legendaris atau konsesi jalan tol berjangka panjang."],
              ["Switching Costs (Biaya Pindah Tinggi)", "Pelanggan enggan pindah ke pesaing karena repot, mahal, atau berisiko mengganggu alur kerja.", "Ekosistem rekening transaksi payroll & pembayaran bisnis perbankan besar."],
              ["Network Effect (Efek Jaringan)", "Semakin banyak pengguna bergabung, semakin bernilai layanan tersebut bagi pengguna lain.", "Jaringan pembayaran digital atau marketplace dengan basis pembeli-penjual terbesar."],
              ["Cost Advantage (Keunggulan Biaya)", "Skala produksi, lokasi strategis, atau dana murah (CASA tinggi) membuat biaya jauh lebih rendah dari pesaing.", "Bank dengan porsi dana murah (giro/tabungan) dominan atau produsen skala besar."],
              ["Efficient Scale (Skala Efisien Terbatas)", "Pasar terbatas yang hanya ekonomis dilayani sedikit pemain besar (hambatan masuk tinggi).", "Operator infrastruktur menara telekomunikasi atau pelabuhan/bandara tertentu."],
            ],
          },
          {
            id: "l81-h2",
            type: "heading",
            level: 2,
            content: "2. Membedakan Sektor Defensif vs Sektor Siklikal pada IDX-IC",
          },
          {
            id: "l81-list",
            type: "list",
            ordered: false,
            items: [
              "**Sektor Defensif** (*Consumer Non-Cyclicals*, *Healthcare*, sebagian *Telekomunikasi*): Permintaan relatif stabil meski ekonomi melambat karena menjual kebutuhan pokok. Cocok menjadi jangkar stabilitas portofolio.",
              "**Sektor Siklikal** (*Energy*, *Basic Materials*, *Properties & Real Estate*, *Consumer Cyclicals*): Laba melonjak tajam saat ekonomi ekspansi atau harga komoditas naik, tetapi bisa turun tajam saat resesi/suku bunga tinggi.",
              "**Sektor Sensitif Suku Bunga** (*Financials/Perbankan*, *Properti*): Sangat dipengaruhi tren BI-Rate, pertumbuhan kredit, dan kualitas daya beli masyarakat.",
            ],
          },
          {
            id: "l81-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Identifikasi 5 Sumber Economic Moat",
            question:
              "Sebuah bank besar memiliki basis jutaan nasabah aktif dan perusahaan yang memakai sistem pembayaran payroll-nya setiap bulan, sehingga mereka memperoleh dana murah (CASA) sangat tinggi dan pelanggan enggan berpindah ke bank lain. Sumber Economic Moat apa yang paling dominan?",
            options: [
              { key: "A", text: "Switching Costs (biaya pindah tinggi) dan Cost Advantage (keunggulan biaya dana murah)" },
              { key: "B", text: "Spekulasi harga jangka pendek" },
              { key: "C", text: "Ketiadaan laporan keuangan" },
              { key: "D", text: "Ketergantungan pada satu kali penjualan tanah" },
            ],
            correctAnswer: "A",
            explanation:
              "Keengganan pelanggan memindahkan rekening transaksi harian/payroll menciptakan Switching Costs tinggi sekaligus menghasilkan dana murah (Cost Advantage).",
          },
          {
            id: "l81-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Economic Moat (5 pilar) menjelaskan mengapa perusahaan mampu mempertahankan ROE & margin tinggi dalam jangka panjang. 2) Kenali sifat sektor IDX-IC (Defensif vs Siklikal) agar Anda tidak menyamakan pola laba emiten konsumer dengan emiten komoditas.",
          },
        ],
      },
    },
    {
      slug: "analisis-sentimen-berita-dan-market-breadth-menengah",
      title: "Analisis Sentimen Berita & Market Breadth Menengah: Kredibilitas, Recency Decay & Top Movers",
      submoduleTitle: "Analisis Sentimen Menengah",
      orderIndex: 2,
      estimatedDuration: 8,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Memperdalam pengenalan sentimen dari Level 1: memahami bagaimana mesin analisis sentimen Investpedia memproses teks berita keuangan (Loughran & McDonald), bobot kredibilitas sumber, peluruhan waktu (recency decay), serta membaca Market Breadth (Advancing vs Declining).",
      learningObjectives: [
        "Menjelaskan mengapa analisis teks keuangan membutuhkan kamus domain finansial (Loughran & McDonald, 2011)",
        "Memahami peran bobot kredibilitas sumber dan peluruhan waktu (recency decay) dalam membaca skor sentimen berita",
        "Membaca sinyal Market Breadth (saham naik vs turun / Advancing-Declining) dan Top Movers untuk memahami partisipasi pasar",
      ],
      keywords: [
        "Analisis Sentimen",
        "Loughran McDonald",
        "Recency Decay",
        "Market Breadth",
        "Advancing vs Declining",
        "Top Movers",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.LOUGHRAN_MCDONALD,
        OFFICIAL_REFS.BAKER_WURGLER_SENTIMENT,
        OFFICIAL_REFS.BEI_INDEKS,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Loughran & McDonald (2011) • Baker & Wurgler • Sub-Sistem 1",
          bloomLevel: "C2-C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l82-hook",
            type: "callout",
            variant: "info",
            title: "IHSG Hijau +0,8%, Tetapi Mengapa 450 Saham Justru Merah?",
            content:
              "Indeks utama (IHSG/IDX80) dibobot berdasarkan kapitalisasi pasar, sehingga kenaikan 2-3 saham raksasa bisa membuat indeks tampak hijau meski mayoritas saham melemah. Di sinilah Market Breadth dan Sentimen Berita Menengah melengkapi pandangan Anda.",
          },
          {
            id: "l82-h1",
            type: "heading",
            level: 2,
            content: "1. Tiga Pilar Kualitas Analisis Sentimen Berita Keuangan",
          },
          {
            id: "l82-list",
            type: "list",
            ordered: true,
            items: [
              "**Konteks Kosakata Finansial (Loughran & McDonald, 2011)**: Kata seperti *'liabilitas'*, *'pajak'*, atau *'biaya'* bukan otomatis sentimen negatif di dunia keuangan, melainkan istilah akuntansi netral. Analisis sentimen yang baik membaca konteks kalimat keuangan, bukan sekadar kamus umum.",
              "**Kredibilitas Sumber (Source Weighting)**: Pengumuman Keterbukaan Informasi BEI, rilis resmi BI/OJK, dan media bisnis terverifikasi memiliki bobot jauh lebih tinggi daripada opini forum anonim.",
              "**Peluruhan Waktu (Recency Decay)**: Dampak sentimen berita terhadap psikologi pasar paling kuat pada 24 hingga 72 jam pertama, lalu meluruh seiring harga sudah menyerap informasi tersebut (*priced-in*).",
            ],
          },
          {
            id: "l82-h2",
            type: "heading",
            level: 2,
            content: "2. Membaca Market Breadth & Top Movers di Halaman Market Sentiment",
          },
          {
            id: "l82-table",
            type: "table",
            hasHeader: true,
            caption: "Interpretasi Kombinasi Pergerakan Indeks vs Market Breadth (Advancing vs Declining)",
            sourceLabel: "Metodologi Sentimen Pasar Sub-Sistem 1 Investpedia",
            headers: ["Kondisi Pasar", "Sinyal Breadth", "Makna Psikologis Pasar"],
            rows: [
              ["Indeks Naik + Mayoritas Saham Naik (Advancing > Declining)", "Breadth Luas (Sehat)", "Optimisme merata lintas sektor; arus beli tidak hanya terkonsentrasi di segelintir emiten."],
              ["Indeks Naik + Mayoritas Saham Turun (Declining > Advancing)", "Breadth Sempit (Divergensi)", "Kenaikan indeks hanya ditopang beberapa saham Big Cap (Top Movers); kehati-hatian pasar masih tinggi."],
              ["Indeks Turun + Mayoritas Saham Turun Tajam", "Risk-Off Meluas", "Tekanan makro/global atau panic selling meluas; periksa apakah fundamental emiten incaran ikut terpengaruh atau tidak."],
            ],
          },
          {
            id: "l82-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Interpretasi Market Breadth dan Recency Decay Sentimen",
            question:
              "Pada suatu hari perdagangan, IHSG naik +0,6%, tetapi data Market Breadth menunjukkan 420 saham turun (Declining) dan hanya 180 saham naik (Advancing). Apa interpretasi paling tepat?",
            options: [
              { key: "A", text: "Kenaikan indeks bersifat sempit karena hanya ditopang beberapa saham berkapitalisasi besar, sementara mayoritas pasar masih tertekan" },
              { key: "B", text: "Seluruh sektor saham di BEI sedang mengalami euforia beli yang merata" },
              { key: "C", text: "Data BEI pasti rusak karena indeks tidak mungkin naik jika mayoritas saham turun" },
              { key: "D", text: "Investor wajib langsung membeli saham yang paling banyak turun tanpa riset" },
            ],
            correctAnswer: "A",
            explanation:
              "IHSG menggunakan pembobotan kapitalisasi pasar (market-cap weighted). Kenaikan segelintir Big Cap dapat mengangkat indeks meski Market Breadth-nya negatif/sempit.",
          },
          {
            id: "l82-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Sentimen berita yang kredibel mempertimbangkan konteks istilah finansial, bobot sumber resmi, dan recency decay. 2) Market Breadth (Advancing vs Declining) membuka apakah pergerakan indeks benar-benar merata atau hanya digerakkan beberapa saham Big Cap.",
          },
        ],
      },
    },
    {
      slug: "memadukan-analisis-fundamental-dan-sentimen-noise-vs-katalis",
      title: "Memadukan Fundamental & Sentimen: Membedakan Noise Harian dari Katalis Material",
      submoduleTitle: "Sintesis Fundamental & Sentimen",
      orderIndex: 3,
      estimatedDuration: 7,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Menyusun kerangka keputusan yang tenang dan objektif: menggunakan POJK No. 31/2015 tentang Keterbukaan Informasi Material untuk membedakan berita gangguan sesaat (noise) dari peristiwa yang benar-benar mengubah nilai bisnis.",
      learningObjectives: [
        "Membedakan gangguan pasar jangka pendek (noise) dari Informasi/Fakta Material berdasarkan POJK No. 31/2015",
        "Menerapkan matriks 4 skenario kombinasi Fundamental (Kuat/Lemah) vs Sentimen (Positif/Negatif)",
        "Menggunakan AI Financial Assistant di Investpedia secara bertanggung jawab untuk meringkas berita tanpa menjadikannya penasihat beli/jual",
      ],
      keywords: [
        "Fakta Material",
        "POJK 31/2015",
        "Noise vs Katalis",
        "Sintesis Fundamental Sentimen",
        "AI Financial Assistant",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.POJK_KETERBUKAAN_MATERIAL,
        OFFICIAL_REFS.GRAHAM_INTELLIGENT,
        OFFICIAL_REFS.BAKER_WURGLER_SENTIMENT,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "POJK No. 31/POJK.04/2015 • Graham • Baker & Wurgler",
          bloomLevel: "C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l83-hook",
            type: "callout",
            variant: "info",
            title: "Kapan Berita Negatif Menjadi Peluang, dan Kapan Menjadi Tanda Bahaya Nyata?",
            content:
              "Setiap hari ratusan berita muncul di layar pasar. Kemampuan terpenting investor menengah adalah menyaring mana yang sekadar kebisingan sementara (noise) dan mana yang merupakan Fakta Material yang merusak kapasitas laba jangka panjang.",
          },
          {
            id: "l83-h1",
            type: "heading",
            level: 2,
            content: "1. Daftar Fakta Material Resmi (POJK No. 31/POJK.04/2015)",
          },
          {
            id: "l83-p1",
            type: "paragraph",
            content:
              "Sesuai **POJK No. 31/POJK.04/2015**, emiten wajib mengumumkan Informasi atau Fakta Material paling lambat 2 hari kerja setelah kejadian. Contoh Fakta Material yang benar-benar memengaruhi fundamental meliputi: **akuisisi/divestasi bisnis besar**, **perubahan pengendali**, **gagal bayar utang**, **pembatalan kontrak utama**, **perkara hukum signifikan**, atau **perubahan kebijakan dividen/struktur modal**. Sebaliknya, fluktuasi sentimen rumor harian atau komentar pengamat tanpa perubahan data bisnis tergolong **noise**.",
          },
          {
            id: "l83-h2",
            type: "heading",
            level: 2,
            content: "2. Matriks 4 Skenario: Fundamental vs Sentimen Berita",
          },
          {
            id: "l83-table",
            type: "table",
            hasHeader: true,
            caption: "Kerangka Objektif Memadukan Fundamental Bisnis & Sentimen Pasar",
            sourceLabel: "Kerangka Analisis Terpadu Investpedia",
            headers: ["Kombinasi Sinyal", "Situasi Pasar Umum", "Sikap Analis Menengah"],
            rows: [
              ["Fundamental Kuat + Sentimen Negatif (Noise Sesaat)", "Harga tertekan kepanikan pasar padahal laba, arus kas, dan Moat bisnis utuh.", "Evaluasi valuasi (PER/PBV): sering menjadi momen observasi menarik untuk dikaji lebih dalam."],
              ["Fundamental Kuat + Sentimen Positif", "Bisnis sehat sekaligus disukai pasar; harga cenderung berada di valuasi penuh/premium.", "Cek valuasi agar tidak membeli terlalu mahal; terapkan disiplin akumulasi bertahap."],
              ["Fundamental Lemah + Sentimen Positif (Hype)", "Harga melonjak tinggi karena rumor/sentimen sesaat meski perusahaan rugi atau utang besar.", "Waspada tinggi terhadap FOMO & risiko koreksi tajam saat euforia mereda."],
              ["Fundamental Lemah + Sentimen Negatif (Fakta Material)", "Kinerja memburuk terkonfirmasi oleh fakta material (gagal bayar, kehilangan pasar).", "Hindari menangkap pisau jatuh hanya karena harga terlihat sudah turun banyak."],
            ],
          },
          {
            id: "l83-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Pembedaan Noise Sesaat vs Fakta Material POJK 31/2015",
            question:
              "Manakah peristiwa berikut yang termasuk Fakta Material (POJK No. 31/2015) yang berpotensi mengubah analisis fundamental jangka panjang suatu emiten?",
            options: [
              { key: "A", text: "Emiten mengumumkan gagal bayar kupon obligasi dan kehilangan kontrak pelanggan yang menyumbang 45% pendapatannya" },
              { key: "B", text: "Harga saham turun 1,5% pada sesi I karena aksi ambil untung harian" },
              { key: "C", text: "Sebuah unggahan viral di media sosial menebak harga saham akan naik minggu depan" },
              { key: "D", text: "Perubahan warna logo brosur promosi produk tahunan" },
            ],
            correctAnswer: "A",
            explanation:
              "Gagal bayar utang dan hilangnya kontrak pendapatan utama berdampak langsung pada solvabilitas, arus kas, dan laba jangka panjang, sehingga tergolong Fakta Material wajib diumumkan sesuai POJK No. 31/2015.",
          },
          {
            id: "l83-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Gunakan definisi Fakta Material (POJK 31/2015) untuk memisahkan peristiwa fundamental sejati dari noise harian. 2) Gunakan matriks Fundamental x Sentimen agar tidak panik oleh noise dan tidak terjebak FOMO pada emiten berfundamental lemah.",
          },
        ],
      },
    },
    {
      slug: "pengelolaan-portofolio-menengah-alokasi-sektor-dan-risiko-konsentrasi",
      title: "Pengelolaan Portofolio Menengah: Alokasi Aset & Sektor, Kas Bebas & Risiko Konsentrasi",
      submoduleTitle: "Alokasi Portofolio Menengah",
      orderIndex: 4,
      estimatedDuration: 7,
      difficultyLevel: "INTERMEDIATE",
      summary:
        "Menjembatani seluruh materi Level Menengah menuju Level Mahir: cara menata bobot antar saham, membagi alokasi lintas sektor IDX-IC terhadap Kas Bebas, mencegah risiko konsentrasi ekstrem, dan mengevaluasi riwayat transaksi.",
      learningObjectives: [
        "Menghitung bobot (weight) tiap emiten, bobot sektor IDX-IC, dan porsi Kas Bebas terhadap Total Nilai Portofolio (Vt)",
        "Menjelaskan bahaya risiko konsentrasi (menaruh >50% portofolio pada 1 emiten atau 1 sektor berkorelasi tinggi)",
        "Menjadikan audit alokasi portofolio sebagai jembatan menuju pengukuran matematis Volatilitas & Portfolio Health Score (PHS) di Level 3",
      ],
      keywords: [
        "Alokasi Aset",
        "Alokasi Sektor",
        "Kas Bebas",
        "Risiko Konsentrasi",
        "Evaluasi Portofolio",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.CFA_PORTFOLIO_BASICS,
        OFFICIAL_REFS.OJK_SIKAPI,
        OFFICIAL_REFS.BEI_INDEKS,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "CFA Portfolio Construction • OJK • Sub-Sistem 2 Portofolio",
          bloomLevel: "C3",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l84-hook",
            type: "callout",
            variant: "info",
            title: "Memiliki 5 Saham Belum Tentu Terdiversifikasi Jika Semuanya Bank atau Batu Bara!",
            content:
              "Di Level 1 Anda sudah belajar menghitung Total Nilai Portofolio (Vt) dan Avg Buy Price. Di tahap Menengah ini, fokus kita bergeser ke struktur isi portofolionya: bagaimana proporsi kas vs saham dan seberapa tersebar risiko lintas sektor Anda.",
          },
          {
            id: "l84-h1",
            type: "heading",
            level: 2,
            content: "1. Mengukur Bobot Emiten, Bobot Sektor & Porsi Kas Bebas",
          },
          {
            id: "l84-formula",
            type: "formula",
            title: "Rumus Bobot Posisi, Bobot Sektor & Rasio Kas Bebas",
            expression:
              "Bobot Emiten i (%) = (Nilai Pasar Saham i / Total Nilai Portofolio Vt) x 100%\nBobot Sektor S (%) = (Jumlah Nilai Pasar Seluruh Saham di Sektor S / Vt) x 100%\nPorsi Kas Bebas (%) = (Saldo Kas / Vt) x 100%",
            explanation:
              "Halaman Portofolio Investpedia memvisualisasikan pembagian ini dalam grafik Alokasi Aset & Sektor agar risiko konsentrasi langsung terlihat sebelum masalah terjadi.",
            sourceLabel: "CFA Institute (Portfolio Construction) & Standar Portofolio Investpedia",
            variables: [
              { symbol: "Risiko Konsentrasi", meaning: "Kerentanan portofolio anjlok serentak akibat terlalu besarnya bobot pada 1 saham atau 1 sektor" },
              { symbol: "Kas Bebas (Cash Buffer)", meaning: "Cadangan dana likuid untuk fleksibilitas pembelian bertahap saat pasar terkoreksi" },
            ],
          },
          {
            id: "l84-h2",
            type: "heading",
            level: 2,
            content: "2. Tiga Aturan Praktis Struktur Portofolio Investor Menengah",
          },
          {
            id: "l84-steps",
            type: "steps",
            title: "Checklist Evaluasi Struktur Portofolio Bulanan",
            steps: [
              {
                title: "Sebar Minimal di 3 hingga 5 Sektor IDX-IC Berbeda",
                description:
                  "Padukan sektor defensif (konsumer/kesehatan) dengan sektor keuangan atau infrastruktur agar pelemahan satu industri tidak langsung memukul seluruh portofolio.",
              },
              {
                title: "Batasi Bobot Maksimal per Emiten & per Sektor",
                description:
                  "Secara edukatif, hindari menaruh lebih dari 25% hingga 30% nilai portofolio pada satu emiten tunggal dan hindari >40% pada satu sektor tunggal.",
              },
              {
                title: "Audit Riwayat Transaksi (Trade Journal)",
                description:
                  "Tinjau halaman Riwayat Transaksi di Virtual Portfolio: cek apakah frekuensi jual-beli Anda terlalu impulsif (overtrading) atau sudah sejalan dengan riset fundamental.",
              },
            ],
          },
          {
            id: "l84-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Evaluasi Bobot Sektor dan Risiko Konsentrasi Portofolio",
            question:
              "Portofolio simulasi senilai Rp 100 Juta terdiri dari Rp 35 Juta saham Bank A, Rp 30 Juta saham Bank B, Rp 25 Juta saham Bank C, dan Rp 10 Juta Kas Bebas. Apa kelemahan struktural utama portofolio tersebut?",
            options: [
              { key: "A", text: "Risiko konsentrasi sektor sangat tinggi karena 90% portofolio berada di satu sektor yang sama (Perbankan/Financials)" },
              { key: "B", text: "Terlalu banyak sektor yang berbeda sehingga sulit dipantau" },
              { key: "C", text: "Memiliki Kas Bebas Rp 10 Juta dilarang dalam pengelolaan portofolio" },
              { key: "D", text: "Portofolio tersebut sudah terdiversifikasi sempurna lintas sektor" },
            ],
            correctAnswer: "A",
            explanation:
              "Meski memiliki 3 emiten berbeda, ketiganya berada di sektor Perbankan (total 90% dari Vt). Jika suku bunga atau regulasi kredit menekan sektor bank, hampir seluruh portofolio terdampak bersamaan.",
          },
          {
            id: "l84-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi & Siap Melangkah ke Level Mahir!",
            content:
              "1) Diversifikasi sejati diukur dari sebaran lintas sektor IDX-IC dan batas bobot per emiten, bukan sekadar banyaknya kode saham. 2) Menjaga Kas Bebas dan rutin mengaudit riwayat transaksi mencegah overtrading. 3) Selamat! Anda telah menuntaskan seluruh 4 modul Level 2 Menengah dan siap menguasai Manajemen Risiko Kuantitatif, Portfolio Health Score (PHS), Backtesting & DCA Realistis di Level 3 Mahir.",
          },
          {
            id: "l84-mission",
            type: "practice_mission",
            title: "Misi Praktik Modul 8: Audit Sentimen Berita & Alokasi Sektor Portofolio",
            objective:
              "Padukan analisis sentimen pasar dengan evaluasi alokasi sektor portofolio virtual Anda di Investpedia.",
            checklist: [
              "Buka halaman Market Sentiment untuk memeriksa rasio Advancing vs Declining (Breadth) dan Top Movers hari ini.",
              "Buka Stock Detail salah satu saham incaran Anda dan baca panel Berita & Sentimen untuk membedakan noise vs katalis material.",
              "Kunjungi halaman Virtual Portfolio dan cek grafik Alokasi Sektor & Kas Bebas Anda apakah ada sektor yang bobotnya melebihi 40%.",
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
        "Manakah contoh paling tepat dari keunggulan kompetitif 'Network Effect' (Efek Jaringan) dalam 5 pilar Economic Moat (Pat Dorsey)?",
      optionA: "Sebuah layanan pembayaran digital yang nilainya makin meningkat bagi setiap pengguna baru karena jutaan toko dan konsumen lain sudah terhubung di dalamnya",
      optionB: "Sebuah perusahaan yang hanya mengandalkan diskon bakar uang satu bulan",
      optionC: "Emiten yang menaikkan utang jangka pendek setiap kuartal",
      optionD: "Saham yang harganya naik karena rumor media sosial",
      correctKey: "A",
      explanationText:
        "Network Effect terjadi saat bertambahnya pengguna secara langsung meningkatkan nilai jaringan bagi seluruh pengguna lain, menciptakan parit pelindung yang sangat sulit ditiru pesaing.",
      indicatorConcept: "5 Sumber Economic Moat (Pat Dorsey)",
    },
    {
      questionText:
        "Mengapa riset Loughran & McDonald (2011) menekankan penggunaan kamus domain keuangan khusus dalam Analisis Sentimen Berita Saham?",
      optionA: "Karena istilah akuntansi seperti 'liabilitas', 'pajak', atau 'depresiasi' sering salah dibaca sebagai kata negatif oleh kamus bahasa umum padahal netral dalam konteks finansial",
      optionB: "Karena laporan keuangan tidak boleh dibaca manusia",
      optionC: "Karena semua kata dalam berita bisnis selalu bermakna positif",
      optionD: "Karena analisis sentimen menggantikan sepenuhnya rasio ROE dan PER",
      correctKey: "A",
      explanationText:
        "Kamus sentimen umum sering mengklasifikasikan istilah teknis keuangan sebagai negatif. Pemodelan teks keuangan membutuhkan konteks domain finansial, bobot kredibilitas sumber, dan recency decay.",
      indicatorConcept: "Metodologi Analisis Sentimen Teks Keuangan",
    },
    {
      questionText:
        "Apa arti 'Recency Decay' dalam pembacaan dampak sentimen berita terhadap pergerakan harga saham?",
      optionA: "Berita lama selalu berdampak jauh lebih kuat daripada berita terbaru",
      optionB: "Pengaruh berita terhadap ekspektasi pasar paling kuat saat baru rilis lalu perlahan meluruh seiring informasi sudah tercermin pada harga (priced-in)",
      optionC: "Berita keuangan hanya berlaku pada hari libur bursa",
      optionD: "Sentimen berita tidak pernah berubah sepanjang tahun",
      correctKey: "B",
      explanationText:
        "Recency decay berarti berita terbaru membawa bobot pengaruh sentimen paling besar, sementara berita lama berangsur melemah pengaruhnya karena pasar sudah menyesuaikan harga.",
      indicatorConcept: "Recency Decay dan Kredibilitas Sumber Sentimen",
    },
    {
      questionText:
        "Jika sebuah emiten memiliki fundamental kuat (ROE konsisten, utang rendah, Moat utuh), tetapi harga sahamnya turun karena kepanikan pasar akibat rumor jangka pendek (noise), sikap paling rasional investor menengah adalah...",
      optionA: "Langsung ikut panik menjual di harga terendah",
      optionB: "Memverifikasi Keterbukaan Informasi resmi BEI (POJK 31/2015) untuk memastikan tidak ada Fakta Material yang merusak bisnis, lalu mengevaluasi kewajaran valuasinya secara tenang",
      optionC: "Meminjam uang berbunga tinggi untuk membeli seluruhnya hari itu juga",
      optionD: "Berhenti memantau laporan keuangan kuartal berikutnya",
      correctKey: "B",
      explanationText:
        "Investor rasional selalu memverifikasi apakah tekanan harga dipicu Fakta Material atau sekadar noise, sebelum mengambil keputusan berbasis valuasi dan manajemen risiko.",
      indicatorConcept: "Sintesis Fundamental vs Sentimen (Noise vs Katalis Material)",
    },
    {
      questionText:
        "Seorang investor memiliki total portofolio Rp 50 Juta: Rp 20 Juta di Saham Konsumer, Rp 15 Juta di Saham Perbankan, Rp 10 Juta di Saham Telekomunikasi, dan Rp 5 Juta Kas Bebas. Berapakah bobot sektor Perbankan dan porsi Kas Bebasnya?",
      optionA: "Sektor Perbankan 30% dan Kas Bebas 10%",
      optionB: "Sektor Perbankan 15% dan Kas Bebas 5%",
      optionC: "Sektor Perbankan 40% dan Kas Bebas 20%",
      optionD: "Sektor Perbankan 50% dan Kas Bebas 10%",
      correctKey: "A",
      explanationText:
        "Bobot Perbankan = (Rp 15 Juta / Rp 50 Juta) x 100% = 30%. Porsi Kas Bebas = (Rp 5 Juta / Rp 50 Juta) x 100% = 10%.",
      indicatorConcept: "Kalkulasi Alokasi Sektor dan Porsi Kas Bebas Portofolio",
    },
  ],
};
