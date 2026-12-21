import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  DEV_FALLBACK_JWT_SECRET,
  MIN_PROD_JWT_SECRET_LENGTH,
  getJwtSecret,
  validateProductionSecurityConfig,
  resolveFrontendUrl,
  resolveApiOrigin,
} from "./securityConfig.js";
import app from "../app.js";

describe("securityConfig — fail-closed production guards & dynamic URLs", () => {
  it("throws in production when JWT_SECRET is missing", () => {
    assert.throws(
      () => getJwtSecret({ NODE_ENV: "production" }),
      /JWT_SECRET/i
    );
  });

  it("throws in production when JWT_SECRET uses the dev fallback string", () => {
    assert.throws(
      () =>
        getJwtSecret({
          NODE_ENV: "production",
          JWT_SECRET: DEV_FALLBACK_JWT_SECRET,
        }),
      /default|fallback/i
    );
  });

  it("throws in production when JWT_SECRET is shorter than minimum length", () => {
    assert.throws(
      () =>
        getJwtSecret({
          NODE_ENV: "production",
          JWT_SECRET: "short-secret-123",
        }),
      new RegExp(`${MIN_PROD_JWT_SECRET_LENGTH}`)
    );
  });

  it("accepts a strong JWT_SECRET in production", () => {
    const strongSecret = "a9f8c7b6e5d4a3f2c1b0e9d8a7c6b5f4e3d2c1b0a9f8e7d6";
    assert.equal(
      getJwtSecret({ NODE_ENV: "production", JWT_SECRET: strongSecret }),
      strongSecret
    );
    assert.doesNotThrow(() =>
      validateProductionSecurityConfig({
        NODE_ENV: "production",
        JWT_SECRET: strongSecret,
      })
    );
  });

  it("uses dev fallback when NODE_ENV is not production and JWT_SECRET is unset", () => {
    assert.equal(
      getJwtSecret({ NODE_ENV: "development" }),
      DEV_FALLBACK_JWT_SECRET
    );
  });

  it("resolves frontend URL from env without trailing slash and avoids localhost in production", () => {
    assert.equal(
      resolveFrontendUrl({
        NODE_ENV: "production",
        FRONTEND_URL: "https://investpedia.id/",
      }),
      "https://investpedia.id"
    );
    assert.equal(
      resolveFrontendUrl({ NODE_ENV: "production" }),
      ""
    );
    assert.equal(
      resolveFrontendUrl({ NODE_ENV: "development" }),
      "http://localhost:5173"
    );
  });

  it("resolves API origin from PUBLIC_API_URL or request host dynamically", () => {
    assert.equal(
      resolveApiOrigin(
        { protocol: "http", get: () => "ignored.local" },
        { PUBLIC_API_URL: "https://api.investpedia.id/" }
      ),
      "https://api.investpedia.id"
    );
    assert.equal(
      resolveApiOrigin(
        { protocol: "https", get: (h) => (h === "host" ? "api.example.com" : "") },
        {}
      ),
      "https://api.example.com"
    );
  });

  it("configures Express app with trust proxy enabled for cloud reverse proxies", () => {
    assert.equal(app.get("trust proxy"), 1);
  });
});
