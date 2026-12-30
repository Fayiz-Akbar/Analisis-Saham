import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { IDX80_STOCKS, INITIAL_LEARNING_MODULES } from "./masterData.js";
import { syncAllCuratedCurricula } from "../src/services/curriculumSeedService.js";

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "DILARANG menjalankan seed.js pada environment production demi keamanan kredensial akun."
    );
  }
  console.log("Memulai Seeding Basis Data...");

  // 1. Akun Pengguna Demo (Admin + Investor Pemula & Berpengalaman)
  const adminPasswordHash = await bcrypt.hash("password", 10);
  const passwordHash = await bcrypt.hash("Password123!", 10);

  const demoAdmin = await prisma.user.upsert({
    where: { email: "admin@email.com" },
    update: {
      name: "Administrator Kurikulum InvestAI",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
    },
    create: {
      name: "Administrator Kurikulum InvestAI",
      email: "admin@email.com",
      passwordHash: adminPasswordHash,
      role: "ADMIN",
      investorProfile: "EXPERIENCED",
    },
  });

  const demoUserBeginner = await prisma.user.upsert({
    where: { email: "fayiz.pemula@example.com" },
    update: {
      role: "INVESTOR",
    },
    create: {
      name: "Fayiz Akbar (Pemula)",
      email: "fayiz.pemula@example.com",
      passwordHash,
      role: "INVESTOR",
      investorProfile: "BEGINNER",
    },
  });

  const demoUserExperienced = await prisma.user.upsert({
    where: { email: "fayiz.expert@example.com" },
    update: {
      role: "INVESTOR",
    },
    create: {
      name: "Fayiz Akbar (Berpengalaman)",
      email: "fayiz.expert@example.com",
      passwordHash,
      role: "INVESTOR",
      investorProfile: "EXPERIENCED",
    },
  });

  console.log(
    `Demo Users siap: Admin (${demoAdmin.email}), Investor (${demoUserBeginner.email}, ${demoUserExperienced.email})`
  );

  // 2. Seeding 80 Emiten Indeks IDX80
  console.log(`Seeding ${IDX80_STOCKS.length} Emiten Konstituen Indeks IDX80...`);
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
  console.log(`${IDX80_STOCKS.length} Saham IDX80 berhasil dimasukkan ke tabel 'stocks'.`);

  // 3. Watchlist Awal Demo
  await prisma.watchlist.upsert({
    where: {
      userId_symbol: {
        userId: demoUserBeginner.id,
        symbol: "BBCA",
      },
    },
    update: {},
    create: {
      userId: demoUserBeginner.id,
      symbol: "BBCA",
    },
  });

  console.log("Watchlist demo berhasil dibuat.");

  // 4. Seeding Modul Pembelajaran 3 Level & Bank Soal Kuis Evaluasi
  console.log("Seeding Kurikulum Modul Pembelajaran & Bank Soal Kuis...");
  let seededModulesCount = 0;
  let seededQuizzesCount = 0;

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
    seededModulesCount += 1;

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
      seededQuizzesCount += missingQuizzes.length;
    }
  }

  console.log(
    `${seededModulesCount} Modul Kurikulum dipastikan aktif (${seededQuizzesCount} butir soal kuis baru ditambahkan).`
  );

  // 5. Sinkronisasi Kurikulum Terkurasi 3 Level (12 Modul, 48 Micro-Lessons, 60 Soal Kuis)
  const curatedSummary = await syncAllCuratedCurricula({ db: prisma });
  console.log(
    `Kurikulum Terkurasi Level 1, 2 & 3 siap: ${curatedSummary.totalModulesSynced} modul, ${curatedSummary.totalLessonsSynced} micro-lessons, ${curatedSummary.totalQuizzesAdded} soal kuis baru.`
  );
  console.log("Seeding Database Master Selesai.");
}

main()
  .catch((e) => {
    console.error("Error seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
