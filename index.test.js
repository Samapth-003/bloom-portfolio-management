const test = require("node:test"),
  assert = require("node:assert/strict");
const m = require("./index"),
  { run } = m,
  x = require("./example.json");
const bars = (a) =>
  a
    .map((price, i) => ({
      entity: "IN-0001",
      at: "2026-12-" + (10 + i) + "T10:00:00Z",
      price,
    }))
    .reverse();

test("independent example produces records", () => {
  const r = run(x);
  assert.ok(r.records.length > 0);
  assert.ok(Object.keys(r.summary).length);
});
test("deterministic without mutating input", () => {
  const copy = structuredClone(x);
  assert.deepEqual(run(x), run(x));
  assert.deepEqual(x, copy);
});
test("rejects missing input", () => {
  assert.throws(() => run(null));
  assert.throws(() => run({}));
});
test("value and cost reconciliation", () => {
  const r = run({
    ...x,
    quotes: bars([15]),
    holdings: [{ entity: "IN-0001", quantity: 3, unitCost: 10 }],
  });
  assert.equal(r.summary.changeINR, 15);
  assert.equal(r.records[0].weightPct, 100);
});
test("edge cases", async () => {
  assert.throws(() => run({ ...x, quotes: [] }));
  assert.throws(() => run({ ...x, holdings: [...x.holdings, ...x.holdings] }));
});
