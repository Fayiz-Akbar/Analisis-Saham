import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { notFoundHandler, globalErrorHandler } from "./errorHandler.js";
import { ValidationError } from "../utils/appError.js";

const createMockRes = () => {
  const res = {
    statusCode: null,
    body: null,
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

describe("errorHandler middleware", () => {
  it("notFoundHandler returns 404 standard error envelope", () => {
    const res = createMockRes();
    notFoundHandler({ originalUrl: "/api/unknown" }, res);
    assert.equal(res.statusCode, 404);
    assert.equal(res.body.success, false);
    assert.equal(res.body.error.code, "NOT_FOUND");
    assert.equal(res.body.error.path, "/api/unknown");
  });

  it("globalErrorHandler maps AppError to its status and details", () => {
    const res = createMockRes();
    const err = new ValidationError("Input invalid", [{ field: "title", message: "Required" }]);
    globalErrorHandler(err, {}, res, () => {});
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, "Input invalid");
    assert.equal(res.body.error.code, "VALIDATION_ERROR");
    assert.deepEqual(res.body.error.details, [{ field: "title", message: "Required" }]);
  });

  it("globalErrorHandler maps CORS errors to 403", () => {
    const res = createMockRes();
    const err = new Error("Origin tidak diizinkan oleh kebijakan CORS.");
    globalErrorHandler(err, {}, res, () => {});
    assert.equal(res.statusCode, 403);
    assert.equal(res.body.error.code, "CORS_FORBIDDEN");
  });

  it("globalErrorHandler maps malformed JSON SyntaxError to 400", () => {
    const res = createMockRes();
    const err = new SyntaxError("Unexpected token");
    err.status = 400;
    err.body = "{bad";
    globalErrorHandler(err, {}, res, () => {});
    assert.equal(res.statusCode, 400);
    assert.equal(res.body.error.code, "INVALID_JSON");
  });

  it("globalErrorHandler hides raw internal error messages on 500", () => {
    const res = createMockRes();
    const err = new Error("SELECT * FROM users failed: secret_db_host");
    const originalConsoleError = console.error;
    console.error = () => {};
    try {
      globalErrorHandler(err, {}, res, () => {});
    } finally {
      console.error = originalConsoleError;
    }
    assert.equal(res.statusCode, 500);
    assert.equal(res.body.success, false);
    assert.equal(res.body.message, "Terjadi kesalahan internal pada server.");
    assert.equal(res.body.error.code, "INTERNAL_SERVER_ERROR");
    assert.equal(JSON.stringify(res.body).includes("secret_db_host"), false);
  });
});
