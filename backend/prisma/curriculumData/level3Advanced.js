import { LEVEL3_MODULE_9 } from "./level3Module9.js";
import { LEVEL3_MODULE_10 } from "./level3Module10.js";
import { LEVEL3_MODULE_11 } from "./level3Module11.js";
import { LEVEL3_MODULE_12 } from "./level3Module12.js";

/**
 * Kurikulum Terkurasi Level 3: Investasi Saham Mahir (ADVANCED)
 * Versi Kurikulum: 2.1 (4 Modul, 16 Micro-Lessons, 20 Soal Kuis Evaluasi)
 * Urutan Pedagogis Tervalidasi:
 *   M9 Manajemen Risiko, Diversifikasi Markowitz & PHS (menyambung dari L8.4 Alokasi Sektor)
 *   -> M10 Strategi Jangka Panjang, Historical Backtesting & DCA Mode Lot Realistis
 *   -> M11 Ekonomi Makro, Indeks Fear & Greed IDX80 & Rotasi Sektor
 *   -> M12 Behavioral Finance Lanjutan, Investment Thesis, Sell Discipline & Capstone End-to-End
 * Sumber Acuan: Markowitz, OECD/JRC, CFA Level II/III, Peraturan BEI II-A, BI, BPS, Graham, Klarman, Fisher, Marks, Kahneman, Schilit.
 */
export const CURATED_LEVEL3_VERSION = "2.1";

export const LEVEL3_ADVANCED_COURSE = {
  slug: "investasi-saham-mahir",
  title: "Investasi Saham Mahir",
  learningLevel: "ADVANCED",
  orderIndex: 3,
  description:
    "Penguasaan manajemen risiko portofolio modern, evaluasi matematis Portfolio Health Score (ROI, simpangan baku sampel s, Max Drawdown), simulasi Historical Backtesting & DCA Mode Lot Realistis, analisis ekonomi makro & Indeks Fear & Greed IDX80, serta Behavioral Finance lanjutan dan penyusunan Investment Thesis end-to-end.",
  learningObjectives: [
    "Menerapkan diversifikasi lintas sektor (Markowitz), mengukur ROI/volatilitas/Max Drawdown, dan mengaudit skor komposit Portfolio Health Score (PHS)",
    "Mengoperasikan Simulasi Historis (Lump Sum) dan DCA Mode Lot Realistis (Cash Rollover) serta membedakan Value, Growth, dan Dividend Investing",
    "Menganalisis transmisi kebijakan moneter (BI-Rate & The Fed), bursa global, valas/komoditas, serta 5 indikator Indeks Fear & Greed IDX80 & Rotasi Sektor",
    "Memitigasi bias kognitif lanjutan, mendeteksi Accounting Red Flags, menyusun Investment Thesis tertulis, dan menjalankan siklus riset-simulasi end-to-end",
  ],
  tags: [
    "Mahir",
    "Manajemen Risiko",
    "Diversifikasi",
    "Portfolio Health Score",
    "Volatilitas",
    "Historical Backtesting",
    "DCA Realistis",
    "Margin of Safety",
    "Ekonomi Makro",
    "Fear and Greed IDX80",
    "Behavioral Finance",
    "Investment Thesis",
  ],
};

export const LEVEL3_ADVANCED_MODULES = [
  LEVEL3_MODULE_9,
  LEVEL3_MODULE_10,
  LEVEL3_MODULE_11,
  LEVEL3_MODULE_12,
];
