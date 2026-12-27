import React, { useState, useEffect } from "react";
import { Clock, ArrowRight, RefreshCw, AlertCircle } from "lucide-react";
import { PublisherLogo, SentimentLabel } from "../dashboard/LatestNewsSection";
import { fetchCompanyNews } from "../../lib/api";

/**
 * Berita Emiten & Klasifikasi Sentimen
 * Mengikuti referensi visual:
 * - Foto artikel di bagian atas dengan badge sumber & badge sentimen overlay
 * - Badge positif: latar hijau hutan gelap (#062c19) dengan teks/ikon hijau mint (#2fe695)
 * - Badge netral: latar gelap netral dengan teks abu-abu
 * - Badge negatif: latar merah tua (#2a0e12) dengan teks merah muda (#f87171)
 * - Badan kartu: latar hitam (#0c0e14), teks putih, ringkasan slate, footer waktu & link "Baca Berita →"
 * - Tanpa box-shadow, flat border minimalis.
 */
export default function CompanyNewsSection({ symbol, companyName }) {
  const [news, setNews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSentimentFilter, setActiveSentimentFilter] = useState("ALL");

  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    if (!symbol) return undefined;
    const controller = new AbortController();

    fetchCompanyNews(symbol, 9, {
      forceRefresh: reloadNonce > 0,
      signal: controller.signal,
    })
      .then((items) => {
        if (!controller.signal.aborted) {
          setNews(Array.isArray(items) ? items : []);
          setError(null);
        }
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        console.error("Gagal memuat berita emiten:", err);
        if (!controller.signal.aborted) {
          setError("Tidak dapat memuat arus berita terkini dari server.");
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [symbol, reloadNonce]);

  const fetchNews = () => {
    setIsLoading(true);
    setError(null);
    setReloadNonce((n) => n + 1);
  };

  // Format Waktu Relatif ringkas (e.g. "6 mnt lalu", "2 jam lalu", "1 hari lalu")
  const formatPublishedTime = (isoString) => {
    if (!isoString) return "-";
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return "-";

    const diffMs = Date.now() - date.getTime();
    const diffMins = Math.floor(diffMs / (60 * 1000));
    const diffHours = Math.floor(diffMs / (60 * 60 * 1000));
    const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));

    if (diffMins < 60 && diffMins >= 0) {
      return `${Math.max(1, diffMins)} mnt lalu`;
    }
    if (diffHours < 24 && diffHours >= 0) {
      return `${diffHours} jam lalu`;
    }
    if (diffDays < 7 && diffDays >= 0) {
      return `${diffDays} hari lalu`;
    }

    const day = date.getDate();
    const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    return `${day} ${months[date.getMonth()]}`;
  };

  // Filter daftar berita
  const filteredNews = news.filter((item) => {
    if (activeSentimentFilter === "ALL") return true;
    const s = (item.sentiment || "neutral").toLowerCase();
    if (activeSentimentFilter === "POSITIVE") return s === "positive" || s === "positif";
    if (activeSentimentFilter === "NEUTRAL") return s === "neutral" || s === "netral";
    if (activeSentimentFilter === "NEGATIVE") return s === "negative" || s === "negatif";
    return true;
  });

  const countPositive = news.filter((n) => (n.sentiment || "").toLowerCase().includes("pos")).length;
  const countNeutral = news.filter((n) => (n.sentiment || "").toLowerCase().includes("neu")).length;
  const countNegative = news.filter((n) => (n.sentiment || "").toLowerCase().includes("neg")).length;

  return (
    <div className="space-y-4">
      {/* Header Bagian Berita */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Berita Emiten & Analisis Sentimen
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Arus berita terkini terkait {symbol} ({companyName}) dengan klasifikasi sentimen pasar.
          </p>
        </div>

        {/* Filter Tombol Sentimen */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-1 sm:pb-0 sm:flex-wrap">
          <button
            type="button"
            onClick={() => setActiveSentimentFilter("ALL")}
            className={`min-h-[34px] whitespace-nowrap shrink-0 px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
              activeSentimentFilter === "ALL"
                ? "bg-slate-900 text-white border-slate-900 dark:bg-white dark:text-slate-950 dark:border-white"
                : "bg-slate-100 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800"
            }`}
          >
            Semua ({news.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveSentimentFilter("POSITIVE")}
            className={`min-h-[34px] whitespace-nowrap shrink-0 px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
              activeSentimentFilter === "POSITIVE"
                ? "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-[#062c19] dark:text-[#2fe695] dark:border-[#0e4429]"
                : "bg-slate-100 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-emerald-50/70 dark:hover:bg-[#062c19]/40"
            }`}
          >
            Positif ({countPositive})
          </button>
          <button
            type="button"
            onClick={() => setActiveSentimentFilter("NEUTRAL")}
            className={`min-h-[34px] whitespace-nowrap shrink-0 px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
              activeSentimentFilter === "NEUTRAL"
                ? "bg-slate-200 text-slate-900 border-slate-300 dark:bg-slate-700 dark:text-white dark:border-slate-500"
                : "bg-slate-100 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-200 dark:hover:bg-slate-800"
            }`}
          >
            Netral ({countNeutral})
          </button>
          <button
            type="button"
            onClick={() => setActiveSentimentFilter("NEGATIVE")}
            className={`min-h-[34px] whitespace-nowrap shrink-0 px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer border ${
              activeSentimentFilter === "NEGATIVE"
                ? "bg-rose-50 text-rose-800 border-rose-300 dark:bg-[#2a0e12] dark:text-[#f87171] dark:border-[#4c151c]"
                : "bg-slate-100 dark:bg-slate-800/40 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-rose-50/70 dark:hover:bg-[#2a0e12]/40"
            }`}
          >
            Negatif ({countNegative})
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="rounded-xl sm:rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0c0e14] overflow-hidden animate-pulse"
            >
              <div className="aspect-[16/10] bg-slate-200 dark:bg-slate-800/60"></div>
              <div className="p-2.5 sm:p-4 space-y-2 sm:space-y-2.5">
                <div className="h-3.5 sm:h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4"></div>
                <div className="h-6 sm:h-8 bg-slate-100 dark:bg-slate-800/40 rounded-md w-full"></div>
                <div className="h-3 bg-slate-100 dark:bg-slate-800/30 rounded-md w-1/2 pt-1"></div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="p-6 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span className="text-xs">{error}</span>
          </div>
          <button
            onClick={fetchNews}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700 transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Muat Ulang
          </button>
        </div>
      )}

      {/* Empty State: Jujur & Transparan Jika Belum Ada Berita Khusus Emiten */}
      {!isLoading && !error && filteredNews.length === 0 && (
        <div className="py-12 px-6 text-center rounded-2xl border border-dashed border-slate-200 dark:border-white/10 bg-transparent text-slate-500 dark:text-slate-400 text-xs space-y-1.5">
          <p className="font-semibold text-slate-700 dark:text-slate-200 text-sm">
            Belum ada publikasi berita terbaru khusus emiten {symbol} ({companyName}).
          </p>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 max-w-md mx-auto">
            Arus berita disaring ketat berdasarkan relevansi langsung dengan aksi korporasi dan kinerja {symbol} tanpa pencampuran berita bursa acak.
          </p>
        </div>
      )}

      {/* Grid Kartu Berita: 2 kolom di HP (2x2), 3 kolom di desktop */}
      {!isLoading && !error && filteredNews.length > 0 && (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {filteredNews.map((item) => {
            const cleanSource = (item.source || "Media Finansial")
              .replace(/^https?:\/\//i, "")
              .replace(/^www\./i, "")
              .replace(/\/.*$/, "");

            return (
              <article
                key={item.id}
                className="group flex flex-col rounded-xl border border-slate-200 dark:border-white/[0.08] bg-white dark:bg-[#0c0e14] overflow-hidden hover:border-slate-300 dark:hover:border-white/25 transition-colors min-w-0"
              >
                {/* 1. Gambar Artikel Full Bleed di Bagian Atas */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-900 flex items-center justify-center">
                  <img
                    src={
                      item.imageUrl ||
                      "https://awsimages.detik.net.id/visual/2026/10/19/layar-menampilkan-pergerakan-indeks-harga-saham-gabungan-ihsg-di-gedung-bursa-efek-indonesia-bei-jakarta-senin-19102026-1792382405134_169.jpeg?w=1200&q=90"
                    }
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-103"
                    onError={(e) => {
                      e.target.src =
                        "https://awsimages.detik.net.id/visual/2026/10/19/layar-menampilkan-pergerakan-indeks-harga-saham-gabungan-ihsg-di-gedung-bursa-efek-indonesia-bei-jakarta-senin-19102026-1792382405134_169.jpeg?w=1200&q=90";
                    }}
                  />

                  {/* Overlay Gradient Halus */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/40 pointer-events-none"></div>

                  {/* Badge Sumber di Pojok Kiri Atas dengan Logo Penerbit */}
                  <div className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 rounded-md bg-black/75 border border-white/10 select-none max-w-[58%] sm:max-w-[65%]">
                    <PublisherLogo source={cleanSource} className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                    <span className="text-white text-[9px] sm:text-[10px] font-semibold truncate">
                      {cleanSource}
                    </span>
                  </div>

                  {/* Sentimen di Pojok Kanan Atas */}
                  <div className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 bg-black/60 backdrop-blur-xs px-1.5 sm:px-2 py-0.5 rounded-md border border-white/10">
                    <SentimentLabel sentiment={item.sentiment} />
                  </div>

                  {/* Badge Ticker di Pojok Kiri Bawah (Jika ada emiten spesifik) */}
                  {item.symbol && item.symbol !== "IHSG" && (
                    <span className="absolute bottom-1.5 left-1.5 sm:bottom-2.5 sm:left-2.5 px-1.5 sm:px-2 py-0.5 rounded-md bg-black/80 text-white font-bold text-[9px] sm:text-[10px] tracking-wide border border-white/20 select-none">
                      {item.symbol}
                    </span>
                  )}
                </div>

                {/* 2. Isi Berita: Judul, Ringkasan, & Footer */}
                <div className="p-2.5 sm:p-4 flex flex-col justify-between flex-1 gap-2 sm:gap-3 min-w-0">
                  <div>
                    {/* Judul Berita (Monokrom Hitam / Putih, Tanpa Hover Hijau) */}
                    <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white line-clamp-3 sm:line-clamp-2 leading-snug transition-colors">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.title}
                      </a>
                    </h3>

                    {/* Ringkasan Berita (disembunyikan di HP sempit agar kartu 2x2 ringkas & rapi) */}
                    <p className="hidden sm:block text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-2 leading-relaxed">
                      {item.description || item.title}
                    </p>
                  </div>

                  {/* Baris Bawah: Waktu & Tombol Baca Berita */}
                  <div className="pt-2 sm:pt-3 border-t border-slate-100 dark:border-white/10 flex items-center justify-between gap-1 text-[10px] sm:text-xs">
                    <span className="text-[10px] sm:text-[11px] text-slate-400 flex items-center gap-1 font-sans truncate">
                      <Clock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-slate-500 shrink-0" />
                      <span className="truncate">{formatPublishedTime(item.published_at)}</span>
                    </span>

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-[10px] sm:text-xs text-slate-900 dark:text-white hover:text-slate-600 dark:hover:text-slate-300 inline-flex items-center gap-0.5 sm:gap-1 transition-colors cursor-pointer shrink-0"
                    >
                      <span className="sm:hidden">Baca</span>
                      <span className="hidden sm:inline">Baca Berita</span>
                      <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
