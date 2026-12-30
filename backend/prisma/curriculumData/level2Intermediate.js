import { LEVEL2_MODULE_5 } from "./level2Module5.js";
import { LEVEL2_MODULE_6 } from "./level2Module6.js";
import { LEVEL2_MODULE_7 } from "./level2Module7.js";
import { LEVEL2_MODULE_8 } from "./level2Module8.js";

/**
 * Kurikulum Terkurasi Level 2: Investasi Saham Menengah (INTERMEDIATE)
 * Versi Kurikulum: 2.1 (4 Modul, 16 Micro-Lessons, 20 Soal Kuis Evaluasi)
 * Urutan Pedagogis Tervalidasi:
 *   M5 Laporan Keuangan PSAK (Bahan Baku) -> M6 Profitabilitas, Growth & DuPont (Kualitas)
 *   -> M7 Solvabilitas DER, Valuasi PER/PBV & Screening (Keamanan & Harga)
 *   -> M8 Economic Moat, Sentimen Menengah & Alokasi Portofolio (Kualitatif & Jembatan Level 3)
 * Sumber Acuan: POJK 14/2022, POJK 31/2015, IAI PSAK 201 & 207, BEI IDX-IC, CFA Institute, Damodaran, Lynch, Dorsey, Loughran-McDonald.
 */
export const CURATED_LEVEL2_VERSION = "2.1";

export const LEVEL2_INTERMEDIATE_COURSE = {
  slug: "investasi-saham-menengah",
  title: "Investasi Saham Menengah",
  learningLevel: "INTERMEDIATE",
  orderIndex: 2,
  description:
    "Analisis fundamental dan sentimen pasar tingkat menengah yang sistematis: membedah 3 pilar Laporan Keuangan PSAK (Laba Rugi, Neraca, Arus Kas), mengevaluasi kualitas profitabilitas & pertumbuhan (ROE, ROA, Margin, CAGR, DuPont), mengaudit solvabilitas & valuasi (DER, PER, PBV-ROE, Stock Screening), serta memadukan Economic Moat, Sentimen Berita Menengah, dan alokasi sektor portofolio.",
  learningObjectives: [
    "Membedah Laporan Laba Rugi, Neraca, dan Laporan Arus Kas emiten BEI sesuai PSAK 201 & 207 (termasuk TTM, EPS, BVPS, dan FCF)",
    "Mengukur efisiensi modal, margin, pertumbuhan majemuk (CAGR), dan kualitas ROE menggunakan Dekomposisi DuPont",
    "Mengaudit keamanan utang (DER & pengecualian bank) serta menilai kewajaran harga lewat PER, Matriks PBV-ROE, dan Stock Screening",
    "Memadukan Economic Moat, Analisis Sentimen Berita & Market Breadth, serta pengendalian risiko konsentrasi sektor portofolio",
  ],
  tags: [
    "Menengah",
    "Laporan Keuangan PSAK",
    "Analisis Fundamental",
    "ROE",
    "DuPont",
    "DER",
    "PER",
    "PBV",
    "Stock Screening",
    "Economic Moat",
    "Sentimen Berita",
    "Alokasi Portofolio",
  ],
};

export const LEVEL2_INTERMEDIATE_MODULES = [
  LEVEL2_MODULE_5,
  LEVEL2_MODULE_6,
  LEVEL2_MODULE_7,
  LEVEL2_MODULE_8,
];
