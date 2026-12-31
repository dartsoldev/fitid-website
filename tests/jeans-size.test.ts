import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { jeansBy, jeansForWaist, jeansRows, waistText } from "../src/lib/size/jeans";

describe("jeans size converter", () => {
  it("matches the Levi's women's chart", () => {
    assert.deepEqual(jeansBy("jeans", "28"), { jeans: "28", us: "6", uk: "10", eu: "38", waist: [26.5, 27.5] });
    assert.equal(jeansBy("jeans", "24")?.us, "00");
    assert.equal(jeansBy("us", "10")?.jeans, "30");
    assert.equal(jeansBy("uk", "12")?.jeans, "29");
    assert.equal(jeansBy("eu", "36")?.jeans, "27");
    assert.equal(jeansBy("jeans", "40"), null);
  });

  it("never repeats a size, and waists only go up", () => {
    for (const key of ["jeans", "us", "uk", "eu"] as const) assert.equal(new Set(jeansRows.map((r) => r[key])).size, jeansRows.length, key);
    for (let i = 1; i < jeansRows.length; i++) assert.ok(jeansRows[i]!.waist[0] >= jeansRows[i - 1]!.waist[1]);
  });

  it("finds the size for a waist, and sizes up between two sizes", () => {
    assert.equal(jeansForWaist(27)?.jeans, "28");
    assert.equal(jeansForWaist(26.5)?.jeans, "27");
    assert.equal(jeansForWaist(28.8)?.jeans, "30");
    assert.equal(jeansForWaist(35)?.jeans, "33");
    assert.equal(jeansForWaist(22.5)?.jeans, "24");
    assert.equal(jeansForWaist(20), null);
    assert.equal(jeansForWaist(36), null);
    assert.equal(jeansForWaist(Number.NaN), null);
  });

  it("writes the waist in inches and centimetres", () => {
    assert.equal(waistText(jeansBy("jeans", "28")!), "26.5 to 27.5 in (67 to 70 cm)");
  });
});
