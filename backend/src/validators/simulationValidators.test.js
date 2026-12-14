import test from "node:test";
import assert from "node:assert/strict";
import {
  historicalSimBodySchema,
  dcaSimBodySchema,
  parseWithSimulationSchema,
} from "./simulationValidators.js";
import { ValidationError } from "../utils/appError.js";

test("historicalSimBodySchema parses snake_case and camelCase payloads accurately", () => {
  const snake = parseWithSimulationSchema(historicalSimBodySchema, {
    symbol: " bbca ",
    initial_capital: 10_000_000,
    start_date: "2024-01-02",
    end_date: "2025-01-02",
  });
  assert.deepEqual(snake, {
    symbol: "BBCA",
    initialCapital: 10_000_000,
    startDate: "2024-01-02",
    endDate: "2025-01-02",
  });

  const camel = parseWithSimulationSchema(historicalSimBodySchema, {
    symbol: "tlkm",
    initialCapital: 5_000_000,
    startDate: "2024-03-01",
    endDate: "2024-12-30",
  });
  assert.equal(camel.symbol, "TLKM");
  assert.equal(camel.initialCapital, 5_000_000);
});

test("historicalSimBodySchema rejects startDate >= endDate or capital below minimum", () => {
  assert.throws(
    () =>
      parseWithSimulationSchema(historicalSimBodySchema, {
        symbol: "BBCA",
        initial_capital: 50_000,
        start_date: "2024-06-01",
        end_date: "2024-05-01",
      }),
    ValidationError
  );
});

test("dcaSimBodySchema defaults periodMonths=12 and executionDay=1 and validates bounds", () => {
  const parsed = parseWithSimulationSchema(dcaSimBodySchema, {
    symbol: "bmri",
    monthly_amount: 1_500_000,
  });
  assert.deepEqual(parsed, {
    symbol: "BMRI",
    monthlyAmount: 1_500_000,
    periodMonths: 12,
    executionDay: 1,
  });

  assert.throws(
    () =>
      parseWithSimulationSchema(dcaSimBodySchema, {
        symbol: "BMRI",
        monthlyAmount: 10_000,
        periodMonths: 1,
        executionDay: 30,
      }),
    ValidationError
  );
});
