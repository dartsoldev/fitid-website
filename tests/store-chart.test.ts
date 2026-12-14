import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { chartSnippet, parseChartCsv, recommendFromStoreChart, sanitizeStoreChart } from "../src/lib/size/store-chart";

const CSV = `size,chest_min,chest_max,waist_min,waist_max
36,80,86,62,68
38,86,92,68,74
40,92,98,74,80
42,98,104,80,86`;

describe("parseChartCsv", () => {
  it("reads a normal chart", () => {
    const { chart, errors } = parseChartCsv(CSV, "tops", "cm");
    assert.deepEqual(errors, []);
    assert.equal(chart?.sizes.length, 4);
    assert.deepEqual(chart?.sizes[1], { size: "38", chest: [86, 92], waist: [68, 74] });
  });

  it("accepts ranges in one column, semicolons, 'bust', and inches", () => {
    const text = "Size;Bust (in)\nS;34-36\nM;36-38\nL;38 to 40";
    const { chart, errors } = parseChartCsv(text, "dresses", "in");
    assert.deepEqual(errors, []);
    assert.deepEqual(chart?.sizes[0], { size: "S", chest: [86.4, 91.4] });
    assert.equal(chart?.sizes.length, 3);
  });

  it("explains problems in plain words", () => {
    assert.match(parseChartCsv("size,chest_min,chest_max", "tops", "cm").errors[0]!, /at least two sizes/);
    assert.match(parseChartCsv("a,b\n1,2\n3,4", "tops", "cm").errors[0]!, /"size"/);
    assert.match(parseChartCsv("size,chest_min,chest_max\nS,94,86\nM,94,102", "tops", "cm").errors[0]!, /Row 2 \(S\): chest/);
    assert.match(parseChartCsv("size,chest_min,chest_max\nS,86,94\n,94,102", "tops", "cm").errors[0]!, /Row 3: the size is missing/);
    // A bottoms chart with only chest numbers cannot decide a size.
    assert.match(parseChartCsv("size,chest_min,chest_max\nS,86,94\nM,94,102", "bottoms", "cm").errors[0]!, /waist or hips/);
    // Sizes out of order.
    assert.equal(parseChartCsv("size,chest_min,chest_max\nM,94,102\nS,86,94", "tops", "cm").chart, null);
  });
});

describe("sanitizeStoreChart (data arriving from a store's page)", () => {
  const good = { type: "tops", sizes: [{ size: "S", chest: [86, 94] }, { size: "M", chest: [94, 102] }] };

  it("keeps a good chart", () => {
    assert.deepEqual(sanitizeStoreChart(good), good);
  });

  it("rejects anything odd", () => {
    const bad: unknown[] = [
      null,
      "chart",
      { type: "hats", sizes: good.sizes },
      { type: "tops", sizes: [good.sizes[0]] }, // one size only
      { type: "tops", sizes: [{ size: "<b>S</b>", chest: [86, 94] }, good.sizes[1]] },
      { type: "tops", sizes: [{ size: "S", chest: [86, 9400] }, good.sizes[1]] },
      { type: "tops", sizes: [{ size: "S", chest: ["86", "94"] }, good.sizes[1]] },
      { type: "tops", sizes: [{ size: "S", chest: [86, 94] }, { size: "s", chest: [94, 102] }] }, // same label twice
      { type: "tops", sizes: [{ size: "S" }, good.sizes[1]] },
      { type: "bottoms", sizes: good.sizes }, // no waist or hips
    ];
    for (const value of bad) assert.equal(sanitizeStoreChart(value), null, JSON.stringify(value));
  });

  it("keeps at most 20 sizes", () => {
    const sizes = Array.from({ length: 30 }, (_, i) => ({ size: String(30 + i), chest: [70 + i * 3, 73 + i * 3] }));
    assert.equal(sanitizeStoreChart({ type: "tops", sizes })?.sizes.length, 20);
  });
});

describe("recommendFromStoreChart", () => {
  const chart = parseChartCsv(CSV, "tops", "cm").chart!;

  it("gives the store's own size label", () => {
    const result = recommendFromStoreChart(chart, { sex: "female", heightCm: 165, weightKg: 60, fit: "regular" });
    assert.ok(result);
    assert.ok(["36", "38", "40", "42"].includes(result.size));
    assert.equal(result.categoryLabel, "This product");
  });

  it("goes up with weight and never leaves the chart", () => {
    const order = ["36", "38", "40", "42"];
    let last = 0;
    for (let kg = 40; kg <= 120; kg += 5) {
      const result = recommendFromStoreChart(chart, { sex: "female", heightCm: 165, weightKg: kg, fit: "regular" })!;
      const at = order.indexOf(result.size);
      assert.ok(at >= last);
      last = at;
    }
    assert.equal(last, 3);
  });

  it("uses waist for bottoms", () => {
    const bottoms = parseChartCsv(CSV, "bottoms", "cm").chart!;
    const result = recommendFromStoreChart(bottoms, { sex: "female", heightCm: 165, weightKg: 60, fit: "regular" })!;
    assert.match(result.reason, /waist|between/);
  });
});

describe("chartSnippet", () => {
  it("is one script tag that cannot be broken out of", () => {
    const chart = parseChartCsv(CSV, "tops", "cm").chart!;
    const snippet = chartSnippet(chart);
    assert.match(snippet, /^<script type="application\/json" data-tryonclick-sizes>\{.*\}<\/script>$/);
    assert.equal((snippet.match(/<\/script>/g) ?? []).length, 1);
    const json = snippet.replace(/^<script[^>]*>/, "").replace(/<\/script>$/, "");
    assert.deepEqual(sanitizeStoreChart(JSON.parse(json)), chart);
  });
});
