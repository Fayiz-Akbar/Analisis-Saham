import { LEVEL1_MODULE_1 } from "./level1Module1.js";
import { LEVEL1_MODULE_2 } from "./level1Module2.js";
import { LEVEL1_MODULE_3 } from "./level1Module3.js";
import { LEVEL1_MODULE_4 } from "./level1Module4.js";

export const CURATED_LEVEL1_VERSION = "2.1";

export const LEVEL1_BEGINNER_COURSE = {
  slug: "investasi-saham-pemula",
  title: "Investasi Saham Pemula",
  learningLevel: "BEGINNER",
  orderIndex: 1,
  description:
    "Kurikulum terstruktur dari nol (4 modul, 16 micro-lessons) berbasis regulasi OJK, BEI, KSEI, KPEI, dan literatur keuangan kanonikal: kesiapan keuangan & mengenal saham, ekosistem legal & aksi korporasi, mekanisme transaksi BEI & Virtual Trading, hingga anatomi portofolio, psikologi pemula, dan pengenalan Analisis Fundamental vs Sentimen.",
  learningObjectives: [
    "Memahami dampak inflasi, kesiapan dana darurat & peta instrumen (Deposito, SBN, Reksa Dana vs Saham), hakikat saham, serta Capital Gain dan Dividen",
    "Memahami ekosistem legal pasar modal Indonesia (OJK, BEI, KPEI, KSEI, SIPF), identitas SID/SRE/RDN, anti-investasi bodong, indeks IDX80, dan aksi korporasi",
    "Menguasai aturan perdagangan BEI (1 lot = 100 lembar, orderbook, fraksi harga, ARA/ARB, T+2, pajak 0,1%) dan latihan aman di Virtual Trading",
    "Menerapkan anatomi portofolio dasar (Weighted Average Buy Price, Unrealized/Realized P/L), pengendalian emosi (FOMO/Loss Aversion), serta pengenalan Analisis Fundamental vs Sentimen",
  ],
  tags: [
    "Pasar Modal",
    "OJK",
    "BEI",
    "Satuan Lot",
    "Virtual Trading",
    "Sentimen Pasar",
    "Portofolio Dasar",
    "Pemula",
  ],
};

export const LEVEL1_BEGINNER_MODULES = [
  LEVEL1_MODULE_1,
  LEVEL1_MODULE_2,
  LEVEL1_MODULE_3,
  LEVEL1_MODULE_4,
];
