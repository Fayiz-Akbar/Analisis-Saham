import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  executeVirtualTradeBodySchema,
  parseWithVirtualTradeSchema,
  quoteSymbolParamSchema,
  virtualTransactionsQuerySchema,
} from "./virtualTradeValidators.js";

describe("virtualTradeValidators", () => {
  it("normalizes uppercase ticker and validates integer lot quantity", () => {
    const parsed = parseWithVirtualTradeSchema(executeVirtualTradeBodySchema, {
      symbol: " bbca ",
      transactionType: "buy",
      lots: "5",
    });

    assert.equal(parsed.symbol, "BBCA");
    assert.equal(parsed.transactionType, "BUY");
    assert.equal(parsed.lots, 5);
  });

  it("rejects fractional, zero, or negative lots and invalid transaction types", () => {
    assert.throws(
      () =>
        parseWithVirtualTradeSchema(executeVirtualTradeBodySchema, {
          symbol: "BBCA",
          transactionType: "BUY",
          lots: 1.5,
        }),
      /bilangan bulat/i
    );
    assert.throws(
      () =>
        parseWithVirtualTradeSchema(executeVirtualTradeBodySchema, {
          symbol: "BBCA",
          transactionType: "BUY",
          lots: 0,
        }),
      /minimal transaksi/i
    );
    assert.throws(
      () =>
        parseWithVirtualTradeSchema(executeVirtualTradeBodySchema, {
          symbol: "BBCA",
          transactionType: "SHORT",
          lots: 1,
        }),
      /BUY atau SELL/i
    );
  });

  it("validates symbol param and bounded transaction pagination", () => {
    const sym = parseWithVirtualTradeSchema(quoteSymbolParamSchema, { symbol: "tlkm" });
    assert.equal(sym.symbol, "TLKM");

    const q = parseWithVirtualTradeSchema(virtualTransactionsQuerySchema, {
      symbol: "bbri",
      page: "2",
      limit: "15",
    });
    assert.deepEqual(q, { symbol: "BBRI", page: 2, limit: 15 });
  });
});
