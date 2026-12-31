// The same pure function runs in Node and the integrated Bloom dashboard.
(function () {
  "use strict";
  const metadata = {
    id: "07",
    name: "Portfolio Management",
    title: "Holdings",
    repository: "bloom-portfolio-management",
    dependencies: ["01"],
    inputs: ["quotes", "holdings"],
    description:
      "Value a fixed set of quantities at the most recent reported price for each company. Compare those values with the supplied costs. Amounts are in ₹.",
  };
  function requireValue(ok, message) {
    if (!ok) throw new TypeError(message);
  }
  function rows(value, label) {
    requireValue(
      Array.isArray(value) &&
        value.every((x) => x && typeof x === "object" && !Array.isArray(x)),
      label + " must be an array of records",
    );
    return value;
  }
  function number(x, label, min = -Infinity) {
    requireValue(Number.isFinite(x) && x >= min, "Invalid " + label);
    return x;
  }
  function at(x) {
    const ms = Date.parse(x);
    requireValue(
      typeof x === "string" &&
        /(Z|[+-]\d\d:\d\d)$/.test(x) &&
        Number.isFinite(ms),
      "Use timestamps with a timezone",
    );
    return ms;
  }
  function day(x) {
    return new Date(at(x) + 19800000).toISOString().slice(0, 10);
  }
  function closes(quotes) {
    const byEntity = new Map();
    for (const r of rows(quotes, "quotes")) {
      requireValue(
        typeof r.entity === "string" && r.entity.length,
        "Missing quote identifier",
      );
      number(r.price, "price", Number.MIN_VALUE);
      const d = day(r.at);
      if (!byEntity.has(r.entity)) byEntity.set(r.entity, new Map());
      const series = byEntity.get(r.entity),
        prior = series.get(d);
      if (!prior || at(prior.at) < at(r.at)) series.set(d, r);
    }
    return new Map(
      [...byEntity].map(([id, s]) => [
        id,
        [...s.values()].sort((a, b) => at(a.at) - at(b.at)),
      ]),
    );
  }

  function run(data) {
    requireValue(
      data && typeof data === "object" && !Array.isArray(data),
      "Expected an input object",
    );
    const quotes = closes(data.quotes),
      seen = new Set();
    let total = 0,
      cost = 0;
    const records = rows(data.holdings, "holdings").map(
      ({ entity, quantity, unitCost }) => {
        requireValue(!seen.has(entity), "Duplicate holding");
        seen.add(entity);
        const q = quotes.get(entity)?.at(-1);
        requireValue(q, "Missing price for " + entity);
        const value = number(quantity, "quantity", Number.MIN_VALUE) * q.price,
          basis = quantity * number(unitCost, "unit cost", 0);
        total += value;
        cost += basis;
        return {
          entity,
          quantity,
          unitCost,
          price: q.price,
          valueINR: value,
          changeINR: value - basis,
          date: day(q.at),
        };
      },
    );
    for (const r of records) r.weightPct = (100 * r.valueINR) / total;
    return {
      summary: {
        positions: records.length,
        costINR: cost,
        valueINR: total,
        changeINR: total - cost,
      },
      records,
    };
  }

  const api = Object.freeze({ ...metadata, run });
  if (typeof module === "object" && module.exports) module.exports = api;
  else (globalThis.BloomModules ??= {})[metadata.id] = api;
})();
