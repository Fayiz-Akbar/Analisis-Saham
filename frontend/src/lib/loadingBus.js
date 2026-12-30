/**
 * Reactive Loading Bus lintas-halaman untuk Investpedia.
 * Melacak siklus penuh pemuatan halaman (route transition + lazy chunk + seluruh
 * request API awal halaman) serta aksi async pengguna agar pop-up menunggu
 * bertahan hingga halaman selesai dimuat penuh lalu hilang mulus tanpa berkedip.
 */

const FLOATING_SHOW_DELAY_MS = 140;
const BLOCKING_SHOW_DELAY_MS = 40;
const PAGE_INITIAL_GRACE_MS = 420;
const PAGE_SETTLE_BUFFER_MS = 260;
const ACTION_SETTLE_BUFFER_MS = 140;
const MIN_VISIBLE_MS = 380;
const EXIT_ANIMATION_MS = 180;

let nextTaskId = 1;
const tasks = new Map();
const listeners = new Set();

let phase = "hidden"; // "hidden" | "visible" | "exiting"
let visibleSince = 0;
let showTimer = null;
let settleTimer = null;
let exitTimer = null;
let pageGraceTimer = null;

let activePageContext = null; // { key, label, subtitle, sentinelId }
let dismissedBatchId = 0;
let currentBatchId = 0;
let lastRenderedPayload = null;

let cachedSnapshot = {
  isRendered: false,
  isExiting: false,
  isDismissed: false,
  scope: "floating",
  mode: "action", // "page" | "action"
  activeCount: 0,
  title: "",
  subtitle: "",
  startedAt: 0,
};

function clearTimer(ref) {
  if (ref) clearTimeout(ref);
  return null;
}

function clearAllTimers() {
  showTimer = clearTimer(showTimer);
  settleTimer = clearTimer(settleTimer);
  exitTimer = clearTimer(exitTimer);
  pageGraceTimer = clearTimer(pageGraceTimer);
}

function countNonSentinelTasks() {
  let count = 0;
  for (const task of tasks.values()) {
    if (task.kind !== "page-sentinel") {
      count += 1;
    }
  }
  return count;
}

function resolveCurrentDisplay() {
  if (tasks.size === 0) return null;

  let blockingTask = null;
  let latestRequest = null;
  let chunkTask = null;

  for (const task of tasks.values()) {
    if (task.scope === "blocking") {
      blockingTask = task;
    }
    if (task.kind === "request") {
      latestRequest = task;
    } else if (task.kind === "chunk") {
      chunkTask = task;
    }
  }

  // Prioritas 1: Aksi blocking eksplisit (login, order, kuis, simulasi, simpan CMS)
  if (blockingTask) {
    return {
      scope: "blocking",
      mode: "action",
      title: blockingTask.label,
      subtitle: blockingTask.subtitle || "",
      activeCount: Math.max(1, countNonSentinelTasks()),
    };
  }

  // Prioritas 2: Siklus pemuatan halaman aktif -> judul halaman tetap konsisten,
  // subjudul mengikuti proses aktual yang sedang berjalan hingga halaman selesai penuh.
  if (activePageContext) {
    const liveDetail =
      latestRequest?.label ||
      chunkTask?.subtitle ||
      activePageContext.subtitle ||
      "Menyiapkan data halaman.";

    return {
      scope: "floating",
      mode: "page",
      title: activePageContext.label,
      subtitle: liveDetail,
      activeCount: countNonSentinelTasks(),
    };
  }

  // Prioritas 3: Request tunggal/aksi non-blocking di dalam halaman
  const primary = latestRequest || chunkTask || Array.from(tasks.values())[0];
  return {
    scope: "floating",
    mode: "action",
    title: primary?.label || "Memuat data",
    subtitle: primary?.subtitle || "",
    activeCount: Math.max(1, countNonSentinelTasks()),
  };
}

function rebuildSnapshot() {
  const liveDisplay = resolveCurrentDisplay();
  const payload = liveDisplay || (phase !== "hidden" ? lastRenderedPayload : null);

  if (liveDisplay) {
    lastRenderedPayload = liveDisplay;
  } else if (phase === "hidden") {
    lastRenderedPayload = null;
  }

  const scope = payload?.scope === "blocking" ? "blocking" : "floating";
  const isDismissed =
    scope === "floating" && dismissedBatchId !== 0 && dismissedBatchId === currentBatchId;

  const isRendered = phase !== "hidden" && Boolean(payload) && !isDismissed;

  cachedSnapshot = {
    isRendered,
    isExiting: phase === "exiting",
    isDismissed,
    scope,
    mode: payload?.mode || "action",
    activeCount: payload?.activeCount || 0,
    title: payload?.title || "",
    subtitle: payload?.subtitle || "",
    startedAt: visibleSince,
  };
}

function emit() {
  rebuildSnapshot();
  for (const listener of listeners) {
    listener();
  }
}

function beginExitTransition() {
  if (tasks.size > 0) return;

  if (phase === "hidden") {
    activePageContext = null;
    lastRenderedPayload = null;
    emit();
    return;
  }

  if (phase === "exiting") return;

  phase = "exiting";
  emit();

  exitTimer = clearTimer(exitTimer);
  exitTimer = setTimeout(() => {
    exitTimer = null;
    if (tasks.size === 0) {
      phase = "hidden";
      visibleSince = 0;
      activePageContext = null;
      lastRenderedPayload = null;
      emit();
    }
  }, EXIT_ANIMATION_MS);
}

function scheduleVisibilityUpdate({ immediate = false } = {}) {
  const liveDisplay = resolveCurrentDisplay();

  if (liveDisplay) {
    // Ada pekerjaan aktif: batalkan penutupan atau transisi keluar
    settleTimer = clearTimer(settleTimer);
    exitTimer = clearTimer(exitTimer);

    if (phase === "visible") {
      emit();
      return;
    }

    if (phase === "exiting") {
      phase = "visible";
      emit();
      return;
    }

    if (immediate) {
      showTimer = clearTimer(showTimer);
      phase = "visible";
      visibleSince = Date.now();
      emit();
      return;
    }

    const delay =
      liveDisplay.scope === "blocking" ? BLOCKING_SHOW_DELAY_MS : FLOATING_SHOW_DELAY_MS;

    if (showTimer) {
      if (liveDisplay.scope === "blocking") {
        showTimer = clearTimer(showTimer);
      } else {
        emit();
        return;
      }
    }

    showTimer = setTimeout(() => {
      showTimer = null;
      if (tasks.size > 0) {
        phase = "visible";
        visibleSince = Date.now();
        emit();
      }
    }, delay);

    emit();
    return;
  }

  // Semua task sudah selesai (tasks.size === 0)
  showTimer = clearTimer(showTimer);

  if (phase === "hidden") {
    activePageContext = null;
    lastRenderedPayload = null;
    emit();
    return;
  }

  // Tahan sebentar (settle buffer + min visible) agar fetch berantai pada halaman
  // yang sama tidak membuat pop-up menghilang lalu muncul kembali.
  const elapsed = visibleSince ? Date.now() - visibleSince : MIN_VISIBLE_MS;
  const minRemain = Math.max(0, MIN_VISIBLE_MS - elapsed);
  const settleBuffer = activePageContext ? PAGE_SETTLE_BUFFER_MS : ACTION_SETTLE_BUFFER_MS;
  const waitMs = Math.max(minRemain, settleBuffer);

  settleTimer = clearTimer(settleTimer);
  settleTimer = setTimeout(() => {
    settleTimer = null;
    if (tasks.size === 0) {
      beginExitTransition();
    }
  }, waitMs);
}

/**
 * Memulai siklus pemuatan halaman penuh saat rute/halaman berpindah.
 * Pop-up langsung muncul di atas tengah di bawah header dan tetap aktif sampai
 * seluruh chunk + request data awal halaman tuntas.
 */
export function beginPageLoad(
  pageKey,
  { label = "Memuat halaman", subtitle = "Menyiapkan tampilan dan data terbaru." } = {}
) {
  // Bersihkan sentinel halaman sebelumnya bila user berpindah cepat
  if (activePageContext?.sentinelId) {
    tasks.delete(activePageContext.sentinelId);
  }
  pageGraceTimer = clearTimer(pageGraceTimer);

  if (tasks.size === 0) {
    currentBatchId += 1;
    dismissedBatchId = 0;
  } else {
    // Navigasi ke halaman baru selalu menampilkan kembali pop-up meski batch sebelumnya ditutup
    dismissedBatchId = 0;
  }

  const sentinelId = `page-${nextTaskId++}`;
  activePageContext = {
    key: String(pageKey || "page"),
    label,
    subtitle,
    sentinelId,
  };

  tasks.set(sentinelId, {
    id: sentinelId,
    kind: "page-sentinel",
    label,
    subtitle,
    scope: "floating",
    createdAt: Date.now(),
  });

  scheduleVisibilityUpdate({ immediate: true });

  pageGraceTimer = setTimeout(() => {
    pageGraceTimer = null;
    if (tasks.has(sentinelId)) {
      tasks.delete(sentinelId);
      scheduleVisibilityUpdate();
    }
  }, PAGE_INITIAL_GRACE_MS);

  return sentinelId;
}

/**
 * Memperpanjang masa tunggu singkat setelah lazy route (Suspense) selesai dimuat,
 * agar fetch useEffect pertama dari halaman yang baru termount langsung tersambung.
 */
export function extendPageLoadGrace() {
  if (!activePageContext) return;
  const { sentinelId, label, subtitle } = activePageContext;
  pageGraceTimer = clearTimer(pageGraceTimer);

  tasks.set(sentinelId, {
    id: sentinelId,
    kind: "page-sentinel",
    label,
    subtitle,
    scope: "floating",
    createdAt: Date.now(),
  });

  scheduleVisibilityUpdate({ immediate: true });

  pageGraceTimer = setTimeout(() => {
    pageGraceTimer = null;
    if (tasks.has(sentinelId)) {
      tasks.delete(sentinelId);
      scheduleVisibilityUpdate();
    }
  }, PAGE_INITIAL_GRACE_MS);
}

/**
 * Mendaftarkan task loading (request API atau unduhan lazy chunk).
 */
export function startLoadingTask({
  label = "Memuat data",
  subtitle = "",
  scope = "floating",
  kind = "request",
} = {}) {
  const id = `lt-${nextTaskId++}`;
  if (tasks.size === 0) {
    currentBatchId += 1;
    dismissedBatchId = 0;
  }

  tasks.set(id, {
    id,
    kind,
    label,
    subtitle,
    scope: scope === "blocking" ? "blocking" : "floating",
    createdAt: Date.now(),
  });

  scheduleVisibilityUpdate({ immediate: kind === "chunk" });
  return id;
}

export function endLoadingTask(id) {
  if (!id || !tasks.has(id)) return;
  tasks.delete(id);
  scheduleVisibilityUpdate();
}

export function dismissFloatingPopup() {
  if (cachedSnapshot.scope === "blocking") return;
  dismissedBatchId = currentBatchId;
  emit();
}

export function resetLoadingBus() {
  clearAllTimers();
  tasks.clear();
  phase = "hidden";
  visibleSince = 0;
  activePageContext = null;
  lastRenderedPayload = null;
  dismissedBatchId = 0;
  emit();
}

export function subscribeLoading(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getLoadingSnapshot() {
  return cachedSnapshot;
}

export async function trackLoadingPromise(promiseOrFn, options = {}) {
  const taskId = startLoadingTask(options);
  try {
    return typeof promiseOrFn === "function" ? await promiseOrFn() : await promiseOrFn;
  } finally {
    endLoadingTask(taskId);
  }
}

/**
 * Memetakan endpoint REST API menjadi pesan tunggu bahasa Indonesia
 * yang spesifik, aktif, dan ringkas untuk pop-up loading global.
 */
export function inferLoadingMetaFromRequest(path = "", method = "GET") {
  const cleanPath = String(path || "").split("?")[0];
  const upperMethod = String(method || "GET").toUpperCase();

  // Auth
  if (cleanPath === "/auth/login" || cleanPath === "/auth/admin/login") {
    return {
      label: "Memverifikasi akun",
      subtitle: "Memeriksa kredensial dan membuka sesi portal.",
      scope: "blocking",
    };
  }
  if (cleanPath === "/auth/register") {
    return {
      label: "Mendaftarkan akun baru",
      subtitle: "Menyiapkan profil dan ruang belajar Anda.",
      scope: "blocking",
    };
  }
  if (cleanPath === "/auth/me" && upperMethod === "PATCH") {
    return {
      label: "Menyimpan profil",
      subtitle: "Memperbarui informasi akun Anda.",
      scope: "blocking",
    };
  }

  // Virtual Trading & Portfolio
  if (cleanPath === "/virtual-trade/execute") {
    return {
      label: "Mengeksekusi order virtual",
      subtitle: "Menghitung lot, biaya transaksi, dan saldo kas.",
      scope: "blocking",
    };
  }
  if (cleanPath.startsWith("/virtual-trade/quote/")) {
    const sym = decodeURIComponent(cleanPath.split("/").pop() || "").toUpperCase();
    return {
      label: sym ? `Memuat harga acuan ${sym}` : "Memuat harga acuan",
      subtitle: "Mengambil kuotasi bursa terbaru.",
      scope: "floating",
    };
  }
  if (cleanPath.startsWith("/virtual-trade/")) {
    return {
      label: "Memuat akun simulasi",
      subtitle: "Menyinkronkan saldo dan riwayat transaksi.",
      scope: "floating",
    };
  }
  if (cleanPath === "/portfolio/health-score") {
    return {
      label: "Menghitung skor kesehatan portofolio",
      subtitle: "Menganalisis diversifikasi, risiko, dan kinerja aset.",
      scope: "floating",
    };
  }
  if (cleanPath.startsWith("/portfolio/")) {
    return {
      label: "Memuat portofolio virtual",
      subtitle: "Menghitung nilai aset dan imbal hasil terkini.",
      scope: "floating",
    };
  }

  // Simulations
  if (cleanPath === "/simulation/dca") {
    return {
      label: "Menjalankan simulasi DCA",
      subtitle: "Menghitung akumulasi berkala berdasarkan data historis.",
      scope: "blocking",
    };
  }
  if (cleanPath === "/simulation/historical") {
    return {
      label: "Menghitung backtest historis",
      subtitle: "Memproses kurva imbal hasil dan drawdown periode terpilih.",
      scope: "blocking",
    };
  }

  // AI Endpoints
  if (cleanPath === "/ai/market-analysis") {
    return {
      label: "Menyusun analisis sentimen pasar",
      subtitle: "Merangkum pergerakan indeks, sektor, dan berita makro.",
      scope: "blocking",
    };
  }
  if (cleanPath === "/ai/tutor" || cleanPath === "/ai/assistant") {
    return {
      label: "Menyiapkan jawaban AI",
      subtitle: "Memeriksa konteks materi dan data emiten terkait.",
      scope: "floating",
    };
  }

  // Learning & Quiz
  if (cleanPath.endsWith("/quiz/submit")) {
    return {
      label: "Menilai jawaban kuis",
      subtitle: "Menghitung skor evaluasi dan menyiapkan pembahasan.",
      scope: "blocking",
    };
  }
  if (cleanPath.includes("/quiz")) {
    return {
      label: "Memuat evaluasi kuis",
      subtitle: "Menyiapkan daftar soal modul.",
      scope: "floating",
    };
  }
  if (cleanPath.startsWith("/learning/lessons/")) {
    return {
      label: upperMethod === "POST" ? "Menyimpan progres materi" : "Memuat materi belajar",
      subtitle:
        upperMethod === "POST"
          ? "Memperbarui status penyelesaian modul."
          : "Menyiapkan konten terstruktur dan catatan.",
      scope: "floating",
    };
  }
  if (cleanPath.startsWith("/learning/notes")) {
    return {
      label: upperMethod === "GET" ? "Memuat catatan belajar" : "Menyimpan catatan",
      subtitle: "Menyinkronkan catatan pribadi Anda.",
      scope: "floating",
    };
  }
  if (cleanPath.startsWith("/learning/")) {
    return {
      label: "Memuat kurikulum belajar",
      subtitle: "Mengambil daftar kursus, modul, dan progres.",
      scope: "floating",
    };
  }

  // Admin CMS
  if (cleanPath.startsWith("/admin/")) {
    if (upperMethod !== "GET") {
      return {
        label:
          upperMethod === "DELETE"
            ? "Menghapus data CMS"
            : "Menyimpan perubahan CMS",
        subtitle: "Memperbarui database kurikulum Investpedia.",
        scope: "blocking",
      };
    }
    return {
      label: "Memuat data portal admin",
      subtitle: "Mengambil struktur kursus, materi, dan bank soal.",
      scope: "floating",
    };
  }

  // Stocks & Market
  if (cleanPath === "/stocks/market-sentiment") {
    return {
      label: "Memuat sentimen pasar",
      subtitle: "Mengambil indeks IDX, global, komoditas, dan rotasi sektor.",
      scope: "floating",
    };
  }
  if (cleanPath === "/stocks/screener") {
    return {
      label: "Menyaring saham IDX80",
      subtitle: "Menerapkan kriteria valuasi dan fundamental terpilih.",
      scope: "floating",
    };
  }
  if (cleanPath === "/stocks/compare") {
    return {
      label: "Membandingkan emiten",
      subtitle: "Menyelaraskan metrik valuasi, profitabilitas, dan harga.",
      scope: "floating",
    };
  }
  if (cleanPath === "/stocks/search") {
    return {
      label: "Mencari emiten bursa",
      subtitle: "Memeriksa daftar saham IDX.",
      scope: "floating",
    };
  }
  if (cleanPath === "/stocks/market-overview") {
    return {
      label: "Memuat ringkasan indeks",
      subtitle: "Mengambil tren pergerakan indeks pasar.",
      scope: "floating",
    };
  }
  const stockDetailMatch = cleanPath.match(
    /^\/stocks\/([^/]+)\/(quote|history|financial-history|news)$/
  );
  if (stockDetailMatch) {
    const sym = decodeURIComponent(stockDetailMatch[1]).toUpperCase();
    const kind = stockDetailMatch[2];
    if (kind === "quote") {
      return {
        label: `Memuat data ${sym}`,
        subtitle: "Mengambil harga terkini dan ringkasan fundamental.",
        scope: "floating",
      };
    }
    if (kind === "history") {
      return {
        label: `Memuat grafik ${sym}`,
        subtitle: "Mengambil data candlestick periode terpilih.",
        scope: "floating",
      };
    }
    if (kind === "financial-history") {
      return {
        label: `Memuat laporan keuangan ${sym}`,
        subtitle: "Mengambil riwayat laba rugi, neraca, dan rasio.",
        scope: "floating",
      };
    }
    if (kind === "news") {
      return {
        label: `Memuat berita ${sym}`,
        subtitle: "Mengumpulkan artikel terbaru terkait emiten.",
        scope: "floating",
      };
    }
  }
  if (cleanPath.startsWith("/stocks")) {
    return {
      label: "Memuat katalog saham IDX80",
      subtitle: "Mengambil daftar emiten dan data pasar terbaru.",
      scope: "floating",
    };
  }
  if (cleanPath.startsWith("/news")) {
    return {
      label: "Memuat berita pasar",
      subtitle: "Mengambil arus berita finansial terkini.",
      scope: "floating",
    };
  }
  if (cleanPath.startsWith("/watchlist")) {
    return {
      label: upperMethod === "GET" ? "Memuat watchlist" : "Memperbarui watchlist",
      subtitle: "Menyinkronkan daftar saham pantauan Anda.",
      scope: "floating",
    };
  }

  return {
    label: upperMethod === "GET" ? "Memuat data" : "Memproses permintaan",
    subtitle: "Menghubungkan ke server Investpedia.",
    scope: upperMethod === "GET" ? "floating" : "blocking",
  };
}
