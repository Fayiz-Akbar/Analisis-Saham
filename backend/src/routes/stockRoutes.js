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

const publicCache = (maxAgeSec, swrSec = maxAgeSec * 2) => (_req, res, next) => {
  res.set(
    "Cache-Control",
    `public, max-age=${maxAgeSec}, stale-while-revalidate=${swrSec}`
  );
  next();
};

// Endpoint Ringkasan Indeks Pasar (Market Overview: IHSG, IDX80)
router.get("/market-overview", publicCache(60, 180), getMarketOverview);

// Endpoint Dasbor Global Market & Sentiment (IHSG/IDX80, Bursa Global, Komoditas, Rotasi Sektor, Top Movers & Berita Makro)
router.get("/market-sentiment", marketSentimentRateLimiter, publicCache(60, 180), getMarketSentiment);

// Endpoint ticker tape ringkasan pasar terpopuler
router.get("/ticker-tape", publicCache(45, 120), getTickerTape);

// Endpoint pencarian saham (Search bar autocomplete)
router.get("/search", publicCache(60, 180), searchStocks);

// Endpoint penyaringan saham IDX80 dengan filter fundamental & null-safe query
router.get("/screener", publicCache(60, 180), screenStocks);

// Endpoint perbandingan fundamental & performa historis 2-4 emiten IDX80 secara side-by-side
router.get("/compare", compareRateLimiter, publicCache(60, 180), compareStocks);

// Endpoint katalog seluruh saham (IDX80)
router.get("/", publicCache(120, 300), getAllStocks);

// Endpoint quote harga terkini saham
router.get("/:symbol/quote", publicCache(30, 90), getStockQuote);

// Endpoint data historis candlestick OHLCV (TradingView Lightweight Charts)
router.get("/:symbol/history", publicCache(60, 180), getStockHistory);

// Endpoint rasio 4 pilar & laporan keuangan fundamental
router.get("/:symbol/fundamentals", publicCache(300, 600), getStockFundamentals);

// Endpoint laporan keuangan historis multi-tahun & kuartalan riil
router.get("/:symbol/financial-history", publicCache(600, 1800), getStockFinancialHistory);

// Endpoint profil & penjelasan bisnis perusahaan dari Yahoo Finance API
router.get("/:symbol/profile", publicCache(600, 1800), getStockProfile);

// Endpoint berita spesifik emiten dengan label sentimen
router.get("/:symbol/news", publicCache(180, 360), (req, res, next) => {
  req.query.symbol = req.params.symbol;
  return getLatestNews(req, res, next);
});

// Endpoint detail komprehensif saham
router.get("/:symbol", publicCache(60, 180), getStockDetail);

export default router;
