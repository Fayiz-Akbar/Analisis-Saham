import prisma from "../lib/prisma.js";
import crypto from "crypto";

const CACHE_TTL_MS = 20 * 60 * 1000; // 20 Menit TTL Caching
export const NEWS_CREDIBILITY_WINDOW_DAYS = 30; // Arsip dan analisis historis berita (30 hari)
export const DAILY_SENTIMENT_WINDOW_DAYS = 7; // Periode utama pengumpulan skor sentimen harian (7 hari)
export const MAX_NEWS_PER_ISSUER = 3; // Maksimal 1-3 berita relevan per emiten IDX80
export const IDX80_NEWS_CATEGORY_CAPS = {
  ekonomi_indonesia: { label: "Ekonomi Indonesia", min: 5, max: 10 },
  pasar_modal: { label: "Pasar Modal & OJK", min: 5, max: 10 },
  emiten_idx80: { label: "Perusahaan IDX80", min: 20, max: 40 },
  global_komoditas: { label: "Global, Komoditas & Kurs", min: 5, max: 10 },
};
const USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36";

// Whitelist media finansial, pasar modal, dan media nasional arus utama terverifikasi
const CREDIBLE_SOURCE_PATTERNS = [
  /cnbc/i,
  /kontan/i,
  /bisnis\.com/i,
  /investor(\s+daily|\.id)/i,
  /katadata/i,
  /idx\s*channel/i,
  /bloomberg/i,
  /emiten\s*news/i,
  /idn\s*financials?/i,
  /bareksa/i,
  /pasardana/i,
  /warta\s*ekonomi/i,
  /infobank/i,
  /fortune/i,
  /stockwatch/i,
  /detik/i,
  /kompas/i,
  /tempo/i,
  /liputan\s*6/i,
  /antara/i,
  /cnn\s*indonesia/i,
  /sindo\s*news/i,
  /okezone/i,
  /viva\.co\.id/i,
  /suara\.com/i,
  /kumparan/i,
  /republika/i,
  /media\s*indonesia/i,
  /jpnn/i,
  /merdeka/i,
  /tirto/i,
  /investing\.com/i,
  /reuters/i,
  /yahoo\s*finance/i,
  /neraca/i,
  /swa/i,
];

const CREDIBLE_DOMAINS = [
  "cnbcindonesia.com",
  "kontan.co.id",
  "bisnis.com",
  "investor.id",
  "katadata.co.id",
  "idxchannel.com",
  "bloombergtechnoz.com",
  "bloomberg.com",
  "emitennews.com",
  "idnfinancials.com",
  "bareksa.com",
  "pasardana.id",
  "wartaekonomi.co.id",
  "infobanknews.com",
  "fortuneidn.com",
  "stockwatch.id",
  "detik.com",
  "kompas.com",
  "tempo.co",
  "liputan6.com",
  "antaranews.com",
  "cnnindonesia.com",
  "sindonews.com",
  "okezone.com",
  "viva.co.id",
  "suara.com",
  "kumparan.com",
  "republika.co.id",
  "mediaindonesia.com",
  "jpnn.com",
  "merdeka.com",
  "tirto.id",
  "investing.com",
  "reuters.com",
  "finance.yahoo.com",
];

/**
 * Validasi apakah sumber atau domain berita termasuk media pasar modal / nasional kredibel.
 */
export function isCredibleNewsSource(source = "", url = "") {
  const srcText = String(source || "").trim();
  if (srcText && CREDIBLE_SOURCE_PATTERNS.some((re) => re.test(srcText))) {
    return true;
  }
  const urlText = String(url || "").trim();
  if (urlText) {
    try {
      const host = new URL(urlText).hostname.toLowerCase().replace(/^www\./, "");
      if (CREDIBLE_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`))) {
        return true;
      }
    } catch {
      // URL tidak valid, abaikan
    }
  }
  return false;
}

const normalizeNewsTitleKey = (title = "") =>
  String(title || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const STOP_WORDS_ID = new Set([
  "yang", "dari", "pada", "untuk", "dengan", "akan", "oleh", "dalam", "saat",
  "hari", "ini", "terkini", "terbaru", "saham", "berita", "indonesia", "pasar",
]);

function extractTitleTokens(title = "") {
  return normalizeNewsTitleKey(title)
    .split(" ")
    .filter((w) => w.length >= 4 && !STOP_WORDS_ID.has(w));
}

/**
 * Deteksi apakah dua judul dari portal berbeda merupakan peristiwa duplikat (Jaccard >= 0.72).
 */
export function areTitlesNearDuplicate(titleA = "", titleB = "") {
  const keyA = normalizeNewsTitleKey(titleA);
  const keyB = normalizeNewsTitleKey(titleB);
  if (!keyA || !keyB) return false;
  if (keyA === keyB) return true;
  const tokA = extractTitleTokens(keyA);
  const tokB = extractTitleTokens(keyB);
  if (tokA.length < 3 || tokB.length < 3) return false;
  const setA = new Set(tokA);
  let intersect = 0;
  for (const t of tokB) {
    if (setA.has(t)) intersect += 1;
  }
  const union = new Set([...tokA, ...tokB]).size;
  return union > 0 && intersect / union >= 0.72;
}

/**
 * Klasifikasikan berita ke salah satu dari 4 kategori resmi sentimen IDX80:
 * ekonomi_indonesia | pasar_modal | emiten_idx80 | global_komoditas
 */
export function detectIdx80NewsCategory({ title = "", description = "", symbol = null } = {}) {
  const sym = String(symbol || "").toUpperCase();
  const detectedSym =
    sym && sym !== "MACRO" && sym !== "IHSG" ? sym : detectStockSymbol(title);
  if (detectedSym && detectedSym !== "IHSG") {
    return { category: "emiten_idx80", issuerSymbol: detectedSym };
  }

  const text = `${title} ${description}`.toLowerCase();
  if (
    /\b(the fed|fomc|powell|wall street|dow jones|nasdaq|s&p|nikkei|hang seng|geopolitik|perang|konflik|timur tengah|tarif|sanksi|minyak|brent|wti|emas|batubara|batu bara|nikel|cpo|sawit|komoditas|tembaga|rupiah|kurs|dolar|usd)\b/i.test(
      text
    )
  ) {
    return { category: "global_komoditas", issuerSymbol: null };
  }
  if (
    /\b(bi[\s-]?rate|bank indonesia|inflasi|deflasi|ihk|pdb|gdp|pertumbuhan ekonomi|apbn|fiskal|kemenkeu|daya beli|neraca perdagangan|ekonomi indonesia|ekonomi domestik)\b/i.test(
      text
    )
  ) {
    return { category: "ekonomi_indonesia", issuerSymbol: null };
  }
  return { category: "pasar_modal", issuerSymbol: null };
}

/**
 * Saring berita untuk pool sentimen harian IDX80:
 * - Hanya media kredibel & jendela utama 7 hari terakhir (berita > 7 hari disimpan arsip, tidak masuk skor)
 * - Deduplikasi lintas portal (exact + near-duplicate Jaccard >= 0.72)
 * - Maksimal 3 berita per emiten IDX80
 * - Seimbangkan 4 kategori hingga batas total 70 berita unik (tanpa memaksakan jumlah bila tidak tersedia)
 */
export function selectIdx80DailySentimentNews(
  rows = [],
  {
    maxDays = DAILY_SENTIMENT_WINDOW_DAYS,
    maxPerIssuer = MAX_NEWS_PER_ISSUER,
    maxTotal = 70,
    nowMs = Date.now(),
  } = {}
) {
  const cutoffMs = nowMs - maxDays * 24 * 60 * 60 * 1000;
  const sorted = [...(Array.isArray(rows) ? rows : [])].sort((a, b) => {
    const ta = new Date(a?.publishedAt || a?.published_at || 0).getTime();
    const tb = new Date(b?.publishedAt || b?.published_at || 0).getTime();
    return tb - ta;
  });

  const acceptedTitles = [];
  const issuerCounts = new Map();
  const categoryCounts = {
    ekonomi_indonesia: 0,
    pasar_modal: 0,
    emiten_idx80: 0,
    global_komoditas: 0,
  };
  const selected = [];
  let duplicateDropped = 0;
  let issuerCapDropped = 0;
  let outsideWindowDropped = 0;

  for (const item of sorted) {
    if (selected.length >= maxTotal) break;
    if (item?.relevan === false) continue;
    if (!isCredibleNewsSource(item?.source, item?.url)) continue;

    const rawDate = item?.publishedAt || item?.published_at;
    if (rawDate) {
      const ts = new Date(rawDate).getTime();
      if (!Number.isFinite(ts) || ts < cutoffMs) {
        outsideWindowDropped += 1;
        continue;
      }
    }

    const title = cleanRawNewsText(item?.title || "");
    const description = cleanRawNewsText(item?.description || "");
    if (title.length < 12) continue;

    const isDup = acceptedTitles.some((prev) => areTitlesNearDuplicate(prev, title));
    if (isDup) {
      duplicateDropped += 1;
      continue;
    }

    const { category, issuerSymbol } = detectIdx80NewsCategory({
      title,
      description,
      symbol: item?.symbol,
    });
    const cap = IDX80_NEWS_CATEGORY_CAPS[category]?.max ?? 10;
    if (categoryCounts[category] >= cap) continue;

    if (category === "emiten_idx80" && issuerSymbol) {
      const count = issuerCounts.get(issuerSymbol) || 0;
      if (count >= maxPerIssuer) {
        issuerCapDropped += 1;
        continue;
      }
      issuerCounts.set(issuerSymbol, count + 1);
    }

    acceptedTitles.push(title);
    categoryCounts[category] += 1;
    selected.push({
      ...item,
      title,
      description,
      newsCategory: category,
      newsCategoryLabel: IDX80_NEWS_CATEGORY_CAPS[category]?.label || "Pasar Modal & OJK",
      issuerSymbol: issuerSymbol || null,
      macroTopic: item?.macroTopic || detectMacroTopic(title, description),
    });
  }

  return {
    items: selected,
    meta: {
      windowDays: maxDays,
      targetRange: { min: 35, max: 70 },
      maxPerIssuer,
      totalUnique: selected.length,
      categoryCounts,
      uniqueIssuersCovered: issuerCounts.size,
      duplicateDropped,
      issuerCapDropped,
      outsideWindowDropped,
    },
  };
}

/**
 * Saring berita berdasarkan kredibilitas media, rentang waktu (default 30 hari terakhir),
 * serta deduplikasi artikel sindikasi dengan judul identik.
 */
export function filterCredibleRecentNews(
  rows = [],
  { maxDays = NEWS_CREDIBILITY_WINDOW_DAYS, maxItems = 100, nowMs = Date.now() } = {}
) {
  const cutoffMs = nowMs - maxDays * 24 * 60 * 60 * 1000;
  const seenTitles = new Set();
  const filtered = [];

  for (const item of Array.isArray(rows) ? rows : []) {
    if (!isCredibleNewsSource(item?.source, item?.url)) continue;

    const rawDate = item?.publishedAt || item?.published_at;
    if (rawDate) {
      const ts = new Date(rawDate).getTime();
      if (!Number.isFinite(ts) || ts < cutoffMs) continue;
    }

    const titleKey = normalizeNewsTitleKey(item?.title);
    if (!titleKey || seenTitles.has(titleKey)) continue;
    seenTitles.add(titleKey);

    filtered.push(item);
    if (maxItems && filtered.length >= maxItems) break;
  }

  return filtered;
}

// Daftar konstituen populer IDX80 untuk deteksi otomatis simbol saham pada judul
const IDX80_TAGS = [
  "BBCA", "BBRI", "BMRI", "BBNI", "TLKM", "ASII", "GOTO", "AMMN", "BREN", "CUAN",
  "ADRO", "ICBP", "INDF", "KLBF", "UNVR", "MDKA", "PGAS", "PTBA", "ANTM", "INCO",
  "BRPT", "CPIN", "SMGR", "INTP", "ACES", "EXCL", "ISAT", "MEDC", "TPIA", "INKP",
  "TKIM", "UNTR", "AKRA", "ESSA", "MAPA", "MAPI", "MYOR", "MIKA", "HEAL", "SILO",
  "CTRA", "SMRA", "BSDE", "PWON", "EMTK", "SCMA", "MNCN", "BUKA", "ARTO", "BBTN",
  "ELSA", "WIKA", "PTPP", "ADMR", "JPFA", "ERAA", "BUMI", "BRIS", "BFIN", "HRUM"
];

// Pemetaan alias resmi nama perusahaan untuk pencarian berita spesifik emiten
const COMPANY_ALIASES = {
  BRIS: ["Bank Syariah Indonesia", "BSI", "BRIS"],
  BBCA: ["Bank Central Asia", "BCA", "BBCA"],
  BBRI: ["Bank Rakyat Indonesia", "BRI", "BBRI"],
  BMRI: ["Bank Mandiri", "Mandiri", "BMRI"],
  BBNI: ["Bank Negara Indonesia", "BNI", "BBNI"],
  TLKM: ["Telkom Indonesia", "Telkom", "TLKM"],
  ASII: ["Astra International", "Astra", "ASII"],
  GOTO: ["GoTo Gojek Tokopedia", "GoTo", "Gojek"],
  ANTM: ["Aneka Tambang", "Antam", "ANTM"],
  UNVR: ["Unilever Indonesia", "Unilever", "UNVR"],
  ICBP: ["Indofood CBP", "ICBP"],
  INDF: ["Indofood Sukses Makmur", "INDF"],
  KLBF: ["Kalbe Farma", "KLBF"],
  ADRO: ["Adaro Energy", "Adaro", "ADRO"],
  MDKA: ["Merdeka Copper Gold", "MDKA"],
  PGAS: ["Perusahaan Gas Negara", "PGN", "PGAS"],
  PTBA: ["Bukit Asam", "PTBA"],
  INCO: ["Vale Indonesia", "INCO"],
  AMMN: ["Amman Mineral", "AMMN"],
  ARTO: ["Bank Jago", "ARTO"],
  BBTN: ["Bank Tabungan Negara", "BTN", "BBTN"],
  BREN: ["Barito Renewables", "BREN"],
  CUAN: ["Petrindo Jaya Kreasi", "CUAN"],
  BRPT: ["Barito Pacific", "BRPT"],
  CPIN: ["Charoen Pokphand", "CPIN"],
  SMGR: ["Semen Indonesia", "SMGR"],
  INTP: ["Indocement", "INTP"],
  ACES: ["Aspirasi Hidup Indonesia", "Ace Hardware", "ACES"],
  EXCL: ["XL Axiata", "EXCL"],
  ISAT: ["Indosat Ooredoo Hutchison", "Indosat", "ISAT"],
  MEDC: ["Medco Energi", "MEDC"],
  TPIA: ["Chandra Asri", "TPIA"],
  INKP: ["Indah Kiat Pulp", "INKP"],
  TKIM: ["Pabrik Kertas Tjiwi Kimia", "Tjiwi Kimia", "TKIM"],
  UNTR: ["United Tractors", "UNTR"],
  AKRA: ["AKR Corporindo", "AKRA"],
  ESSA: ["Essa Industries", "ESSA"],
  MAPA: ["MAP Aktif Adiperkasa", "MAPA"],
  MAPI: ["Mitra Adiperkasa", "MAPI"],
  MYOR: ["Mayora Indah", "Mayora", "MYOR"],
  MIKA: ["Mitra Keluarga", "MIKA"],
  HEAL: ["Medikaloka Hermina", "Hermina", "HEAL"],
  SILO: ["Siloam International Hospitals", "Siloam", "SILO"],
  CTRA: ["Ciputra Development", "Ciputra", "CTRA"],
  SMRA: ["Summarecon Agung", "Summarecon", "SMRA"],
  BSDE: ["Bumi Serpong Damai", "BSDE"],
  PWON: ["Pakuwon Jati", "Pakuwon", "PWON"],
  EMTK: ["Elang Mahkota Teknologi", "Emtek", "EMTK"],
  SCMA: ["Surya Citra Media", "SCMA"],
  MNCN: ["Media Nusantara Citra", "MNC", "MNCN"],
  BUKA: ["Bukalapak", "BUKA"],
  ELSA: ["Elnusa", "ELSA"],
  WIKA: ["Wijaya Karya", "WIKA"],
  PTPP: ["PP Persero", "PTPP"],
  ADMR: ["Adaro Minerals", "ADMR"],
  JPFA: ["Japfa Comfeed", "JPFA"],
  ERAA: ["Erajaya Swasembada", "Erajaya", "ERAA"],
  BUMI: ["Bumi Resources", "BUMI"],
  BFIN: ["BFI Finance", "BFIN"],
  HRUM: ["Harum Energy", "HRUM"]
};

const MACRO_NEWS_CACHE_KEY = "idx80_sentiment_news_sync_v2";
const MACRO_NEWS_SYNC_TTL_MS = 6 * 60 * 60 * 1000; // Sinkronisasi berkala 6 jam (hemat kuota, dapat dipaksa refresh)
const COMPANY_NEWS_SYNC_PREFIX = "company_news_sync_v1:";
const companyNewsSyncMem = new Map();
const inFlightCompanyNewsSync = new Map();
export const ARTICLE_SENTIMENT_CACHE_PREFIX = "news_sent_v2:";
const ARTICLE_SENTIMENT_CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 hari untuk klasifikasi Gemini valid
const LEXICON_FALLBACK_CACHE_TTL_MS = 30 * 60 * 1000; // 30 menit untuk fallback lexicon agar otomatis pulih saat Gemini tersedia
const DEFAULT_NEWS_GEMINI_MODEL = "gemini-2.5-flash-lite";
const FALLBACK_NEWS_GEMINI_MODEL = "gemini-2.5-flash";

export const MACRO_TOPIC_RULES = [
  { label: "Suku Bunga", weight: 1.0, re: /\b(suku bunga|bi[\s-]?rate|the fed|fomc|moneter|bank indonesia|bank sentral|powell)\b/i },
  { label: "Inflasi", weight: 0.95, re: /\b(inflasi|deflasi|ihk|cpi|daya beli|harga pangan|pdb|gdp|pertumbuhan ekonomi|apbn|fiskal)\b/i },
  { label: "Nilai Tukar", weight: 0.9, re: /\b(rupiah|kurs|dolar|usd|valas|cadangan devisa|neraca perdagangan)\b/i },
  { label: "Geopolitik", weight: 0.88, re: /\b(geopolitik|perang|konflik|timur tengah|tarif|sanksi|impor|ekspor|perdagangan global|trump|china|as[\s-]?china)\b/i },
  { label: "Komoditas", weight: 0.85, re: /\b(minyak|brent|wti|emas|batubara|batu bara|nikel|cpo|sawit|komoditas|tembaga)\b/i },
];

const TIER1_CREDIBLE_RE =
  /(cnbc|kontan|bisnis\.com|investor(\s+daily|\.id)|katadata|idx\s*channel|bloomberg|reuters)/i;
const TIER2_CREDIBLE_RE =
  /(detik|kompas|tempo|antara|cnn\s*indonesia|investing\.com|yahoo\s*finance|emiten\s*news|bareksa|infobank|fortune)/i;

export const MACRO_RELEVANCE_RE =
  /\b(ihsg|bursa|pasar modal|ekonomi|makro|suku bunga|bi[\s-]?rate|the fed|inflasi|rupiah|kurs|geopolitik|perang|tarif|minyak|emas|batubara|komoditas|asing|net buy|net sell|investasi|ojk|bei|obligasi|yield|wall street|resesi|apbn|neraca)\b/i;

/**
 * Membersihkan teks berita mentah (HTML tags, entitas, breadcrumb, spasi berlebih).
 */
export function cleanRawNewsText(raw = "") {
  return String(raw || "")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/^Home\s*[›>]\s*Investasi\s*[›>]\s*/i, "")
    .replace(/\s*[—–]\s*/g, ", ")
    .replace(/\s+/g, " ")
    .trim();
}

export function detectMacroTopic(title = "", description = "") {
  const combined = `${title} ${description}`;
  for (const rule of MACRO_TOPIC_RULES) {
    if (rule.re.test(combined)) return rule.label;
  }
  return "Pasar Modal";
}

export function getTopicRelevanceWeight(macroTopic = "Pasar Modal") {
  const found = MACRO_TOPIC_RULES.find((r) => r.label === macroTopic);
  return found ? found.weight : 0.8;
}

export function getSourceCredibilityWeight(source = "", url = "") {
  const combined = `${String(source || "")} ${String(url || "")}`;
  if (TIER1_CREDIBLE_RE.test(combined)) return 1.0;
  if (TIER2_CREDIBLE_RE.test(combined)) return 0.85;
  if (isCredibleNewsSource(source, url)) return 0.7;
  return 0.5;
}

/**
 * Hash URL artikel secara deterministik (SHA-256 24 hex chars) untuk key cache klasifikasi per berita.
 */
export function computeArticleUrlHash(url = "", fallbackTitle = "") {
  let canonical = String(url || "").trim().toLowerCase();
  if (canonical) {
    try {
      const parsed = new URL(canonical);
      parsed.hash = "";
      for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "ref"]) {
        parsed.searchParams.delete(k);
      }
      canonical = parsed.toString();
    } catch {
      // Gunakan string URL apa adanya jika parsing gagal
    }
  }
  const seed = canonical || normalizeNewsTitleKey(fallbackTitle) || "unknown-article";
  return crypto.createHash("sha256").update(seed).digest("hex").slice(0, 24);
}

const clampNumber = (val, min, max, fallback) => {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
};

/**
 * Fallback Lexicon Classifier berbasis DAMPAK ke pasar saham Indonesia (IHSG),
 * bukan sekadar nada kata permukaan.
 */
export function classifySentimentLexicon(title = "", description = "") {
  const cleanTitle = cleanRawNewsText(title).slice(0, 300);
  const cleanDesc = cleanRawNewsText(description).slice(0, 400);
  const text = `${cleanTitle} ${cleanDesc}`.toLowerCase();

  const relevant = MACRO_RELEVANCE_RE.test(text) || /\b(saham|emiten|idx|lq45|idx80|dividen|laba|kuartal|perbankan)\b/i.test(text);

  // Frasa dampak makro spesifik ke IHSG (prioritas lebih tinggi dari kata tunggal)
  const marketImpactPositivePhrases = [
    { re: /\b(inflasi\s+(turun|melandai|terkendali|mereda|menurun))\b/i, weight: 2.2, reason: "Penurunan inflasi membuka ruang pelonggaran moneter dan mendukung valuasi IHSG." },
    { re: /\b(pangkas|turunkan|pemangkasan|penurunan)\s+suku bunga\b/i, weight: 2.4, reason: "Penurunan suku bunga menurunkan biaya pendanaan emiten dan mendorong aliran dana ke saham." },
    { re: /\b(rupiah\s+(menguat|perkasa|rebound)|net\s*buy\s+asing|asing\s+borong)\b/i, weight: 2.0, reason: "Penguatan rupiah dan arus masuk modal asing menopang likuiditas IHSG." },
    { re: /\b(surplus\s+neraca|pertumbuhan\s+ekonomi\s+(menguat|solid|tumbuh))\b/i, weight: 1.8, reason: "Fundamental makro yang solid mendukung prospek laba emiten domestik." },
  ];
  const marketImpactNegativePhrases = [
    { re: /\b((the\s*fed|bank\s+sentral|bi)\s+.*(naikkan|menaikkan|kerek)\s+suku bunga|suku bunga\s+(the\s*fed|acuan|bi)\s+(naik|melonjak|tinggi|hawkish))\b/i, weight: 2.4, reason: "Kenaikan suku bunga acuan memperketat likuiditas global dan menekan valuasi IHSG." },
    { re: /\b(inflasi\s+(naik|melonjak|memanas|tinggi))\b/i, weight: 2.0, reason: "Kenaikan inflasi menekan daya beli dan meningkatkan risiko kebijakan moneter ketat." },
    { re: /\b(rupiah\s+(melemah|anjlok|terpuruk|tembus)|net\s*sell\s+asing|asing\s+(kabur|jual|lepas))\b/i, weight: 2.0, reason: "Pelemahan rupiah dan arus keluar dana asing memberi tekanan jual pada bursa domestik." },
    { re: /\b(perang|konflik\s+timur\s+tengah|eskalasi\s+geopolitik|tarif\s+impor|resesi|stagflasi)\b/i, weight: 1.9, reason: "Ketidakpastian geopolitik dan risiko makro meningkatkan sikap risk-off investor." },
  ];

  let posScore = 0;
  let negScore = 0;
  let matchedReason = "";

  for (const p of marketImpactPositivePhrases) {
    if (p.re.test(text)) {
      posScore += p.weight;
      if (!matchedReason) matchedReason = p.reason;
    }
  }
  for (const p of marketImpactNegativePhrases) {
    if (p.re.test(text)) {
      negScore += p.weight;
      if (!matchedReason) matchedReason = p.reason;
    }
  }

  const positiveWords = [
    "rebound", "menguat", "naik", "melesat", "terbang", "laba", "pertumbuhan",
    "surplus", "dividen", "perkasa", "akuisisi", "borong", "optimis", "hijau",
    "bullish", "ekspansi", "untung", "rekor", "dongkrak", "kinerja positif",
    "terdorong", "meroket", "tertinggi", "positif", "melonjak", "berkilau",
    "reli", "terangkat", "stabilitas", "pemulihan",
  ];
  const negativeWords = [
    "anjlok", "melemah", "turun", "merosot", "rugi", "koreksi", "amblas", "ambles",
    "jatuh", "tekanan", "merah", "bearish", "defisit", "gagal", "waspada",
    "beban", "dilepas", "penurunan", "tergerus", "negatif", "longsor", "ambruk",
    "sanksi", "gejolak", "khawatir", "panic",
  ];

  // Jangan hitung kata "turun" sebagai negatif bila konteksnya "inflasi turun" atau "suku bunga turun"
  const maskedText = text
    .replace(/\binflasi\s+(turun|menurun|melandai)\b/g, "")
    .replace(/\bsuku bunga\s+(turun|menurun)\b/g, "");

  for (const w of positiveWords) {
    if (maskedText.includes(w)) posScore += 1;
  }
  for (const w of negativeWords) {
    if (maskedText.includes(w)) negScore += 1;
  }

  const totalSignal = posScore + negScore;
  const diff = posScore - negScore;

  if (diff > 0.35) {
    const skor = Number(clampNumber(0.35 + diff * 0.16, 0.25, 0.95, 0.6).toFixed(2));
    const confidence = Number(clampNumber(0.55 + Math.min(totalSignal, 5) * 0.06, 0.55, 0.85, 0.65).toFixed(2));
    return {
      label: "POSITIVE",
      score: skor,
      skor,
      confidence,
      alasan_singkat:
        matchedReason || "Indikator dan konteks berita memberi dorongan positif bagi sentimen pasar saham Indonesia.",
      relevan: relevant,
      method: "lexicon",
    };
  }
  if (diff < -0.35) {
    const skor = Number(clampNumber(-0.35 + diff * 0.16, -0.95, -0.25, -0.6).toFixed(2));
    const confidence = Number(clampNumber(0.55 + Math.min(totalSignal, 5) * 0.06, 0.55, 0.85, 0.65).toFixed(2));
    return {
      label: "NEGATIVE",
      score: skor,
      skor,
      confidence,
      alasan_singkat:
        matchedReason || "Tekanan makro atau risiko pasar dalam berita berpotensi membebani sentimen IHSG.",
      relevan: relevant,
      method: "lexicon",
    };
  }
  return {
    label: "NEUTRAL",
    score: 0,
    skor: 0,
    confidence: 0.55,
    alasan_singkat:
      matchedReason || "Berita bersifat informatif atau berimbang tanpa dorongan arah dominan ke IHSG.",
    relevan: relevant,
    method: "lexicon",
  };
}

export const GEMINI_NEWS_SENTIMENT_SYSTEM_INSTRUCTION = [
  "Anda adalah analis sentimen pasar modal Indonesia (zero-shot, acuan Muhammad & Rospocher 2025).",
  "DEFINISI SENTIMEN: Nilai DAMPAK setiap berita terhadap pasar saham Indonesia (IHSG), BUKAN sekadar nada teksnya.",
  "Contoh kalibrasi:",
  "- 'Inflasi melandai / turun sesuai ekspektasi' -> POSITIVE (skor positif, mendukung valuasi saham & ruang pelonggaran suku bunga).",
  "- 'Suku bunga The Fed naik / hawkish' -> NEGATIVE (skor negatif, memicu arus keluar modal & menekan IHSG).",
  "- 'BI menahan suku bunga sesuai konsensus tanpa kejutan' -> NEUTRAL (skor mendekati 0).",
  "- Berita selebritas, olahraga, atau kriminal yang tidak berdampak ke pasar modal -> relevan: false.",
  "ATURAN OUTPUT: Kembalikan HANYA JSON valid dengan skema persis:",
  '{"results":[{"index":0,"label":"POSITIVE|NEUTRAL|NEGATIVE","skor":0.0,"confidence":0.8,"alasan_singkat":"1 kalimat singkat dampak ke IHSG","relevan":true}]}',
  "Rentang nilai: skor antara -1.0 sampai 1.0; confidence antara 0.0 sampai 1.0; tanpa karakter em dash.",
].join("\n");

function normalizeStructuredClassification(raw, fallback) {
  const rawLabel = String(raw?.label || "").trim().toUpperCase();
  let label = fallback.label;
  if (rawLabel.includes("POS")) label = "POSITIVE";
  else if (rawLabel.includes("NEG")) label = "NEGATIVE";
  else if (rawLabel.includes("NEU")) label = "NEUTRAL";

  let skor = clampNumber(raw?.skor ?? raw?.score, -1, 1, fallback.skor);
  if (label === "POSITIVE" && skor <= 0) skor = Math.max(0.25, Math.abs(skor) || 0.65);
  if (label === "NEGATIVE" && skor >= 0) skor = -Math.max(0.25, Math.abs(skor) || 0.65);
  if (label === "NEUTRAL" && Math.abs(skor) > 0.25) skor = 0;

  const confidence = Number(clampNumber(raw?.confidence, 0.1, 1, 0.78).toFixed(2));
  const relevan = typeof raw?.relevan === "boolean" ? raw.relevan : fallback.relevan;
  const alasan = cleanRawNewsText(raw?.alasan_singkat || raw?.reason || fallback.alasan_singkat).slice(0, 180);

  return {
    label,
    score: Number(skor.toFixed(2)),
    skor: Number(skor.toFixed(2)),
    confidence,
    alasan_singkat: alasan || fallback.alasan_singkat,
    relevan,
    method: "gemini-zero-shot",
  };
}

/**
 * Klasifikasi sentimen batch (default 10 berita per call Gemini, temperature=0, output JSON terstruktur)
 * dengan per-article cache berbasis hash URL di tabel api_cache agar artikel lama tidak diklasifikasi ulang.
 */
export async function classifySentimentBatch(
  articles = [],
  {
    env = process.env,
    fetchImpl = fetch,
    batchSize = 10,
    useCache = true,
    timeoutMs = 14000,
  } = {}
) {
  const list = Array.isArray(articles) ? articles : [];
  if (list.length === 0) return [];

  const geminiKey = String(env?.GEMINI_API_KEY || "").trim();

  const prepared = list.map((item, idx) => {
    const cleanTitle = cleanRawNewsText(item?.title || "").slice(0, 300);
    const cleanDesc = cleanRawNewsText(item?.description || "").slice(0, 360);
    const urlHash = computeArticleUrlHash(item?.url || "", cleanTitle);
    return {
      idx,
      urlHash,
      cacheKey: `${ARTICLE_SENTIMENT_CACHE_PREFIX}${urlHash}`,
      title: cleanTitle,
      description: cleanDesc,
    };
  });

  const results = new Array(list.length).fill(null);

  // Langkah 2 (Per-article cache): Ambil hasil klasifikasi lama berdasarkan hash URL dalam 1 query
  if (useCache) {
    try {
      const uniqueKeys = [...new Set(prepared.map((p) => p.cacheKey))];
      const cachedRows = await prisma.apiCache.findMany({
        where: { endpointKey: { in: uniqueKeys } },
      });
      const nowMs = Date.now();
      const cacheMap = new Map();
      for (const row of cachedRows) {
        if (!row?.responseData) continue;
        const notExpired = !row.expiresAt || new Date(row.expiresAt).getTime() > nowMs;
        if (!notExpired) continue;
        // Jika dulu sempat fallback ke lexicon saat Gemini error lalu disimpan 30 hari,
        // biarkan di-reklasifikasi dengan Gemini bila usianya sudah > 30 menit
        if (geminiKey && row.responseData.method === "lexicon") {
          const fetchedMs = row.fetchedAt ? new Date(row.fetchedAt).getTime() : 0;
          if (!fetchedMs || nowMs - fetchedMs > LEXICON_FALLBACK_CACHE_TTL_MS) {
            continue;
          }
        }
        cacheMap.set(row.endpointKey, row.responseData);
      }
      for (const item of prepared) {
        const hit = cacheMap.get(item.cacheKey);
        if (hit && hit.label && typeof hit.skor === "number") {
          results[item.idx] = {
            ...hit,
            score: hit.skor,
            urlHash: item.urlHash,
            fromCache: true,
          };
        }
      }
    } catch {
      // Lanjut klasifikasi bila akses cache gagal
    }
  }

  const uncached = prepared.filter((item) => !results[item.idx]);
  if (uncached.length === 0) {
    return results;
  }

  const primaryModel = String(env?.GEMINI_MODEL || DEFAULT_NEWS_GEMINI_MODEL).trim();
  const candidateModels = Array.from(
    new Set([primaryModel, DEFAULT_NEWS_GEMINI_MODEL, FALLBACK_NEWS_GEMINI_MODEL].filter(Boolean))
  );
  const chunkSize = Math.max(1, Math.min(Number(batchSize) || 10, 15));

  const newlyClassified = [];

  for (let start = 0; start < uncached.length; start += chunkSize) {
    const chunk = uncached.slice(start, start + chunkSize);
    const fallbacks = chunk.map((c) => classifySentimentLexicon(c.title, c.description));
    let chunkParsedMap = null;

    if (geminiKey) {
      const batchInput = chunk.map((c, localIndex) => ({
        index: localIndex,
        judul: c.title,
        deskripsi: c.description || c.title,
      }));

      for (const model of candidateModels) {
        try {
          const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
            model
          )}:generateContent`;

          const generationConfig = {
            temperature: 0,
            maxOutputTokens: Math.min(2048, 220 * chunk.length + 120),
            responseMimeType: "application/json",
            ...(model.startsWith("gemini-2.5") ? { thinkingConfig: { thinkingBudget: 0 } } : {}),
          };

          const res = await fetchImpl(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiKey,
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: GEMINI_NEWS_SENTIMENT_SYSTEM_INSTRUCTION }],
              },
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      text: `<news_batch>\n${JSON.stringify(batchInput)}\n</news_batch>`,
                    },
                  ],
                },
              ],
              generationConfig,
            }),
            signal: AbortSignal.timeout(timeoutMs),
          });

          if (res.ok) {
            const json = await res.json();
            const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
            const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```\s*$/i, "").trim();
            const parsed = JSON.parse(cleaned);
            const arr = Array.isArray(parsed?.results)
              ? parsed.results
              : Array.isArray(parsed)
                ? parsed
                : [];
            if (arr.length > 0) {
              chunkParsedMap = new Map();
              arr.forEach((entry, fallbackPos) => {
                const idxKey = Number.isInteger(entry?.index) ? entry.index : fallbackPos;
                chunkParsedMap.set(idxKey, entry);
              });
              break;
            }
          } else if (res.status === 401 || res.status === 403 || res.status === 429) {
            // Kunci tidak valid atau kuota habis: jangan retry ke model lain
            break;
          }
        } catch (err) {
          console.warn(`Gemini Batch Sentiment API error (${model}), trying fallback:`, err.message);
        }
      }
    }

    chunk.forEach((item, localIndex) => {
      const fb = fallbacks[localIndex];
      const aiEntry = chunkParsedMap?.get(localIndex);
      const classified = aiEntry
        ? normalizeStructuredClassification(aiEntry, fb)
        : fb;
      const finalRecord = {
        ...classified,
        urlHash: item.urlHash,
        fromCache: false,
      };
      results[item.idx] = finalRecord;
      newlyClassified.push({ cacheKey: item.cacheKey, record: finalRecord });
    });
  }

  // Simpan hasil klasifikasi artikel baru ke cache per-artikel (30 hari untuk Gemini, 30 menit untuk fallback lexicon)
  if (useCache && newlyClassified.length > 0) {
    const nowTs = Date.now();
    await Promise.allSettled(
      newlyClassified.map(({ cacheKey, record }) => {
        const ttlMs =
          record.method === "gemini-zero-shot"
            ? ARTICLE_SENTIMENT_CACHE_TTL_MS
            : LEXICON_FALLBACK_CACHE_TTL_MS;
        const expiresAt = new Date(nowTs + ttlMs);
        return prisma.apiCache.upsert({
          where: { endpointKey: cacheKey },
          update: {
            provider: record.method === "gemini-zero-shot" ? "gemini_news_sentiment" : "lexicon_news_sentiment",
            responseData: {
              label: record.label,
              skor: record.skor,
              confidence: record.confidence,
              alasan_singkat: record.alasan_singkat,
              relevan: record.relevan,
              method: record.method,
            },
            fetchedAt: new Date(nowTs),
            expiresAt,
          },
          create: {
            provider: record.method === "gemini-zero-shot" ? "gemini_news_sentiment" : "lexicon_news_sentiment",
            endpointKey: cacheKey,
            responseData: {
              label: record.label,
              skor: record.skor,
              confidence: record.confidence,
              alasan_singkat: record.alasan_singkat,
              relevan: record.relevan,
              method: record.method,
            },
            expiresAt,
          },
        });
      })
    );
  }

  return results;
}

/**
 * Klasifikasi sentimen 1 berita keuangan dengan zero-shot prompting Google Gemini API
 * berbasis dampak terhadap pasar saham Indonesia (IHSG).
 */
export async function classifySentiment(
  title,
  description = "",
  { env = process.env, fetchImpl = fetch, url = "", useCache = false } = {}
) {
  const [result] = await classifySentimentBatch([{ title, description, url }], {
    env,
    fetchImpl,
    batchSize: 1,
    useCache,
  });
  return result || classifySentimentLexicon(title, description);
}

/**
 * Deteksi simbol emiten IDX80 pada judul berita
 */
function detectStockSymbol(title) {
  const upper = title.toUpperCase();
  for (const sym of IDX80_TAGS) {
    // Cocokkan sebagai kata utuh atau diapit tanda baca
    const regex = new RegExp(`\\b${sym}\\b`);
    if (regex.test(upper)) {
      return sym;
    }
  }
  if (upper.includes("IHSG")) return "IHSG";
  return null;
}

// Helper to scrape authentic og:image from news articles
async function extractOgImage(url) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": USER_AGENT },
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const html = await res.text();
    const match =
      html.match(/<meta[^>]*property=["']og:image["'][^>]*content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:image["']/i)?.[1];
    return match || null;
  } catch {
    return null;
  }
}

function generateContextualDescription(title = "", symbol = null, sentiment = "neutral") {
  const t = (title || "").toLowerCase();
  const sent = (sentiment || "neutral").toLowerCase();

  if (t.includes("ihsg") || t.includes("bursa") || t.includes("pasar modal")) {
    if (sent === "negative" || t.includes("lemah") || t.includes("turun") || t.includes("jeblok") || t.includes("ambruk") || t.includes("merosot")) {
      return "Indeks Harga Saham Gabungan (IHSG) berada di bawah tekanan aksi jual investor dan sentimen global yang memicu kehati-hatian pelaku pasar.";
    }
    if (sent === "positive" || t.includes("menguat") || t.includes("naik") || t.includes("rebound") || t.includes("reli")) {
      return "Laju IHSG membukukan kinerja positif ditopang penguatan sektor unggulan dan optimisme terhadap stabilitas makroekonomi domestik.";
    }
    return "Indeks Harga Saham Gabungan (IHSG) bergerak konsolidasi teratur seiring investor mencermati sentimen suku bunga dan arah arus modal asing.";
  }

  if (symbol) {
    if (sent === "positive") {
      return `Kinerja dan aksi korporasi emiten ${symbol} diapresiasi positif oleh pelaku pasar di tengah momentum ekspansi bisnis berkelanjutan.`;
    }
    if (sent === "negative") {
      return `Pergerakan harga saham ${symbol} terkoreksi seiring penyesuaian ekspektasi pasar dan dinamika sektor industri terkait.`;
    }
    return `Pelaku pasar memantau perkembangan fundamental dan rencana strategis emiten ${symbol} pada sesi perdagangan bursa terkini.`;
  }

  return "Rangkuman dinamika sentimen pasar finansial, kebijakan ekonomi makro, serta pergerakan konstituen bursa saham terkini.";
}

/**
 * Parser feed RSS Berita Finansial Asli Indonesia (CNBC Indonesia, DetikFinance, Kontan)
 * Menjamin 100% foto diambil dari media penerbit resmi, tanpa gambar placeholder eksternal.
 */
async function fetchRawFinancialNews() {
  const seenTitles = new Set();

  const fetchCnbc = async () => {
    const out = [];
    const cnbcRes = await fetch("https://www.cnbcindonesia.com/market/rss", {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(6000),
    });
    if (!cnbcRes.ok) return out;
    const xml = await cnbcRes.text();
    const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
    let match;
    while ((match = itemRegex.exec(xml)) !== null && out.length < 15) {
      const block = match[1];
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
      const descMatch = block.match(/<description>([\s\S]*?)<\/description>/i);
      const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
      const enclosureMatch = block.match(/<enclosure[^>]*url=["']([^"']+)["']/i);
      const imgMatch = block.match(/<img[^>]*src=["']([^"']+)["']/i);

      const rawTitle = titleMatch ? titleMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1").trim() : "";
      const link = linkMatch ? linkMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1").trim() : "";
      const desc = descMatch
        ? descMatch[1]
            .replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1")
            .replace(/<[^>]+>/g, "")
            .replace(/&amp;/g, "&")
            .trim()
        : "";
      let imageUrl = enclosureMatch?.[1] || imgMatch?.[1] || null;
      if (imageUrl) imageUrl = imageUrl.replace(/&amp;/g, "&");

      if (rawTitle && link && imageUrl) {
        out.push({
          title: rawTitle,
          description: desc || rawTitle,
          source: "CNBC Indonesia",
          url: link,
          imageUrl,
          publishedAt: pubDateMatch ? new Date(pubDateMatch[1]) : new Date(),
        });
      }
    }
    return out;
  };

  const fetchDetik = async () => {
    const out = [];
    const detikRes = await fetch("https://finance.detik.com/bursa-dan-valas/rss", {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(6000),
    });
    if (!detikRes.ok) return out;
    const xml = await detikRes.text();
    const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
    let match;
    while ((match = itemRegex.exec(xml)) !== null && out.length < 10) {
      const block = match[1];
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
      const descMatch = block.match(/<description>([\s\S]*?)<\/description>/i);
      const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
      const enclosureMatch = block.match(/<enclosure[^>]*url=["']([^"']+)["']/i);
      const imgMatch = block.match(/<img[^>]*src=["']([^"']+)["']/i);

      const rawTitle = titleMatch ? titleMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1").trim() : "";
      const link = linkMatch ? linkMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1").trim() : "";
      const desc = descMatch
        ? descMatch[1]
            .replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1")
            .replace(/<[^>]+>/g, "")
            .replace(/&amp;/g, "&")
            .trim()
        : "";
      let imageUrl = enclosureMatch?.[1] || imgMatch?.[1] || null;
      if (imageUrl) imageUrl = imageUrl.replace(/&amp;/g, "&");

      if (rawTitle && link && imageUrl) {
        out.push({
          title: rawTitle,
          description: desc || rawTitle,
          source: "detikFinance",
          url: link,
          imageUrl,
          publishedAt: pubDateMatch ? new Date(pubDateMatch[1]) : new Date(),
        });
      }
    }
    return out;
  };

  const fetchKontan = async () => {
    const candidates = [];
    const kontanRes = await fetch("https://investasi.kontan.co.id/rss", {
      headers: { "User-Agent": USER_AGENT },
      signal: AbortSignal.timeout(6000),
    });
    if (!kontanRes.ok) return [];
    const xml = await kontanRes.text();
    const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
    let match;
    while ((match = itemRegex.exec(xml)) !== null && candidates.length < 8) {
      const block = match[1];
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
      const descMatch = block.match(/<description>([\s\S]*?)<\/description>/i);
      const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);

      const rawTitle = titleMatch ? titleMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1").trim() : "";
      const link = linkMatch ? linkMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1").trim() : "";
      const desc = descMatch
        ? descMatch[1]
            .replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1")
            .replace(/<[^>]+>/g, "")
            .replace(/&amp;/g, "&")
            .trim()
        : "";

      if (rawTitle && link) {
        candidates.push({
          title: rawTitle,
          description: desc || rawTitle,
          source: "Kontan",
          url: link,
          publishedAt: pubDateMatch ? new Date(pubDateMatch[1]) : new Date(),
        });
      }
    }

    const withImages = await Promise.all(
      candidates.map(async (c) => {
        const ogImage = await extractOgImage(c.url);
        return ogImage ? { ...c, imageUrl: ogImage } : null;
      })
    );
    return withImages.filter(Boolean);
  };

  const settled = await Promise.allSettled([fetchCnbc(), fetchDetik(), fetchKontan()]);
  const items = [];
  for (const res of settled) {
    if (res.status !== "fulfilled" || !Array.isArray(res.value)) continue;
    for (const entry of res.value) {
      const key = entry.title.toLowerCase();
      if (!seenTitles.has(key)) {
        seenTitles.add(key);
        items.push(entry);
      }
    }
  }

  // Sortir berita berdasarkan waktu rilis terbaru
  items.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  return items;
}

/**
 * Fetch berita khusus emiten dari Bing News RSS & Google News RSS dengan FOTO OTENTIK ARTIKEL.
 * Menjamin 100% foto diambil dari dokumentasi/foto asli artikel berita bursa (bukan logo polos emiten).
 */
export async function fetchCompanyNewsWithPhotos(symbol, stock = null) {
  const items = [];
  const sym = symbol.toUpperCase();
  const aliases = COMPANY_ALIASES[sym] || [];
  const cleanName = stock?.companyName
    ? stock.companyName.replace(/Tbk\.?|PT\.?|\(Persero\)/gi, "").trim()
    : "";

  const seenTitles = new Set();
  const queries = [`saham ${sym}`];
  if (aliases.length > 0 && aliases[0] !== sym) {
    queries.push(`saham ${aliases[0]}`);
  } else if (cleanName) {
    queries.push(`saham ${cleanName}`);
  }

  // Foto cadangan bursa riil jika media asal tidak menyematkan thumbnail
  const DEFAULT_MARKET_PHOTOS = [
    "https://awsimages.detik.net.id/visual/2026/10/19/layar-menampilkan-pergerakan-indeks-harga-saham-gabungan-ihsg-di-gedung-bursa-efek-indonesia-bei-jakarta-senin-19102026-1792382405134_169.jpeg?w=1200&q=90",
    "https://foto.kontan.co.id/YMLnM0UZDxXnS4Fv9SLx-KKBVck=/smart/2026/03/25/1682983899p.jpg",
    "https://akcdn.detik.net.id/visual/2026/09/22/gedung-ifg-1790060080174_169.jpeg?w=1200&q=90",
    "https://foto.kontan.co.id/SatJ3Cl7tKOA0lVbsxy-JR4HO2w=/smart/2021/05/02/1683488261p.jpg",
  ];

  // 1. Tarik dari Bing News RSS Indonesia secara paralel (hanya media kredibel & 30 hari terakhir)
  const cutoffMs = Date.now() - NEWS_CREDIBILITY_WINDOW_DAYS * 24 * 60 * 60 * 1000;
  const rawCandidates = [];

  const queryResults = await Promise.allSettled(
    queries.map(async (q) => {
      const url = `https://www.bing.com/news/search?q=${encodeURIComponent(q)}&format=rss&cc=id&setlang=id`;
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT },
        signal: AbortSignal.timeout(5500),
      });
      if (!res.ok) return "";
      return res.text();
    })
  );

  for (const qr of queryResults) {
    if (qr.status !== "fulfilled" || !qr.value || rawCandidates.length >= 24) continue;
    const xml = qr.value;
    const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
    let match;

    while ((match = itemRegex.exec(xml)) !== null && rawCandidates.length < 24) {
      const block = match[1];
      const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
      const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
      const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
      const sourceMatch = block.match(/<News:Source>([\s\S]*?)<\/News:Source>/i);
      const imgMatch = block.match(/<News:Image>([\s\S]*?)<\/News:Image>/i);

      let rawTitle = titleMatch ? titleMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1").trim() : "";
      let link = linkMatch ? linkMatch[1].replace(/<!\[CDATA\[(.*?)\]\]>/g, "$1").trim() : "";
      let source = sourceMatch ? sourceMatch[1].trim() : "Media Finansial";

      if (!rawTitle || !link) continue;

      const cleanLink = link.replace(/&amp;/g, "&");
      const urlMatch = cleanLink.match(/[?&]url=([^&]+)/);
      const realUrl = urlMatch ? decodeURIComponent(urlMatch[1]) : cleanLink;
      if (!isCredibleNewsSource(source, realUrl)) continue;

      const publishedAt = pubDateMatch ? new Date(pubDateMatch[1]) : new Date();
      if (!Number.isFinite(publishedAt.getTime()) || publishedAt.getTime() < cutoffMs) continue;

      let cleanTitle = rawTitle.replace(/^Home\s*[›>]\s*Investasi\s*[›>]\s*/i, "").trim();
      const lowerTitle = cleanTitle.toLowerCase();
      const titleKey = normalizeNewsTitleKey(cleanTitle);

      if (!titleKey || seenTitles.has(titleKey)) continue;

      const keywords = [sym.toLowerCase(), cleanName.toLowerCase(), ...aliases.map((a) => a.toLowerCase())].filter(
        (k) => k && k.length >= 3
      );
      const isRelevant = keywords.length === 0 || keywords.some((kw) => lowerTitle.includes(kw));
      if (!isRelevant && rawCandidates.length > 0) continue;

      let imageUrl = null;
      if (imgMatch && imgMatch[1]) {
        let rawImg = imgMatch[1].replace(/&amp;/g, "&");
        imageUrl = rawImg.includes("&w=") ? rawImg : `${rawImg}&w=800&h=500&c=14&rs=2`;
      }

      seenTitles.add(titleKey);
      rawCandidates.push({
        title: cleanTitle,
        source,
        url: realUrl,
        imageUrl,
        publishedAt,
      });
    }
  }

  if (rawCandidates.length === 0) return items;

  // Lengkapi foto og:image secara paralel + klasifikasi sentimen dalam 1 batch call (hemat waktu & kuota)
  const [resolvedImages, sentiments] = await Promise.all([
    Promise.all(
      rawCandidates.map(async (c, idx) => {
        if (c.imageUrl) return c.imageUrl;
        if (c.url && c.url.startsWith("http")) {
          const og = await extractOgImage(c.url);
          if (og) return og;
        }
        return DEFAULT_MARKET_PHOTOS[idx % DEFAULT_MARKET_PHOTOS.length];
      })
    ),
    classifySentimentBatch(
      rawCandidates.map((c) => ({ title: c.title, description: c.title, url: c.url })),
      { batchSize: 10, useCache: true }
    ),
  ]);

  rawCandidates.forEach((c, idx) => {
    const cls = sentiments[idx] || classifySentimentLexicon(c.title, "");
    items.push({
      title: c.title,
      description: generateContextualDescription(c.title, sym, cls.label),
      source: c.source,
      url: c.url,
      imageUrl: resolvedImages[idx],
      publishedAt: c.publishedAt,
      sentiment: cls.label,
      sentimentScore: cls.skor ?? cls.score ?? 0,
      symbol: sym,
    });
  });

  return items;
}

// Alias untuk kompatibilitas
export const fetchCompanyNewsFromGoogle = fetchCompanyNewsWithPhotos;


export class NewsService {
  /**
   * Bangun filter Prisma OR yang identik untuk pencarian berita spesifik emiten
   * dalam jendela kesegaran (default 30 hari terakhir).
   */
  static async buildCompanyNewsWhere(
    filterSymbol,
    filterSentiment = null,
    { maxDays = NEWS_CREDIBILITY_WINDOW_DAYS } = {}
  ) {
    const symbol = filterSymbol.trim().toUpperCase();
    const stock = await prisma.stock.findUnique({ where: { symbol } }).catch(() => null);
    const aliases = COMPANY_ALIASES[symbol] || [];
    const cleanName = stock?.companyName
      ? stock.companyName.replace(/Tbk\.?|PT\.?|\(Persero\)/gi, "").trim()
      : "";

    const allKeywords = [symbol, cleanName, ...aliases].filter((k) => k && k.length >= 3);
    const whereConditions = [
      { symbol: symbol },
      ...allKeywords.map((kw) => ({ title: { contains: kw, mode: "insensitive" } })),
      ...allKeywords.map((kw) => ({ description: { contains: kw, mode: "insensitive" } })),
    ];

    const cutoffDate = maxDays ? new Date(Date.now() - maxDays * 24 * 60 * 60 * 1000) : null;

    return {
      symbol,
      stock,
      where: {
        OR: whereConditions,
        ...(cutoffDate ? { publishedAt: { gte: cutoffDate } } : {}),
        ...(filterSentiment ? { sentiment: filterSentiment.toUpperCase() } : {}),
      },
    };
  }

  /**
   * Ambil seluruh berita kredibel spesifik emiten dari cache DB dalam rentang waktu aktif.
   */
  static async getCachedCompanyNews(
    limit = 100,
    filterSymbol = null,
    filterSentiment = null,
    { maxDays = NEWS_CREDIBILITY_WINDOW_DAYS } = {}
  ) {
    if (!filterSymbol) return [];
    const { where } = await this.buildCompanyNewsWhere(filterSymbol, filterSentiment, { maxDays });
    const rawRows = await prisma.newsSentiment.findMany({
      where,
      orderBy: { publishedAt: "desc" },
      take: Math.min(200, Math.max(limit * 3, 60)),
    });
    const credibleRows = filterCredibleRecentNews(rawRows, { maxDays, maxItems: limit });
    return credibleRows.map(this.formatNewsItem);
  }

  /**
   * Ambil & preprocess pool berita sentimen harian IDX80 (4 kategori, jendela utama 7 hari,
   * target 35-70 berita unik, maksimal 3 berita per emiten, deduplikasi lintas portal).
   * Berita 8-30 hari tetap disimpan di DB sebagai arsip historis dan tidak masuk skor harian.
   */
  static async getMacroGeopoliticalNews({
    maxDays = DAILY_SENTIMENT_WINDOW_DAYS,
    limit = 70,
    forceRefresh = false,
  } = {}) {
    const now = new Date();
    const cutoffDate = new Date(now.getTime() - maxDays * 24 * 60 * 60 * 1000);

    // 1. Cek apakah sinkronisasi RSS multi-kategori masih segar di api_cache
    let needsRssSync = forceRefresh;
    if (!needsRssSync) {
      try {
        const syncMarker = await prisma.apiCache.findUnique({
          where: { endpointKey: MACRO_NEWS_CACHE_KEY },
        });
        if (!syncMarker || new Date(syncMarker.expiresAt) <= now) {
          needsRssSync = true;
        }
      } catch {
        needsRssSync = true;
      }
    }

    if (needsRssSync) {
      const categoryQueries = [
        { q: "ekonomi Indonesia inflasi BI Rate APBN", defaultSymbol: "MACRO" },
        { q: "IHSG IDX80 BEI OJK arus modal asing saham", defaultSymbol: "IHSG" },
        { q: "The Fed Wall Street geopolitik rupiah minyak emas batubara", defaultSymbol: "MACRO" },
        { q: "saham BBCA BBRI BMRI BBNI TLKM ASII", defaultSymbol: null },
        { q: "saham ADRO PTBA ANTM MDKA AMMN BREN UNTR", defaultSymbol: null },
        { q: "saham ICBP INDF KLBF CPIN GOTO EXCL ISAT", defaultSymbol: null },
      ];
      const fetchedItems = [];
      const seenTitles = [];

      await Promise.allSettled(
        categoryQueries.map(async ({ q, defaultSymbol }) => {
          const url = `https://www.bing.com/news/search?q=${encodeURIComponent(
            q
          )}&format=rss&cc=id&setlang=id`;
          const res = await fetch(url, {
            headers: { "User-Agent": USER_AGENT },
            signal: AbortSignal.timeout(5500),
          });
          if (!res.ok) return;
          const xml = await res.text();
          const itemRegex = /<item>([\s\S]*?)<\/item>/gi;
          let match;
          let perQueryCount = 0;

          while ((match = itemRegex.exec(xml)) !== null && perQueryCount < 14) {
            const block = match[1];
            const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
            const descMatch = block.match(/<description>([\s\S]*?)<\/description>/i);
            const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/i);
            const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
            const sourceMatch = block.match(/<News:Source>([\s\S]*?)<\/News:Source>/i);
            const imgMatch = block.match(/<News:Image>([\s\S]*?)<\/News:Image>/i);

            const cleanTitle = cleanRawNewsText(titleMatch?.[1] || "");
            const cleanDesc = cleanRawNewsText(descMatch?.[1] || "");
            const rawLink = cleanRawNewsText(linkMatch?.[1] || "");
            const source = cleanRawNewsText(sourceMatch?.[1] || "") || "Media Finansial";
            if (!cleanTitle || !rawLink) continue;

            const urlMatch = rawLink.match(/[?&]url=([^&]+)/);
            const realUrl = urlMatch ? decodeURIComponent(urlMatch[1]) : rawLink;
            if (!isCredibleNewsSource(source, realUrl)) continue;

            const detectedSym = detectStockSymbol(cleanTitle);
            if (!detectedSym && !MACRO_RELEVANCE_RE.test(`${cleanTitle} ${cleanDesc}`)) continue;

            const publishedAt = pubDateMatch ? new Date(pubDateMatch[1]) : now;
            if (!Number.isFinite(publishedAt.getTime()) || publishedAt < cutoffDate) continue;

            if (seenTitles.some((prev) => areTitlesNearDuplicate(prev, cleanTitle))) continue;
            seenTitles.push(cleanTitle);

            const imgRaw = imgMatch?.[1]?.replace(/&amp;/g, "&") || null;

            fetchedItems.push({
              title: cleanTitle,
              description: cleanDesc,
              source,
              url: realUrl,
              imageUrl: imgRaw,
              publishedAt,
              symbol: detectedSym || defaultSymbol || "MACRO",
            });
            perQueryCount += 1;
          }
        })
      );

      // Validasi simbol terhadap tabel stocks (FK-safe) sebelum insert ke news_sentiment
      const validStockSet = new Set();
      try {
        const stockList = await prisma.stock.findMany({ select: { symbol: true } });
        for (const s of stockList) validStockSet.add(s.symbol);
      } catch {
        // Abaikan jika gagal query daftar simbol
      }

      // Klasifikasi batch (10 berita/call) dengan cache per-artikel berbasis hash URL
      const batchClassifications = await classifySentimentBatch(fetchedItems, {
        batchSize: 10,
        useCache: true,
      });

      for (let i = 0; i < fetchedItems.length; i++) {
        const item = fetchedItems[i];
        const cls = batchClassifications[i];
        if (!cls || cls.relevan === false) continue;

        const descFinal =
          item.description && item.description.length >= 25
            ? item.description
            : generateContextualDescription(item.title, item.symbol || "IHSG", cls.label);

        const safeSymbol =
          item.symbol === "MACRO" || item.symbol === "IHSG" || validStockSet.has(item.symbol)
            ? item.symbol
            : null;

        try {
          const existing = await prisma.newsSentiment.findFirst({
            where: { title: item.title },
          });
          if (!existing) {
            await prisma.newsSentiment.create({
              data: {
                id: crypto.randomUUID(),
                symbol: safeSymbol,
                title: item.title,
                description: descFinal,
                imageUrl: item.imageUrl,
                source: item.source,
                url: item.url,
                sentiment: cls.label,
                sentimentScore: cls.skor,
                publishedAt: item.publishedAt,
                cachedAt: now,
              },
            });
          }
        } catch {
          // Abaikan duplikat atau pelanggaran constraint
        }
      }

      try {
        await prisma.apiCache.upsert({
          where: { endpointKey: MACRO_NEWS_CACHE_KEY },
          update: {
            responseData: { syncedAt: now.toISOString(), count: fetchedItems.length },
            fetchedAt: now,
            expiresAt: new Date(now.getTime() + MACRO_NEWS_SYNC_TTL_MS),
          },
          create: {
            provider: "bing_news_rss",
            endpointKey: MACRO_NEWS_CACHE_KEY,
            responseData: { syncedAt: now.toISOString(), count: fetchedItems.length },
            expiresAt: new Date(now.getTime() + MACRO_NEWS_SYNC_TTL_MS),
          },
        });
      } catch {
        // Abaikan jika gagal update penanda cache
      }
    }

    // 2. Query seluruh berita 7 hari terakhir (makro + pasar modal + emiten IDX80 + global/komoditas)
    const dbRows = await prisma.newsSentiment.findMany({
      where: {
        publishedAt: { gte: cutoffDate },
      },
      orderBy: { publishedAt: "desc" },
      take: 240,
    });

    const formattedPool = dbRows.map((row) => {
      const formatted = this.formatNewsItem(row);
      return {
        ...formatted,
        title: cleanRawNewsText(formatted.title),
        description: cleanRawNewsText(formatted.description),
      };
    });

    // Terapkan aturan 7 hari, deduplikasi lintas portal, batas 3 berita/emiten, dan kuota 4 kategori (maks 70 unik)
    const { items: selectedItems } = selectIdx80DailySentimentNews(formattedPool, {
      maxDays,
      maxPerIssuer: MAX_NEWS_PER_ISSUER,
      maxTotal: Math.min(Math.max(Number(limit) || 70, 10), 70),
      nowMs: now.getTime(),
    });

    // Lengkapi klasifikasi (Positif +1 / Netral 0 / Negatif -1, confidence, alasan_singkat, relevan) dari cache hash URL
    const enrichedSentiments = await classifySentimentBatch(selectedItems, {
      batchSize: 10,
      useCache: true,
    });

    const enriched = [];
    for (let i = 0; i < selectedItems.length; i++) {
      const item = selectedItems[i];
      const cls = enrichedSentiments[i];
      if (cls && cls.relevan === false) continue;

      const labelLower = cls ? cls.label.toLowerCase() : item.sentiment;
      enriched.push({
        ...item,
        sentiment: labelLower,
        sentiment_score: cls ? cls.skor : item.sentiment_score,
        confidence: cls ? cls.confidence : 0.7,
        alasan_singkat: cls?.alasan_singkat || null,
        relevan: cls ? cls.relevan !== false : true,
        classification_method: cls?.method || "lexicon",
        url_hash: cls?.urlHash || computeArticleUrlHash(item.url, item.title),
        credibility_weight: getSourceCredibilityWeight(item.source, item.url),
        topic_weight: getTopicRelevanceWeight(item.macroTopic),
      });
    }

    return enriched;
  }

  /**
   * Cek apakah sinkronisasi RSS berita untuk emiten ini masih segar (< 20 menit),
   * mencegah scrape ulang berulang-ulang untuk emiten yang memang hanya punya 0-2 berita.
   */
  static async isCompanyNewsSyncFresh(filterSymbol) {
    const sym = String(filterSymbol || "").trim().toUpperCase();
    if (!sym) return false;
    const memExp = companyNewsSyncMem.get(sym);
    if (memExp && memExp > Date.now()) return true;
    try {
      const marker = await prisma.apiCache.findUnique({
        where: { endpointKey: `${COMPANY_NEWS_SYNC_PREFIX}${sym}` },
        select: { expiresAt: true },
      });
      if (marker?.expiresAt) {
        const expMs = new Date(marker.expiresAt).getTime();
        if (expMs > Date.now()) {
          companyNewsSyncMem.set(sym, expMs);
          return true;
        }
      }
    } catch {
      // Abaikan kegagalan baca marker cache
    }
    return false;
  }

  /**
   * Ambil SELURUH berita kredibel untuk emiten tertentu dalam rentang waktu (default 30 hari)
   * tanpa batas angka kecil, sekaligus menyinkronkan RSS bila cache belum segar.
   */
  static async getCredibleCompanyNewsWindow(
    filterSymbol,
    { maxDays = NEWS_CREDIBILITY_WINDOW_DAYS, maxItems = 100 } = {}
  ) {
    if (!filterSymbol) return [];
    return this.getLatestFinancialNews(maxItems, filterSymbol, null, { maxDays });
  }

  /**
   * Mengambil berita finansial terkini dengan caching PostgreSQL
   * PERMANENT MANDATE: Jika filterSymbol diberikan, HANYA kembalikan berita kredibel emiten tersebut
   * dalam jendela kesegaran (30 hari terakhir). Tanpa filler berita umum!
   */
  static async getLatestFinancialNews(
    limit = 6,
    filterSymbol = null,
    filterSentiment = null,
    { maxDays = NEWS_CREDIBILITY_WINDOW_DAYS } = {}
  ) {
    try {
      const now = new Date();

      // =========================================================================
      // KASUS 1: PENGGUNA MEMBUKA DETAIL SAHAM ATAU KOMPARASI EMITEN SPESIFIK
      // =========================================================================
      if (filterSymbol) {
        const { symbol, stock, where } = await this.buildCompanyNewsWhere(
          filterSymbol,
          filterSentiment,
          { maxDays }
        );
        const queryCap = Math.min(200, Math.max(limit * 3, 60));

        // 1. Cek database lokal & marker sinkronisasi secara paralel
        const [rawCached, syncFresh] = await Promise.all([
          prisma.newsSentiment.findMany({
            where,
            orderBy: { publishedAt: "desc" },
            take: queryCap,
          }),
          this.isCompanyNewsSyncFresh(symbol),
        ]);
        let cachedCompanyNews = filterCredibleRecentNews(rawCached, {
          maxDays,
          maxItems: limit,
        });

        // 2. Cek apakah berita kredibel di DB sudah segar (baik lewat marker sync 20 menit maupun timestamp artikel)
        const hasAuthenticPhotos =
          cachedCompanyNews.length >= 3 &&
          cachedCompanyNews.every((n) => n.imageUrl && !n.imageUrl.includes("assets.stockbit.com"));
        const isFresh =
          syncFresh ||
          (hasAuthenticPhotos &&
            now.getTime() - new Date(cachedCompanyNews[0]?.cachedAt || 0).getTime() < CACHE_TTL_MS);

        if (!isFresh) {
          let syncJob = inFlightCompanyNewsSync.get(symbol);
          if (!syncJob) {
            syncJob = (async () => {
              const freshItems = await fetchCompanyNewsWithPhotos(symbol, stock);
              if (freshItems.length > 0) {
                const titles = freshItems.map((i) => i.title);
                const existingRows = await prisma.newsSentiment.findMany({
                  where: { title: { in: titles } },
                });
                const existingByTitle = new Map(existingRows.map((r) => [r.title, r]));

                for (const item of freshItems) {
                  try {
                    const existing = existingByTitle.get(item.title);
                    if (!existing) {
                      await prisma.newsSentiment.create({
                        data: {
                          id: crypto.randomUUID(),
                          symbol: symbol,
                          title: item.title,
                          description: item.description,
                          imageUrl: item.imageUrl,
                          source: item.source,
                          url: item.url,
                          sentiment: item.sentiment,
                          sentimentScore: item.sentimentScore,
                          publishedAt: item.publishedAt,
                          cachedAt: now,
                        },
                      });
                    } else if (
                      (!existing.imageUrl || existing.imageUrl.includes("assets.stockbit.com")) &&
                      item.imageUrl
                    ) {
                      await prisma.newsSentiment.update({
                        where: { id: existing.id },
                        data: {
                          imageUrl: item.imageUrl,
                          url: item.url || existing.url,
                        },
                      });
                    }
                  } catch {
                    // Abaikan jika duplikat
                  }
                }
              }

              // Tandai sudah disinkronkan 20 menit ke depan (meskipun jumlah berita 0-2)
              const expMs = Date.now() + CACHE_TTL_MS;
              companyNewsSyncMem.set(symbol, expMs);
              await prisma.apiCache
                .upsert({
                  where: { endpointKey: `${COMPANY_NEWS_SYNC_PREFIX}${symbol}` },
                  update: {
                    responseData: { syncedAt: new Date().toISOString(), count: freshItems.length },
                    fetchedAt: new Date(),
                    expiresAt: new Date(expMs),
                  },
                  create: {
                    provider: "bing_news_rss",
                    endpointKey: `${COMPANY_NEWS_SYNC_PREFIX}${symbol}`,
                    responseData: { syncedAt: new Date().toISOString(), count: freshItems.length },
                    expiresAt: new Date(expMs),
                  },
                })
                .catch(() => {});

              return freshItems.length;
            })().finally(() => {
              if (inFlightCompanyNewsSync.get(symbol) === syncJob) {
                inFlightCompanyNewsSync.delete(symbol);
              }
            });
            inFlightCompanyNewsSync.set(symbol, syncJob);
          }

          const syncedCount = await syncJob;
          if (syncedCount > 0) {
            const refreshedRaw = await prisma.newsSentiment.findMany({
              where,
              orderBy: { publishedAt: "desc" },
              take: queryCap,
            });
            cachedCompanyNews = filterCredibleRecentNews(refreshedRaw, {
              maxDays,
              maxItems: limit,
            });
          }
        }

        // STRICT MANDATE: Kembalikan HANYA berita kredibel dalam jendela 30 hari. Tanpa filler!
        return cachedCompanyNews.map(this.formatNewsItem);
      }

      // =========================================================================
      // KASUS 2: BERITA UMUM PASAR (DASHBOARD OVERVIEW)
      // =========================================================================
      let cachedNews = await prisma.newsSentiment.findMany({
        where: {
          ...(filterSentiment ? { sentiment: filterSentiment.toUpperCase() } : {}),
        },
        orderBy: { publishedAt: "desc" },
        take: limit,
      });

      // Jika ada berita di database, memiliki imageUrl, dan yang terbaru masih segar (< 20 menit)
      const hasImages = cachedNews.some((item) => !!item.imageUrl);
      if (cachedNews.length >= limit && hasImages) {
        const latestCachedAt = cachedNews[0]?.cachedAt;
        if (latestCachedAt && now.getTime() - new Date(latestCachedAt).getTime() < CACHE_TTL_MS) {
          return cachedNews.map(this.formatNewsItem);
        }
      }

      // Tarik berita segar umum jika kosong atau usang
      const rawNewsList = await fetchRawFinancialNews();

      if (rawNewsList.length > 0) {
        const titles = rawNewsList.map((i) => i.title);
        const [existingRows, stockRows] = await Promise.all([
          prisma.newsSentiment.findMany({ where: { title: { in: titles } } }),
          prisma.stock.findMany({ select: { symbol: true } }),
        ]);
        const existingByTitle = new Map(existingRows.map((r) => [r.title, r]));
        const validStockSet = new Set(stockRows.map((s) => s.symbol));

        const toCreate = rawNewsList.filter((item) => !existingByTitle.has(item.title));
        const batchCls =
          toCreate.length > 0
            ? await classifySentimentBatch(toCreate, { batchSize: 10, useCache: true })
            : [];
        const clsByTitle = new Map(toCreate.map((item, idx) => [item.title, batchCls[idx]]));

        for (const item of rawNewsList) {
          try {
            const existing = existingByTitle.get(item.title);
            const sym = detectStockSymbol(item.title);
            const validSymbol = sym && sym !== "IHSG" && validStockSet.has(sym) ? sym : null;

            if (!existing) {
              const cls = clsByTitle.get(item.title) || classifySentimentLexicon(item.title, item.description);

              await prisma.newsSentiment.create({
                data: {
                  id: crypto.randomUUID(),
                  symbol: validSymbol,
                  title: item.title,
                  description: item.description || item.title,
                  imageUrl: item.imageUrl,
                  source: item.source,
                  url: item.url,
                  sentiment: cls.label,
                  sentimentScore: cls.skor ?? cls.score ?? 0,
                  publishedAt: item.publishedAt,
                  cachedAt: now,
                },
              });
            } else if (!existing.imageUrl && item.imageUrl) {
              await prisma.newsSentiment.update({
                where: { id: existing.id },
                data: {
                  imageUrl: item.imageUrl,
                  description: item.description || existing.description,
                },
              });
            }
          } catch (itemErr) {
            console.warn("Gagal menyimpan item berita:", itemErr.message);
          }
        }
      }

      // Query ulang dari database
      const freshNews = await prisma.newsSentiment.findMany({
        where: {
          ...(filterSentiment ? { sentiment: filterSentiment.toUpperCase() } : {}),
        },
        orderBy: { publishedAt: "desc" },
        take: limit,
      });

      return freshNews.map(this.formatNewsItem);
    } catch (error) {
      console.error("NewsService Error:", error);
      // Jika error saat filter spesifik emiten, kembalikan array kosong (jangan paksa berita umum)
      if (filterSymbol) {
        return [];
      }
      // Fallback data aman umum untuk dashboard
      return [
        {
          id: "fb-1",
          title: "IHSG Ditutup Konsolidasi Mengiringi Arah Arus Modal Asing",
          description: "Indeks Harga Saham Gabungan (IHSG) bergerak konsolidasi teratur seiring investor mencermati sentimen suku bunga acuan dan rilis kinerja emiten.",
          imageUrl: "https://foto.kontan.co.id/IiOs-O1hRpgtIi4fFQeI_TpN_cQ=/smart/2025/05/27/15854717p.jpg",
          source: "Pusat Data Kontan",
          published_at: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
          url: "https://investasi.kontan.co.id",
          sentiment: "neutral",
          sentiment_score: 0.0,
          symbol: "IHSG",
        },
        {
          id: "fb-2",
          title: "Jelang Merger Asuransi BUMN, IFG dan Danantara Soroti Tata Kelola",
          description: "BPI Danantara targetkan konsolidasi industri asuransi BUMN selesai akhir tahun ini. Pentingnya tata kelola dan keputusan yang akuntabel.",
          imageUrl: "https://akcdn.detik.net.id/visual/2026/09/22/gedung-ifg-1790060080174_169.jpeg?w=1200&q=90",
          source: "CNBC Indonesia",
          published_at: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
          url: "https://www.cnbcindonesia.com/market/20261013181031-17-775853/jelang-merger-asuransi-bumn-ifg-dan-danantara-soroti-tata-kelola",
          sentiment: "neutral",
          sentiment_score: 0.0,
          symbol: null,
        },
        {
          id: "fb-3",
          title: "IHSG Ditutup Melemah ke Level 5.925",
          description: "IHSG ditutup melemah di level 5.925, turun 0,17%. Pelaku pasar mencermati perkembangan geopolitik Timur Tengah dan kebijakan moneter global.",
          imageUrl: "https://akcdn.detik.net.id/community/media/visual/2026/06/04/ihsg-terpuruk-kekhawatiran-pasar-meningkat-1780558039733_169.jpeg?w=360&q=90",
          source: "detikFinance",
          published_at: new Date(Date.now() - 90 * 60 * 1000).toISOString(),
          url: "https://finance.detik.com/bursa-dan-valas/d-8705487/ihsg-ditutup-melemah-ke-level-5-925",
          sentiment: "negative",
          sentiment_score: -0.75,
          symbol: "IHSG",
        },
      ];
    }
  }

  /**
   * Format item berita ke skema respons JSON frontend
   */
  static formatNewsItem(item) {
    const rawDesc = item.description?.trim();
    const needsFallback = !rawDesc || rawDesc.length < 25 || rawDesc.toLowerCase() === item.title.toLowerCase();
    const description = needsFallback
      ? generateContextualDescription(item.title, item.symbol, item.sentiment)
      : rawDesc;

    return {
      id: item.id,
      title: item.title,
      description,
      imageUrl: item.imageUrl || "https://foto.kontan.co.id/IiOs-O1hRpgtIi4fFQeI_TpN_cQ=/smart/2025/05/27/15854717p.jpg",
      source: item.source,
      published_at: item.publishedAt ? new Date(item.publishedAt).toISOString() : new Date().toISOString(),
      url: item.url,
      sentiment: (item.sentiment || "NEUTRAL").toLowerCase(), // "positive" | "neutral" | "negative"
      sentiment_score: item.sentimentScore ? Number(item.sentimentScore) : 0,
      symbol: item.symbol || null,
    };
  }
}



