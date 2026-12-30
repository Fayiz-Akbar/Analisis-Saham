import prisma from "../lib/prisma.js";
import { NotFoundError, ValidationError } from "../utils/appError.js";
import { sanitizeText } from "../utils/textSanitizer.js";

const MAX_THREADS_PER_USER = 30;
const MAX_MESSAGES_PER_THREAD = 60;
const TICKER_REGEX = /^[A-Z0-9]{2,10}$/;

const normalizeSymbols = (list = []) => {
  const out = [];
  const seen = new Set();
  for (const item of Array.isArray(list) ? list : []) {
    const clean = String(item || "")
      .trim()
      .toUpperCase()
      .replace(/\.JK$/i, "");
    if (clean && TICKER_REGEX.test(clean) && !seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
      if (out.length >= 4) break;
    }
  }
  return out;
};

const normalizeMessages = (messages = []) => {
  if (!Array.isArray(messages)) return [];
  return messages.slice(-MAX_MESSAGES_PER_THREAD).map((m) => ({
    id: String(m?.id || `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`),
    role: m?.role === "user" ? "user" : "assistant",
    text: String(m?.text || "").slice(0, 12000),
    sources: Array.isArray(m?.sources) ? m.sources.slice(0, 10) : [],
    stocksAnalyzed: Array.isArray(m?.stocksAnalyzed) ? m.stocksAnalyzed.slice(0, 6) : [],
    attachments: Array.isArray(m?.attachments) ? m.attachments.slice(0, 4) : [],
    disclaimer: m?.disclaimer ? String(m.disclaimer).slice(0, 500) : null,
    source: m?.source ? String(m.source).slice(0, 60) : null,
    model: m?.model ? String(m.model).slice(0, 80) : null,
    guardrailTriggered: Boolean(m?.guardrailTriggered),
    trace: Array.isArray(m?.trace) ? m.trace.slice(0, 12) : [],
    widgets: Array.isArray(m?.widgets) ? m.widgets.slice(0, 4) : [],
    createdAt: m?.createdAt || new Date().toISOString(),
  }));
};

const toClientThread = (row) => ({
  id: row.id,
  title: row.title,
  isPinned: Boolean(row.isPinned),
  contextSymbols: Array.isArray(row.contextSymbols) ? row.contextSymbols : [],
  messages: Array.isArray(row.messages) ? row.messages : [],
  createdAt: row.createdAt instanceof Date ? row.createdAt.toISOString() : row.createdAt,
  updatedAt: row.updatedAt instanceof Date ? row.updatedAt.toISOString() : row.updatedAt,
});

export async function listUserThreads(userId, { limit = MAX_THREADS_PER_USER, db = prisma } = {}) {
  if (!userId) throw new ValidationError("User ID wajib tersedia.");
  const rows = await db.aiChatThread.findMany({
    where: { userId },
    orderBy: [{ isPinned: "desc" }, { updatedAt: "desc" }],
    take: Math.min(Math.max(1, Number(limit) || MAX_THREADS_PER_USER), 50),
  });
  return rows.map(toClientThread);
}

export async function createUserThread(
  userId,
  { title = "New chat", contextSymbols = [], messages = [] } = {},
  { db = prisma } = {}
) {
  if (!userId) throw new ValidationError("User ID wajib tersedia.");
  const cleanTitle = sanitizeText(title || "New chat").slice(0, 120) || "New chat";
  const row = await db.aiChatThread.create({
    data: {
      userId,
      title: cleanTitle,
      isPinned: false,
      contextSymbols: normalizeSymbols(contextSymbols),
      messages: normalizeMessages(messages),
    },
  });
  return toClientThread(row);
}

export async function updateUserThread(
  userId,
  threadId,
  { title, isPinned, contextSymbols, messages } = {},
  { db = prisma } = {}
) {
  if (!userId || !threadId) {
    throw new ValidationError("User ID dan Thread ID wajib diisi.");
  }

  const existing = await db.aiChatThread.findFirst({
    where: { id: threadId, userId },
  });
  if (!existing) {
    throw new NotFoundError("Riwayat percakapan tidak ditemukan.");
  }

  const data = {};
  if (title !== undefined) {
    const cleanTitle = sanitizeText(title).slice(0, 120);
    if (!cleanTitle) throw new ValidationError("Judul percakapan tidak boleh kosong.");
    data.title = cleanTitle;
  }
  if (isPinned !== undefined) {
    data.isPinned = Boolean(isPinned);
  }
  if (contextSymbols !== undefined) {
    data.contextSymbols = normalizeSymbols(contextSymbols);
  }
  if (messages !== undefined) {
    data.messages = normalizeMessages(messages);
  }

  const updated = await db.aiChatThread.update({
    where: { id: existing.id },
    data,
  });
  return toClientThread(updated);
}

export async function appendExchangeToThread(
  userId,
  {
    threadId = null,
    question = "",
    contextSymbols = [],
    resolvedSymbols = [],
    assistantMessage = null,
  } = {},
  { db = prisma } = {}
) {
  if (!userId) throw new ValidationError("User ID wajib tersedia.");

  const nowIso = new Date().toISOString();
  const userMessage = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    role: "user",
    text: String(question || "").trim(),
    createdAt: nowIso,
  };

  let existing = null;
  if (threadId) {
    existing = await db.aiChatThread.findFirst({
      where: { id: threadId, userId },
    });
  }

  const mergedSymbols = normalizeSymbols([
    ...(Array.isArray(existing?.contextSymbols) ? existing.contextSymbols : []),
    ...(Array.isArray(contextSymbols) ? contextSymbols : []),
    ...(Array.isArray(resolvedSymbols) ? resolvedSymbols : []),
  ]);

  const baseMessages = Array.isArray(existing?.messages) ? existing.messages : [];
  const nextMessages = normalizeMessages([
    ...baseMessages,
    userMessage,
    ...(assistantMessage ? [assistantMessage] : []),
  ]);

  const cleanDefaultTitle = sanitizeText(question || "New chat").slice(0, 56) || "New chat";

  if (!existing) {
    const created = await db.aiChatThread.create({
      data: {
        userId,
        title: cleanDefaultTitle,
        isPinned: false,
        contextSymbols: mergedSymbols,
        messages: nextMessages,
      },
    });
    return toClientThread(created);
  }

  const nextTitle =
    !existing.title || existing.title === "New chat" || baseMessages.length === 0
      ? cleanDefaultTitle
      : existing.title;

  const updated = await db.aiChatThread.update({
    where: { id: existing.id },
    data: {
      title: nextTitle,
      contextSymbols: mergedSymbols,
      messages: nextMessages,
    },
  });
  return toClientThread(updated);
}

export async function deleteUserThread(userId, threadId, { db = prisma } = {}) {
  if (!userId || !threadId) {
    throw new ValidationError("User ID dan Thread ID wajib diisi.");
  }

  const existing = await db.aiChatThread.findFirst({
    where: { id: threadId, userId },
    select: { id: true },
  });
  if (!existing) {
    throw new NotFoundError("Riwayat percakapan tidak ditemukan.");
  }

  await db.aiChatThread.delete({ where: { id: existing.id } });
  return { id: existing.id, deleted: true };
}
