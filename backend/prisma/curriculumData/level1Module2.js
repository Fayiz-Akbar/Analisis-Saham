import {
  OFFICIAL_REFS,
  REVIEWED_BY_LABEL,
  VERIFIED_AT_DATE,
  cleanOfficialRefs,
} from "./level1References.js";

/**
 * LEVEL 1 (PEMULA) - MODUL 2 (Urutan 2 - Keamanan Legal, Peta Bursa & Aksi Korporasi):
 * Ekosistem Legal Pasar Modal RI, Indeks & Aksi Korporasi (4 Micro-Lessons + 5 Kuis Bloom C1-C2)
 * Mempertahankan slug eksisting: "mekanisme-harga-ihsg-dan-market-cap"
 */
export const LEVEL1_MODULE_2 = {
  slug: "mekanisme-harga-ihsg-dan-market-cap",
  title: "Ekosistem Legal Pasar Modal RI, Indeks & Aksi Korporasi",
  submoduleTitle: "Legalitas, Peta Bursa & Aksi Korporasi",
  level: "BEGINNER",
  orderIndex: 2,
  estimatedMinutes: 25,
  isPublished: true,
  summary:
    "Menjawab rasa aman pemula sebelum bertransaksi: peran lembaga resmi pasar modal RI (OJK, BEI, KPEI, KSEI, SIPF), identitas legal (SID, SRE, RDN) & anti-investasi bodong, membaca peta bursa (IHSG, IDX80, sektor IDX-IC, Market Cap), serta aksi korporasi penting.",
  learningObjectives: [
    "Mengidentifikasi tugas resmi OJK, BEI, KPEI, KSEI, SIPF, dan perusahaan sekuritas",
    "Memverifikasi legalitas pembukaan rekening efek (SID, SRE, RDN) serta menerapkan prinsip 2L anti-investasi bodong",
    "Menghitung Kapitalisasi Pasar (Market Cap) dan menjelaskan fungsi IHSG, IDX80, serta sektor IDX-IC",
    "Memahami jadwal pembagian dividen (Cum/Ex/Recording/Payment Date) dan aksi korporasi (Stock Split, Right Issue, Buyback, IPO)",
  ],
  keywords: [
    "OJK",
    "BEI",
    "KPEI",
    "KSEI",
    "SIPF",
    "SID",
    "SRE",
    "RDN",
    "Satgas PASTI",
    "IHSG",
    "IDX80",
    "Market Cap",
    "Cum Date",
    "Stock Split",
    "Right Issue",
    "Buyback",
  ],
  references: cleanOfficialRefs([
    OFFICIAL_REFS.UU_PASAR_MODAL,
    OFFICIAL_REFS.KSEI_AKSES,
    OFFICIAL_REFS.KPEI_SETTLEMENT,
    OFFICIAL_REFS.SIPF_PROTECTION,
    OFFICIAL_REFS.SATGAS_PASTI,
    OFFICIAL_REFS.BEI_INDEKS,
    OFFICIAL_REFS.POJK_AKSI_KORPORASI,
  ]),
  lessons: [
    {
      slug: "arsitektur-pasar-modal-ojk-bei-kpei-ksei-sipf",
      title: "Arsitektur Pengaman Pasar Modal RI: OJK, BEI, KPEI, KSEI, SIPF & Sekuritas",
      submoduleTitle: "Kelembagaan Pasar Modal",
      orderIndex: 1,
      estimatedDuration: 6,
      difficultyLevel: "BEGINNER",
      summary:
        "Mengenal sistem pengawasan dan pemisahan fungsi lembaga resmi pasar modal Indonesia agar pemula tahu ke mana dana disimpan dan bagaimana hak kepemilikan saham dilindungi.",
      learningObjectives: [
        "Menjelaskan peran OJK sebagai regulator dan pengawas pasar modal Indonesia",
        "Membedakan peran tiga Self-Regulatory Organization (SRO): BEI, KPEI, dan KSEI",
        "Menjelaskan fungsi perusahaan sekuritas dan batas cakupan perlindungan Indonesia SIPF",
      ],
      keywords: ["OJK", "BEI", "KPEI", "KSEI", "SIPF", "SRO", "Sekuritas"],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.UU_PASAR_MODAL,
        OFFICIAL_REFS.KSEI_AKSES,
        OFFICIAL_REFS.KPEI_SETTLEMENT,
        OFFICIAL_REFS.SIPF_PROTECTION,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "UU P2SK • OJK • BEI • KPEI • KSEI • SIPF",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l21-hook",
            type: "callout",
            variant: "info",
            title: "Pertanyaan Paling Sering Muncul dari Pemula",
            content:
              "'Bagaimana jika aplikasi sekuritas tempat saya membeli saham tiba-tiba bangkrut atau tutup? Apakah uang dan saham saya ikut hilang?' Jawabannya ada pada arsitektur pemisahan lembaga pasar modal Indonesia.",
          },
          {
            id: "l21-h1",
            type: "heading",
            level: 2,
            content: "1. Peta 6 Pilar Kelembagaan Pasar Modal Indonesia",
          },
          {
            id: "l21-p1",
            type: "paragraph",
            content:
              "Pasar modal Indonesia dirancang dengan prinsip **pemisahan fungsi** (*check and balance*) agar tidak ada satu pihak pun yang memegang sekaligus uang nasabah, catatan kepemilikan saham, dan sistem transaksi bursa.",
          },
          {
            id: "l21-table",
            type: "table",
            hasHeader: true,
            caption: "Peran Resmi Lembaga Pengawas, SRO, dan Perantara Pasar Modal Indonesia",
            sourceLabel: "UU No. 8/1995 & UU No. 4/2023 (P2SK)",
            headers: ["Lembaga", "Peran Utama", "Analogi Sederhana"],
            rows: [
              ["OJK (Otoritas Jasa Keuangan)", "Regulator dan pengawas tertinggi seluruh aktivitas pasar modal, pemberi izin sekuritas dan emiten.", "Wasit utama dan pembuat aturan resmi."],
              ["BEI / IDX (Bursa Efek Indonesia)", "SRO penyelenggara sistem perdagangan saham yang teratur, wajar, dan efisien.", "Pasar resmi tempat pembeli dan penjual bertemu."],
              ["KPEI (Kliring Penjaminan Efek Indonesia)", "SRO penyelenggara kliring dan penjamin penyelesaian transaksi jual-beli (T+2).", "Penjamin agar penjual pasti terima uang dan pembeli pasti terima saham."],
              ["KSEI (Kustodian Sentral Efek Indonesia)", "SRO lembaga penyimpanan dan pencatatan kepemilikan saham elektronik atas nama investor (SID/SRE).", "Brankas sentral resmi tempat kepemilikan tercatat."],
              ["Perusahaan Sekuritas (Anggota Bursa)", "Perantara resmi berizin OJK yang menghubungkan order investor ke sistem BEI.", "Pintu gerbang transaksi melalui aplikasi."],
              ["Indonesia SIPF", "Penyelenggara Dana Perlindungan Pemodal terhadap risiko hilangnya aset akibat kecurangan/kepailitan kustodian.", "Lapisan pengaman tambahan jika terjadi gagal kustodian."],
            ],
          },
          {
            id: "l21-h2",
            type: "heading",
            level: 2,
            content: "2. Mengapa Aset Tetap Terlindungi Jika Sekuritas Tutup?",
          },
          {
            id: "l21-steps",
            type: "steps",
            title: "3 Lapisan Keamanan Aset Investor Resmi",
            steps: [
              {
                title: "Saham Tercatat di KSEI atas Nama Pribadi",
                description:
                  "Catatan jumlah saham Anda tersimpan di KSEI menggunakan SID dan SRE atas nama sendiri, bukan bercampur dengan aset perusahaan sekuritas.",
              },
              {
                title: "Dana Tunai Tersimpan di Bank RDN atas Nama Pribadi",
                description:
                  "Uang Anda disimpan terpisah pada Rekening Dana Nasabah (RDN) di bank administrator resmi atas nama Anda sendiri.",
              },
              {
                title: "Dapat Dicek Independen via AKSes KSEI",
                description:
                  "Anda dapat memeriksa langsung kepemilikan saham dan saldo RDN di portal akses.ksei.co.id kapan saja.",
              },
            ],
          },
          {
            id: "l21-warn",
            type: "callout",
            variant: "warning",
            title: "Batas Perlindungan SIPF yang Wajib Dipahami",
            sourceLabel: "Indonesia SIPF",
            content:
              "Indonesia SIPF melindungi investor dari risiko hilangnya aset akibat penyalahgunaan atau kepailitan pihak kustodian/perantara efek sesuai ketentuan yang berlaku. SIPF TIDAK mengganti kerugian akibat turunnya harga saham karena risiko pasar.",
          },
          {
            id: "l21-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Peran SRO Pasar Modal Indonesia (BEI, KPEI, KSEI)",
            question:
              "Lembaga SRO manakah yang bertugas menyimpan dan mencatat kepemilikan saham elektronik atas nama masing-masing investor di Indonesia?",
            options: [
              { key: "A", text: "PT Bursa Efek Indonesia (BEI)" },
              { key: "B", text: "PT Kustodian Sentral Efek Indonesia (KSEI)" },
              { key: "C", text: "PT Kliring Penjaminan Efek Indonesia (KPEI)" },
              { key: "D", text: "Badan Pusat Statistik (BPS)" },
            ],
            correctAnswer: "B",
            explanation:
              "KSEI adalah Lembaga Penyimpanan dan Penyelesaian (LPP) yang menerbitkan SID dan mencatat kepemilikan efek elektronik investor pada Sub Rekening Efek (SRE).",
          },
          {
            id: "l21-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Pasar modal RI diawasi OJK dan dijalankan tiga SRO: BEI (perdagangan), KPEI (kliring/penjaminan), dan KSEI (penyimpanan/pencatatan). 2) Saham tercatat di KSEI dan dana disimpan di RDN atas nama Anda sendiri. 3) SIPF melindungi dari gagal kustodian, bukan kerugian penurunan harga pasar.",
          },
        ],
      },
    },
    {
      slug: "langkah-legal-sid-sre-rdn-dan-anti-investasi-bodong",
      title: "Langkah Legal Memulai: SID, SRE, RDN, AKSes KSEI & Anti-Investasi Bodong",
      submoduleTitle: "Legalitas & Proteksi Investor",
      orderIndex: 2,
      estimatedDuration: 6,
      difficultyLevel: "BEGINNER",
      summary:
        "Panduan praktis memahami identitas resmi investor pasar modal (SID, SRE, RDN) serta prinsip 2L (Legal dan Logis) dari OJK dan Satgas PASTI untuk menghindari penipuan berkedok saham.",
      learningObjectives: [
        "Membedakan fungsi SID, SRE, dan RDN saat mendaftar di perusahaan sekuritas resmi",
        "Menerapkan prinsip 2L (Legal dan Logis) dari OJK dan Satgas PASTI",
        "Mengenali ciri khas penipuan investasi ilegal berkedok titip dana atau janji profit pasti",
      ],
      keywords: ["SID", "SRE", "RDN", "AKSes KSEI", "Prinsip 2L", "Satgas PASTI", "Investasi Bodong"],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.KSEI_AKSES,
        OFFICIAL_REFS.SATGAS_PASTI,
        OFFICIAL_REFS.OJK_SIKAPI,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "KSEI • OJK • Satgas PASTI",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l22-hook",
            type: "callout",
            variant: "warning",
            title: "Waspada Modus Penipuan Populer",
            content:
              "Banyak penipuan di media sosial memakai nama mirip perusahaan sekuritas resmi, lalu menawarkan grup 'titip dana kelola saham' dengan janji untung tetap 1% hingga 5% per hari. Bagaimana cara langsung mengenalinya dalam 10 detik?",
          },
          {
            id: "l22-h1",
            type: "heading",
            level: 2,
            content: "1. Tiga Identitas Wajib Investor Saham Resmi di Indonesia",
          },
          {
            id: "l22-table",
            type: "table",
            hasHeader: true,
            caption: "Identitas Resmi Setelah Mendaftar di Sekuritas Berizin OJK",
            sourceLabel: "PT Kustodian Sentral Efek Indonesia (KSEI)",
            headers: ["Kode / Istilah", "Kepanjangan", "Fungsi Utama"],
            rows: [
              ["SID", "Single Investor Identification", "Nomor identitas tunggal resmi investor pasar modal dari KSEI (ibarat NIK di pasar modal)."],
              ["SRE", "Sub Rekening Efek", "Rekening penyimpanan khusus catatan jumlah lot saham Anda di KSEI."],
              ["RDN", "Rekening Dana Nasabah", "Rekening bank terpisah atas nama Anda sendiri untuk menampung dana transaksi saham dan dividen."],
            ],
          },
          {
            id: "l22-h2",
            type: "heading",
            level: 2,
            content: "2. Checklist Anti-Investasi Bodong: Prinsip 2L (Legal & Logis)",
          },
          {
            id: "l22-steps",
            type: "steps",
            title: "3 Verifikasi Wajib Sebelum Menyetor Dana",
            steps: [
              {
                title: "Cek LEGAL (Izin OJK & Anggota Bursa BEI)",
                description:
                  "Pastikan perusahaan sekuritas terdaftar sebagai Anggota Bursa resmi di idx.co.id dan memiliki izin Perantara Pedagang Efek dari OJK (verifikasi via Kontak OJK 157).",
              },
              {
                title: "Cek Nama Pemilik Rekening Tujuan Transfer",
                description:
                  "Deposit resmi SELALU ditransfer ke RDN atas nama Anda sendiri. Jika diminta transfer ke rekening pribadi admin, rekening PT asing, atau e-wallet perorangan, dipastikan ilegal.",
              },
              {
                title: "Cek LOGIS (Tidak Ada Profit Pasti di Saham)",
                description:
                  "Harga saham selalu berfluktuasi. Tawaran 'pasti cuan tiap hari', 'titip dana di grup chat', atau 'anti-rugi' bertentangan dengan sifat dasar pasar modal.",
              },
            ],
          },
          {
            id: "l22-mvf",
            type: "myth_vs_fact",
            title: "Mitos vs Fakta Keamanan Akun Saham",
            items: [
              {
                myth: "Menitipkan uang ke mentor/admin grup agar dibelikan saham itu wajar untuk pemula.",
                fact: "Pengelolaan dana publik tanpa izin melanggar hukum pasar modal. Investor ritel resmi bertransaksi sendiri via RDN pribadi atau lewat Manajer Investasi berizin OJK (reksa dana).",
                sourceLabel: "OJK & Satgas PASTI",
              },
              {
                myth: "Kita tidak bisa mengecek apakah saham di aplikasi benar-benar tercatat di bursa.",
                fact: "Investor resmi dapat login langsung ke portal AKSes KSEI (akses.ksei.co.id) untuk memverifikasi kepemilikan efek dan saldo RDN secara independen.",
                sourceLabel: "KSEI",
              },
            ],
          },
          {
            id: "l22-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Verifikasi Legalitas RDN dan Prinsip 2L OJK",
            question:
              "Sebuah grup chat menawarkan investasi saham dengan syarat transfer modal ke rekening atas nama 'Bendahara Komunitas' dan menjanjikan profit tetap 10% per minggu. Apa tanda bahaya utamanya?",
            options: [
              { key: "A", text: "Modal awalnya terlalu kecil" },
              { key: "B", text: "Tidak memakai RDN atas nama pribadi dan menjanjikan imbal hasil tetap yang tidak logis" },
              { key: "C", text: "Karena saham hanya boleh dibeli lewat kantor cabang" },
              { key: "D", text: "Karena keuntungan 10% terlalu rendah" },
            ],
            correctAnswer: "B",
            explanation:
              "Deposit resmi selalu ditransfer ke Rekening Dana Nasabah (RDN) atas nama investor sendiri, dan saham tidak pernah menjanjikan keuntungan tetap bebas risiko.",
          },
          {
            id: "l22-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Investor sah memiliki SID, SRE, dan RDN atas nama sendiri yang dapat dipantau di AKSes KSEI. 2) Terapkan prinsip 2L (Legal & Logis) dari OJK dan Satgas PASTI. 3) Tolak segala bentuk titip dana ke rekening pribadi atau janji untung pasti.",
          },
        ],
      },
    },
    {
      slug: "ihsg-indeks-idx80-sektor-idx-ic-dan-market-cap",
      title: "Membaca Peta Bursa: IHSG, Indeks IDX80/LQ45, Sektor IDX-IC & Market Cap",
      submoduleTitle: "Indeks & Klasifikasi Emiten",
      orderIndex: 3,
      estimatedDuration: 6,
      difficultyLevel: "BEGINNER",
      summary:
        "Memahami fungsi indeks pasar sebagai termometer bursa, alasan Investpedia berfokus pada 80 emiten IDX80, klasifikasi sektor IDX-IC, serta cara menghitung Kapitalisasi Pasar (Market Cap).",
      learningObjectives: [
        "Menjelaskan peran IHSG, Indeks IDX80, dan LQ45 sebagai acuan kinerja pasar modal RI",
        "Menghitung Kapitalisasi Pasar (Market Cap) dan membedakan Big Cap, Mid Cap, dan Small Cap",
        "Mengenal klasifikasi sektor industri IDX-IC untuk pemetaan diversifikasi awal",
      ],
      keywords: ["IHSG", "IDX80", "LQ45", "IDX-IC", "Market Cap", "Big Cap", "Blue Chip"],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.BEI_INDEKS,
        OFFICIAL_REFS.BEI_SPM,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "IDX Stock Index & IDX-IC Handbook (BEI)",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l23-hook",
            type: "callout",
            variant: "info",
            title: "Bagaimana Memantau Ratusan Perusahaan Tercatat Sekaligus?",
            content:
              "Di BEI terdapat ratusan perusahaan terbuka. Agar investor bisa langsung menangkap kondisi umum pasar dalam satu angka, BEI menerbitkan indeks acuan seperti IHSG, LQ45, dan IDX80.",
          },
          {
            id: "l23-h1",
            type: "heading",
            level: 2,
            content: "1. IHSG, Indeks IDX80, LQ45, dan Sektor IDX-IC",
          },
          {
            id: "l23-list",
            type: "list",
            ordered: false,
            items: [
              "**IHSG (Indeks Harga Saham Gabungan)**: Indeks utama yang mengukur pergerakan gabungan seluruh saham tercatat di BEI.",
              "**Indeks IDX80**: Indeks resmi BEI berisi **80 saham** berlikuiditas tinggi, kapitalisasi pasar besar, dan berfundamental baik (dievaluasi berkala oleh BEI). Investpedia memfokuskan analisis pada konstituen IDX80 agar pemula belajar dari emiten berkualitas dan likuid.",
              "**Indeks LQ45**: Indeks berisi 45 saham paling likuid dengan kapitalisasi besar dan fundamental kuat.",
              "**IDX-IC (IDX Industrial Classification)**: Klasifikasi sektor industri resmi BEI (Keuangan, Barang Konsumen Primer, Energi, Infrastruktur, Bahan Baku, Kesehatan, Teknologi, dll.).",
            ],
          },
          {
            id: "l23-h2",
            type: "heading",
            level: 2,
            content: "2. Kapitalisasi Pasar (Market Cap): Ukuran Sebenarnya Perusahaan",
          },
          {
            id: "l23-formula",
            type: "formula",
            title: "Formula Kapitalisasi Pasar (Market Capitalization)",
            expression: "Market Cap = Harga Saham per Lembar x Jumlah Total Saham Beredar",
            explanation:
              "Besar-kecilnya perusahaan tidak dilihat dari harga per lembar sahamnya, melainkan dari total nilai pasar seluruh saham yang beredar.",
            sourceLabel: "Buku Panduan Indeks BEI",
            variables: [
              { symbol: "Market Cap", meaning: "Total nilai pasar ekuitas perusahaan di bursa" },
              { symbol: "Saham Beredar", meaning: "Jumlah seluruh lembar saham perusahaan yang tercatat" },
            ],
          },
          {
            id: "l23-table",
            type: "table",
            hasHeader: true,
            caption: "Klasifikasi Umum Kapitalisasi Pasar di Bursa Efek Indonesia",
            sourceLabel: "Kerangka Klasifikasi Pasar Modal BEI",
            headers: ["Kategori", "Rentang Market Cap Umum", "Karakteristik Risiko & Likuiditas"],
            rows: [
              ["Big Cap (First Liner)", "> Rp 10 Triliun", "Likuiditas sangat tinggi, bisnis mapan, volatilitas relatif lebih terkendali (tulang punggung IDX80)."],
              ["Mid Cap (Second Liner)", "Rp 1 Triliun - Rp 10 Triliun", "Potensi pertumbuhan moderat-tinggi dengan fluktuasi menengah."],
              ["Small Cap (Third Liner)", "< Rp 1 Triliun", "Volatilitas tinggi dan likuiditas harian lebih tipis; butuh kewaspadaan ekstra."],
            ],
          },
          {
            id: "l23-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Definisi dan Rumus Kapitalisasi Pasar (Market Cap)",
            question:
              "Emiten A berharga Rp 1.000/lembar dengan 20 miliar saham beredar. Emiten B berharga Rp 5.000/lembar dengan 1 miliar saham beredar. Perusahaan manakah yang memiliki Market Cap lebih besar?",
            options: [
              { key: "A", text: "Emiten B karena harga per lembarnya lebih mahal" },
              { key: "B", text: "Emiten A (Rp 20 Triliun) lebih besar dibanding Emiten B (Rp 5 Triliun)" },
              { key: "C", text: "Keduanya sama besar" },
              { key: "D", text: "Tidak dapat dihitung dari data tersebut" },
            ],
            correctAnswer: "B",
            explanation:
              "Market Cap Emiten A = Rp 1.000 x 20 miliar = Rp 20 Triliun (Big Cap), lebih besar dari Emiten B = Rp 5.000 x 1 miliar = Rp 5 Triliun (Mid Cap).",
          },
          {
            id: "l23-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) IHSG memantau keseluruhan BEI, sedangkan IDX80 menyaring 80 emiten likuid berkapitalisasi besar dengan fundamental baik. 2) Market Cap = Harga Saham x Total Saham Beredar. 3) IDX-IC mengelompokkan emiten berdasarkan sektor bisnisnya.",
          },
        ],
      },
    },
    {
      slug: "aksi-korporasi-stock-split-right-issue-buyback-ipo",
      title: "Aksi Korporasi Wajib Tahu: Jadwal Dividen (Cum/Ex Date), Stock Split, Right Issue, Buyback & IPO",
      submoduleTitle: "Aksi Korporasi Emiten",
      orderIndex: 4,
      estimatedDuration: 7,
      difficultyLevel: "BEGINNER",
      summary:
        "Memahami jadwal penting penerimaan dividen (Cum, Ex, Recording, Payment Date) serta aksi korporasi strategis perusahaan terbuka (IPO, Stock Split, Reverse Split, Right Issue/HMETD, dan Buyback).",
      learningObjectives: [
        "Membedakan Cum Date, Ex Date, Recording Date, dan Payment Date pada pembagian dividen serta risiko Dividend Trap",
        "Menjelaskan mengapa Stock Split tidak mengubah total nilai kepemilikan secara instan",
        "Membedakan tujuan Right Issue (HMETD), Buyback saham, dan Initial Public Offering (IPO)",
      ],
      keywords: [
        "Cum Date",
        "Ex Date",
        "Dividend Trap",
        "Stock Split",
        "Reverse Split",
        "Right Issue",
        "HMETD",
        "Buyback",
        "IPO",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.POJK_AKSI_KORPORASI,
        OFFICIAL_REFS.BEI_SPM,
        OFFICIAL_REFS.KSEI_AKSES,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "POJK Aksi Korporasi • BEI • KSEI",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l24-hook",
            type: "callout",
            variant: "info",
            title: "Mengapa Harga Saham Tiba-Tiba Terbelah Jadi Lebih Murah atau Turun Setelah Tanggal Dividen?",
            content:
              "Pemula sering kaget melihat harga saham mendadak turun 50% dalam semalam padahal perusahaan sedang melakukan Stock Split 1:2, atau turun tepat pada hari Ex Date dividen. Mari pahami jadwal dividen dan 5 aksi korporasi utama.",
          },
          {
            id: "l24-h1",
            type: "heading",
            level: 2,
            content: "1. Empat Tanggal Wajib Tahu pada Pembagian Dividen",
          },
          {
            id: "l24-table-div",
            type: "table",
            hasHeader: true,
            caption: "Urutan Jadwal Resmi Pembagian Dividen Tunai di BEI",
            sourceLabel: "BEI & KSEI",
            headers: ["Tanggal Penting", "Arti bagi Investor"],
            rows: [
              ["Cum Date (Cumulative Date)", "Hari bursa terakhir untuk membeli/memegang saham hingga penutupan pasar agar berhak menerima dividen."],
              ["Ex Date (Expired Date)", "Hari bursa pertama di mana pembeli baru sudah TIDAK lagi berhak atas dividen periode tersebut (1 hari bursa setelah Cum Date)."],
              ["Recording Date", "Tanggal pencatatan daftar resmi pemegang saham yang berhak menerima dividen di sistem KSEI."],
              ["Payment Date", "Tanggal dana dividen tunai ditransfer otomatis ke Rekening Dana Nasabah (RDN) investor."],
            ],
          },
          {
            id: "l24-warn",
            type: "callout",
            variant: "warning",
            title: "Waspada Dividend Trap pada Ex Date",
            sourceLabel: "Edukasi Risiko Pasar Modal",
            content:
              "Pada hari Ex Date, harga saham lazim dibuka turun mendekati besaran dividennya karena hak dividen sudah terlepas. Membeli semata-mata mengejar dividen tanpa menilai bisnis berisiko menimbulkan Capital Loss lebih besar daripada dividennya.",
          },
          {
            id: "l24-h2",
            type: "heading",
            level: 2,
            content: "2. Lima Aksi Korporasi Utama (IPO, Stock Split, Reverse Split, Right Issue & Buyback)",
          },
          {
            id: "l24-table",
            type: "table",
            hasHeader: true,
            caption: "Ringkasan 5 Aksi Korporasi & Dampaknya bagi Investor",
            sourceLabel: "POJK & Panduan Aksi Korporasi BEI",
            headers: ["Aksi Korporasi", "Penjelasan Singkat", "Dampak Langsung ke Investor"],
            rows: [
              ["IPO (Initial Public Offering)", "Penawaran saham perdana perusahaan privat agar resmi tercatat di BEI.", "Investor dapat memesan di pasar perdana (e-IPO) setelah membaca Prospektus."],
              ["Stock Split (Pemecahan Saham)", "Memecah 1 lembar menjadi beberapa lembar (misal 1:5) dengan harga dibagi proporsional.", "Total nilai kepemilikan TETAP SAMA saat split; harga per lot lebih terjangkau sehingga likuiditas berpotensi meningkat."],
              ["Reverse Split (Penggabungan)", "Kebalikan Stock Split: menggabungkan beberapa lembar menjadi 1 lembar dengan harga dikali proporsional.", "Total nilai tetap sama; sering dilakukan emiten berharga sangat rendah."],
              ["Right Issue (HMETD)", "Penerbitan saham baru dengan Hak Memesan Efek Terlebih Dahulu bagi pemegang saham lama.", "Jika hak tidak ditebus, persentase kepemilikan lama terdilusi (menyusut). Cek tujuan dana di prospektus."],
              ["Buyback (Pembelian Kembali)", "Perusahaan membeli kembali sebagian saham beredarnya memakai kas internal.", "Mengurangi saham beredar sehingga laba per saham (EPS) berpotensi naik."],
            ],
          },
          {
            id: "l24-mvf",
            type: "myth_vs_fact",
            title: "Mitos vs Fakta Aksi Korporasi",
            items: [
              {
                myth: "Stock Split membuat investor langsung untung berlipat ganda karena jumlah lot bertambah.",
                fact: "Saat Stock Split 1:2, jumlah lot memang naik 2x lipat tetapi harga per lembar dibagi 2 sehingga total nilai aset persis sama (seperti memotong 1 pizza jadi 8 potong).",
                sourceLabel: "SPM BEI",
              },
            ],
          },
          {
            id: "l24-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Jadwal Cum Date Dividen dan Dampak Stock Split",
            question:
              "Anda memiliki 4 lot saham Emiten Q pada harga Rp 10.000/lembar (total Rp 4.000.000). Jika Emiten Q melakukan Stock Split 1:2, berapakah jumlah lot dan harga teoritis per lembar sesaat setelah split?",
            options: [
              { key: "A", text: "8 lot pada harga Rp 10.000/lembar" },
              { key: "B", text: "8 lot pada harga Rp 5.000/lembar (total nilai tetap Rp 4.000.000)" },
              { key: "C", text: "2 lot pada harga Rp 20.000/lembar" },
              { key: "D", text: "4 lot pada harga Rp 5.000/lembar" },
            ],
            correctAnswer: "B",
            explanation:
              "Stock Split 1:2 menggandakan jumlah saham (4 lot menjadi 8 lot) sekaligus membagi harga per lembar dengan 2 (Rp 10.000 menjadi Rp 5.000), sehingga nilai kepemilikan tetap Rp 4.000.000.",
          },
          {
            id: "l24-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Untuk menerima dividen, pegang saham hingga penutupan Cum Date. 2) Stock Split/Reverse Split mengubah jumlah lembar dan harga secara proporsional tanpa mengubah nilai total seketika. 3) Pahami tujuan Right Issue (HMETD) dan Buyback sebelum mengambil tindakan.",
          },
          {
            id: "l24-mission",
            type: "practice_mission",
            title: "Misi Praktik Modul 2: Petakan Sektor & Market Cap Emiten IDX80",
            objective:
              "Bandingkan ukuran kapitalisasi pasar (Market Cap) dan klasifikasi sektor IDX-IC dari berbagai perusahaan besar di Dashboard IDX80 dan Watchlist.",
            checklist: [
              "Buka halaman Dashboard IDX80 di Investpedia.",
              "Bandingkan Market Cap minimal 3 emiten dari sektor berbeda dan identifikasi mana yang termasuk Big Cap (> Rp 10 Triliun).",
              "Tambahkan 3 emiten favorit Anda ke Watchlist untuk dipantau pada Modul 3.",
            ],
            targetTab: "watchlist",
            ctaLabel: "Buka Watchlist & Pantau Emiten",
          },
        ],
      },
    },
  ],
  quizzes: [
    {
      questionText:
        "Dalam arsitektur pasar modal Indonesia, lembaga SRO manakah yang menyimpan dan mencatat kepemilikan saham elektronik atas nama investor (penerbit SID & SRE)?",
      optionA: "PT Bursa Efek Indonesia (BEI)",
      optionB: "PT Kliring Penjaminan Efek Indonesia (KPEI)",
      optionC: "PT Kustodian Sentral Efek Indonesia (KSEI)",
      optionD: "Indonesia SIPF",
      correctKey: "C",
      explanationText:
        "KSEI adalah Lembaga Penyimpanan dan Penyelesaian (LPP) yang mencatat kepemilikan saham elektronik investor pada SRE menggunakan SID, terpisah dari aset perusahaan sekuritas.",
      indicatorConcept: "Pembagian Tugas Lembaga SRO (BEI, KPEI, KSEI)",
    },
    {
      questionText:
        "Sesuai prinsip 2L (Legal dan Logis) dari OJK dan Satgas PASTI, ciri mutlak transaksi saham yang sah di perusahaan sekuritas resmi adalah...",
      optionA: "Dana deposit ditransfer ke rekening pribadi mentor grup chat",
      optionB: "Menjamin keuntungan tetap minimal 15% setiap bulan tanpa risiko rugi",
      optionC: "Dana disimpan di Rekening Dana Nasabah (RDN) atas nama investor sendiri di bank resmi dan kepemilikan dapat dicek lewat AKSes KSEI",
      optionD: "Tidak memerlukan verifikasi KTP maupun penerbitan SID",
      correctKey: "C",
      explanationText:
        "Investor resmi di perusahaan sekuritas berizin OJK selalu memperoleh SID, SRE, dan RDN atas nama sendiri serta tidak pernah dijanjikan profit tetap tanpa risiko.",
      indicatorConcept: "Identitas Resmi Investor (SID, SRE, RDN) dan Prinsip 2L OJK",
    },
    {
      questionText:
        "Rumus yang benar untuk menghitung Kapitalisasi Pasar (Market Cap) suatu emiten di Bursa Efek Indonesia adalah...",
      optionA: "Laba Bersih dibagi Jumlah Lot",
      optionB: "Harga Saham per Lembar dikalikan Jumlah Total Saham Beredar",
      optionC: "Total Utang dikurangi Kas Perusahaan",
      optionD: "Harga Tertinggi dikurangi Harga Terendah Harian",
      correctKey: "B",
      explanationText:
        "Market Cap = Harga Saham per Lembar x Jumlah Total Saham Beredar, yang mencerminkan ukuran total nilai pasar perusahaan di bursa.",
      indicatorConcept: "Definisi dan Rumus Kapitalisasi Pasar (Market Cap)",
    },
    {
      questionText:
        "Pada jadwal pembagian dividen tunai di BEI, hari bursa terakhir bagi investor untuk memiliki saham hingga penutupan pasar agar berhak menerima dividen disebut...",
      optionA: "Ex Date",
      optionB: "Cum Date",
      optionC: "Payment Date",
      optionD: "Listing Date",
      correctKey: "B",
      explanationText:
        "Cum Date (Cumulative Date) adalah batas hari terakhir memegang saham untuk memperoleh hak dividen; pembelian mulai Ex Date sudah tidak mendapat dividen periode tersebut.",
      indicatorConcept: "Jadwal Pembagian Dividen (Cum Date & Ex Date)",
    },
    {
      questionText:
        "Apa dampak seketika dari aksi korporasi Stock Split 1:4 terhadap total nilai kepemilikan saham seorang investor?",
      optionA: "Total nilai kepemilikan naik 4 kali lipat secara instan",
      optionB: "Jumlah lembar saham bertambah 4 kali lipat dan harga per lembar dibagi 4, sehingga total nilai kepemilikan tetap sama",
      optionC: "Total nilai kepemilikan berkurang 75%",
      optionD: "Investor kehilangan hak suara di RUPS",
      correctKey: "B",
      explanationText:
        "Stock Split hanya memecah satuan lembar saham dan menyesuaikan harga per lembar secara proporsional tanpa mengubah total nilai kepemilikan seketika.",
      indicatorConcept: "Dampak Aksi Korporasi Stock Split dan Right Issue",
    },
  ],
};
