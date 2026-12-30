import React, { Component, useState, useEffect, useCallback, useRef, Suspense } from "react";
// Context Autentikasi & RBAC + Watchlist Personal
import { AuthProvider } from "./context/AuthContext";
import { WatchlistProvider } from "./context/WatchlistContext";
import { fetchStockHistory, fetchStockQuote } from "./lib/api";
import { beginPageLoad } from "./lib/loadingBus";
import { isChunkLoadError, lazyWithRetry } from "./lib/lazyWithRetry";

// Layout Components
import AppHeader from "./components/layout/AppHeader";
import { Idx80TickerTapeBar } from "./components/layout/Idx80TickerTapeBar";
import { RouteSuspenseFallback } from "./components/ui/InvestpediaLoader";
import { GlobalLoadingPopup } from "./components/ui/LoadingPopup";

// Search & Feature / View Components (seluruh halaman & modal di-lazy load dengan retry chunk error)
const EduSimShell = lazyWithRetry(() => import("./components/edusim/EduSimShell"), "edusim-shell");
const SearchModal = lazyWithRetry(() => import("./components/search/SearchModal"), "search-modal");
const LandingPage = lazyWithRetry(() => import("./components/landing/LandingPage"), "landing");
const DashboardView = lazyWithRetry(() => import("./components/dashboard/DashboardView"), "dashboard");
const StockDetailCard = lazyWithRetry(() => import("./components/stock-detail/StockDetailCard"), "stock-detail");
const StockTableView = lazyWithRetry(() => import("./components/views/StockTableView"), "stock-table");
const WatchlistView = lazyWithRetry(() => import("./components/views/WatchlistView"), "watchlist");
const ComparisonView = lazyWithRetry(() => import("./components/views/ComparisonView"), "comparison");
const MarketSentimentPage = lazyWithRetry(() => import("./components/market/MarketSentimentPage"), "market");
const AdminDashboardPage = lazyWithRetry(() => import("./components/admin/AdminDashboardPage"), "admin");
const AdminLoginPage = lazyWithRetry(() => import("./components/admin/AdminLoginPage"), "login");
const UserLearningPage = lazyWithRetry(() => import("./components/learning/UserLearningPage"), "learning");
const AiFinancialAssistantPage = lazyWithRetry(() => import("./components/ai-assistant/AiFinancialAssistantPage"), "ai");
const AccountSettingsPage = lazyWithRetry(() => import("./components/settings/AccountSettingsPage"), "settings");
const VirtualTradingPage = lazyWithRetry(() => import("./components/virtual-trading/VirtualTradingPage"), "virtual-trading");
const VirtualPortfolioPage = lazyWithRetry(() => import("./components/portfolio/VirtualPortfolioPage"), "portfolio");
const PortfolioHealthPage = lazyWithRetry(() => import("./components/portfolio/PortfolioHealthPage"), "portfolio-health");
const DcaSimulatorPage = lazyWithRetry(() => import("./components/simulation/DcaSimulatorPage"), "sim-dca");
const HistoricalSimulatorPage = lazyWithRetry(() => import("./components/simulation/HistoricalSimulatorPage"), "sim-historical");

const THEME_STORAGE_KEY = "investpedia_theme";
const VALID_RANGES = new Set(["1d", "1mo", "3mo", "1y", "5y", "max"]);
const VALID_DETAIL_TABS = new Set(["all", "pillars", "statements", "compare", "glossary", "news"]);

const TAB_TO_PATH = {
  landing: "/",
  dashboard: "/dashboard",
  market: "/market",
  screener: "/screener",
  "category-table": "/kategori",
  komparasi: "/komparasi",
  watchlist: "/watchlist",
  portofolio: "/portofolio",
  "portfolio-health": "/portfolio/health",
  simulasi: "/simulasi",
  "simulasi-dca": "/simulasi/dca",
  "simulasi-historis": "/simulasi/historis",
  dca: "/simulasi/dca",
  learning: "/learn",
  ai: "/ai",
  settings: "/pengaturan",
  admin: "/admin",
  login: "/login",
};

const getInitialDarkMode = () => {
  if (typeof window === "undefined") return true;
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light") return false;
    if (saved === "dark") return true;
  } catch {
    // Abaikan kegagalan baca localStorage
  }
  return true;
};

const parseRouteFromLocation = () => {
  const fallback = {
    tab: "landing",
    symbol: "BBCA",
    range: "1y",
    detailSubTab: "all",
    sector: "ALL",
    compareSymbols: [],
    learningView: "auto",
    lessonSlug: null,
    quizModuleId: null,
    authMode: "login",
  };
  if (typeof window === "undefined") return fallback;

  const pathname = window.location.pathname || "/";
  const lowerPath = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  const params = new URLSearchParams(window.location.search);

  // Halaman Detail Saham: /saham/BBCA atau /stock/BBCA
  const stockMatch = pathname.match(/^\/(?:saham|stock)\/([a-zA-Z0-9.-]+)/i);
  if (stockMatch) {
    const rawSymbol = decodeURIComponent(stockMatch[1]).trim().toUpperCase();
    const rawRange = params.get("range");
    const rawSubTab = params.get("tab");
    return {
      tab: "stock-detail",
      symbol: rawSymbol || "BBCA",
      range: VALID_RANGES.has(rawRange) ? rawRange : "1y",
      detailSubTab: VALID_DETAIL_TABS.has(rawSubTab) ? rawSubTab : "all",
      sector: "ALL",
      compareSymbols: [],
    };
  }

  if (lowerPath === "/dashboard") {
    return { ...fallback, tab: "dashboard" };
  }
  if (lowerPath === "/admin" || lowerPath.startsWith("/admin/")) {
    return { ...fallback, tab: "admin" };
  }
  if (lowerPath === "/login" || lowerPath === "/register") {
    const authMode =
      lowerPath === "/register" || params.get("mode") === "register"
        ? "register"
        : "login";
    return { ...fallback, tab: "login", authMode };
  }
  if (lowerPath === "/screener" || lowerPath === "/kategori") {
    const sector = params.get("sector") || "ALL";
    return {
      ...fallback,
      tab: lowerPath === "/kategori" ? "category-table" : "screener",
      sector,
    };
  }
  if (lowerPath === "/watchlist") return { ...fallback, tab: "watchlist" };
  if (lowerPath === "/pengaturan" || lowerPath === "/settings") {
    return { ...fallback, tab: "settings" };
  }
  if (lowerPath === "/market") return { ...fallback, tab: "market" };
  if (lowerPath === "/komparasi") {
    const rawSyms = params.get("symbols") || "";
    const compareSymbols = rawSyms
      .split(",")
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean)
      .slice(0, 4);
    return { ...fallback, tab: "komparasi", compareSymbols };
  }
  if (lowerPath === "/portfolio/health" || lowerPath === "/portofolio/health") {
    return { ...fallback, tab: "portfolio-health" };
  }
  if (lowerPath === "/portofolio" || lowerPath === "/portfolio") {
    return { ...fallback, tab: "portofolio" };
  }
  if (lowerPath === "/simulasi/dca") return { ...fallback, tab: "simulasi-dca" };
  if (lowerPath === "/simulasi/historis") return { ...fallback, tab: "simulasi-historis" };
  if (lowerPath === "/simulasi") return { ...fallback, tab: "simulasi" };
  if (lowerPath === "/learn/catalog" || lowerPath === "/learning/catalog") {
    return {
      ...fallback,
      tab: "learning",
      learningView: "catalog",
      lessonSlug: null,
    };
  }
  if (lowerPath === "/learn/dashboard" || lowerPath === "/learning/dashboard") {
    return {
      ...fallback,
      tab: "learning",
      learningView: "dashboard",
      lessonSlug: null,
      quizModuleId: null,
    };
  }
  const quizMatch = pathname.match(/^\/(?:learn|learning)\/quiz\/([^/?#]+)\/?$/i);
  if (quizMatch) {
    return {
      ...fallback,
      tab: "learning",
      learningView: "quiz",
      lessonSlug: null,
      quizModuleId: decodeURIComponent(quizMatch[1]).trim() || null,
    };
  }
  const learnMatch = pathname.match(/^\/(?:learn|learning)\/([^/?#]+)\/?$/i);
  if (learnMatch) {
    return {
      ...fallback,
      tab: "learning",
      learningView: "lesson",
      lessonSlug: decodeURIComponent(learnMatch[1]).trim() || null,
      quizModuleId: null,
    };
  }
  if (lowerPath === "/learn" || lowerPath === "/learning") {
    return {
      ...fallback,
      tab: "learning",
      learningView: "auto",
      lessonSlug: null,
      quizModuleId: null,
    };
  }
  if (lowerPath === "/ai") return { ...fallback, tab: "ai" };

  return fallback;
};

const buildUrlFromRoute = (route) => {
  if (route.tab === "stock-detail") {
    const sym = encodeURIComponent((route.symbol || "BBCA").toUpperCase());
    const params = new URLSearchParams();
    if (route.range && route.range !== "1y") params.set("range", route.range);
    if (route.detailSubTab && route.detailSubTab !== "all") params.set("tab", route.detailSubTab);
    const qs = params.toString();
    return `/saham/${sym}${qs ? `?${qs}` : ""}`;
  }

  if (route.tab === "screener" || route.tab === "category-table") {
    const basePath = route.tab === "category-table" ? "/kategori" : "/screener";
    const params = new URLSearchParams();
    if (route.sector && route.sector !== "ALL") params.set("sector", route.sector);
    const qs = params.toString();
    return `${basePath}${qs ? `?${qs}` : ""}`;
  }

  if (route.tab === "komparasi") {
    const syms = Array.isArray(route.compareSymbols)
      ? route.compareSymbols.filter(Boolean).slice(0, 4)
      : [];
    return syms.length > 0 ? `/komparasi?symbols=${encodeURIComponent(syms.join(","))}` : "/komparasi";
  }

  if (route.tab === "learning") {
    if (route.learningView === "quiz" && route.quizModuleId) {
      return `/learn/quiz/${encodeURIComponent(route.quizModuleId)}`;
    }
    if (route.lessonSlug) {
      return `/learn/${encodeURIComponent(route.lessonSlug)}`;
    }
    if (route.learningView === "catalog") {
      return "/learn/catalog";
    }
    if (route.learningView === "dashboard") {
      return "/learn/dashboard";
    }
    return "/learn";
  }

  if (route.tab === "login") {
    return route.authMode === "register" ? "/login?mode=register" : "/login";
  }

  return TAB_TO_PATH[route.tab] || "/";
};

class RouteErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: "", isChunkError: false };
  }

  static getDerivedStateFromError(error) {
    const chunkError = isChunkLoadError(error);
    return {
      hasError: true,
      isChunkError: chunkError,
      errorMessage: chunkError
        ? "Modul halaman sedang diperbarui atau cache Vite kedaluwarsa. Muat ulang halaman untuk mengambil versi terbaru."
        : error?.message || "Terjadi kesalahan saat menampilkan halaman.",
    };
  }

  componentDidCatch(error, info) {
    console.error("RouteErrorBoundary menangkap error halaman:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="max-w-lg mx-auto my-12 p-6 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-white dark:bg-[#0f1014] text-center space-y-3">
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            Gagal Memuat Halaman
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {this.state.errorMessage}
          </p>
          <div className="flex items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                if (this.state.isChunkError && typeof window !== "undefined") {
                  window.location.reload();
                  return;
                }
                this.setState({ hasError: false, errorMessage: "", isChunkError: false });
              }}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 cursor-pointer"
            >
              {this.state.isChunkError ? "Muat Ulang Halaman" : "Coba Lagi"}
            </button>
            {this.props.onBackToDashboard && (
              <button
                type="button"
                onClick={this.props.onBackToDashboard}
                className="px-4 py-2 rounded-lg text-xs font-semibold border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-300 cursor-pointer"
              >
                Ke Dashboard
              </button>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);
  const [route, setRoute] = useState(parseRouteFromLocation);
  const routeRef = useRef(route);
  const authReturnRouteRef = useRef(null);
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [stockData, setStockData] = useState(null);
  const [candles, setCandles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const lastRetryRef = useRef(0);
  const loadedSymbolRef = useRef(null);
  const loadedHistoryKeyRef = useRef(null);

  const activeTab = route.tab;
  const selectedSymbol = route.symbol;
  const timeRange = route.range;
  const detailSubTab = route.detailSubTab;
  const tableSector = route.sector;

  const commitRoute = useCallback((updaterOrNext, { replace = false } = {}) => {
    const current = routeRef.current;
    const nextRoute =
      typeof updaterOrNext === "function" ? updaterOrNext(current) : updaterOrNext;
    routeRef.current = nextRoute;
    setRoute(nextRoute);

    if (typeof window !== "undefined") {
      const targetUrl = buildUrlFromRoute(nextRoute);
      const currentUrl = window.location.pathname + window.location.search;
      if (currentUrl !== targetUrl) {
        if (replace) {
          window.history.replaceState(nextRoute, "", targetUrl);
        } else {
          window.history.pushState(nextRoute, "", targetUrl);
        }
      }
    }
  }, []);

  const handleRequireAuth = useCallback(
    (mode = "login", options = null) => {
      const current = routeRef.current;
      if (options?.returnRoute) {
        authReturnRouteRef.current = options.returnRoute;
      } else if (
        current &&
        current.tab !== "login" &&
        current.tab !== "landing" &&
        current.tab !== "admin"
      ) {
        authReturnRouteRef.current = current;
      } else if (current?.tab === "landing") {
        authReturnRouteRef.current = null;
      }

      commitRoute((prev) => ({
        ...prev,
        tab: "login",
        authMode: mode === "register" ? "register" : "login",
      }));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    },
    [commitRoute]
  );

  // Sinkronisasi seluruh tab menu dengan URL agar refresh & tombol Back/Forward browser akurat
  const setActiveTab = useCallback(
    (nextTab) => {
      if (nextTab === "login") {
        handleRequireAuth("login");
        return;
      }
      commitRoute((prev) => ({
        ...prev,
        tab: nextTab,
        sector: nextTab === "screener" ? "ALL" : prev.sector,
        learningView: nextTab === "learning" ? "auto" : prev.learningView,
        lessonSlug: nextTab === "learning" ? null : prev.lessonSlug,
        quizModuleId: nextTab === "learning" ? null : prev.quizModuleId,
      }));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    },
    [commitRoute, handleRequireAuth]
  );

  // Mendukung tombol Back / Forward browser
  useEffect(() => {
    function handlePopState() {
      const parsed = parseRouteFromLocation();
      routeRef.current = parsed;
      setRoute(parsed);
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  // Mulai siklus pop-up menunggu satu halaman penuh setiap rute/halaman berganti
  useEffect(() => {
    const pageMetaMap = {
      landing: {
        label: "Memuat beranda Investpedia",
        subtitle: "Menyiapkan ringkasan fitur dan data pasar IDX80.",
      },
      dashboard: {
        label: "Memuat Dashboard Pasar",
        subtitle: "Mengambil indeks, daftar saham IDX80, dan berita pasar.",
      },
      "stock-detail": {
        label: `Memuat analisis ${selectedSymbol}`,
        subtitle: "Mengambil kuotasi harga, grafik, dan laporan keuangan.",
      },
      screener: {
        label: "Memuat Stock Screener",
        subtitle: "Menyiapkan data fundamental emiten bursa IDX80.",
      },
      "category-table": {
        label:
          tableSector && tableSector !== "ALL"
            ? `Memuat sektor ${tableSector}`
            : "Memuat kategori saham",
        subtitle: "Menyaring daftar emiten sesuai sektor terpilih.",
      },
      watchlist: {
        label: "Memuat Watchlist",
        subtitle: "Menyinkronkan emiten pantauan dan valuasi terkini.",
      },
      market: {
        label: "Memuat Market & Sentiment",
        subtitle: "Mengambil arah pasar IDX80, global, dan rotasi sektor.",
      },
      komparasi: {
        label: "Memuat Stock Comparison",
        subtitle: "Menyelaraskan metrik fundamental dan grafik emiten.",
      },
      portofolio: {
        label: "Memuat Portofolio Virtual",
        subtitle: "Menyiapkan aset, alokasi sektor, dan riwayat transaksi.",
      },
      "portfolio-health": {
        label: "Memuat Portfolio Health Score",
        subtitle: "Menghitung skor diversifikasi, imbal hasil, dan risiko.",
      },
      simulasi: {
        label: "Memuat Simulasi Transaksi",
        subtitle: "Menyiapkan saldo virtual dan harga acuan emiten.",
      },
      "simulasi-dca": {
        label: "Memuat Simulasi DCA",
        subtitle: "Menyiapkan parameter dan proyeksi akumulasi berkala.",
      },
      dca: {
        label: "Memuat Simulasi DCA",
        subtitle: "Menyiapkan parameter dan proyeksi akumulasi berkala.",
      },
      "simulasi-historis": {
        label: "Memuat Backtest Historis",
        subtitle: "Menyiapkan data historis harga dan perbandingan periode.",
      },
      learning: {
        label:
          route.learningView === "quiz" && route.quizModuleId
            ? "Memuat Evaluasi Kuis"
            : "Memuat Ruang Belajar",
        subtitle: "Menyiapkan kurikulum, materi, dan progres belajar.",
      },
      ai: {
        label: "Memuat AI Assistant",
        subtitle: "Menyiapkan ruang percakapan analisis saham.",
      },
      admin: {
        label: "Memuat Portal Admin",
        subtitle: "Menyiapkan manajemen kurikulum dan bank soal.",
      },
      login: {
        label:
          route.authMode === "register"
            ? "Memuat halaman pendaftaran"
            : "Memuat halaman masuk",
        subtitle: "Menyiapkan formulir autentikasi portal.",
      },
    };

    const pageKey = [
      activeTab,
      activeTab === "stock-detail" ? selectedSymbol : "",
      activeTab === "category-table" ? tableSector : "",
      activeTab === "learning"
        ? `${route.learningView || ""}:${route.lessonSlug || ""}:${route.quizModuleId || ""}`
        : "",
    ]
      .filter(Boolean)
      .join(":");

    beginPageLoad(
      pageKey,
      pageMetaMap[activeTab] || {
        label: "Memuat halaman",
        subtitle: "Menyiapkan tampilan dan data terbaru.",
      }
    );
  }, [
    activeTab,
    selectedSymbol,
    tableSector,
    route.learningView,
    route.lessonSlug,
    route.quizModuleId,
    route.authMode,
  ]);

  // Perbarui judul tab browser sesuai halaman aktif
  useEffect(() => {
    const titleMap = {
      "stock-detail": `${selectedSymbol} - Analisis Saham | Investpedia`,
      screener: "Stock Screener | Investpedia",
      "category-table": `${tableSector && tableSector !== "ALL" ? tableSector : "Semua Sektor"} | Investpedia`,
      watchlist: "Watchlist | Investpedia",
      market: "Market & Sentiment | Investpedia",
      komparasi: "Stock Comparison | Investpedia",
      portofolio: "Portfolio | Investpedia",
      "portfolio-health": "Portfolio Health Score | Investpedia",
      simulasi: "Simulasi | Investpedia",
      "simulasi-dca": "Simulasi DCA | Investpedia",
      "simulasi-historis": "Backtest Historis | Investpedia",
      learning:
        route.learningView === "quiz" && route.quizModuleId
          ? "Evaluasi Kuis | Investpedia"
          : "Learning | Investpedia",
      ai: "AI Assistant | Investpedia",
      admin: "Portal Admin | Investpedia",
      settings: "Pengaturan Akun | Investpedia",
      login: route.authMode === "register" ? "Daftar Akun | Investpedia" : "Masuk Portal | Investpedia",
      dashboard: "Dashboard Pasar | Investpedia",
      landing: "Investpedia — Analisis Fundamental & Edukasi Saham IDX",
    };
    document.title = titleMap[activeTab] || "Investpedia";
  }, [activeTab, route.authMode, route.learningView, route.quizModuleId, selectedSymbol, tableSector]);

  // Set dark class pada root HTML & simpan preferensi tema agar bertahan saat refresh
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? "dark" : "light");
    } catch {
      // Abaikan kegagalan tulis localStorage
    }
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => !prev);
  };

  // Global keyboard shortcut Cmd+K / Ctrl+K untuk membuka pencarian saham
  useEffect(() => {
    function handleGlobalShortcut(e) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setShowSearchModal((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleGlobalShortcut);
    return () => window.removeEventListener("keydown", handleGlobalShortcut);
  }, []);

  // Fetch Quote & Candlestick secara paralel dengan cache memori + AbortController;
  // Saat hanya timeRange berubah, hanya muat ulang histori candle tanpa me-remount seluruh halaman detail.
  useEffect(() => {
    if (activeTab !== "stock-detail") return undefined;
    const controller = new AbortController();
    const isRetry = lastRetryRef.current !== retryCount;
    const isSymbolSwitch = loadedSymbolRef.current !== selectedSymbol || isRetry;
    const historyKey = `${selectedSymbol}:${timeRange}`;
    const isHistoryNeeded =
      isSymbolSwitch || loadedHistoryKeyRef.current !== historyKey;

    if (!isSymbolSwitch && !isHistoryNeeded) return undefined;

    if (isRetry) {
      lastRetryRef.current = retryCount;
    }

    async function loadStockData() {
      if (isSymbolSwitch) {
        setIsLoading(true);
        setLoadError(null);
      }

      try {
        if (isSymbolSwitch) {
          const [quoteData, histCandles] = await Promise.all([
            fetchStockQuote(selectedSymbol, {
              forceRefresh: isRetry,
              signal: controller.signal,
            }),
            fetchStockHistory(selectedSymbol, timeRange, {
              forceRefresh: isRetry,
              signal: controller.signal,
            }).catch(() => []),
          ]);

          if (controller.signal.aborted) return;

          setStockData(quoteData);
          loadedSymbolRef.current = selectedSymbol;
          setCandles(Array.isArray(histCandles) ? histCandles : []);
          loadedHistoryKeyRef.current = historyKey;
        } else {
          const histCandles = await fetchStockHistory(selectedSymbol, timeRange, {
            signal: controller.signal,
          });
          if (!controller.signal.aborted) {
            setCandles(Array.isArray(histCandles) ? histCandles : []);
            loadedHistoryKeyRef.current = historyKey;
          }
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
        console.error("Gagal memuat data saham:", err);
        if (!controller.signal.aborted && isSymbolSwitch) {
          setLoadError(err?.message || "Koneksi ke backend gagal. Pastikan backend aktif.");
        }
      } finally {
        if (!controller.signal.aborted && isSymbolSwitch) {
          setIsLoading(false);
        }
      }
    }

    loadStockData();

    return () => {
      controller.abort();
    };
  }, [activeTab, selectedSymbol, timeRange, retryCount]);

  // Aksi memilih saham dari Search Modal, Watchlist, Screener, atau Carousel Dashboard
  const handleSelectFromAnywhere = useCallback(
    (symbol) => {
      const normalized = String(symbol || "BBCA").trim().toUpperCase();
      setShowSearchModal(false);
      commitRoute((prev) => ({
        tab: "stock-detail",
        symbol: normalized,
        range: "1y",
        detailSubTab: "all",
        sector: prev.sector,
      }));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    },
    [commitRoute]
  );

  // Sinkronisasi timeframe chart ke URL (replaceState agar tidak memenuhi riwayat Back)
  const handleRangeChange = useCallback(
    (nextRange) => {
      commitRoute(
        (prev) => ({
          ...prev,
          range: VALID_RANGES.has(nextRange) ? nextRange : "1y",
        }),
        { replace: true }
      );
    },
    [commitRoute]
  );

  // Sinkronisasi sub-tab modul analisis ke URL
  const handleDetailSubTabChange = useCallback(
    (nextSubTab) => {
      commitRoute(
        (prev) => ({
          ...prev,
          detailSubTab: VALID_DETAIL_TABS.has(nextSubTab) ? nextSubTab : "all",
        }),
        { replace: true }
      );
    },
    [commitRoute]
  );

  // Aksi membuka tabel kategori dari Glass Folder Cards
  const handleOpenCategoryTable = useCallback(
    (sector = "ALL") => {
      commitRoute((prev) => ({
        ...prev,
        tab: "category-table",
        sector: sector || "ALL",
      }));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    },
    [commitRoute]
  );

  // Aksi membuka halaman Stock Comparison dengan daftar emiten terpilih dari Screener
  const handleCompareStocks = useCallback(
    (symbols = []) => {
      const cleaned = (Array.isArray(symbols) ? symbols : [])
        .map((s) => String(s || "").trim().toUpperCase())
        .filter(Boolean)
        .slice(0, 4);
      commitRoute((prev) => ({
        ...prev,
        tab: "komparasi",
        compareSymbols: cleaned,
      }));
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    },
    [commitRoute]
  );

  return (
    <AuthProvider onRequireAuth={handleRequireAuth}>
      <WatchlistProvider>
        <div
          className={`min-h-screen overflow-x-clip ${
            darkMode ? "dark bg-[#080808] text-[#F5F5F5]" : "bg-white text-slate-900"
          } transition-colors duration-200 flex flex-col`}
        >
        {activeTab === "landing" ? (
          <Suspense
            fallback={
              <div className="min-h-screen flex items-center justify-center">
                <div className="w-7 h-7 rounded-full border-2 border-slate-300 dark:border-slate-700 border-t-slate-900 dark:border-t-white animate-spin" />
              </div>
            }
          >
            <LandingPage
              onNavigateTab={setActiveTab}
              onSelectStock={handleSelectFromAnywhere}
              onOpenSearch={() => setShowSearchModal(true)}
              onOpenLearningCatalog={() => {
                commitRoute((prev) => ({
                  ...prev,
                  tab: "learning",
                  learningView: "catalog",
                  lessonSlug: null,
                  quizModuleId: null,
                }));
                if (typeof window !== "undefined") {
                  window.scrollTo({ top: 0, behavior: "instant" });
                }
              }}
              onOpenLearningLesson={(slug) =>
                commitRoute((prev) => ({
                  ...prev,
                  tab: "learning",
                  learningView: slug ? "lesson" : "auto",
                  lessonSlug: slug || null,
                  quizModuleId: null,
                }))
              }
              darkMode={darkMode}
              toggleDarkMode={toggleDarkMode}
            />
          </Suspense>
        ) : activeTab === "login" ? (
          <Suspense
            fallback={
              <RouteSuspenseFallback
                fullScreen
                title="Memuat halaman masuk"
                subtitle="Menyiapkan formulir autentikasi portal."
              />
            }
          >
            <AdminLoginPage
              initialMode={route.authMode || "login"}
              onModeChange={(nextMode) =>
                commitRoute(
                  (prev) => ({
                    ...prev,
                    tab: "login",
                    authMode: nextMode === "register" ? "register" : "login",
                  }),
                  { replace: true }
                )
              }
              onLoginSuccess={(loggedUser) => {
                const pending = authReturnRouteRef.current;
                authReturnRouteRef.current = null;
                if (loggedUser?.role === "ADMIN") {
                  setActiveTab("admin");
                } else if (pending) {
                  commitRoute(pending, { replace: true });
                } else {
                  setActiveTab("dashboard");
                }
              }}
              onBackToDashboard={() => {
                const pending = authReturnRouteRef.current;
                authReturnRouteRef.current = null;
                if (pending) {
                  commitRoute(pending, { replace: true });
                } else {
                  setActiveTab("landing");
                }
              }}
            />
          </Suspense>
        ) : activeTab === "admin" ? (
          <Suspense
            fallback={
              <RouteSuspenseFallback
                fullScreen
                title="Memuat portal administrator"
                subtitle="Menyiapkan ruang kerja kurikulum dan bank soal."
              />
            }
          >
            <AdminDashboardPage
              onBackToDashboard={() => setActiveTab("dashboard")}
              darkMode={darkMode}
              toggleDarkMode={toggleDarkMode}
            />
          </Suspense>
        ) : activeTab === "learning" &&
          route.learningView === "quiz" &&
          Boolean(route.quizModuleId) ? (
          <RouteErrorBoundary
            key={`learning-quiz:${route.quizModuleId}`}
            onBackToDashboard={() => setActiveTab("learning")}
          >
            <Suspense
              fallback={
                <RouteSuspenseFallback
                  fullScreen
                  title="Memuat evaluasi kuis"
                  subtitle="Menyiapkan lembar soal dan navigator modul."
                />
              }
            >
              <UserLearningPage
                defaultOpenAi={false}
                learningView={route.learningView}
                initialLessonSlug={route.lessonSlug}
                initialQuizModuleId={route.quizModuleId}
                returnLessonSlug={route.returnLessonSlug || null}
                darkMode={darkMode}
                onToggleDarkMode={toggleDarkMode}
                onOpenFullAiChat={() => setActiveTab("ai")}
                onNavigateAppTarget={({ targetTab, targetSymbol } = {}) => {
                  if (targetTab === "stock-detail" && targetSymbol) {
                    handleSelectStock(targetSymbol);
                    return;
                  }
                  if (targetTab) setActiveTab(targetTab);
                }}
                onLearningRouteChange={({ view, lessonSlug, quizModuleId }, options) =>
                  commitRoute(
                    (prev) => ({
                      ...prev,
                      tab: "learning",
                      learningView:
                        view ||
                        (quizModuleId
                          ? "quiz"
                          : lessonSlug
                            ? "lesson"
                            : "auto"),
                      lessonSlug: lessonSlug || null,
                      quizModuleId: quizModuleId || null,
                      returnLessonSlug: quizModuleId
                        ? prev.lessonSlug || prev.returnLessonSlug || null
                        : null,
                    }),
                    options
                  )
                }
              />
            </Suspense>
          </RouteErrorBoundary>
        ) : (
          <>
            {/* Header Utama Aplikasi Sesuai 9 Menu PRD + Pintasan Portal Admin */}
            <AppHeader
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onOpenSearch={() => setShowSearchModal(true)}
              darkMode={darkMode}
              toggleDarkMode={toggleDarkMode}
            />

            {/* Running Ticker Tape IDX80 Lebar Penuh dari Ujung Kiri sampai Kanan Tepat di Bawah Header */}
            <Idx80TickerTapeBar className="w-full" />

            {/* Konten Halaman (khusus AI Assistant & Modul Edukasi/Simulasi dibuat full-bleed agar kanvas blueprint membentang penuh) */}
            <main
              className={
                activeTab === "ai" ||
                activeTab === "learning" ||
                activeTab === "simulasi" ||
                activeTab === "simulasi-dca" ||
                activeTab === "simulasi-historis" ||
                activeTab === "dca" ||
                activeTab === "portofolio" ||
                activeTab === "portfolio-health"
                  ? "flex-1 w-full max-w-full p-0"
                  : "flex-1 max-w-full sm:max-w-[98%] mx-auto w-full px-3 sm:px-4 lg:px-6 py-4 sm:py-6"
              }
            >
              <RouteErrorBoundary
                key={`${activeTab}:${selectedSymbol}`}
                onBackToDashboard={() => setActiveTab("dashboard")}
              >
                <Suspense
                  fallback={
                    <RouteSuspenseFallback
                      title="Memuat halaman"
                      subtitle="Menyiapkan modul dan data pasar terkait."
                    />
                  }
                >
                {/* ========================================================
                    1. DASHBOARD: Kartu Geser Saham (Carousel / Slider)
                    ======================================================== */}
                {activeTab === "dashboard" && (
                  <DashboardView
                    onSelectStock={handleSelectFromAnywhere}
                    onOpenCategoryTable={handleOpenCategoryTable}
                    onOpenMarketSentiment={() => setActiveTab("market")}
                  />
                )}

                {/* ========================================================
                    2. STOCK DETAIL: Analisis Mendalam Emiten Terpilih
                    ======================================================== */}
                {activeTab === "stock-detail" && (
                  <div className="space-y-6">
                    <StockDetailCard
                      stockData={stockData}
                      candles={candles}
                      range={timeRange}
                      onRangeChange={handleRangeChange}
                      subTab={detailSubTab}
                      onSubTabChange={handleDetailSubTabChange}
                      onCompareStocks={handleCompareStocks}
                      onSelectStock={handleSelectFromAnywhere}
                      isDarkMode={darkMode}
                      isLoading={isLoading}
                      error={loadError}
                      onRetry={() => {
                        loadedSymbolRef.current = null;
                        loadedHistoryKeyRef.current = null;
                        setRetryCount((prev) => prev + 1);
                      }}
                    />
                  </div>
                )}

                {/* ========================================================
                    4. STOCK TABLE VIEW / SCREENER
                    ======================================================== */}
                {(activeTab === "category-table" || activeTab === "screener") && (
                  <StockTableView
                    key={`screener-${tableSector}`}
                    initialSector={tableSector}
                    onSelectStock={handleSelectFromAnywhere}
                    onCompareStocks={handleCompareStocks}
                  />
                )}

                {/* ========================================================
                    5. WATCHLIST VIEW
                    ======================================================== */}
                {activeTab === "watchlist" && (
                  <WatchlistView
                    onSelectStock={handleSelectFromAnywhere}
                    onBrowseCatalog={() => handleOpenCategoryTable("ALL")}
                    onCompareStocks={handleCompareStocks}
                  />
                )}

                {/* ========================================================
                    6. STOCK COMPARISON (PERBANDINGAN MULTI-EMITEN 2–4 SAHAM)
                    ======================================================== */}
                {activeTab === "komparasi" && (
                  <ComparisonView
                    initialSymbols={route.compareSymbols}
                    onSymbolsChange={(nextSymbols) =>
                      commitRoute(
                        (prev) => ({
                          ...prev,
                          tab: "komparasi",
                          compareSymbols: nextSymbols,
                        }),
                        { replace: true }
                      )
                    }
                    onSelectStock={handleSelectFromAnywhere}
                    isDarkMode={darkMode}
                  />
                )}

                {/* ========================================================
                    7. GLOBAL MARKET & SENTIMENT (/market)
                    ======================================================== */}
                {activeTab === "market" && (
                  <MarketSentimentPage
                    onSelectStock={handleSelectFromAnywhere}
                    onOpenSectorScreener={handleOpenCategoryTable}
                    onCompareStocks={handleCompareStocks}
                    onOpenScreener={() => setActiveTab("screener")}
                    isDarkMode={darkMode}
                  />
                )}

                {activeTab === "portofolio" && (
                  <EduSimShell transitionKey="portofolio">
                    <VirtualPortfolioPage
                      onSelectStock={handleSelectFromAnywhere}
                      onOpenSimulation={() => setActiveTab("simulasi")}
                      onOpenHealthScore={() => setActiveTab("portfolio-health")}
                      onNavigateTab={setActiveTab}
                    />
                  </EduSimShell>
                )}

                {activeTab === "portfolio-health" && (
                  <EduSimShell transitionKey="portfolio-health">
                    <PortfolioHealthPage
                      onBackToPortfolio={() => setActiveTab("portofolio")}
                      onNavigateTab={setActiveTab}
                    />
                  </EduSimShell>
                )}

                {activeTab === "simulasi" && (
                  <EduSimShell transitionKey="simulasi">
                    <VirtualTradingPage
                      onSelectStock={handleSelectFromAnywhere}
                      onNavigateTab={setActiveTab}
                    />
                  </EduSimShell>
                )}
                {(activeTab === "simulasi-dca" || activeTab === "dca") && (
                  <EduSimShell transitionKey="simulasi-dca">
                    <DcaSimulatorPage onNavigateTab={setActiveTab} />
                  </EduSimShell>
                )}
                {activeTab === "simulasi-historis" && (
                  <EduSimShell transitionKey="simulasi-historis">
                    <HistoricalSimulatorPage onNavigateTab={setActiveTab} />
                  </EduSimShell>
                )}

                {activeTab === "learning" && (
                  <EduSimShell transitionKey={`learning:${route.learningView}:${route.lessonSlug || ""}:${route.quizModuleId || ""}`}>
                    <UserLearningPage
                      defaultOpenAi={false}
                      learningView={route.learningView}
                      initialLessonSlug={route.lessonSlug}
                      initialQuizModuleId={route.quizModuleId}
                      returnLessonSlug={route.returnLessonSlug || null}
                      darkMode={darkMode}
                      onToggleDarkMode={toggleDarkMode}
                      onOpenFullAiChat={() => setActiveTab("ai")}
                      onNavigateAppTarget={({ targetTab, targetSymbol } = {}) => {
                        if (targetTab === "stock-detail" && targetSymbol) {
                          handleSelectStock(targetSymbol);
                          return;
                        }
                        if (targetTab) setActiveTab(targetTab);
                      }}
                      onLearningRouteChange={({ view, lessonSlug, quizModuleId }, options) =>
                        commitRoute(
                          (prev) => ({
                            ...prev,
                            tab: "learning",
                            learningView:
                              view ||
                              (quizModuleId
                                ? "quiz"
                                : lessonSlug
                                  ? "lesson"
                                  : "landing"),
                            lessonSlug: lessonSlug || null,
                            quizModuleId: quizModuleId || null,
                            returnLessonSlug: quizModuleId
                              ? prev.lessonSlug || prev.returnLessonSlug || null
                              : null,
                          }),
                          options
                        )
                      }
                    />
                  </EduSimShell>
                )}

                {activeTab === "ai" && (
                  <AiFinancialAssistantPage
                    onSelectStock={handleSelectFromAnywhere}
                    onOpenSettings={() => setActiveTab("settings")}
                  />
                )}

                {activeTab === "settings" && <AccountSettingsPage />}
                </Suspense>
              </RouteErrorBoundary>
            </main>
          </>
        )}

        {/* TradingView Style Search Modal (di-load on-demand hanya saat dibuka) */}
        {showSearchModal && (
          <Suspense fallback={null}>
            <SearchModal
              isOpen={showSearchModal}
              onClose={() => setShowSearchModal(false)}
              onSelectStock={handleSelectFromAnywhere}
              darkMode={darkMode}
            />
          </Suspense>
        )}

        {/* Global Minimalist Loading Pop-up (Atas Tengah di Bawah Header) */}
        <GlobalLoadingPopup hasHeader={activeTab !== "login"} />
        </div>
      </WatchlistProvider>
    </AuthProvider>
  );
}
