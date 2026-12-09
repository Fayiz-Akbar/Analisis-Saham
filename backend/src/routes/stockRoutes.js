import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  searchStocks,
  getAllStocks,
  screenStocks,
  getStockQuote,
  getStockHistory,
  getStockFundamentals,
  getStockDetail,
  getTickerTape,
  getMarketOverview,
  getStockFinancialHistory,
  getStockProfile,
  compareStocks,
  syncIdx80Endpoint,
} from "../controllers/stockController.js";
import { getLatestNews } from "../controllers/newsController.js";
import { getMarketSentiment } from "../controllers/marketSentimentController.js";
import { authenticateToken, verifyAdmin } from "../middleware/authMiddleware.js";

const router = Router();

const compareRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan komparasi. Coba lagi dalam 1 menit.",
  },
});

// Endpoint sinkronisasi otomatis daftar konstituen IDX80 & deteksi delisting (khusus Admin)
router.get("/sync-idx80", authenticateToken, verifyAdmin, syncIdx80Endpoint);
router.post("/sync-idx80", authenticateToken, verifyAdmin, syncIdx80Endpoint);

const marketSentimentRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 45,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak permintaan ringkasan pasar. Coba lagi dalam 1 menit.",
  },
});

// Endpoint Ringkasan Indeks Pasar (Market Overview: IHSG, IDX80)
router.get("/market-overview", getMarketOverview);

// Endpoint Dasbor Global Market & Sentiment (IHSG/IDX80, Bursa Global, Komoditas, Rotasi Sektor, Top Movers & Berita Makro)
router.get("/market-sentiment", marketSentimentRateLimiter, getMarketSentiment);

// Endpoint ticker tape ringkasan pasar terpopuler
router.get("/ticker-tape", getTickerTape);

// Endpoint pencarian saham (Search bar autocomplete)
router.get("/search", searchStocks);

// Endpoint penyaringan saham IDX80 dengan filter fundamental & null-safe query
router.get("/screener", screenStocks);

// Endpoint perbandingan fundamental & performa historis 2-4 emiten IDX80 secara side-by-side
router.get("/compare", compareRateLimiter, compareStocks);

// Endpoint katalog seluruh saham (IDX80)
router.get("/", getAllStocks);

// Endpoint quote harga terkini saham
router.get("/:symbol/quote", getStockQuote);

// Endpoint data historis candlestick OHLCV (TradingView Lightweight Charts)
router.get("/:symbol/history", getStockHistory);

// Endpoint rasio 4 pilar & laporan keuangan fundamental
router.get("/:symbol/fundamentals", getStockFundamentals);

// Endpoint laporan keuangan historis multi-tahun & kuartalan riil
router.get("/:symbol/financial-history", getStockFinancialHistory);

// Endpoint profil & penjelasan bisnis perusahaan dari Yahoo Finance API
router.get("/:symbol/profile", getStockProfile);

// Endpoint berita spesifik emiten dengan label sentimen
router.get("/:symbol/news", (req, res, next) => {
  req.query.symbol = req.params.symbol;
  return getLatestNews(req, res, next);
});

// Endpoint detail komprehensif saham
router.get("/:symbol", getStockDetail);

export default router;
