import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { convertSize, convertTables, doubleSizes } from "../src/lib/size/convert";

describe("size converter", () => {
  it("matches the published charts", () => {
    assert.deepEqual(convertSize("women", "us", "6"), { us: "6", uk: "10", eu: "38", it: "42" });
    assert.deepEqual(convertSize("women", "uk", "12"), { us: "8", uk: "12", eu: "40", it: "44" });
    assert.deepEqual(convertSize("jackets", "us", "40"), { us: "40", uk: "40", eu: "50" });
    assert.deepEqual(convertSize("trousers", "eu", "48"), { us: "32", uk: "32", eu: "48" });
    assert.deepEqual(convertSize("collars", "uk", "15"), { us: "15", uk: "15", eu: "38" });
  });
  it("returns null for a size that does not exist", () => {
    assert.equal(convertSize("women", "us", "7"), null);
  });
  it("has every region in every row, and no repeated size", () => {
    for (const table of convertTables)
      for (const region of table.regions) {
        const sizes = table.rows.map((row) => row[region]);
        assert.ok(sizes.every(Boolean), `${table.kind} ${region}`);
        assert.equal(new Set(sizes).size, sizes.length, `${table.kind} ${region}`);
      }
  });
  it("converts double sizes such as UK 12-14", () => {
    const pairs = doubleSizes("uk", "us");
    assert.deepEqual(pairs.find((pair) => pair.from === "12-14"), { from: "12-14", to: "8-10" });
    assert.deepEqual(pairs.find((pair) => pair.from === "8-10"), { from: "8-10", to: "4-6" });
    assert.deepEqual(doubleSizes("us", "uk").find((pair) => pair.from === "12-14"), { from: "12-14", to: "16-18" });
  });
});
