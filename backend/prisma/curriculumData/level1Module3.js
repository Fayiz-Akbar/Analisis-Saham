import {
  OFFICIAL_REFS,
  REVIEWED_BY_LABEL,
  VERIFIED_AT_DATE,
  cleanOfficialRefs,
} from "./level1References.js";

/**
 * LEVEL 1 (PEMULA) - MODUL 3 (Urutan 3 - Cara Kerja Transaksi & Latihan Praktik):
 * Mekanisme Perdagangan BEI & Latihan Virtual Trading (4 Micro-Lessons + 5 Kuis Bloom C1-C2)
 * Mempertahankan slug eksisting: "mengenal-saham-bei-dan-satuan-lot"
 */
export const LEVEL1_MODULE_3 = {
  slug: "mengenal-saham-bei-dan-satuan-lot",
  title: "Mekanisme Perdagangan BEI & Latihan Virtual Trading",
  submoduleTitle: "Mekanisme Transaksi BEI",
  level: "BEGINNER",
  orderIndex: 3,
  estimatedMinutes: 25,
  isPublished: true,
  summary:
    "Setelah memahami legalitas dan peta bursa, kini kuasai cara transaksi riil di BEI: satuan 1 lot = 100 lembar, membaca orderbook (Bid/Ask) & 5 kelompok fraksi harga, batas ARA/ARB, penyelesaian T+2, pajak 0,1%, Notasi Khusus, hingga latihan aman di Virtual Trading.",
  learningObjectives: [
    "Menghitung kebutuhan modal transaksi saham berdasarkan satuan 1 lot = 100 lembar",
    "Membaca papan orderbook (Bid dan Offer/Ask) serta 5 kelompok fraksi harga (tick size) BEI",
    "Menjelaskan mekanisme Auto Rejection (ARA/ARB), penyelesaian T+2, pajak penjualan 0,1%, serta Papan & Notasi Khusus BEI",
    "Mempraktikkan order BUY/SELL berbasis lot penuh dan aturan no short selling pada Virtual Trading Simulator",
  ],
  keywords: [
    "Satuan Lot",
    "BEI II-A",
    "Orderbook",
    "Bid Ask",
    "Fraksi Harga",
    "Tick Size",
    "ARA ARB",
    "Settlement T+2",
    "PPh Final 0.1%",
    "Notasi Khusus",
    "Virtual Trading",
  ],
  references: cleanOfficialRefs([
    OFFICIAL_REFS.BEI_PERATURAN_IIA,
    OFFICIAL_REFS.BEI_PAPAN_NOTASI,
    OFFICIAL_REFS.KPEI_SETTLEMENT,
    OFFICIAL_REFS.DJP_PAJAK_SAHAM,
    OFFICIAL_REFS.CFA_PORTFOLIO_BASICS,
  ]),
  lessons: [
    {
      slug: "satuan-lot-100-lembar-dan-kalkulasi-modal-transaksi",
      title: "Satuan Perdagangan Lot (1 Lot = 100 Lembar) & Kalkulasi Modal",
      submoduleTitle: "Aturan Lot BEI",
      orderIndex: 1,
      estimatedDuration: 5,
      difficultyLevel: "BEGINNER",
      summary:
        "Aturan resmi satuan perdagangan 1 lot = 100 lembar di Pasar Reguler BEI beserta simulasi perhitungan kebutuhan dana pembelian saham secara presisi.",
      learningObjectives: [
        "Menjelaskan ketentuan resmi 1 lot = 100 lembar saham di Pasar Reguler BEI",
        "Menghitung total dana yang dibutuhkan untuk membeli sejumlah lot pada harga tertentu",
        "Menentukan jumlah lot maksimum yang dapat dibeli dari anggaran dana tertentu (pembulatan ke bawah)",
      ],
      keywords: ["Satuan Lot", "100 Lembar", "Pasar Reguler", "Kalkulasi Modal"],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.BEI_PERATURAN_IIA,
        OFFICIAL_REFS.BEI_SPM,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Peraturan BEI No. II-A",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l31-hook",
            type: "callout",
            variant: "info",
            title: "Situasi Nyata Saat Pertama Kali Mencoba Membeli Saham",
            content:
              "Harga saham emiten A tertera Rp 4.800 di layar. Anda mengira cukup menyiapkan uang Rp 5.000 untuk membelinya, tetapi sistem menolak order tersebut. Mengapa uang Rp 5.000 tidak cukup membeli saham berharga Rp 4.800?",
          },
          {
            id: "l31-h1",
            type: "heading",
            level: 2,
            content: "1. Mengapa Ada Satuan Lot di Bursa Efek Indonesia?",
          },
          {
            id: "l31-p1",
            type: "paragraph",
            content:
              "Harga saham yang tampil di layar bursa dan di Investpedia adalah **harga per 1 lembar saham**. Namun berdasarkan **Peraturan BEI Nomor II-A**, transaksi di Pasar Reguler dilakukan dalam paket standar bernama **Lot**, di mana **1 Lot = 100 lembar saham** (berlaku sejak 6 Januari 2014 agar makin terjangkau investor ritel).",
          },
          {
            id: "l31-formula",
            type: "formula",
            title: "Formula Nilai Transaksi & Kapasitas Beli Lot",
            expression:
              "Nilai Transaksi = Jumlah Lot x 100 x Harga per Lembar\nMaksimum Lot = floor(Dana Tersedia / (Harga per Lembar x 100))",
            explanation:
              "Di Pasar Reguler BEI, pembelian wajib kelipatan bilangan bulat (1, 2, 3 lot, dst.). Pembelian pecahan seperti 0,5 lot atau 1,4 lot tidak tersedia di pasar reguler.",
            sourceLabel: "Peraturan BEI No. II-A",
            variables: [
              { symbol: "1 Lot", meaning: "100 lembar saham" },
              { symbol: "floor(...)", meaning: "Pembulatan ke bawah ke bilangan bulat terdekat" },
            ],
          },
          {
            id: "l31-h2",
            type: "heading",
            level: 2,
            content: "2. Simulasi Edukatif Perhitungan Modal Pembelian",
          },
          {
            id: "l31-table",
            type: "table",
            hasHeader: true,
            caption:
              "Simulasi Edukatif: Perhitungan Modal Pembelian Saham Berdasarkan Satuan Lot (Belum Termasuk Fee Sekuritas)",
            sourceLabel: "Simulasi Edukatif • Peraturan BEI No. II-A",
            headers: [
              "Contoh Emiten (Ilustratif)",
              "Harga per Lembar",
              "Harga 1 Lot (100 Lembar)",
              "Jumlah Beli",
              "Total Modal Dibutuhkan",
            ],
            rows: [
              ["Emiten Konsumer X", "Rp 1.500", "Rp 150.000", "3 Lot (300 lbr)", "Rp 450.000"],
              ["Emiten Perbankan Y", "Rp 4.800", "Rp 480.000", "2 Lot (200 lbr)", "Rp 960.000"],
              ["Emiten Perbankan Z", "Rp 9.200", "Rp 920.000", "1 Lot (100 lbr)", "Rp 920.000"],
            ],
          },
          {
            id: "l31-p2",
            type: "paragraph",
            content:
              "Perhatikan contoh ketiga: apabila Anda memiliki dana Rp 1.500.000 dan ingin membeli saham seharga Rp 9.200/lembar (Rp 920.000/lot), maka jumlah maksimal yang bisa dibeli adalah `floor(1.500.000 / 920.000) = 1 lot`. Sisa dana sebesar Rp 580.000 tetap tersimpan aman sebagai saldo kas di RDN Anda.",
          },
          {
            id: "l31-mvf",
            type: "myth_vs_fact",
            title: "Mitos vs Fakta Satuan Lot & Harga Saham",
            items: [
              {
                myth: "Saham berharga Rp 500 per lembar pasti lebih murah daripada saham berharga Rp 9.000 per lembar.",
                fact: "Harga nominal per lembar hanya menentukan ukuran modal per lot, BUKAN murah-mahalnya valuasi bisnis. Penilaian mahal/murah diukur dari rasio valuasi (PER/PBV) terhadap laba dan ekuitas perusahaan.",
                sourceLabel: "SPM BEI & Valuasi Fundamental",
              },
            ],
          },
          {
            id: "l31-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Kalkulasi Modal Pembelian Saham Berbasis Lot",
            question:
              "Anda memiliki saldo Rp 1.000.000 dan ingin membeli saham TLKM pada harga ilustratif Rp 3.150 per lembar (abaikan biaya broker). Berapa lot maksimal yang dapat dibeli dan berapa sisa kasnya?",
            options: [
              { key: "A", text: "2 lot, sisa kas Rp 370.000" },
              { key: "B", text: "3 lot, sisa kas Rp 55.000" },
              { key: "C", text: "3,17 lot, sisa kas Rp 0" },
              { key: "D", text: "4 lot, sisa kas Rp 0" },
            ],
            correctAnswer: "B",
            explanation:
              "Harga 1 lot = 100 x Rp 3.150 = Rp 315.000. Dengan Rp 1.000.000, lot maksimal = floor(1.000.000 / 315.000) = 3 lot (total Rp 945.000). Sisa kas = Rp 1.000.000 - Rp 945.000 = Rp 55.000.",
          },
          {
            id: "l31-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Di Pasar Reguler BEI, 1 lot = 100 lembar saham. 2) Modal minimal 1 transaksi = 100 x harga per lembar (ditambah fee sekuritas saat transaksi riil). 3) Sisa dana yang belum mencukupi 1 lot penuh tetap tersimpan sebagai kas.",
          },
        ],
      },
    },
    {
      slug: "membaca-orderbook-bid-ask-fraksi-harga-dan-jam-bursa",
      title: "Membaca Orderbook (Bid/Ask), Fraksi Harga (Tick Size) & Jam Bursa BEI",
      submoduleTitle: "Struktur Order Pasar",
      orderIndex: 2,
      estimatedDuration: 7,
      difficultyLevel: "BEGINNER",
      summary:
        "Memahami pertemuan pembeli (Bid) dan penjual (Offer/Ask) di papan orderbook, 5 kelompok fraksi harga resmi BEI, prioritas eksekusi harga-waktu, dan sesi jam perdagangan.",
      learningObjectives: [
        "Membedakan kolom Bid (antrean beli) dan Offer/Ask (antrean jual) beserta konsep spread",
        "Menerapkan 5 kelompok fraksi harga (tick size) resmi BEI saat memasang harga order",
        "Menjelaskan prinsip Price-Time Priority dan pembagian sesi perdagangan Pasar Reguler BEI",
      ],
      keywords: [
        "Orderbook",
        "Bid",
        "Offer",
        "Ask",
        "Spread",
        "Fraksi Harga",
        "Tick Size",
        "Jam Bursa",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.BEI_PERATURAN_IIA,
        OFFICIAL_REFS.CFA_PORTFOLIO_BASICS,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "Peraturan BEI No. II-A",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l32-hook",
            type: "callout",
            variant: "info",
            title: "Mengapa Order Beli Kadang Langsung Tereksekusi, Kadang Menunggu?",
            content:
              "Sistem bursa bekerja seperti papan lelang terbuka dua arah bernama Orderbook. Harga saham bergerak setiap detik karena pertemuan antara antrean pembeli dan antrean penjual.",
          },
          {
            id: "l32-h1",
            type: "heading",
            level: 2,
            content: "1. Memahami Bid, Offer (Ask), dan Spread",
          },
          {
            id: "l32-list",
            type: "list",
            ordered: false,
            items: [
              "**Bid (Antrean Beli)**: Daftar harga yang ditawarkan oleh para pembeli. Tawaran harga tertinggi berada di baris teratas (**Best Bid**).",
              "**Offer / Ask (Antrean Jual)**: Daftar harga yang diminta oleh para penjual. Penawaran harga terendah berada di baris teratas (**Best Offer**).",
              "**Match (Transaksi Terjadi)**: Order langsung tereksekusi jika pembeli bersedia membeli di **Best Offer**, atau penjual bersedia melepas di **Best Bid**.",
              "**Spread**: Selisih antara Best Offer dan Best Bid. Saham likuid (seperti IDX80) umumnya punya spread tipis (1 tick), sedangkan saham sepi transaksi punya spread lebar.",
            ],
          },
          {
            id: "l32-h2",
            type: "heading",
            level: 2,
            content: "2. Lima Kelompok Fraksi Harga (Tick Size) Resmi BEI",
          },
          {
            id: "l32-p1",
            type: "paragraph",
            content:
              "Di BEI, harga order tidak boleh dimasukkan dengan angka sembarangan (misal Rp 5.003). Kenaikan atau penurunan harga wajib mengikuti kelipatan **Fraksi Harga** (*Tick Size*) sesuai rentang harganya:",
          },
          {
            id: "l32-table",
            type: "table",
            hasHeader: true,
            caption: "Kelompok Fraksi Harga (Tick Size) Pasar Reguler Bursa Efek Indonesia",
            sourceLabel: "Peraturan BEI No. II-A",
            headers: ["Rentang Harga Saham", "Fraksi Harga (1 Tick)", "Contoh Harga Valid"],
            rows: [
              ["< Rp 200", "Rp 1", "Rp 145, Rp 146, Rp 147"],
              ["Rp 200 sampai < Rp 500", "Rp 2", "Rp 320, Rp 322, Rp 324"],
              ["Rp 500 sampai < Rp 2.000", "Rp 5", "Rp 1.250, Rp 1.255, Rp 1.260"],
              ["Rp 2.000 sampai < Rp 5.000", "Rp 10", "Rp 4.500, Rp 4.510, Rp 4.520"],
              [">= Rp 5.000", "Rp 25", "Rp 8.850, Rp 8.875, Rp 8.900"],
            ],
          },
          {
            id: "l32-h3",
            type: "heading",
            level: 2,
            content: "3. Prioritas Eksekusi & Jam Perdagangan Bursa",
          },
          {
            id: "l32-p2",
            type: "paragraph",
            content:
              "Sistem perdagangan BEI (JATS) menerapkan **Price-Time Priority**: order dengan harga terbaik didahulukan; jika harganya sama, order yang masuk **lebih dulu waktunya** diproses lebih awal. Perdagangan Pasar Reguler berlangsung Senin hingga Jumat (kecuali hari libur bursa) dalam **Sesi I** (pagi hingga siang) dan **Sesi II** (siang hingga sore). Jadwal jam bursa terbaru selalu dapat diperiksa di `idx.co.id`.",
          },
          {
            id: "l32-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Kelompok Fraksi Harga (Tick Size) BEI",
            question:
              "Sebuah saham diperdagangkan di harga Rp 4.800 per lembar. Berdasarkan aturan fraksi harga BEI, manakah harga order beli yang VALID tepat satu tick di bawah Rp 4.800?",
            options: [
              { key: "A", text: "Rp 4.799" },
              { key: "B", text: "Rp 4.795" },
              { key: "C", text: "Rp 4.790" },
              { key: "D", text: "Rp 4.775" },
            ],
            correctAnswer: "C",
            explanation:
              "Untuk rentang harga Rp 2.000 sampai di bawah Rp 5.000, fraksi harga BEI adalah Rp 10. Jadi satu tick di bawah Rp 4.800 adalah Rp 4.790.",
          },
          {
            id: "l32-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Bid adalah antrean beli, Offer/Ask adalah antrean jual, dan transaksi terjadi saat harga bertemu (match). 2) Setiap order wajib mengikuti 5 kelompok fraksi harga BEI (Rp 1, Rp 2, Rp 5, Rp 10, Rp 25). 3) Antrean diproses berdasarkan Price-Time Priority.",
          },
        ],
      },
    },
    {
      slug: "ara-arb-settlement-t2-pajak-dan-notasi-khusus-bei",
      title: "ARA/ARB, Penyelesaian T+2, Biaya & Pajak, serta Papan & Notasi Khusus BEI",
      submoduleTitle: "Aturan Risiko & Kepatuhan Bursa",
      orderIndex: 3,
      estimatedDuration: 7,
      difficultyLevel: "BEGINNER",
      summary:
        "Memahami mekanisme rem darurat bursa (Auto Rejection Atas/Bawah), penyelesaian dana-saham T+2, komponen biaya transaksi riil dan PPh Final 0,1%, serta arti Papan Pencatatan dan Notasi Khusus BEI.",
      learningObjectives: [
        "Menjelaskan fungsi Auto Rejection Atas (ARA) dan Auto Rejection Bawah (ARB)",
        "Menjelaskan siklus penyelesaian dana dan efek T+2 oleh KPEI/KSEI serta pajak penjualan saham 0,1%",
        "Mengidentifikasi fungsi Papan Pencatatan dan Notasi Khusus BEI sebagai peringatan dini risiko emiten",
      ],
      keywords: [
        "ARA",
        "ARB",
        "Auto Rejection",
        "T+2",
        "PPh Final",
        "Fee Broker",
        "Papan Pencatatan",
        "Notasi Khusus",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.BEI_PERATURAN_IIA,
        OFFICIAL_REFS.KPEI_SETTLEMENT,
        OFFICIAL_REFS.DJP_PAJAK_SAHAM,
        OFFICIAL_REFS.BEI_PAPAN_NOTASI,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "BEI II-A • KPEI T+2 • DJP PP 14/1997",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l33-hook",
            type: "callout",
            variant: "info",
            title: "Mengapa Harga Saham Tidak Bisa Naik atau Turun Tanpa Batas dalam 1 Hari?",
            content:
              "Di bursa saham Indonesia, terdapat mekanisme pengaman otomatis bernama Auto Rejection untuk mencegah gejolak harga ekstrem akibat kepanikan maupun salah ketik harga order.",
          },
          {
            id: "l33-h1",
            type: "heading",
            level: 2,
            content: "1. Auto Rejection (ARA & ARB), Settlement T+2, dan Pajak 0,1%",
          },
          {
            id: "l33-list",
            type: "list",
            ordered: false,
            items: [
              "**Auto Rejection Atas (ARA) & Bawah (ARB)**: Batas persentase kenaikan dan penurunan maksimum harga saham dalam 1 hari bursa berdasarkan rentang harganya. Karena BEI dapat menyesuaikan persentase persis ARA/ARB sesuai kebijakan stabilitas pasar, selalu rujuk pengumuman terbaru di `idx.co.id`.",
              "**Penyelesaian T+2 (KPEI & KSEI)**: Saat menjual saham pada Senin (T+0), dana hasil penjualan secara resmi selesai kliring dan siap ditarik ke rekening bank pribadi 2 hari bursa kemudian (Rabu / T+2).",
              "**Biaya Transaksi & Pajak Resmi**: Pada transaksi riil di sekuritas terdapat biaya komisi broker (*brokerage fee*, bervariasi antar sekuritas, umumnya sekitar 0,15% beli dan 0,25% jual). Khusus transaksi **penjualan** saham di bursa, pemerintah memungut **PPh Final 0,1%** dari nilai bruto penjualan sesuai PP No. 14/1997 (dipotong otomatis oleh sekuritas).",
            ],
          },
          {
            id: "l33-h2",
            type: "heading",
            level: 2,
            content: "2. Papan Pencatatan & Notasi Khusus BEI (Sistem Peringatan Dini)",
          },
          {
            id: "l33-table",
            type: "table",
            hasHeader: true,
            caption: "Ringkasan Papan Pencatatan & Contoh Notasi Khusus BEI",
            sourceLabel: "PT Bursa Efek Indonesia (BEI)",
            headers: ["Kategori / Tanda", "Makna Utama bagi Investor"],
            rows: [
              ["Papan Utama (Main Board)", "Perusahaan berskala besar dengan rekam jejak operasional dan keuangan mapan (mayoritas konstituen IDX80)."],
              ["Papan Pengembangan & Akselerasi", "Perusahaan skala menengah/kecil yang sedang berkembang atau dalam fase pertumbuhan/pemulihan."],
              ["Papan Pemantauan Khusus (Notasi X)", "Emiten yang memenuhi kriteria pemantauan khusus BEI dengan mekanisme perdagangan khusus."],
              ["Contoh Notasi Khusus (E, L, M, B, S, dll.)", "Kode peringatan dini: misal E (ekuitas negatif), L (telat lapor keuangan), M (permohonan PKPU), B (permohonan pailit)."],
            ],
          },
          {
            id: "l33-warn",
            type: "callout",
            variant: "warning",
            title: "Kebiasaan Investor Disiplin",
            sourceLabel: "BEI Notasi Khusus",
            content:
              "Selalu periksa papan pencatatan dan keberadaan Notasi Khusus sebelum membeli saham apa pun. Memulai belajar dari emiten Papan Utama IDX80 membantu pemula menghindari risiko likuiditas tipis.",
          },
          {
            id: "l33-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "PPh Final Penjualan Saham dan Settlement T+2",
            question:
              "Manakah pernyataan yang BENAR mengenai pajak dan penyelesaian transaksi jual saham di Pasar Reguler BEI?",
            options: [
              { key: "A", text: "PPh Final 0,1% dipotong otomatis atas nilai bruto penjualan saham dan penyelesaian dana berlaku T+2 hari bursa" },
              { key: "B", text: "Pajak 0,1% hanya berlaku jika transaksi menghasilkan keuntungan" },
              { key: "C", text: "Dana hasil penjualan saham baru cair 30 hari kalender kemudian" },
              { key: "D", text: "Notasi Khusus pada kode saham adalah tanda rekomendasi beli dari BEI" },
            ],
            correctAnswer: "A",
            explanation:
              "Sesuai PP No. 14/1997, penjualan saham di bursa dikenai PPh Final 0,1% dari nilai bruto (baik saat untung maupun rugi) yang dipotong otomatis, dengan siklus penyelesaian T+2 hari bursa oleh KPEI/KSEI.",
          },
          {
            id: "l33-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) ARA/ARB membatasi fluktuasi harian demi perdagangan wajar. 2) Penyelesaian transaksi resmi berlaku T+2 hari bursa dan penjualan saham dikenai PPh Final 0,1% bruto. 3) Papan Pencatatan dan Notasi Khusus BEI berfungsi sebagai peringatan dini kondisi emiten.",
          },
        ],
      },
    },
    {
      slug: "simulasi-virtual-trading-paper-trading-lot-penuh",
      title: "Mengenal Simulasi Virtual Trading (Paper Trading): Latihan Aman Berbasis Lot",
      submoduleTitle: "Simulasi Transaksi Virtual",
      orderIndex: 4,
      estimatedDuration: 6,
      difficultyLevel: "BEGINNER",
      summary:
        "Mengapa investor pemula dianjurkan berlatih lewat Virtual Trading (paper trading) sebelum memakai uang riil, aturan order BUY/SELL lot penuh, aturan no short selling, serta batasan psikologis simulasi.",
      learningObjectives: [
        "Menjelaskan tujuan dan manfaat edukatif Virtual Trading sebelum terjun dengan uang nyata",
        "Memahami aturan eksekusi order BUY dan SELL berbasis lot penuh serta aturan no short selling di Investpedia",
        "Membedakan lingkungan transaksi Virtual Trading dari simulasi skenario historis/DCA",
      ],
      keywords: [
        "Virtual Trading",
        "Paper Trading",
        "Order BUY SELL",
        "No Short Selling",
        "Modal Virtual",
      ],
      references: cleanOfficialRefs([
        OFFICIAL_REFS.BEI_SPM,
        OFFICIAL_REFS.OJK_SIKAPI,
        OFFICIAL_REFS.CFA_PORTFOLIO_BASICS,
      ]),
      contentBlocks: {
        schemaVersion: 1,
        meta: {
          verifiedAt: VERIFIED_AT_DATE,
          reviewedBy: REVIEWED_BY_LABEL,
          regulatoryBasis: "SPM BEI • OJK • Standar Simulasi Investpedia",
          bloomLevel: "C1-C2",
          curriculumVersion: "2.1",
        },
        blocks: [
          {
            id: "l34-hook",
            type: "callout",
            variant: "info",
            title: "Analogi Flight Simulator bagi Calon Pilot",
            content:
              "Calon pilot selalu berlatih di flight simulator sebelum menerbangkan pesawat sungguhan. Di pasar modal, ruang latihan aman tanpa risiko kehilangan uang asli itu disebut Virtual Trading atau Paper Trading.",
          },
          {
            id: "l34-h1",
            type: "heading",
            level: 2,
            content: "1. Cara Kerja Virtual Trading di Investpedia",
          },
          {
            id: "l34-p1",
            type: "paragraph",
            content:
              "**Virtual Trading** di Investpedia membekali setiap akun baru dengan **modal virtual awal Rp 10.000.000** (tanpa dana nyata) agar Anda dapat mempraktikkan langsung aturan lot, eksekusi order beli/jual, dan pemantauan portofolio menggunakan harga pasar emiten IDX80.",
          },
          {
            id: "l34-steps",
            type: "steps",
            title: "4 Aturan Baku Eksekusi pada Virtual Trading Investpedia",
            steps: [
              {
                title: "Eksekusi Berbasis Satuan Lot Penuh (1 Lot = 100 Lembar)",
                description:
                  "Setiap order BUY maupun SELL wajib memasukkan bilangan bulat positif lot sesuai aturan Pasar Reguler BEI.",
              },
              {
                title: "Validasi Kecukupan Saldo Kas Virtual (Order BUY)",
                description:
                  "Sistem memeriksa kecukupan saldo kas virtual untuk nilai order (Lot x 100 x Harga Acuan). Jika tidak cukup, order ditolak tanpa mengubah saldo.",
              },
              {
                title: "Aturan No Short Selling (Order SELL)",
                description:
                  "Anda hanya dapat menjual saham yang benar-benar dimiliki di portofolio virtual dan tidak melebihi jumlah lot kepemilikan aktif.",
              },
              {
                title: "Terisolasi Penuh dari Simulasi Historis & DCA",
                description:
                  "Uji coba skenario pada DCA Simulator maupun Simulasi Historis bersifat analitik murni dan tidak mengubah saldo kas virtual utama Anda.",
              },
            ],
          },
          {
            id: "l34-mvf",
            type: "myth_vs_fact",
            title: "Mitos vs Fakta Virtual Trading",
            items: [
              {
                myth: "Jika untung besar di Virtual Trading, berarti pasti mudah untung dengan cara sama saat memakai uang asli.",
                fact: "Virtual Trading sangat baik untuk melatih mekanisme transaksi dan pencatatan. Namun pada uang riil, tekanan emosi saat harga turun jauh lebih kuat serta terdapat biaya broker, pajak, dan kedalaman antrean orderbook.",
                sourceLabel: "Behavioral Finance & OJK",
              },
            ],
          },
          {
            id: "l34-quiz",
            type: "interactive_quiz",
            questionType: "multiple_choice",
            indicatorConcept: "Aturan Eksekusi Virtual Trading (No Short Selling)",
            question:
              "Anda memiliki 2 lot saham BBCA di Virtual Trading Investpedia. Apa yang terjadi jika Anda mengirim order SELL sebanyak 3 lot BBCA?",
            options: [
              { key: "A", text: "Sistem otomatis meminjamkan 1 lot dari pengguna lain" },
              { key: "B", text: "Order ditolak karena melebihi jumlah kepemilikan aktif (aturan no short selling) dan saldo tidak berubah" },
              { key: "C", text: "Saldo kas virtual berubah menjadi minus" },
              { key: "D", text: "Sistem menjual 2 lot lalu menghapus akun" },
            ],
            correctAnswer: "B",
            explanation:
              "Sesuai aturan Virtual Trading Investpedia (KF-10 / BR-PTF-006), penjualan melebihi kepemilikan lot ditolak (no short selling) dan tidak mengubah saldo maupun riwayat.",
          },
          {
            id: "l34-summary",
            type: "callout",
            variant: "summary",
            title: "Intisari Materi",
            content:
              "1) Virtual Trading adalah ruang latihan berbasis modal virtual tanpa risiko uang nyata. 2) Order BUY memeriksa saldo kas, order SELL menerapkan aturan no short selling, dan seluruh transaksi memakai lot penuh. 3) Setelah mencoba order pertama, di Modul 4 Anda akan langsung belajar membaca angka Portofolio Virtual Anda!",
          },
          {
            id: "l34-mission",
            type: "practice_mission",
            title: "Misi Praktik Modul 3: Eksekusi Order Virtual Pertama Anda",
            objective:
              "Praktikkan langsung aturan 1 lot = 100 lembar dan mekanisme order BUY pada Virtual Trading Simulator Investpedia, lalu lanjutkan ke Modul 4 untuk membedah angka portofolionya.",
            checklist: [
              "Buka menu Simulasi Virtual Trading di Investpedia.",
              "Pilih 1 saham IDX80 yang harga per lot-nya sesuai dengan sebagian saldo kas virtual awal Anda.",
              "Eksekusi pembelian minimal 1 lot, lalu amati pengurangan saldo kas dan pencatatan kepemilikan (Holdings).",
            ],
            targetTab: "simulasi",
            ctaLabel: "Buka Virtual Trading",
          },
        ],
      },
    },
  ],
  quizzes: [
    {
      questionText:
        "Di Pasar Reguler Bursa Efek Indonesia (BEI), berapakah jumlah lembar saham dalam 1 satuan Lot?",
      optionA: "10 lembar saham",
      optionB: "50 lembar saham",
      optionC: "100 lembar saham",
      optionD: "500 lembar saham",
      correctKey: "C",
      explanationText:
        "Berdasarkan Peraturan BEI No. II-A, satuan perdagangan di Pasar Reguler BEI ditetapkan sebesar 1 Lot = 100 lembar saham.",
      indicatorConcept: "Konsep Satuan Lot Perdagangan BEI (1 Lot = 100 Lembar)",
    },
    {
      questionText:
        "Jika harga pasar saham BBRI adalah Rp 4.800 per lembar, berapakah total nilai transaksi pembelian sebanyak 5 Lot (sebelum biaya broker)?",
      optionA: "Rp 24.000",
      optionB: "Rp 240.000",
      optionC: "Rp 2.400.000",
      optionD: "Rp 4.800.000",
      correctKey: "C",
      explanationText:
        "5 Lot = 5 x 100 lembar = 500 lembar saham. Total nilai transaksi = 500 lembar x Rp 4.800 = Rp 2.400.000.",
      indicatorConcept: "Perhitungan Nilai Transaksi Pembelian Berbasis Lot",
    },
    {
      questionText:
        "Sebuah saham diperdagangkan pada harga Rp 8.850 per lembar. Berdasarkan 5 kelompok fraksi harga (tick size) BEI, berapakah kelipatan perubahan harga untuk 1 tick?",
      optionA: "Rp 5",
      optionB: "Rp 10",
      optionC: "Rp 25",
      optionD: "Rp 50",
      correctKey: "C",
      explanationText:
        "Sesuai Peraturan BEI No. II-A, untuk saham dengan harga Rp 5.000 atau lebih, fraksi harga (1 tick) adalah Rp 25.",
      indicatorConcept: "Kelompok Fraksi Harga (Tick Size) BEI",
    },
    {
      questionText:
        "Pada transaksi penjualan saham riil di Pasar Reguler BEI, ketentuan pajak resmi dan siklus penyelesaian dana (settlement) yang berlaku adalah...",
      optionA: "PPh Final 0,1% dari nilai bruto penjualan dan penyelesaian T+2 hari bursa",
      optionB: "Pajak 10% dari laba saja dan penyelesaian T+7 hari kalender",
      optionC: "Bebas pajak untuk seluruh transaksi jual dan cair seketika ke rekening pribadi",
      optionD: "PPh Final 0,1% hanya berlaku untuk saham di atas Rp 5.000",
      correctKey: "A",
      explanationText:
        "Sesuai PP No. 14/1997, penjualan saham di bursa dikenakan PPh Final 0,1% dari nilai bruto transaksi, dan KPEI/KSEI menyelenggarakan penyelesaian transaksi dalam 2 hari bursa (T+2).",
      indicatorConcept: "PPh Final 0,1% dan Siklus Penyelesaian T+2",
    },
    {
      questionText:
        "Dalam fitur Virtual Trading Investpedia, apa tujuan utama aturan 'no short selling' dan isolasi dari DCA Simulator?",
      optionA: "Agar pengguna hanya boleh membeli satu jenis saham saja",
      optionB: "Agar pengguna hanya menjual lot yang benar-benar dimiliki dan uji skenario DCA tidak merusak saldo maupun portofolio virtual utama",
      optionC: "Agar harga saham di Virtual Trading tidak pernah berubah",
      optionD: "Agar modal virtual dapat ditarik langsung ke rekening bank",
      correctKey: "B",
      explanationText:
        "Aturan no short selling memastikan validasi kepemilikan lot yang realistis bagi investor ritel, sedangkan isolasi saldo memastikan simulasi skenario (DCA/Historis) tidak mengganggu catatan portofolio virtual aktif.",
      indicatorConcept: "Aturan Eksekusi dan Isolasi Simulasi Virtual Trading",
    },
  ],
};
