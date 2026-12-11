import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  parseWithPortfolioSchema,
  portfolioHistoryQuerySchema,
} from "./portfolioValidators.js";

describe("portfolioValidators", () => {
  it("normalizes default pagination, uppercase type, and ticker symbol", () => {
    const parsed = parseWithPortfolioSchema(portfolioHistoryQuerySchema, {
      type: "sell",
      symbol: " bbca ",
      page: "2",
      limit: "20",
    });

    assert.deepEqual(parsed, {
      type: "SELL",
      symbol: "BBCA",
      page: 2,
      limit: 20,
    });
  });

  it("applies defaults when query params are empty and rejects invalid type/limit", () => {
    const defaults = parseWithPortfolioSchema(portfolioHistoryQuerySchema, {});
    assert.deepEqual(defaults, {
      type: "ALL",
      page: 1,
      limit: 15,
    });

    assert.throws(
      () => parseWithPortfolioSchema(portfolioHistoryQuerySchema, { type: "HOLD" }),
      /ALL, BUY, atau SELL/i
    );
    assert.throws(
      () => parseWithPortfolioSchema(portfolioHistoryQuerySchema, { limit: "99" }),
      /50/
    );
  });
});
