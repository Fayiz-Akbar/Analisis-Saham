import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  aiAssistantRateLimiter,
  aiTutorRateLimiter,
  createRateLimiter,
} from "./rateLimitMiddleware.js";

const createMockRes = () => {
  const headers = {};
  const res = {
    statusCode: 200,
    body: null,
    headers,
    setHeader(k, v) {
      headers[k] = v;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
};

describe("rateLimitMiddleware", () => {
  it("allows requests within quota and blocks excess requests with 429 RATE_LIMIT_EXCEEDED", () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 2 });
    const req = { user: { id: "user-1" }, ip: "127.0.0.1" };
    let nextCount = 0;

    limiter(req, createMockRes(), () => {
      nextCount += 1;
    });
    limiter(req, createMockRes(), () => {
      nextCount += 1;
    });

    const blockedRes = createMockRes();
    limiter(req, blockedRes, () => {
      nextCount += 1;
    });

    assert.equal(nextCount, 2);
    assert.equal(blockedRes.statusCode, 429);
    assert.equal(blockedRes.body?.success, false);
    assert.equal(blockedRes.body?.error?.code, "RATE_LIMIT_EXCEEDED");
    assert.ok(Number(blockedRes.headers["Retry-After"]) >= 1);
  });

  it("isolates aiAssistantRateLimiter (Sub-System 1) from aiTutorRateLimiter (Sub-System 2)", () => {
    const req = { user: { id: "bulkhead-isolation-user" }, ip: "10.0.0.5" };
    const assistantRes = createMockRes();
    const tutorRes = createMockRes();

    let assistantPassed = false;
    let tutorPassed = false;

    aiAssistantRateLimiter(req, assistantRes, () => {
      assistantPassed = true;
    });
    aiTutorRateLimiter(req, tutorRes, () => {
      tutorPassed = true;
    });

    assert.equal(assistantPassed, true);
    assert.equal(tutorPassed, true);
    assert.notEqual(
      assistantRes.headers["X-RateLimit-Limit"],
      undefined
    );
    assert.notEqual(
      tutorRes.headers["X-RateLimit-Limit"],
      undefined
    );
  });
});
