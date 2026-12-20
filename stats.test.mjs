import test from "node:test";
import assert from "node:assert/strict";
import { stats } from "./app/stats.mjs";

test("rate uses traffic weights and partial cost keeps valid amounts", () => {
  const rows = [
    { requests: 10, errors: 5, cost_usd: null },
    { requests: 990, errors: 5, cost_usd: 12.34 },
  ];
  assert.deepEqual(stats(rows), [1, 1000, 12.34, 10]);
});

test("an absent day has no rate, traffic or cost", () => {
  assert.deepEqual(stats([]), [null, null, null, 0]);
});
