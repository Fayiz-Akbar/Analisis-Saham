import { aiTutorApi } from "../services/apiClient";

export const AI_CHAT_STORAGE_KEY = "investpedia_ai_chat_threads_v2";

export const STARTER_PROMPTS = [
  "Analisis fundamental BMRI (Bank Mandiri) dari sisi valuasi, profitabilitas, dan utang",
  "Bagaimana kondisi IHSG dan sentimen berita pasar hari ini?",
  "Apa perbedaan PER dan PBV saat menilai kewajaran harga saham?",
  "Bagaimana cara menghitung modal beli 3 lot saham dan strategi DCA?",
];

export const buildSmartStarters = (contextSymbols = []) => {
  const syms = Array.isArray(contextSymbols) ? contextSymbols.filter(Boolean) : [];
  if (syms.length === 1) {
    const sym = syms[0];
    return [
      `Bedah 4 pilar fundamental ${sym} (valuasi, profitabilitas, utang, pertumbuhan)`,
      `Bagaimana sentimen berita terbaru dan posisi harga ${sym} saat ini?`,
      `Apa risiko utama yang perlu diperhatikan investor pemula pada ${sym}?`,
      `Apakah valuasi PER & PBV ${sym} tergolong konservatif di sektornya?`,
    ];
  }
  if (syms.length >= 2) {
    const joined = syms.join(" vs ");
    return [
      `Bandingkan valuasi, profitabilitas, dan solvabilitas ${joined}`,
      `Emiten mana yang lebih efisien mencetak laba di antara ${joined}?`,
      `Bagaimana sentimen berita dan pertumbuhan pendapatan terbaru ${joined}?`,
      `Faktor risiko utama saat memilih di antara ${joined}`,
    ];
  }
  return STARTER_PROMPTS;
};

export const createChatMessage = ({
  role,
  text,
  sources = [],
  stocksAnalyzed = [],
  attachments = [],
  disclaimer = null,
  source = null,
  model = null,
  guardrailTriggered = false,
  trace = [],
  widgets = [],
}) => ({
  id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  role,
  text,
  sources,
  stocksAnalyzed,
  attachments,
  disclaimer,
  source,
  model,
  guardrailTriggered,
  trace: Array.isArray(trace) ? trace : [],
  widgets: Array.isArray(widgets) ? widgets : [],
  createdAt: new Date().toISOString(),
});

export const fetchFormattedTutorReply = async ({
  question,
  symbols = [],
  focusMode = null,
  responseStyle = null,
  courseSlug = null,
  moduleId = null,
  lessonId = null,
  lessonSlug = null,
  contextText = null,
}) => {
  try {
    const res = await aiTutorApi.askTutor({
      question,
      symbols,
      focusMode,
      responseStyle,
      courseSlug,
      moduleId,
      lessonId,
      lessonSlug,
      current_module_slug: lessonSlug || null,
      context_text: contextText || null,
    });
    const data = res?.data;
    const chunksUsed = data?.context?.chunksUsed || data?.sources || [];
    const stocksAnalyzed = Array.isArray(data?.context?.stocksAnalyzed)
      ? data.context.stocksAnalyzed
      : [];
    return createChatMessage({
      role: "assistant",
      text:
        data?.answer ||
        "Berikut penjelasan konseptual berdasarkan data dan kurikulum Investpedia.",
      sources: chunksUsed.map((c) => ({
        heading: c.sectionTitle || c.heading || c.lessonTitle || "Materi Terkait",
      })),
      stocksAnalyzed,
      disclaimer: data?.disclaimer || null,
      source: data?.source || null,
      model: data?.model || null,
      guardrailTriggered: Boolean(data?.guardrailTriggered),
    });
  } catch (err) {
    return createChatMessage({
      role: "assistant",
      text:
        err?.message ||
        "Terjadi kendala saat menghubungi AI Investment Assistant. Silakan coba lagi.",
    });
  }
};

export const createNewThread = ({
  contextSymbols = [],
  contextSlug = null,
  contextTitle = null,
  contextLessonId = null,
} = {}) => ({
  id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  title: "Percakapan Baru",
  contextSymbols: Array.isArray(contextSymbols) ? contextSymbols : [],
  contextSlug,
  contextTitle,
  contextLessonId,
  messages: [],
  updatedAt: new Date().toISOString(),
});

export const loadStoredThreads = () => {
  if (typeof window === "undefined") return [];
  try {
    const raw =
      localStorage.getItem(AI_CHAT_STORAGE_KEY) ||
      localStorage.getItem("investpedia_ai_chat_threads_v1");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.slice(0, 20).map((t) => ({
          ...t,
          contextSymbols: Array.isArray(t.contextSymbols) ? t.contextSymbols : [],
        }))
      : [];
  } catch {
    return [];
  }
};

export const saveStoredThreads = (threads = []) => {
  if (typeof window === "undefined") return;
  try {
    const bounded = (threads || []).slice(0, 20).map((t) => ({
      ...t,
      messages: Array.isArray(t.messages) ? t.messages.slice(-60) : [],
    }));
    localStorage.setItem(AI_CHAT_STORAGE_KEY, JSON.stringify(bounded));
  } catch {
    // Abaikan kuota penyimpanan penuh
  }
};

export const formatChatTime = (isoString) => {
  if (!isoString) return "";
  try {
    return new Date(isoString).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

export const parseInlineTokens = (text = "") => {
  const input = String(text || "");
  const regex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  const tokens = [];
  let lastIndex = 0;
  let match = regex.exec(input);

  while (match !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "text", value: input.slice(lastIndex, match.index) });
    }
    const raw = match[0];
    if (raw.startsWith("**") && raw.endsWith("**")) {
      tokens.push({ type: "bold", value: raw.slice(2, -2) });
    } else if (raw.startsWith("`") && raw.endsWith("`")) {
      tokens.push({ type: "code", value: raw.slice(1, -1) });
    } else if (raw.startsWith("*") && raw.endsWith("*")) {
      tokens.push({ type: "italic", value: raw.slice(1, -1) });
    }
    lastIndex = regex.lastIndex;
    match = regex.exec(input);
  }

  if (lastIndex < input.length) {
    tokens.push({ type: "text", value: input.slice(lastIndex) });
  }
  return tokens;
};

export const parseMarkdownBlocks = (rawText = "") => {
  const lines = String(rawText || "")
    .replace(/\r\n/g, "\n")
    .split("\n");
  const blocks = [];
  let listBuffer = null;
  let inCodeBlock = false;
  let codeLines = [];

  const flushList = () => {
    if (listBuffer) {
      blocks.push(listBuffer);
      listBuffer = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (line.startsWith("```")) {
      flushList();
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        inCodeBlock = false;
        if (codeLines.length > 0) {
          blocks.push({ type: "code", text: codeLines.join("\n") });
        }
        codeLines = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith("### ") || line.startsWith("## ") || line.startsWith("# ")) {
      flushList();
      blocks.push({
        type: "heading",
        text: line.replace(/^#{1,3}\s+/, ""),
      });
      continue;
    }

    if (line.startsWith("> ")) {
      flushList();
      blocks.push({
        type: "quote",
        text: line.slice(2).trim(),
      });
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const itemText = line.replace(/^[-*]\s+/, "");
      const isNested = /^\s{2,}[-*]\s+/.test(rawLine);
      if (!listBuffer || listBuffer.type !== "ul" || Boolean(listBuffer.nested) !== isNested) {
        flushList();
        listBuffer = { type: "ul", nested: isNested, items: [] };
      }
      listBuffer.items.push(itemText);
      continue;
    }

    const olMatch = line.match(/^(\d+)\.\s+(.*)$/);
    if (olMatch) {
      const startNum = Number.parseInt(olMatch[1], 10) || 1;
      const itemText = olMatch[2];
      if (!listBuffer || listBuffer.type !== "ol") {
        flushList();
        listBuffer = { type: "ol", start: startNum, items: [] };
      }
      listBuffer.items.push(itemText);
      continue;
    }

    flushList();
    blocks.push({ type: "paragraph", text: line });
  }

  flushList();
  return blocks;
};
