/**
 * Centralized API Client untuk komunikasi Frontend <-> Backend Express API
 */
import {
  endLoadingTask,
  inferLoadingMetaFromRequest,
  startLoadingTask,
} from "@/lib/loadingBus";

const rawApiBase =
  import.meta.env?.VITE_API_BASE_URL ||
  (import.meta.env?.VITE_API_URL
    ? `${String(import.meta.env.VITE_API_URL).replace(/\/+$/, "")}/api`
    : "");

export const API_BASE_URL = (rawApiBase || "http://localhost:5000/api").replace(
  /\/+$/,
  ""
);
export const API_ORIGIN = API_BASE_URL.replace(/\/api$/i, "");
export const AUTH_TOKEN_STORAGE_KEY = "investai_auth_token";
export const AUTH_USER_STORAGE_KEY = "investai_auth_user";

export const getStoredToken = () => {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const setStoredSession = (token, user) => {
  try {
    if (token) localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
    if (user) localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(user));
  } catch (err) {
    console.warn("Gagal menyimpan sesi ke localStorage:", err);
  }
};

export const clearStoredSession = () => {
  try {
    localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
    localStorage.removeItem(AUTH_USER_STORAGE_KEY);
  } catch (err) {
    console.warn("Gagal menghapus sesi dari localStorage:", err);
  }
};

/**
 * Helper fetch standar yang otomatis menyertakan header Authorization Bearer JWT
 * dan mengekstrak pesan error terstruktur dari backend.
 */
export async function apiRequest(
  path,
  { method = "GET", body, headers = {}, token, signal, loading } = {}
) {
  const activeToken = token !== undefined ? token : getStoredToken();

  const requestHeaders = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (activeToken) {
    requestHeaders.Authorization = `Bearer ${activeToken}`;
  }

  let loadingTaskId = null;
  const shouldTrack =
    loading !== false && !(loading && typeof loading === "object" && loading.silent);

  if (shouldTrack) {
    const inferred = inferLoadingMetaFromRequest(path, method);
    const meta =
      loading && typeof loading === "object"
        ? { ...inferred, ...loading }
        : inferred;
    loadingTaskId = startLoadingTask(meta);
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok || (payload && payload.success === false)) {
      const err = new Error(payload?.message || `Permintaan gagal (${response.status})`);
      err.status = response.status;
      err.code = payload?.error?.code || null;
      err.details = Array.isArray(payload?.error)
        ? payload.error
        : Array.isArray(payload?.error?.details)
          ? payload.error.details
          : [];
      err.payload = payload;
      throw err;
    }

    return payload;
  } finally {
    if (loadingTaskId) {
      endLoadingTask(loadingTaskId);
    }
  }
}

// ==========================================
// AUTHENTICATION API (Investor & Admin RBAC)
// ==========================================

export const authApi = {
  register: (data) => apiRequest("/auth/register", { method: "POST", body: data }),
  login: (data) => apiRequest("/auth/login", { method: "POST", body: data }),
  adminLogin: (data) => apiRequest("/auth/admin/login", { method: "POST", body: data }),
  getMe: (token) => apiRequest("/auth/me", { method: "GET", token, loading: false }),
  updateProfile: (data) => apiRequest("/auth/me", { method: "PATCH", body: data }),
  changePassword: (data) => apiRequest("/auth/password", { method: "PATCH", body: data }),
};

// ==========================================
// ADMIN PORTAL & LEARNING CONTENT STUDIO API
// ==========================================

export const adminApi = {
  getModules: (params = {}) => {
    const searchParams = new URLSearchParams();
    if (params.level && params.level !== "ALL") searchParams.set("level", params.level);
    if (params.status && params.status !== "ALL") searchParams.set("status", params.status);
    if (params.search && params.search.trim()) searchParams.set("search", params.search.trim());
    const qs = searchParams.toString();
    return apiRequest(`/admin/modules${qs ? `?${qs}` : ""}`);
  },
  createModule: (data) => apiRequest("/admin/modules", { method: "POST", body: data }),
  updateModule: (id, data) => apiRequest(`/admin/modules/${id}`, { method: "PUT", body: data }),
  deleteModule: (id) => apiRequest(`/admin/modules/${id}`, { method: "DELETE" }),

  getModuleQuizzes: (moduleId) => apiRequest(`/admin/modules/${moduleId}/quizzes`),
  createQuiz: (data) => apiRequest("/admin/quizzes", { method: "POST", body: data }),
  updateQuiz: (id, data) => apiRequest(`/admin/quizzes/${id}`, { method: "PUT", body: data }),
  deleteQuiz: (id) => apiRequest(`/admin/quizzes/${id}`, { method: "DELETE" }),

  // Learning Content Studio (Hierarchy, Block Editor, Versioning, Reorder)
  getCmsTree: () => apiRequest("/admin/cms/tree"),
  createCourse: (data) => apiRequest("/admin/cms/courses", { method: "POST", body: data }),
  updateCourse: (id, data) =>
    apiRequest(`/admin/cms/courses/${id}`, { method: "PUT", body: data }),
  deleteCourse: (id) => apiRequest(`/admin/cms/courses/${id}`, { method: "DELETE" }),

  getLessonDetail: (id) => apiRequest(`/admin/cms/lessons/${id}`),
  createLesson: (data) => apiRequest("/admin/cms/lessons", { method: "POST", body: data }),
  updateLesson: (id, data) =>
    apiRequest(`/admin/cms/lessons/${id}`, { method: "PUT", body: data }),
  duplicateLesson: (id) =>
    apiRequest(`/admin/cms/lessons/${id}/duplicate`, { method: "POST" }),
  deleteLesson: (id) => apiRequest(`/admin/cms/lessons/${id}`, { method: "DELETE" }),
  restoreLessonRevision: (lessonId, revisionId) =>
    apiRequest(`/admin/cms/lessons/${lessonId}/revisions/${revisionId}/restore`, {
      method: "POST",
    }),
  reorderCms: (data) => apiRequest("/admin/cms/reorder", { method: "PATCH", body: data }),
};

// ==========================================
// USER LEARNING EXPERIENCE API
// ==========================================

const buildLearningQuery = (params = {}) => {
  const sp = new URLSearchParams();
  if (params.level && params.level !== "ALL") sp.set("level", params.level);
  if (params.search && String(params.search).trim()) {
    sp.set("search", String(params.search).trim());
  }
  if (params.page) sp.set("page", String(params.page));
  if (params.limit) sp.set("limit", String(params.limit));
  const qs = sp.toString();
  return qs ? `?${qs}` : "";
};

export const learningApi = {
  getCatalog: (params = {}, options = {}) =>
    apiRequest(`/learning/courses${buildLearningQuery(params)}`, {
      signal: options.signal,
    }),
  getCourses: (params = {}, options = {}) =>
    learningApi.getCatalog(params, options),
  getModules: (params = {}, options = {}) =>
    apiRequest(`/learning/modules${buildLearningQuery(params)}`, {
      signal: options.signal,
    }),
  getModuleDetail: (idOrSlug, options = {}) =>
    apiRequest(`/learning/modules/${encodeURIComponent(idOrSlug)}`, {
      signal: options.signal,
    }),
  getLessonDetail: (idOrSlug, options = {}) =>
    apiRequest(`/learning/lessons/${encodeURIComponent(idOrSlug)}`, {
      signal: options.signal,
    }),
  getLessonBySlug: (slug, options = {}) =>
    learningApi.getLessonDetail(slug, options),
  updateLessonProgress: (
    lessonId,
    data = { status: "COMPLETED", progressPercent: 100 },
    options = {}
  ) =>
    apiRequest(`/learning/lessons/${encodeURIComponent(lessonId)}/progress`, {
      method: "POST",
      body: data,
      loading: options.loading,
    }),

  getNotes: (lessonId, options = {}) =>
    apiRequest(
      `/learning/notes${lessonId ? `?lessonId=${encodeURIComponent(lessonId)}` : ""}`,
      { signal: options.signal }
    ),
  createNote: (data) => apiRequest("/learning/notes", { method: "POST", body: data }),
  updateNote: (noteId, data) =>
    apiRequest(`/learning/notes/${encodeURIComponent(noteId)}`, {
      method: "PUT",
      body: data,
    }),
  deleteNote: (noteId) =>
    apiRequest(`/learning/notes/${encodeURIComponent(noteId)}`, {
      method: "DELETE",
    }),

  getModuleQuiz: (moduleId, { shuffle = true } = {}) =>
    apiRequest(
      `/learning/modules/${encodeURIComponent(moduleId)}/quiz?shuffle=${shuffle ? "true" : "false"}`
    ),
  getModuleQuizAttempts: (moduleId, limit = 10) =>
    apiRequest(
      `/learning/modules/${encodeURIComponent(moduleId)}/quiz/attempts?limit=${encodeURIComponent(limit)}`
    ),
  submitModuleQuiz: (moduleId, answers) =>
    apiRequest(`/learning/modules/${encodeURIComponent(moduleId)}/quiz/submit`, {
      method: "POST",
      body: { answers },
    }),
};

// ==========================================
// AI INVESTMENT TUTOR & LLM KNOWLEDGE API
// ==========================================

export const aiTutorApi = {
  getLessonKnowledge: (lessonId) =>
    apiRequest(`/ai/knowledge/lessons/${encodeURIComponent(lessonId)}`),
  searchKnowledge: (query) =>
    apiRequest(`/ai/knowledge/search?q=${encodeURIComponent(query || "")}`),
  askTutor: (data) => apiRequest("/ai/tutor", { method: "POST", body: data }),
  askAssistant: (data) => apiRequest("/ai/assistant", { method: "POST", body: data }),
  listAssistantThreads: (options = {}) =>
    apiRequest("/ai/assistant/threads", { method: "GET", ...options }),
  createAssistantThread: (data = {}) =>
    apiRequest("/ai/assistant/threads", { method: "POST", body: data }),
  updateAssistantThread: (threadId, data) =>
    apiRequest(`/ai/assistant/threads/${encodeURIComponent(threadId)}`, {
      method: "PATCH",
      body: data,
    }),
  deleteAssistantThread: (threadId) =>
    apiRequest(`/ai/assistant/threads/${encodeURIComponent(threadId)}`, {
      method: "DELETE",
    }),
};

// ==========================================
// GLOBAL MARKET & SENTIMENT API
// ==========================================

export const marketApi = {
  getMarketSentiment: (
    { period = "1m", index = "IHSG", refresh = false } = {},
    options = {}
  ) => {
    const sp = new URLSearchParams();
    if (period) sp.set("period", period);
    if (index) sp.set("index", index);
    if (refresh) sp.set("refresh", "true");
    const qs = sp.toString();
    return apiRequest(`/stocks/market-sentiment${qs ? `?${qs}` : ""}`, {
      signal: options.signal,
    });
  },
  analyzeMarketSentiment: ({ focus = "" } = {}, options = {}) =>
    apiRequest("/ai/market-analysis", {
      method: "POST",
      body: focus ? { focus } : {},
      signal: options.signal,
    }),
};

// ==========================================
// VIRTUAL TRADING SIMULATION API (KF-08..10)
// ==========================================

export const virtualTradeApi = {
  getBalance: (options = {}) =>
    apiRequest("/virtual-trade/balance", { signal: options.signal }),
  getQuote: (symbol, options = {}) =>
    apiRequest(`/virtual-trade/quote/${encodeURIComponent(symbol)}`, {
      signal: options.signal,
    }),
  executeTrade: ({ symbol, transactionType, lots }) =>
    apiRequest("/virtual-trade/execute", {
      method: "POST",
      body: { symbol, transactionType, lots },
    }),
  getTransactions: ({ symbol, page = 1, limit = 20 } = {}, options = {}) => {
    const params = new URLSearchParams();
    if (symbol) params.set("symbol", symbol);
    if (page) params.set("page", String(page));
    if (limit) params.set("limit", String(limit));
    return apiRequest(`/virtual-trade/transactions?${params.toString()}`, {
      signal: options.signal,
    });
  },
};

export const portfolioApi = {
  getSummary: (options = {}) =>
    apiRequest("/portfolio/summary", { signal: options.signal }),
  getHoldings: (options = {}) =>
    apiRequest("/portfolio/holdings", { signal: options.signal }),
  getHistory: ({ type = "ALL", symbol, page = 1, limit = 15 } = {}, options = {}) => {
    const params = new URLSearchParams();
    if (type) params.set("type", type);
    if (symbol) params.set("symbol", symbol);
    if (page) params.set("page", String(page));
    if (limit) params.set("limit", String(limit));
    return apiRequest(`/portfolio/history?${params.toString()}`, {
      signal: options.signal,
    });
  },
  getHealthScore: (options = {}) =>
    apiRequest("/portfolio/health-score", { signal: options.signal }),
  recordSnapshot: () =>
    apiRequest("/portfolio/snapshots/record", { method: "POST" }),
};

export const watchlistApi = {
  getAll: (options = {}) =>
    apiRequest("/watchlist", { signal: options.signal }),
  add: (symbol) =>
    apiRequest("/watchlist", {
      method: "POST",
      body: { symbol },
    }),
  remove: (symbol) =>
    apiRequest(`/watchlist/${encodeURIComponent(symbol)}`, {
      method: "DELETE",
    }),
};

export const stocksApi = {
  listStocks: (params = {}, options = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    if (params.sector && params.sector !== "ALL") qs.set("sector", params.sector);
    if (params.limit) qs.set("limit", String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiRequest(`/stocks${suffix}`, { signal: options.signal });
  },
  searchStocks: (query = "", options = {}) => {
    const qs = new URLSearchParams();
    if (query && String(query).trim()) qs.set("q", String(query).trim());
    if (options.includeAll) qs.set("includeAll", "true");
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiRequest(`/stocks/search${suffix}`, { signal: options.signal });
  },
  getTickerTape: (options = {}) =>
    apiRequest("/stocks/ticker-tape", { signal: options.signal, loading: false }),
  compareStocks: (symbols = [], range = "1y", options = {}) => {
    const list = Array.isArray(symbols)
      ? symbols.join(",")
      : String(symbols || "");
    const qs = new URLSearchParams();
    if (list) qs.set("symbols", list);
    if (range) qs.set("range", range);
    return apiRequest(`/stocks/compare?${qs.toString()}`, {
      signal: options.signal,
    });
  },
  getQuote: (symbol, options = {}) =>
    apiRequest(`/stocks/${encodeURIComponent(symbol)}/quote`, {
      signal: options.signal,
    }),
  getHistory: (symbol, range = "1mo", options = {}) => {
    const qs = new URLSearchParams();
    if (range) qs.set("range", range);
    if (options.interval) qs.set("interval", options.interval);
    return apiRequest(
      `/stocks/${encodeURIComponent(symbol)}/history?${qs.toString()}`,
      { signal: options.signal }
    );
  },
  getFinancialHistory: (symbol, options = {}) =>
    apiRequest(`/stocks/${encodeURIComponent(symbol)}/financial-history`, {
      signal: options.signal,
    }),
  getNews: (symbol, limit = 9, options = {}) =>
    apiRequest(
      `/stocks/${encodeURIComponent(symbol)}/news?limit=${encodeURIComponent(limit)}`,
      { signal: options.signal }
    ),
  getMarketOverview: (symbol = "IHSG", period = "1m", options = {}) =>
    apiRequest(
      `/stocks/market-overview?symbol=${encodeURIComponent(symbol)}&period=${encodeURIComponent(period)}`,
      { signal: options.signal }
    ),
  getScreener: (queryString = "", options = {}) =>
    apiRequest(`/stocks/screener${queryString ? `?${queryString}` : ""}`, {
      signal: options.signal,
    }),
  compare: (symbols, range = "1y", options = {}) => {
    const symbolsParam = Array.isArray(symbols) ? symbols.join(",") : String(symbols || "");
    const qs = new URLSearchParams();
    qs.set("symbols", symbolsParam);
    if (range) qs.set("range", range);
    return apiRequest(`/stocks/compare?${qs.toString()}`, {
      signal: options.signal,
    });
  },
};

export const newsApi = {
  getLatest: (limit = 20, options = {}) =>
    apiRequest(`/news/latest?limit=${encodeURIComponent(limit)}`, {
      signal: options.signal,
    }),
};

export const simulationApi = {
  runDca: (payload, options = {}) =>
    apiRequest("/simulation/dca", {
      method: "POST",
      body: payload,
      signal: options.signal,
    }),
  runHistorical: (payload, options = {}) =>
    apiRequest("/simulation/historical", {
      method: "POST",
      body: payload,
      signal: options.signal,
    }),
};

