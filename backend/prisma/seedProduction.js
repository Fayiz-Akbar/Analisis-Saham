import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { IDX80_STOCKS, INITIAL_LEARNING_MODULES } from "./masterData.js";
import { syncAllCuratedCurricula } from "../src/services/curriculumSeedService.js";

const prisma = new PrismaClient();

const WEAK_PASSWORDS = new Set([
  "password",
  "password123",
  "password123!",
  "admin123",
  "12345678",
  "qwerty123",
]);

/**
 * Production-Safe Bootstrap Script
 * - Mengisi data master 80 emiten IDX80 dan kurikulum awal 3 level secara idempotent (upsert).
 * - TIDAK pernah membuat akun demo lemah (admin@email.com / password).
 * - Opsional membuat akun ADMIN pertama HANYA jika ADMIN_INIT_EMAIL & ADMIN_INIT_PASSWORD (>=12 karakter)
 *   disediakan secara eksplisit melalui environment variables.
 */
async function main() {
  console.log("Memulai Bootstrap Data Master Production...");

  // 1. Seed 80 Emiten Indeks IDX80 (Idempotent)
  for (const stock of IDX80_STOCKS) {
    const logoUrl =
      stock.logoUrl ||
      `https://assets.stockbit.com/logos/companies/${stock.symbol}.png`;
    await prisma.stock.upsert({
      where: { symbol: stock.symbol },
      update: {
        companyName: stock.companyName,
        sector: stock.sector,
        industry: stock.industry,
        logoUrl,
        isIdx80: true,
      },
      create: {
        symbol: stock.symbol,
        companyName: stock.companyName,
        sector: stock.sector,
        industry: stock.industry,
        logoUrl,
        exchange: "IDX",
        isIdx80: true,
      },
    });
  }
  console.log(`Master IDX80 siap: ${IDX80_STOCKS.length} emiten.`);

  // 2. Seed Modul Kurikulum 3 Level & Bank Soal Kuis (Idempotent)
  let modulesUpserted = 0;
  let quizzesInserted = 0;

  for (const modData of INITIAL_LEARNING_MODULES) {
    const { quizzes, ...moduleFields } = modData;

    const savedModule = await prisma.learningModule.upsert({
      where: { slug: moduleFields.slug },
      update: {
        title: moduleFields.title,
        level: moduleFields.level,
        summary: moduleFields.summary,
        contentBody: moduleFields.contentBody,
        estimatedMinutes: moduleFields.estimatedMinutes,
        orderIndex: moduleFields.orderIndex,
        isPublished: moduleFields.isPublished,
      },
      create: moduleFields,
    });
    modulesUpserted += 1;

    const existingRows = await prisma.quizQuestion.findMany({
      where: { moduleId: savedModule.id },
      select: { questionText: true },
    });
    const existingTexts = new Set(
      existingRows.map((row) => String(row.questionText || "").trim().toLowerCase())
    );
    const missingQuizzes = (quizzes || []).filter(
      (q) => !existingTexts.has(String(q.questionText || "").trim().toLowerCase())
    );

    if (missingQuizzes.length > 0) {
      await prisma.quizQuestion.createMany({
        data: missingQuizzes.map((q) => ({
          moduleId: savedModule.id,
          questionText: q.questionText,
          optionA: q.optionA,
          optionB: q.optionB,
          optionC: q.optionC,
          optionD: q.optionD,
          correctKey: q.correctKey,
          explanationText: q.explanationText,
          indicatorConcept: q.indicatorConcept,
        })),
      });
      quizzesInserted += missingQuizzes.length;
    }
  }
  console.log(
    `Kurikulum siap: ${modulesUpserted} modul aktif (${quizzesInserted} soal kuis baru ditambahkan).`
  );

  // 2b. Sinkronisasi Kurikulum Terkurasi 3 Level (12 Modul, 48 Micro-Lessons) secara idempoten
  const curatedSummary = await syncAllCuratedCurricula({ db: prisma });
  console.log(
    `Kurikulum Terkurasi Level 1, 2 & 3 siap: ${curatedSummary.totalModulesSynced} modul, ${curatedSummary.totalLessonsSynced} micro-lessons, ${curatedSummary.totalQuizzesAdded} soal kuis baru.`
  );

  // 3. Opsional: Bootstrap Akun ADMIN Production via Env Var (Zero Hardcoded Password)
  const adminEmail = (process.env.ADMIN_INIT_EMAIL || "").trim().toLowerCase();
  const adminPassword = process.env.ADMIN_INIT_PASSWORD || "";
  const adminName =
    (process.env.ADMIN_INIT_NAME || "").trim() || "Administrator InvestPedia";

  if (adminEmail || adminPassword) {
    if (!adminEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(adminEmail)) {
      throw new Error("ADMIN_INIT_EMAIL harus berupa alamat email yang valid.");
    }
    if (
      adminPassword.length < 12 ||
      WEAK_PASSWORDS.has(adminPassword.toLowerCase()) ||
      !/[A-Za-z]/.test(adminPassword) ||
      !/[0-9]/.test(adminPassword)
    ) {
      throw new Error(
        "ADMIN_INIT_PASSWORD wajib minimal 12 karakter, mengandung huruf & angka, serta bukan password umum."
      );
    }

    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminEmail },
      select: { id: true, role: true },
    });

    if (existingAdmin) {
      console.log(
        `Akun ${adminEmail} sudah terdaftar (role: ${existingAdmin.role}); dilewati tanpa menimpa password.`
      );
    } else {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      await prisma.user.create({
        data: {
          name: adminName,
          email: adminEmail,
          passwordHash,
          role: "ADMIN",
          investorProfile: "EXPERIENCED",
        },
      });
      console.log(`Akun ADMIN production awal berhasil dibuat: ${adminEmail}`);
    }
  } else {
    console.log(
      "ADMIN_INIT_EMAIL/ADMIN_INIT_PASSWORD tidak diset — pembuatan akun admin dilewati."
    );
  }

  console.log("Bootstrap Data Master Production selesai.");
}

main()
  .catch((err) => {
    console.error("Gagal menjalankan seedProduction:", err.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
