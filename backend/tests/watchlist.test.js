import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import app from "../src/app.js";
import prisma from "../src/lib/prisma.js";

const JWT_SECRET =
  process.env.JWT_SECRET || "dev_secret_fayiz_investment_analyzer_2026_skripsi";

let server;
let apiBase;
let userA;
let userB;
let tokenA;
let tokenB;

const createTestUser = async (tag) => {
  const email = `watchlist-test-${tag}-${Date.now()}@investpedia.local`;
  const passwordHash = await bcrypt.hash("TestPass123!", 10);
  const user = await prisma.user.create({
    data: {
      name: `Watchlist Tester ${tag}`,
      email,
      passwordHash,
      role: "INVESTOR",
      investorProfile: "BEGINNER",
    },
    select: { id: true, email: true, role: true },
  });
  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: "1h" }
  );
  return { user, token };
};

before(async () => {
  const [a, b] = await Promise.all([createTestUser("A"), createTestUser("B")]);
  userA = a.user;
  tokenA = a.token;
  userB = b.user;
  tokenB = b.token;

  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      apiBase = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  try {
    const ids = [userA?.id, userB?.id].filter(Boolean);
    if (ids.length > 0) {
      await prisma.watchlist.deleteMany({ where: { userId: { in: ids } } });
      await prisma.user.deleteMany({ where: { id: { in: ids } } });
    }
  } finally {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await prisma.$disconnect();
  }
});

describe("/api/watchlist integration & security tests", () => {
  it("menolak akses tanpa token JWT dengan status 401", async () => {
    const [getRes, postRes, delRes] = await Promise.all([
      fetch(`${apiBase}/api/watchlist`),
      fetch(`${apiBase}/api/watchlist`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ symbol: "BBCA" }),
      }),
      fetch(`${apiBase}/api/watchlist/BBCA`, { method: "DELETE" }),
    ]);

    assert.equal(getRes.status, 401);
    assert.equal(postRes.status, 401);
    assert.equal(delRes.status, 401);
  });

  it("menolak simbol yang tidak valid (400) dan simbol yang tidak terdaftar di master stocks (404)", async () => {
    const invalidRes = await fetch(`${apiBase}/api/watchlist`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ symbol: "!!!" }),
    });
    assert.equal(invalidRes.status, 400);

    const unknownRes = await fetch(`${apiBase}/api/watchlist`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ symbol: "ZZZZ99" }),
    });
    assert.equal(unknownRes.status, 404);
  });

  it("menambah saham, menolak duplikasi 409, menjaga isolasi antar-user (anti-IDOR), dan menghapus dengan bersih", async () => {
    // 1. User A menambah BBCA -> 201 Created
    const addRes = await fetch(`${apiBase}/api/watchlist`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ symbol: "bbca" }),
    });
    const addJson = await addRes.json();
    assert.equal(addRes.status, 201);
    assert.equal(addJson.success, true);
    assert.equal(addJson.data.symbol, "BBCA");
    assert.ok("peRatio" in addJson.data);
    assert.ok("pbvRatio" in addJson.data);

    // 2. User A membaca watchlist -> berisi BBCA
    const listARes = await fetch(`${apiBase}/api/watchlist`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const listAJson = await listARes.json();
    assert.equal(listARes.status, 200);
    assert.equal(listAJson.meta.total_items, 1);
    assert.equal(listAJson.data[0].symbol, "BBCA");

    // 3. User A menambah BBCA lagi -> 409 Conflict
    const dupRes = await fetch(`${apiBase}/api/watchlist`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${tokenA}`,
      },
      body: JSON.stringify({ symbol: "BBCA" }),
    });
    assert.equal(dupRes.status, 409);

    // 4. User B melihat watchlist -> tetap kosong (isolasi data)
    const listBRes = await fetch(`${apiBase}/api/watchlist`, {
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    const listBJson = await listBRes.json();
    assert.equal(listBRes.status, 200);
    assert.equal(listBJson.meta.total_items, 0);
    assert.deepEqual(listBJson.data, []);

    // 5. User B mencoba menghapus BBCA milik User A -> 404, data User A tetap aman
    const crossDelRes = await fetch(`${apiBase}/api/watchlist/BBCA`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenB}` },
    });
    assert.equal(crossDelRes.status, 404);

    // 6. User A menghapus BBCA -> 200 OK & kosong setelahnya
    const delARes = await fetch(`${apiBase}/api/watchlist/BBCA`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const delAJson = await delARes.json();
    assert.equal(delARes.status, 200);
    assert.equal(delAJson.data.removed, true);

    const finalListARes = await fetch(`${apiBase}/api/watchlist`, {
      headers: { Authorization: `Bearer ${tokenA}` },
    });
    const finalListAJson = await finalListARes.json();
    assert.equal(finalListAJson.meta.total_items, 0);
  });
});
