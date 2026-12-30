import {
  OFFICIAL_REFS,
  REVIEWED_BY_LABEL,
  VERIFIED_AT_DATE,
  cleanOfficialRefs,
} from "./level1References.js";

/**
 * LEVEL 1 (PEMULA) - MODUL 1 (Urutan 1 - Mulai dari 0):
 * Mulai dari Nol: Investasi, Kesiapan Keuangan & Mengenal Saham (4 Micro-Lessons + 5 Kuis Bloom C1-C2)
 */
export const LEVEL1_MODULE_1 = {
  slug: "fondasi-investasi-dan-ekosistem-pasar-modal",
  title: "Mulai dari Nol: Investasi, Kesiapan Keuangan & Mengenal Saham",
  submoduleTitle: "Fondasi Investasi dari Nol",
  level: "BEGINNER",
  orderIndex: 1,
  estimatedMinutes: 23,
  isPublished: true,
  summary:
    "Langkah paling awal bagi pemula tanpa latar belakang finansial: alasan berinvestasi melawan inflasi, kesiapan dana darurat & peta perbandingan instrumen (Deposito, Obligasi, Reksa Dana vs Saham), hakikat saham, serta cara saham menghasilkan keuntungan dan risiko.",
  learningObjectives: [
    "Menjelaskan dampak inflasi terhadap daya beli uang dan prinsip pertumbuhan majemuk (compounding)",
    "Menilai kesiapan keuangan pribadi (dana darurat, dana dingin, profil risiko) serta membedakan Deposito, Obligasi/SBN, Reksa Dana, dan Saham",
    "Menjelaskan hakikat saham sebagai bukti kepemilikan bisnis beserta hak dan risikonya",
    "Membedakan sumber keuntungan dan risiko saham: Capital Gain, Capital Loss, dan Dividen Tunai",
  ],
  keywords: [
    "Inflasi",
    "Compounding",
    "Dana Darurat",
    "Dana Dingin",
    "Profil Risiko",
    "Instrumen Investasi",
    "Saham",
    "Capital Gain",
    "Capital Loss",
    "Dividen",
  ],
  references: cleanOfficialRefs([
    OFFICIAL_REFS.OJK_SIKAPI,
    OFFICIAL_REFS.BPS_INFLASI,
    OFFICIAL_REFS.UU_PASAR_MODAL,
    OFFICIAL_REFS.BEI_SPM,
    OFFICIAL_REFS.DJP_PAJAK_SAHAM,
  ]),
  lessons: [
    {
      slug: "mengapa-berinvestasi-inflasi-compounding-dana-dingin",
      title: "Mengapa Berinvestasi? Inflasi, Daya Beli & Kekuatan Compounding",
      submoduleTitle: "Alasan Rasional Berinvestasi",
      orderIndex: 1,
      estimatedDuration: 5,
      difficultyLevel: "BEGINNER",
      summary:
        "Mengapa menabung uang tunai saja perlahan tergerus inflasi, cara kerja pertumbuhan majemuk (compounding), dan mengapa investasi dimulai dari tujuan keuangan yang jelas.",
      learningObjectives: [
        "Menjelaskan bagaimana inflasi menurunkan daya beli uang dari tahun ke tahun",
        "Menghitung ilustrasi sederhana pertumbuhan nilai aset dengan prinsip compounding",
        "Menjelaskan peran investasi dalam menjaga dan menumbuhkan daya beli jangka panjang",
      ],
      keywords: ["Inflasi", "Daya Beli", "Compounding", "Tujuan Keuangan"],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.OJK_SIKAPI,
        OFFICIAL_REFS.BPS_INFLASI,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "OJK Sikapi Uangmu • BPS IHK",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l11-hook",
            type: "callout",
            variant: "info",
            title: "Pertanyaan Pemantik",
            content:
              "Sepuluh tahun lalu, uang Rp 20.000 bisa membeli satu porsi makan lengkap dan minuman. Hari ini, angka Rp 20.000 tetap sama di dompet, tetapi barang yang bisa dibeli jauh lebih sedikit. Mengapa nilai uang terasa makin mengecil?",
          },
          {
            id: "l11-h1",
            type: "heading",
            level: 2,
            content: "1. Inflasi: Penggerus Daya Beli yang Tak Terlihat",
          },
          {
            id: "l11-p1",
            type: "paragraph",
            content:
              "**Inflasi** adalah kenaikan harga barang dan jasa secara umum dan terus-menerus dalam jangka waktu tertentu (diukur di Indonesia oleh Badan Pusat Statistik melalui Indeks Harga Konsumen / IHK). Inflasi tidak mengurangi angka nominal uang di rekening tabungan Anda, tetapi menurunkan **daya beli** (*purchasing power*) uang tersebut.",
          },
          {
            id: "l11-p2",
            type: "paragraph",
            content:
              "Apabila laju inflasi berada di kisaran 3% hingga 4% per tahun, sementara bunga tabungan biasa setelah pajak dan biaya administrasi lebih rendah daripada angka tersebut, nilai riil tabungan Anda perlahan menyusut. Di sinilah **investasi** berperan: menempatkan dana pada aset produktif agar nilainya berpotensi tumbuh melampaui inflasi dalam jangka panjang.",
          },
          {
            id: "l11-h2",
            type: "heading",
            level: 2,
            content: "2. Prinsip Compounding (Pertumbuhan Majemuk)",
          },
          {
            id: "l11-formula",
            type: "formula",
            title: "Formula Nilai Masa Depan (Compounding)",
            expression: "FV = PV x (1 + r)^n",
            explanation:
              "Imbal hasil yang tidak langsung ditarik akan ikut menghasilkan imbal hasil baru pada periode berikutnya (efek bola salju). Semakin panjang durasi waktu (n), semakin besar dampak pertumbuhan majemuknya.",
            sourceLabel: "Prinsip Time Value of Money • OJK Sikapi Uangmu",
            variables: [
              { symbol: "FV", meaning: "Future Value (Nilai aset di masa depan)" },
              { symbol: "PV", meaning: "Present Value (Modal awal yang diinvestasikan)" },
              { symbol: "r", meaning: "Tingkat imbal hasil rata-rata per periode (ilustratif)" },
              { symbol: "n", meaning: "Jumlah periode waktu (misalnya tahun)" },
            ],
          },
          {
            id: "l11-table",
            type: "table",
            hasHeader: true,
            caption:
              "Simulasi Edukatif: Perbandingan Modal Rp 10.000.000 selama 10 Tahun (Ilustrasi Matematis, Bukan Jaminan Return)",
            sourceLabel: "Simulasi Edukatif Compounding",
            headers: ["Skenario Imbal Hasil Rata-Rata", "Tahun ke-1", "Tahun ke-5", "Tahun ke-10"],
            rows: [
              ["Simpan Tunai (0% / tahun)", "Rp 10.000.000", "Rp 10.000.000", "Rp 10.000.000"],
              ["Skenario Konservatif (5% / tahun)", "Rp 10.500.000", "Rp 12.762.816", "Rp 16.288.946"],
              ["Skenario Moderat-Agresif (10% / tahun)", "Rp 11.000.000", "Rp 16.105.100", "Rp 25.937.425"],
            ],
          },
          {
            id: "l11-mvf",
            type: "myth_vs_fact",
            title: "Mitos vs Fakta Memulai Investasi",
            items: [
              {
                myth: "Menabung di bank tanpa bunga sudah cukup aman menjaga kekayaan 10-20 tahun ke depan.",
                fact: "Angka nominal uang memang utuh, tetapi daya belinya terus menurun setiap tahun apabila inflasi lebih tinggi daripada bunga bersih tabungan.",
                sourceLabel: "OJK & BPS",
              },
              {
                myth: "Investasi saham hanya untuk orang kaya dengan modal puluhan juta rupiah.",
                fact: "Di Bursa Efek Indonesia, pembelian minimal adalah 1 lot (100 lembar), sehingga banyak saham perusahaan besar dapat dimulai dari ratusan ribu rupiah.",
                sourceLabel: "Sekolah Pasar Modal BEI",
              },
            ],
          },
          {
            id: "l11-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Dampak Inflasi terhadap Daya Beli Uang",
            question:
              "Apa dampak utama inflasi terhadap uang tunai Rp 10.000.000 yang dibiarkan mengendap tanpa bunga selama 10 tahun?",
            options: [
              { key: "A", text: "Angka nominalnya dipotong oleh bank menjadi Rp 5.000.000" },
              { key: "B", text: "Angka nominalnya tetap Rp 10.000.000, tetapi daya belinya turun sehingga barang yang dapat dibeli makin sedikit" },
              { key: "C", text: "Daya belinya otomatis naik mengikuti harga pasar" },
              { key: "D", text: "Tidak ada dampak apa pun terhadap kemampuan belanja" },
            ],
            correctAnswer: "B",
            explanation:
              "Inflasi adalah kenaikan harga barang dan jasa secara umum sehingga menurunkan daya beli riil uang meski nominalnya terlihat tetap.",
          },
          {
            id: "l11-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Inflasi menurunkan daya beli uang dari waktu ke waktu. 2) Investasi bertujuan menumbuhkan aset produktif melampaui inflasi. 3) Efek compounding bekerja paling kuat ketika dimulai lebih awal dengan horizon waktu panjang.",
          },
        ],
      },
    },
    {
      slug: "dana-darurat-horizon-waktu-dan-profil-risiko",
      title: "Kesiapan Sebelum Mulai: Dana Darurat, Dana Dingin, Profil Risiko & Peta Instrumen",
      submoduleTitle: "Kesiapan Keuangan & Peta Instrumen",
      orderIndex: 2,
      estimatedDuration: 6,
      difficultyLevel: "BEGINNER",
      summary:
        "Memastikan fondasi keuangan aman sebelum membeli saham pertama (piramida keuangan OJK, dana darurat, dana dingin, profil risiko) serta mengenal posisi saham dibandingkan Deposito, Obligasi/SBN, dan Reksa Dana.",
      learningObjectives: [
        "Menyusun urutan piramida kesiapan keuangan sehat menurut literasi OJK sebelum masuk saham",
        "Membedakan profil risiko Konservatif, Moderat, dan Agresif beserta horizon waktunya",
        "Membandingkan tingkat risiko dan potensi imbal hasil Deposito, SBN/Obligasi, Reksa Dana, dan Saham",
      ],
      keywords: [
        "Dana Darurat",
        "Dana Dingin",
        "Profil Risiko",
        "Deposito",
        "Obligasi SBN",
        "Reksa Dana",
        "Risk Return Trade-off",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.OJK_SIKAPI,
        OFFICIAL_REFS.BEI_SPM,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "OJK Sikapi Uangmu • SPM BEI",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l12-hook",
            type: "callout",
            variant: "info",
            title: "Apakah Semua Uang Tabungan Boleh Dimasukkan ke Saham?",
            content:
              "Jawabannya: TIDAK. Sebelum memilih saham apa pun, seorang calon investor wajib memastikan keuangan dasarnya aman dan memahami di mana posisi saham di antara instrumen investasi resmi lainnya.",
          },
          {
            id: "l12-h1",
            type: "heading",
            level: 2,
            content: "1. Piramida Kesiapan Keuangan & Aturan Dana Dingin (OJK)",
          },
          {
            id: "l12-steps",
            type: "steps",
            title: "3 Lapisan Fondasi Sebelum Membeli Saham Pertama",
            steps: [
              {
                title: "Lapis 1: Arus Kas Sehat & Bebas Utang Konsumtif Berbunga Tinggi",
                description:
                  "Pastikan pengeluaran rutin lebih kecil dari pemasukan dan selesaikan dulu utang konsumtif berbunga tinggi (seperti pinjol/kartu kredit menunggak).",
              },
              {
                title: "Lapis 2: Dana Darurat & Proteksi Dasar",
                description:
                  "Sisihkan dana darurat sebesar 3 hingga 6 kali pengeluaran bulanan (lajang) atau 6 hingga 12 kali (berkeluarga) di instrumen likuid rendah risiko seperti tabungan terpisah atau reksa dana pasar uang.",
              },
              {
                title: "Lapis 3: Dana Dingin untuk Tujuan Jangka Panjang",
                description:
                  "Hanya gunakan dana dingin (uang yang tidak dipakai dalam 3 hingga 5 tahun ke depan) untuk berinvestasi di saham agar Anda tidak terpaksa menjual rugi saat harga berfluktuasi.",
              },
            ],
          },
          {
            id: "l12-h2",
            type: "heading",
            level: 2,
            content: "2. Peta Spektrum Instrumen Investasi Resmi (Risk vs Return)",
          },
          {
            id: "l12-p1",
            type: "paragraph",
            content:
              "Dalam ilmu keuangan berlaku prinsip **High Potential Return, High Risk**: tidak ada instrumen legal yang memberi imbal hasil tinggi tanpa risiko. Kenali posisi saham dibanding instrumen resmi lain di Indonesia:",
          },
          {
            id: "l12-table",
            type: "table",
            hasHeader: true,
            caption: "Perbandingan Spektrum Risiko, Horizon Waktu & Profil Risiko Instrumen Resmi RI",
            sourceLabel: "OJK Sikapi Uangmu & SPM BEI",
            headers: ["Instrumen", "Tingkat Risiko", "Horizon Ideal", "Kesesuaian Profil Risiko"],
            rows: [
              ["Tabungan / Deposito / RD Pasar Uang", "Rendah", "< 1 tahun (Dana Darurat)", "Konservatif - fokus menjaga nilai pokok & likuiditas."],
              ["Obligasi Negara (SBN Ritel) / RD Pendapatan Tetap", "Rendah - Menengah", "1 - 3 tahun", "Konservatif hingga Moderat - pendapatan kupon relatif stabil."],
              ["Reksa Dana Campuran / Indeks", "Menengah - Tinggi", "3 - 5 tahun", "Moderat - dikelola Manajer Investasi berizin OJK."],
              ["Saham Individual (BEI / IDX80)", "Tinggi (Fluktuatif)", "> 3 - 5 tahun", "Moderat-Agresif hingga Agresif - potensi pertumbuhan tertinggi dengan fluktuasi harian."],
            ],
          },
          {
            id: "l12-warn",
            type: "callout",
            variant: "warning",
            title: "Peringatan Risiko Utama",
            sourceLabel: "OJK Sikapi Uangmu",
            content:
              "Jangan pernah memakai uang kebutuhan bulan depan, dana biaya kuliah/menikah dalam hitungan bulan, atau uang pinjaman untuk membeli saham. Fluktuasi harga jangka pendek bisa menggerus modal tepat saat Anda membutuhkannya.",
          },
          {
            id: "l12-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Kesiapan Dana Dingin dan Peta Instrumen Investasi",
            question:
              "Budi memiliki dana Rp 15.000.000 yang wajib dipakai untuk biaya pendidikan 4 bulan lagi. Instrumen manakah yang paling sesuai dengan horizon waktu tersebut?",
            options: [
              { key: "A", text: "Seluruhnya dibelikan saham agar cepat berlipat ganda" },
              { key: "B", text: "Instrumen likuid berisiko rendah seperti tabungan terpisah, deposito pendek, atau reksa dana pasar uang" },
              { key: "C", text: "Dititipkan ke grup sinyal saham berjanji profit mingguan" },
              { key: "D", text: "Membeli satu saham bervolatilitas sangat tinggi" },
            ],
            correctAnswer: "B",
            explanation:
              "Horizon 4 bulan terlalu pendek untuk menghadapi fluktuasi harga saham. Dana kebutuhan mendesak atau jangka sangat pendek sebaiknya ditempatkan pada instrumen likuid berisiko rendah.",
          },
          {
            id: "l12-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Amankan arus kas dan dana darurat sebelum mulai membeli saham. 2) Saham berada di ujung spektrum risiko-imbal hasil tertinggi sehingga cocok untuk dana dingin berhorizon > 3-5 tahun. 3) Kenali profil risiko Anda (Konservatif, Moderat, Agresif) sebelum menyusun alokasi.",
          },
        ],
      },
    },
    {
      slug: "apa-itu-saham-pengenalan-fundamental-dan-sentimen",
      title: "Apa Itu Saham? Bukti Kepemilikan Bisnis, Hak & Risiko Utama",
      submoduleTitle: "Konsep Dasar Saham",
      orderIndex: 3,
      estimatedDuration: 6,
      difficultyLevel: "BEGINNER",
      summary:
        "Memahami saham secara sederhana dan akurat sebagai bukti penyertaan modal atas perusahaan terbuka (Tbk), hak suara dan hak laba pemegang saham, serta risiko kepemilikan bisnis.",
      learningObjectives: [
        "Menjelaskan definisi saham sebagai tanda bukti kepemilikan perusahaan terbuka (Tbk)",
        "Mengidentifikasi hak utama pemegang saham (hak suara RUPS dan hak atas pembagian laba)",
        "Mengidentifikasi risiko utama kepemilikan saham termasuk penurunan harga dan risiko likuidasi",
      ],
      keywords: ["Saham", "Emiten Tbk", "RUPS", "Kepemilikan Bisnis", "Risiko Saham"],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.UU_PASAR_MODAL,
        OFFICIAL_REFS.BEI_SPM,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "UU No. 8/1995 & UU P2SK • SPM BEI",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l13-hook",
            type: "callout",
            variant: "info",
            title: "Analogi Bisnis Sehari-hari",
            content:
              "Bayangkan sebuah jaringan kedai kopi sukses ingin membuka 50 cabang baru dan membutuhkan tambahan modal besar. Alih-alih berutang seluruhnya ke bank, pendirinya memecah kepemilikan perusahaan menjadi 1 juta bagian kecil dan menawarkannya kepada masyarakat. Setiap bagian kecil itulah yang disebut saham.",
          },
          {
            id: "l13-h1",
            type: "heading",
            level: 2,
            content: "1. Hakikat Saham: Membeli Bagian Bisnis, Bukan Sekadar Kode 4 Huruf",
          },
          {
            id: "l13-p1",
            type: "paragraph",
            content:
              "Berdasarkan **UU Pasar Modal**, **saham** (*stock/share*) adalah surat berharga yang menjadi bukti penyertaan modal atau kepemilikan seseorang/badan atas suatu perusahaan Perseroan Terbatas Terbuka (**Tbk**). Di Bursa Efek Indonesia, setiap perusahaan tercatat (*emiten*) diwakili kode unik 4 huruf, misalnya `BBCA`, `BBRI`, `TLKM`, atau `ICBP`.",
          },
          {
            id: "l13-p2",
            type: "paragraph",
            content:
              "Ketika Anda membeli saham sebuah bank atau produsen makanan Tbk, secara hukum Anda menjadi **salah satu pemilik (pemegang saham)** perusahaan tersebut sesuai porsi lembar saham yang Anda pegang.",
          },
          {
            id: "l13-h2",
            type: "heading",
            level: 2,
            content: "2. Hak Pemegang Saham vs Risiko Kepemilikan Bisnis",
          },
          {
            id: "l13-table",
            type: "table",
            hasHeader: true,
            caption: "Ringkasan Hak dan Risiko Utama Pemegang Saham Biasa di Indonesia",
            sourceLabel: "UU Pasar Modal & Sekolah Pasar Modal BEI",
            headers: ["Hak Pemegang Saham", "Risiko Pemegang Saham"],
            rows: [
              ["Hak atas bagian keuntungan perusahaan (Dividen) bila disetujui RUPS.", "Risiko penurunan harga pasar saham (Capital Loss) akibat kinerja atau kondisi pasar."],
              ["Potensi kenaikan nilai kepemilikan (Capital Gain) seiring pertumbuhan bisnis.", "Risiko perusahaan tidak membagikan dividen saat laba turun atau ditahan untuk ekspansi."],
              ["Hak hadir dan memberikan suara dalam Rapat Umum Pemegang Saham (RUPS).", "Risiko likuidasi/pailit: pemegang saham berada di urutan klaim terakhir setelah kreditur/pemberi utang."],
              ["Hak memperoleh informasi keterbukaan laporan keuangan secara berkala.", "Risiko suspensi (penghentian sementara perdagangan) atau delisting dari bursa."],
            ],
          },
          {
            id: "l13-mvf",
            type: "myth_vs_fact",
            title: "Mitos vs Fakta tentang Saham",
            items: [
              {
                myth: "Beli saham sama saja dengan judi tebak angka naik atau turun.",
                fact: "Judi bergantung pada peluang acak tanpa aset produktif. Saham adalah kepemilikan resmi atas perusahaan nyata yang memiliki produk, karyawan, aset, pendapatan, dan laporan keuangan yang diaudit.",
                sourceLabel: "SPM BEI",
              },
              {
                myth: "Perusahaan yang sudah menyandang status Tbk di BEI pasti selalu untung.",
                fact: "Status Tbk berarti perusahaan terbuka untuk dimiliki publik dan wajib transparan, bukan jaminan kebal rugi. Kinerja tiap bisnis tetap berbeda dan wajib dipelajari.",
                sourceLabel: "OJK & BEI",
              },
            ],
          },
          {
            id: "l13-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Hakikat Saham sebagai Bukti Kepemilikan Bisnis",
            question:
              "Manakah pernyataan yang PALING TEPAT menggambarkan status seseorang yang membeli saham perusahaan terbuka (Tbk) di Bursa Efek Indonesia?",
            options: [
              { key: "A", text: "Ia menjadi pemberi pinjaman yang berhak atas bunga tetap setiap bulan" },
              { key: "B", text: "Ia menjadi pemilik sebagian bisnis perusahaan lengkap dengan hak suara RUPS, peluang hasil, sekaligus risiko bisnisnya" },
              { key: "C", text: "Ia dijamin oleh pemerintah tidak akan pernah mengalami penurunan harga saham" },
              { key: "D", text: "Ia otomatis menjadi pegawai resmi perusahaan tersebut" },
            ],
            correctAnswer: "B",
            explanation:
              "Saham adalah bukti penyertaan modal/kepemilikan atas perusahaan Tbk. Pemilik saham memperoleh hak suara RUPS dan potensi dividen/capital gain, sekaligus menanggung risiko fluktuasi harga dan kinerja bisnis.",
          },
          {
            id: "l13-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Saham adalah bukti kepemilikan nyata atas perusahaan terbuka (Tbk) berkode 4 huruf di BEI. 2) Sebagai pemilik, Anda memiliki hak suara RUPS, hak transparansi laporan keuangan, dan peluang hasil bisnis. 3) Risiko utama saham meliputi penurunan harga pasar, tidak adanya dividen, hingga risiko likuidasi.",
          },
        ],
      },
    },
    {
      slug: "capital-gain-capital-loss-dan-dividen-tunai",
      title: "Cara Saham Menghasilkan Untung & Rugi: Capital Gain, Capital Loss & Dividen",
      submoduleTitle: "Imbal Hasil & Risiko Saham",
      orderIndex: 4,
      estimatedDuration: 6,
      difficultyLevel: "BEGINNER",
      summary:
        "Menjawab pertanyaan paling mendasar pemula: dari mana persisnya keuntungan saham berasal (Capital Gain & Dividen Tunai), bagaimana kerugian terjadi (Capital Loss), serta ketentuan pajak dividen secara ringkas.",
      learningObjectives: [
        "Menghitung Capital Gain dan Capital Loss dari selisih harga jual dan harga beli",
        "Menjelaskan konsep Dividen Tunai sebagai pembagian laba perusahaan sesuai keputusan RUPS",
        "Menghitung ilustrasi total imbal hasil gabungan dari Capital Gain dan Dividen",
      ],
      keywords: ["Capital Gain", "Capital Loss", "Dividen Tunai", "RUPS", "DPS"],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.BEI_SPM,
        OFFICIAL_REFS.KSEI_AKSES,
        OFFICIAL_REFS.DJP_PAJAK_SAHAM,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "SPM BEI • KSEI • UU HPP Pajak Dividen",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l14-hook",
            type: "callout",
            variant: "info",
            title: "Analogi Ruko Sewaan",
            content:
              "Bayangkan Anda membeli sebuah ruko seharga Rp 500 juta. Anda bisa memperoleh keuntungan dari dua jalur: (1) beberapa tahun kemudian harga jual rukonya naik menjadi Rp 650 juta, dan (2) setiap tahun Anda menerima uang sewa rutin. Di saham, dua jalur tersebut adalah Capital Gain dan Dividen.",
          },
          {
            id: "l14-h1",
            type: "heading",
            level: 2,
            content: "1. Dua Sumber Keuntungan & Satu Risiko Harga",
          },
          {
            id: "l14-formula",
            type: "formula",
            title: "Formula Capital Gain / Loss & Dividen Tunai",
            expression:
              "Capital Gain/Loss = (Harga Jual - Harga Beli) x Jumlah Lembar\nTotal Dividen Diterima = DPS x Jumlah Lembar Saham",
            explanation:
              "Jika Harga Jual > Harga Beli terjadi Capital Gain (untung selisih harga); jika Harga Jual < Harga Beli terjadi Capital Loss (rugi selisih harga). Dividen dibagikan hanya bila perusahaan mencetak laba dan disetujui dalam RUPS.",
            sourceLabel: "Sekolah Pasar Modal BEI",
            variables: [
              { symbol: "DPS", meaning: "Dividend Per Share (Dividen tunai per 1 lembar saham)" },
              { symbol: "RUPS", meaning: "Rapat Umum Pemegang Saham yang memutuskan pembagian laba" },
            ],
          },
          {
            id: "l14-h2",
            type: "heading",
            level: 2,
            content: "2. Simulasi Edukatif Perhitungan Untung & Rugi",
          },
          {
            id: "l14-table",
            type: "table",
            hasHeader: true,
            caption:
              "Simulasi Edukatif: Menghitung Capital Gain, Capital Loss, dan Dividen pada 1.000 Lembar Saham",
            sourceLabel: "Simulasi Edukatif • SPM BEI",
            headers: ["Skenario", "Harga Beli", "Harga Jual / DPS", "Hasil Bersih (Belum Termasuk Fee)"],
            rows: [
              ["Capital Gain", "Rp 4.000 / lbr", "Jual Rp 4.500 / lbr", "1.000 x (4.500 - 4.000) = +Rp 500.000"],
              ["Capital Loss", "Rp 4.000 / lbr", "Jual Rp 3.700 / lbr", "1.000 x (3.700 - 4.000) = -Rp 300.000"],
              ["Dividen Tunai", "Pegang 1.000 lbr", "RUPS tetapkan DPS Rp 200", "1.000 x Rp 200 = +Rp 200.000 masuk ke RDN"],
            ],
          },
          {
            id: "l14-p1",
            type: "paragraph",
            content:
              "Berdasarkan ketentuan perpajakan terbaru (**UU No. 7/2021 tentang HPP**), dividen dari perusahaan dalam negeri yang diterima wajib pajak orang pribadi dapat dikecualikan dari Pajak Penghasilan apabila diinvestasikan kembali di Indonesia sesuai aturan DJP. Jadwal detail pembagian dividen (*Cum Date* hingga *Payment Date*) akan Anda pelajari pada Modul 2.",
          },
          {
            id: "l14-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Perhitungan Capital Gain dan Dividen Tunai",
            question:
              "Anda membeli 500 lembar saham Emiten A di harga Rp 2.000/lembar. Selama memegang saham tersebut, Anda menerima dividen Rp 100/lembar, lalu menjualnya di harga Rp 2.200/lembar (abaikan biaya broker). Berapa total keuntungan gabungan Anda?",
            options: [
              { key: "A", text: "Rp 50.000" },
              { key: "B", text: "Rp 100.000" },
              { key: "C", text: "Rp 150.000 (Rp 100.000 Capital Gain + Rp 50.000 Dividen)" },
              { key: "D", text: "Rp 300.000" },
            ],
            correctAnswer: "C",
            explanation:
              "Capital Gain = 500 x (Rp 2.200 - Rp 2.000) = Rp 100.000. Dividen = 500 x Rp 100 = Rp 50.000. Total keuntungan gabungan = Rp 150.000.",
          },
          {
            id: "l14-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Keuntungan saham datang dari Capital Gain (selisih harga jual lebih tinggi dari beli) dan Dividen Tunai (bagian laba dari keputusan RUPS). 2) Jika harga jual lebih rendah dari beli, terjadi Capital Loss. 3) Selanjutnya di Modul 2, Anda akan mempelajari siapa pengawas bursa agar investasi Anda aman dan legal.",
          },
          {
            id: "l14-mission",
            type: "practice_mission",
            title: "Misi Praktik Modul 1: Kenali Bisnis Nyata di Balik Kode Saham IDX80",
            objective:
              "Ubah cara pandang Anda dari sekadar melihat angka menjadi melihat perusahaan nyata yang produknya ada di sekitar kita melalui Dashboard IDX80.",
            checklist: [
              "Buka halaman Dashboard IDX80 di Investpedia.",
              "Temukan minimal 3 perusahaan yang produk atau layanannya pernah Anda gunakan (misal bank, telekomunikasi, atau makanan/minuman).",
              "Amati kode 4 huruf masing-masing perusahaan tersebut dan catat di Catatan Belajar.",
            ],
            targetTab: "dashboard",
            ctaLabel: "Buka Dashboard IDX80",
          },
        ],
      },
    },
  ],
  quizzes: [
    {
      questionText:
        "Mengapa menyimpan seluruh dana jangka panjang dalam bentuk uang tunai tanpa bunga berisiko secara finansial?",
      optionA: "Karena angka nominal uang tunai dipotong otomatis oleh BEI setiap tahun",
      optionB: "Karena inflasi menurunkan daya beli uang dari tahun ke tahun meskipun angka nominalnya tetap",
      optionC: "Karena uang tunai tidak diakui sebagai alat pembayaran",
      optionD: "Karena undang-undang melarang tabungan di bank lebih dari 1 tahun",
      correctKey: "B",
      explanationText:
        "Inflasi adalah kenaikan harga barang dan jasa secara umum dari waktu ke waktu. Meski angka nominal uang tetap, jumlah barang yang bisa dibeli semakin berkurang.",
      indicatorConcept: "Dampak Inflasi terhadap Daya Beli Uang",
    },
    {
      questionText:
        "Menurut piramida kesiapan keuangan literasi OJK, langkah prioritas yang wajib disiapkan SEBELUM menempatkan uang di saham adalah...",
      optionA: "Mengambil pinjaman berbunga agar modal awal besar",
      optionB: "Memastikan arus kas sehat, bebas utang konsumtif berbunga tinggi, dan memiliki dana darurat terpisah",
      optionC: "Langsung memasukkan seluruh uang biaya makan bulan ini ke satu saham",
      optionD: "Membuka 5 rekening sekuritas sekaligus tanpa dana darurat",
      correctKey: "B",
      explanationText:
        "OJK menekankan arus kas sehat dan dana darurat sebagai lapisan dasar sebelum menggunakan dana dingin pada instrumen berfluktuasi seperti saham.",
      indicatorConcept: "Piramida Kesiapan Keuangan dan Dana Dingin OJK",
    },
    {
      questionText:
        "Dalam peta spektrum risiko-imbal hasil instrumen resmi di Indonesia, mengapa saham individual paling cocok untuk horizon waktu di atas 3 hingga 5 tahun?",
      optionA: "Karena saham tidak boleh dijual sebelum 3 tahun oleh bursa",
      optionB: "Karena saham memiliki fluktuasi harga jangka pendek yang tinggi namun potensi pertumbuhan jangka panjang terbesar dibanding deposito atau pasar uang",
      optionC: "Karena saham selalu memberi bunga tetap bulanan seperti deposito",
      optionD: "Karena saham tidak memiliki risiko penurunan nilai sama sekali",
      correctKey: "B",
      explanationText:
        "Saham berada di tingkat risiko dan potensi imbal hasil tertinggi. Horizon menengah-panjang memberi ruang bagi kinerja bisnis bertumbuh dan meredam fluktuasi jangka pendek.",
      indicatorConcept: "Peta Spektrum Instrumen Investasi (Risk-Return Trade-off)",
    },
    {
      questionText:
        "Manakah pernyataan yang paling akurat tentang hakikat saham perusahaan terbuka (Tbk)?",
      optionA: "Saham adalah bukti pinjaman uang dengan jaminan pengembalian pokok tetap",
      optionB: "Saham adalah bukti penyertaan modal dan kepemilikan sebagian bisnis perusahaan beserta hak suara RUPS dan risikonya",
      optionC: "Status Tbk menjamin harga saham tidak mungkin turun",
      optionD: "Pemegang saham ritel tidak berhak atas dividen tunai",
      correctKey: "B",
      explanationText:
        "Sesuai UU Pasar Modal dan SPM BEI, saham adalah bukti kepemilikan perusahaan Tbk lengkap dengan hak suara RUPS, peluang dividen/capital gain, serta risiko bisnis dan fluktuasi harga.",
      indicatorConcept: "Hakikat Saham sebagai Bukti Kepemilikan Bisnis",
    },
    {
      questionText:
        "Investor membeli 500 lembar saham di Rp 2.000/lembar lalu menjualnya di Rp 2.300/lembar (abaikan biaya transaksi). Berapa Capital Gain yang diperoleh?",
      optionA: "Rp 300",
      optionB: "Rp 15.000",
      optionC: "Rp 150.000",
      optionD: "Rp 300.000",
      correctKey: "C",
      explanationText:
        "Capital Gain = 500 lembar x (Rp 2.300 - Rp 2.000) = 500 x Rp 300 = Rp 150.000.",
      indicatorConcept: "Perhitungan Capital Gain, Capital Loss, dan Dividen",
    },
  ],
};
