import { aiTutorApi } from "../services/apiClient";

export const AI_CHAT_STORAGE_KEY = "investpedia_ai_chat_threads_v1";

export const STARTER_PROMPTS = [
  "Bagaimana cara menghitung modal beli 3 lot saham di BEI?",
  "Apa perbedaan PER dan PBV saat menilai valuasi saham?",
  "Kapan rasio ROE dan DER dinilai sehat pada emiten non-keuangan?",
  "Bagaimana cara kerja cash rollover pada strategi DCA berbasis lot?",
];

export const createChatMessage = ({
  role,
  text,
  sources = [],
  disclaimer = null,
  source = null,
  model = null,
  guardrailTriggered = false,
}) => ({
  id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  role,
  text,
  sources,
  disclaimer,
  source,
  model,
  guardrailTriggered,
  createdAt: new Date().toISOString(),
});

export const fetchFormattedTutorReply = async ({
  question,
  courseSlug = null,
  moduleId = null,
  lessonId = null,
  lessonSlug = null,
  contextText = null,
}) => {
  try {
    const res = await aiTutorApi.askTutor({
      question,
      courseSlug,
      moduleId,
      lessonId,
      lessonSlug,
      current_module_slug: lessonSlug || null,
      context_text: contextText || null,
    });
    const data = res?.data;
    const chunksUsed = data?.context?.chunksUsed || data?.sources || [];
    return createChatMessage({
      role: "assistant",
      text:
        data?.answer ||
        "Berikut penjelasan konseptual berdasarkan kurikulum Investpedia.",
      sources: chunksUsed.map((c) => ({
        heading: c.sectionTitle || c.heading || c.lessonTitle || "Materi Terkait",
      })),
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
        "Terjadi kendala saat menghubungi Tutor Pembelajaran. Silakan coba lagi.",
    });
  }
};

export const createNewThread = ({
  contextSlug = null,
  contextTitle = null,
  contextLessonId = null,
} = {}) => ({
  id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  title: "Percakapan Baru",
  contextSlug,
  contextTitle,
  contextLessonId,
  messages: [],
  updatedAt: new Date().toISOString(),
});

export const loadStoredThreads = () => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(AI_CHAT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.slice(0, 20) : [];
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
      if (!listBuffer || listBuffer.type !== "ul") {
        flushList();
        listBuffer = { type: "ul", items: [] };
      }
      listBuffer.items.push(itemText);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const itemText = line.replace(/^\d+\.\s+/, "");
      if (!listBuffer || listBuffer.type !== "ol") {
        flushList();
        listBuffer = { type: "ol", items: [] };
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
