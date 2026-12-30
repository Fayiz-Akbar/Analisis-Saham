import prisma from "../../lib/prisma.js";

/**
 * Centralized Non-Blocking AI Audit Logger
 *
 * Mencatat interaksi AI Sub-Sistem 1 (ASSISTANT) dan Sub-Sistem 2 (LEARNING)
 * ke tabel `ai_analysis_logs` sambil menyematkan metadata diskriminator `_meta`
 * di dalam `groundedContext` JSON agar pemisahan log & metrik evaluasi skripsi
 * tetap akurat tanpa memerlukan migrasi destruktif pada database produksi.
 */
export async function logAiInteraction({
  db = prisma,
  aiMode = "FINANCIAL_ASSISTANT",
  subsystemProfile = "ASSISTANT",
  keySource = "NONE",
  modelUsed = null,
  responseSource = null,
  userId = null,
  symbol = null,
  investorProfile = "BEGINNER",
  userQuestion = "",
  groundedContext = {},
  aiResponse = "",
  factualConsistencyScore = null,
  hallucinationFlag = false,
  latencyMs = 0,
} = {}) {
  if (!db?.aiAnalysisLog || typeof db.aiAnalysisLog.create !== "function") {
    return null;
  }

  const normalizedContext =
    groundedContext && typeof groundedContext === "object" && !Array.isArray(groundedContext)
      ? {
          ...groundedContext,
          _meta: {
            ...(groundedContext._meta || {}),
            aiMode,
            subsystemProfile,
            keySource,
            modelUsed,
            responseSource,
          },
        }
      : {
          payload: groundedContext ?? null,
          _meta: {
            aiMode,
            subsystemProfile,
            keySource,
            modelUsed,
            responseSource,
          },
        };

  try {
    return await db.aiAnalysisLog.create({
      data: {
        userId: userId || null,
        symbol: symbol || null,
        investorProfile:
          investorProfile === "EXPERIENCED" ? "EXPERIENCED" : "BEGINNER",
        userQuestion: String(userQuestion || ""),
        groundedContext: normalizedContext,
        aiResponse: String(aiResponse || ""),
        factualConsistencyScore,
        hallucinationFlag: Boolean(hallucinationFlag),
        latencyMs: Math.max(0, Math.round(Number(latencyMs) || 0)),
      },
    });
  } catch {
    // Non-blocking audit log: kegagalan pencatatan tidak boleh memutus respons user
    return null;
  }
}
