import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";

import authRoutes from "./routes/authRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import learningRoutes from "./routes/learningRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import swaggerRoutes from "./routes/swaggerRoutes.js";
import stockRoutes from "./routes/stockRoutes.js";
import newsRoutes from "./routes/newsRoutes.js";
import virtualTradeRoutes from "./routes/virtualTradeRoutes.js";
import portfolioRoutes from "./routes/portfolioRoutes.js";
import watchlistRoutes from "./routes/watchlistRoutes.js";
import simulationRoutes from "./routes/simulationRoutes.js";
import { globalErrorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import { resolveApiOrigin, resolveFrontendUrl } from "./config/securityConfig.js";

const app = express();
app.set("trust proxy", 1);

// Security and utility middleware
app.use(
  helmet({
    contentSecurityPolicy:
      process.env.NODE_ENV === "production"
        ? {
            directives: {
              defaultSrc: ["'self'"],
              imgSrc: ["'self'", "data:", "https://assets.stockbit.com"],
            },
          }
        : false,
  })
);
app.use(compression());
const allowedOrigins = new Set(
  [
    process.env.FRONTEND_URL,
    ...(process.env.CORS_ORIGINS || "").split(",").map((s) => s.trim()),
  ].filter(Boolean)
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.has(origin)) return callback(null, true);
      if (
        process.env.NODE_ENV !== "production" &&
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error("Origin tidak diizinkan oleh kebijakan CORS."));
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "5mb" }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

// Silence Chrome DevTools probe
app.get("/.well-known/appspecific/com.chrome.devtools.json", (_req, res) => {
  res.status(204).end();
});

// Root Landing Page (User-friendly API status page)
app.get("/", (req, res) => {
  const frontendUrl = resolveFrontendUrl();
  const apiOrigin = resolveApiOrigin(req);
  const docsUrl = apiOrigin ? `${apiOrigin}/api/docs` : "/api/docs";

  if (req.accepts("html")) {
    const safeFrontendHref = frontendUrl.replace(/"/g, "&quot;");
    const frontendButtonHtml = safeFrontendHref
      ? `<a href="${safeFrontendHref}/" class="btn-primary">Buka Aplikasi Web &rarr;</a>`
      : "";
    return res.status(200).send(`
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>InvestPedia Backend API</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0b0e17; color: #f1f5f9; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 20px; box-sizing: border-box; }
          .card { background: #141824; border: 1px solid #1e2436; border-radius: 16px; padding: 32px; max-width: 560px; width: 100%; }
          .badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 12px; border-radius: 6px; background: rgba(16, 185, 129, 0.12); color: #34d399; font-size: 12px; font-weight: 600; border: 1px solid rgba(16, 185, 129, 0.25); }
          h1 { font-size: 22px; margin: 16px 0 8px; font-weight: 700; }
          p { color: #94a3b8; font-size: 14px; line-height: 1.6; margin: 0 0 20px; }
          .btn-row { display: flex; gap: 10px; margin-bottom: 20px; }
          .btn-primary { flex: 1; text-align: center; background: #e3252f; color: #fff; text-decoration: none; padding: 11px 16px; border-radius: 10px; font-weight: 600; font-size: 13px; }
          .btn-secondary { flex: 1; text-align: center; background: #1e293b; color: #f1f5f9; text-decoration: none; padding: 11px 16px; border-radius: 10px; font-weight: 600; font-size: 13px; border: 1px solid #334155; }
          .list { border-top: 1px solid #1e2436; padding-top: 16px; }
          .list-title { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; margin-bottom: 10px; }
          .endpoint { display: flex; justify-content: space-between; align-items: center; padding: 9px 12px; background: #0f131d; border-radius: 8px; font-size: 12px; margin-bottom: 6px; font-family: monospace; border: 1px solid #1e2436; }
          .endpoint a { color: #93c5fd; text-decoration: none; }
          .method { color: #34d399; font-weight: 700; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="badge">Backend API Aktif</div>
          <h1>InvestPedia Backend Server</h1>
          <p>Server API untuk Manajemen Konten Pembelajaran (CMS), Pengalaman Belajar Pengguna, Analisis Saham IDX80, dan AI Investment Tutor.</p>
          <div class="btn-row">
            ${frontendButtonHtml}
            <a href="/api/docs" class="btn-secondary">Swagger API Docs</a>
          </div>
          <div class="list">
            <div class="list-title">Endpoint Utama:</div>
            <div class="endpoint"><span><span class="method">GET</span> /api/learning/courses</span> <a href="/api/learning/courses" target="_blank">Katalog Belajar</a></div>
            <div class="endpoint"><span><span class="method">GET</span> /api/ai/knowledge/search</span> <a href="/api/ai/knowledge/search" target="_blank">LLM Knowledge</a></div>
            <div class="endpoint"><span><span class="method">GET</span> /api/docs</span> <a href="/api/docs" target="_blank">Swagger UI</a></div>
          </div>
        </div>
      </body>
      </html>
    `);
  }

  res.status(200).json({
    service: "InvestPedia Backend API",
    status: "online",
    ...(frontendUrl ? { frontend_url: frontendUrl } : {}),
    docs_url: docsUrl,
    timestamp: new Date().toISOString(),
  });
});

// Health check endpoint
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "InvestPedia Learning CMS & Fundamental Investment Analyzer API",
    runtime: "Node.js (JavaScript ES6+)",
    version: "2.0.0",
  });
});

// Routes
app.use("/api", swaggerRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/learning", learningRoutes);
app.use("/api/v1/learning", learningRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/v1/ai", aiRoutes);
app.use("/api/stocks", stockRoutes);
app.use("/api/news", newsRoutes);
app.use("/api/virtual-trade", virtualTradeRoutes);
app.use("/api/v1/virtual-trade", virtualTradeRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/v1/portfolio", portfolioRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/v1/watchlist", watchlistRoutes);
app.use("/api/simulation", simulationRoutes);
app.use("/api/v1/simulation", simulationRoutes);

// Terminal 404 & global JSON error handler
app.use(notFoundHandler);
app.use(globalErrorHandler);

export default app;
